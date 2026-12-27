import { act, fireEvent, screen } from '@testing-library/react-native';

import { queryClient } from '../api/queryClient';
import JobListScreen from '../app/(tabs)/index';
import { jsonResponse, renderWithQuery, sampleJob } from './testUtils';

const CITIES = ['Ankara', 'İzmir'];
const SLOW_MS = 2500;
const FAST_MS = 300;
const STEP_MS = 100;

let requestedUrls: URL[];

/** Örnek API gibi davranır: kısa aramalara geç cevap verir. İptali bilerek yok sayar, yani eski cevap da gelir. */
function fakeFetch(input: string): Promise<Response> {
  const url = new URL(input);
  if (url.pathname === '/api/cities') return Promise.resolve(jsonResponse(CITIES));

  requestedUrls.push(url);
  const search = url.searchParams.get('search') ?? '';
  const items = [{ ...sampleJob, title: `Sonuç: ${search || 'hepsi'}` }];
  const page = { items, page: 1, pageSize: 20, totalCount: 1, hasNext: false };
  const delay = search.length === 1 || search.length === 2 ? SLOW_MS : FAST_MS;
  return new Promise((resolve) => setTimeout(() => resolve(jsonResponse(page)), delay));
}

/** Sahte saati küçük adımlarla ilerletir; React her adımın sonunda ekranı günceller. */
async function wait(ms: number) {
  for (let elapsed = 0; elapsed < ms; elapsed += STEP_MS) {
    await act(() => jest.advanceTimersByTimeAsync(STEP_MS));
  }
}

beforeEach(async () => {
  jest.useFakeTimers();
  requestedUrls = [];
  globalThis.fetch = jest.fn(fakeFetch) as unknown as typeof fetch;
  await renderWithQuery(<JobListScreen />);
  await wait(1000);
});

afterEach(() => {
  queryClient.clear();
  jest.useRealTimers();
});

test('geç gelen eski cevap, son aramanın sonucunu ezmez', async () => {
  const input = screen.getByLabelText('İlan ara');

  await fireEvent.changeText(input, 'mo');
  await wait(500); // "mo" isteği yola çıktı, cevabı 2,5 saniye sürecek
  await fireEvent.changeText(input, 'mobil');
  await wait(1000);
  expect(screen.getByText('Sonuç: mobil')).toBeOnTheScreen();

  await wait(SLOW_MS); // "mo" cevabı artık gelmiş olur
  expect(requestedUrls.map((url) => url.searchParams.get('search'))).toEqual([null, 'mo', 'mobil']);
  expect(screen.getByText('Sonuç: mobil')).toBeOnTheScreen();
  expect(screen.queryByText('Sonuç: mo')).not.toBeOnTheScreen();
});

test('yeni arama yazılırken önceki sonuçlar gizlenir', async () => {
  expect(screen.getByText('Sonuç: hepsi')).toBeOnTheScreen();

  await fireEvent.changeText(screen.getByLabelText('İlan ara'), 'mobil');

  expect(screen.queryByText('Sonuç: hepsi')).not.toBeOnTheScreen();
  expect(screen.getByText('İlanlar aranıyor')).toBeOnTheScreen();
});

test('arama ve şehir filtresi API isteğinde birlikte gönderilir', async () => {
  await fireEvent.changeText(screen.getByLabelText('İlan ara'), 'mobil');
  await wait(1000);
  await fireEvent.press(screen.getByRole('button', { name: 'İzmir' }));
  await wait(1000);

  const { searchParams } = requestedUrls[requestedUrls.length - 1];
  expect(searchParams.get('search')).toBe('mobil');
  expect(searchParams.get('city')).toBe('İzmir');
});
