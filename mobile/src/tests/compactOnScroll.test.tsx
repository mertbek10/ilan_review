import { renderHook } from '@testing-library/react-native';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

import { useCompactOnScroll } from '../hooks/useCompactOnScroll';
import { setCompact } from '../utils/compactMode';

let mockIsFocused = true;
jest.mock('expo-router', () => ({ useNavigation: () => ({ isFocused: () => mockIsFocused }) }));
jest.mock('../utils/compactMode', () => ({
  ...jest.requireActual('../utils/compactMode'),
  setCompact: jest.fn(),
}));

async function renderScroll() {
  const { result } = await renderHook(() => useCompactOnScroll(100));
  return (y: number) =>
    result.current({ nativeEvent: { contentOffset: { x: 0, y } } } as NativeSyntheticEvent<NativeScrollEvent>);
}

beforeEach(() => {
  jest.clearAllMocks();
  mockIsFocused = true;
});

test('aşağı kaydırınca küçülür, yukarı kaydırınca eski haline döner', async () => {
  const scrollTo = await renderScroll();

  scrollTo(90); // Başlığın boşluğu hâlâ ekranda
  expect(setCompact).toHaveBeenLastCalledWith(false);
  scrollTo(200);
  expect(setCompact).toHaveBeenLastCalledWith(true);
  scrollTo(197); // Parmak titremesi
  expect(setCompact).toHaveBeenCalledTimes(2);
  scrollTo(150);
  expect(setCompact).toHaveBeenLastCalledWith(false);
});

test('ekranda olmayan liste kaymaya devam ederse küçültmez', async () => {
  const scrollTo = await renderScroll();
  mockIsFocused = false;

  scrollTo(500);

  expect(setCompact).not.toHaveBeenCalled();
});
