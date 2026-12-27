import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';

import { ApiError, isJobUnavailable } from '../api/client';
import { saveFavorites, type FavoriteJob } from '../storage/favorites';
import { favoritesQuery } from './useFavorites';
import { jobQuery } from './useJob';

const KEEP_CLOSED_MS = 7 * 24 * 60 * 60 * 1000;

type JobStatus = 'open' | 'closed' | 'unknown';

async function fetchStatus(queryClient: QueryClient, jobId: number): Promise<JobStatus> {
  try {
    await queryClient.fetchQuery(jobQuery(jobId));
    return 'open';
  } catch (error) {
    if (isJobUnavailable(error)) return 'closed';
    if (error instanceof ApiError && error.kind === 'network') throw error;
    return 'unknown';
  }
}

/** Favorinin yeni halini döndürür; kapanalı 7 günü geçtiyse `null`. */
function applyStatus(favorite: FavoriteJob, status: JobStatus): FavoriteJob | null {
  if (status === 'open') return { ...favorite, closedAt: undefined };
  if (status !== 'closed') return favorite;
  if (!favorite.closedAt) return { ...favorite, closedAt: new Date().toISOString() };

  const isExpired = Date.now() - Date.parse(favorite.closedAt) > KEEP_CLOSED_MS;
  return isExpired ? null : favorite;
}

async function checkFavorites(queryClient: QueryClient) {
  const favorites = await queryClient.ensureQueryData(favoritesQuery);
  const statuses = new Map(
    await Promise.all(
      favorites.map(async ({ id }) => [id, await fetchStatus(queryClient, id)] as const),
    ),
  );

  // Cevap beklerken kullanıcı favori ekleyip çıkarmış olabilir; güncel listeyi yeniden okuruz.
  const updated = (queryClient.getQueryData(favoritesQuery.queryKey) ?? [])
    .map((favorite) => applyStatus(favorite, statuses.get(favorite.id) ?? 'unknown'))
    .filter((favorite) => favorite !== null);

  queryClient.setQueryData(favoritesQuery.queryKey, updated);
  await saveFavorites(updated);
}

/** Favorilerin hâlâ yayında olup olmadığını API'ye sorar ve sonucu telefona kaydeder. */
export function useCheckFavorites() {
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  /** Sessiz kontrol: ekran açılınca arkada çalışır. Uyarı ancak sonuç gelince değişir, yanıp sönmez. */
  const check = useCallback(async () => {
    try {
      await checkFavorites(queryClient);
      setIsOffline(false);
    } catch (error) {
      setIsOffline(error instanceof ApiError && error.kind === 'network');
    }
  }, [queryClient]);

  /** Kullanıcının istediği yenileme: aynı kontrol, yenileme simgesiyle. */
  async function refresh() {
    setIsRefreshing(true);
    await check();
    setIsRefreshing(false);
  }

  return { check, refresh, isRefreshing, isOffline };
}
