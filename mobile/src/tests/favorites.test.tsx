import AsyncStorage from '@react-native-async-storage/async-storage';
import { cleanup, screen, userEvent } from '@testing-library/react-native';

import { queryClient } from '../api/queryClient';
import FavoritesScreen from '../app/(tabs)/favorites';
import { FavoriteButton } from '../components/FavoriteButton';
import { renderWithQuery, sampleJob } from './testUtils';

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
  expect(fetch).not.toHaveBeenCalled();
});

test('favoriden çıkarılan ilan, uygulama yeniden açılınca geri gelmez', async () => {
  await addFavorite();
  await userEvent.press(screen.getByLabelText('Favorilerden çıkar'));
  await screen.findByLabelText('Favorilere ekle');
  await restartApp();

  await renderWithQuery(<FavoritesScreen />);

  expect(await screen.findByText('Henüz favorin yok')).toBeOnTheScreen();
});
