import { act, renderHook } from '@testing-library/react-native';

import { useActiveTabPress } from '../hooks/useActiveTabPress';

let mockPressTab: () => void;
let mockIsFocused: boolean;
const mockNavigation = {
  isFocused: () => mockIsFocused,
  addListener: (_event: string, listener: () => void) => {
    mockPressTab = listener;
    return () => {};
  },
};
jest.mock('expo-router', () => ({ useNavigation: () => mockNavigation }));

const scrollToOffset = jest.fn();
const refresh = jest.fn();

beforeEach(async () => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  mockIsFocused = true;
  await renderHook(() => useActiveTabPress({ current: { scrollToOffset } }, refresh));
});

afterEach(() => jest.useRealTimers());

const wait = (ms: number) => act(() => jest.advanceTimersByTimeAsync(ms));

test('açık sekmeye bir kez basınca liste başa döner, yenilenmez', async () => {
  mockPressTab();
  await wait(1000);
  mockPressTab(); // Arada uzun süre var: bu da tek basış sayılır
  await wait(1000);

  expect(scrollToOffset).toHaveBeenCalledWith({ offset: 0, animated: true });
  expect(refresh).not.toHaveBeenCalled();
});

test('açık sekmeye hızlıca iki kez basınca liste başa döner ve yenilenir', async () => {
  mockPressTab();
  await wait(150);
  mockPressTab();
  await wait(1000);

  expect(scrollToOffset).toHaveBeenCalledTimes(1);
  expect(refresh).toHaveBeenCalledTimes(1);
});

test('başka sekmeden geçerken liste kaldığı yerde durur', async () => {
  mockIsFocused = false;
  mockPressTab();
  await wait(1000);

  expect(scrollToOffset).not.toHaveBeenCalled();
  expect(refresh).not.toHaveBeenCalled();
});
