import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert } from 'react-native';

import type { JobSummary } from '../api/types';
import { loadFavorites, saveFavorites } from '../storage/favorites';

export const favoritesQuery = queryOptions({
  queryKey: ['favorites'],
  queryFn: loadFavorites,
  // Favoriler telefonda durur: internet gerekmez ve biz değiştirmedikçe eskimez.
  networkMode: 'always',
  staleTime: Infinity,
  gcTime: Infinity,
});

/** Detaydan gelen ilanda fazladan alanlar olur; telefona yalnızca kartta görünenleri kaydederiz. */
function toSummary(job: JobSummary): JobSummary {
  const { id, title, company, city, workType, postedAt, salaryRange } = job;
  return { id, title, company, city, workType, postedAt, salaryRange };
}

export function useFavorites() {
  return useQuery(favoritesQuery);
}

/** `select` sayesinde kalp, yalnızca kendi ilanının durumu değişince yeniden çizilir. */
export function useIsFavorite(jobId: number): boolean {
  const { data } = useQuery({
    ...favoritesQuery,
    select: (favorites) => favorites.some((job) => job.id === jobId),
  });
  return data ?? false;
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();

  return async function toggleFavorite(job: JobSummary) {
    const favorites = queryClient.getQueryData(favoritesQuery.queryKey);
    // Kayıtlar okunmadan yazarsak eski favorileri silmiş oluruz.
    if (!favorites) return;

    const isFavorite = favorites.some((favorite) => favorite.id === job.id);
    const updated = isFavorite
      ? favorites.filter((favorite) => favorite.id !== job.id)
      : [toSummary(job), ...favorites];

    // Kalp hemen değişir, kayıt arkadan yapılır.
    queryClient.setQueryData(favoritesQuery.queryKey, updated);
    try {
      await saveFavorites(updated);
    } catch {
      Alert.alert('Favoriler kaydedilemedi', 'Lütfen tekrar dene.');
      // Ekranı telefonda gerçekten kayıtlı olan listeye geri döndürür.
      await queryClient.invalidateQueries({ queryKey: favoritesQuery.queryKey });
    }
  };
}
