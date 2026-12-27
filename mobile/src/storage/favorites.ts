import AsyncStorage from '@react-native-async-storage/async-storage';

import type { JobSummary } from '../api/types';

const STORAGE_KEY = 'favorites';

/** `closedAt`: ilanın kapandığını ilk gördüğümüz an. İlan açıksa bulunmaz. */
export type FavoriteJob = JobSummary & { closedAt?: string };

export async function loadFavorites(): Promise<FavoriteJob[]> {
  const saved = await AsyncStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
}

export async function saveFavorites(favorites: FavoriteJob[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
}
