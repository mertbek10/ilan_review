import AsyncStorage from '@react-native-async-storage/async-storage';
import { cleanup, screen, userEvent, waitFor } from '@testing-library/react-native';

import { queryClient } from '../api/queryClient';
import FavoritesScreen from '../app/(tabs)/favorites';
import { FavoriteButton } from '../components/FavoriteButton';
import { saveFavorites } from '../storage/favorites';
import { jsonResponse, renderWithQuery, sampleJob } from './testUtils';

const DAY_MS = 24 * 60 * 60 * 1000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY_MS).toISOString();

/** Uygulamayı kapatıp açmak: ekran ve bellek gider, yalnızca telefondaki kayıt kalır. */
async function restartApp() {
  await cleanup();
  queryClient.clear();
}

async function addFavorite() {
  await renderWithQuery(<FavoriteButton job={sampleJob} />);
  await userEvent.press(await screen.findByLabelText('Favorilere ekle'));
  await screen.findByLabelText('Favorilerden çıkar');
}

beforeEach(async () => {
  await AsyncStorage.clear();
  globalThis.fetch = jest.fn().mockRejectedValue(new TypeError('Network request failed'));
});

afterEach(() => queryClient.clear());

test('favori, uygulama kapanıp açıldığında bağlantı olmadan da görünür', async () => {
  await addFavorite();
  await restartApp();

  await renderWithQuery(<FavoritesScreen />);

  expect(await screen.findByText(sampleJob.title)).toBeOnTheScreen();
  expect(screen.getByText(sampleJob.company)).toBeOnTheScreen();
  expect(await screen.findByText(/^Bağlantı yok/)).toBeOnTheScreen();
});

test('favoriden çıkarılan ilan, uygulama yeniden açılınca geri gelmez', async () => {
  await addFavorite();
  await userEvent.press(screen.getByLabelText('Favorilerden çıkar'));
  await screen.findByLabelText('Favorilere ekle');
  await restartApp();

  await renderWithQuery(<FavoritesScreen />);

  expect(await screen.findByText('Henüz favorin yok')).toBeOnTheScreen();
});

test('yayından kaldırılan favori silinmez, etiketi bağlantı yokken de görünür', async () => {
  await addFavorite();
  await restartApp();
  jest.mocked(fetch).mockResolvedValue(jsonResponse({}, 410));

  await renderWithQuery(<FavoritesScreen />);
  expect(await screen.findByText('Yayından kaldırıldı')).toBeOnTheScreen();
  expect(screen.getByText(sampleJob.title)).toBeOnTheScreen();

  await restartApp();
  jest.mocked(fetch).mockRejectedValue(new TypeError('Network request failed'));
  await renderWithQuery(<FavoritesScreen />);
  expect(await screen.findByText('Yayından kaldırıldı')).toBeOnTheScreen();
});

test('kapanan favori yalnızca 7 gün geçince listeden kalkar', async () => {
  await saveFavorites([
    { ...sampleJob, id: 1, title: 'Altı gün önce kapandı', closedAt: daysAgo(6) },
    { ...sampleJob, id: 2, title: 'Sekiz gün önce kapandı', closedAt: daysAgo(8) },
  ]);
  jest.mocked(fetch).mockResolvedValue(jsonResponse({}, 410));

  await renderWithQuery(<FavoritesScreen />);

  await waitFor(() => expect(screen.queryByText('Sekiz gün önce kapandı')).not.toBeOnTheScreen());
  expect(await screen.findByText('Altı gün önce kapandı')).toBeOnTheScreen();
});
