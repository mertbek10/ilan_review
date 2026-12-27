// Test ortamında telefonun hafızası, ikon fontu, ekran boşlukları ve ekran geçişleri yoktur; yerlerine sahtelerini koyarız.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@expo/vector-icons/Ionicons', () => () => null);
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('expo-router', () => ({
  router: { push: jest.fn() },
  useNavigation: () => ({ isFocused: () => true, addListener: () => () => {} }),
  useFocusEffect: (effect) => require('react').useEffect(effect, [effect]),
}));
