import { act, screen, userEvent } from '@testing-library/react-native';
import { State } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';

import { queryClient } from '../api/queryClient';
import { JobList } from '../components/JobList';
import { jsonResponse, renderWithQuery, sampleJob } from './testUtils';

const pageWith = (title: string) =>
  jsonResponse({ items: [{ ...sampleJob, title }], page: 1, pageSize: 20, totalCount: 1, hasNext: false });

const pullToRefresh = () =>
  act(() =>
    fireGestureHandler(getByGestureTestId('pull-to-refresh'), [
      { state: State.BEGAN, translationY: 0 },
      { state: State.ACTIVE, translationY: 10 },
      { state: State.ACTIVE, translationY: 200 },
      { state: State.END, translationY: 200 },
    ]),
  );

afterEach(() => queryClient.clear());

test('yenileme başarısızsa ilanlar kalır, bağlantı mesajı ve çalışan "Tekrar dene" çıkar', async () => {
  globalThis.fetch = jest.fn().mockResolvedValue(pageWith('Eski ilan'));
  await renderWithQuery(<JobList filters={{ search: '', city: null }} topSpace={0} />);
  await screen.findByText('Eski ilan');

  jest.mocked(fetch).mockRejectedValue(new TypeError('Network request failed'));
  await pullToRefresh();
  expect(await screen.findByText(/^Bağlantı kurulamadı/)).toBeOnTheScreen();
  expect(screen.getByText('Eski ilan')).toBeOnTheScreen();

  jest.mocked(fetch).mockResolvedValue(pageWith('Yeni ilan'));
  await userEvent.press(screen.getByRole('button', { name: 'Tekrar dene' }));
  expect(await screen.findByText('Yeni ilan')).toBeOnTheScreen();
  expect(screen.queryByText(/^Bağlantı kurulamadı/)).not.toBeOnTheScreen();
});
