import AsyncStorage from '@react-native-async-storage/async-storage';

import type { JobSummary } from '../api/types';

const STORAGE_KEY = 'favorites';

export async function loadFavorites(): Promise<JobSummary[]> {
  const saved = await AsyncStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
}

export async function saveFavorites(favorites: JobSummary[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
}
