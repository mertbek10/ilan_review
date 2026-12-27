import { useNavigation } from 'expo-router';
import type { BottomTabNavigationProp } from 'expo-router/tabs';
import { useEffect, useEffectEvent, useRef, type RefObject } from 'react';

const DOUBLE_PRESS_MS = 300;
const SCROLL_MS = 250;

type ScrollableList = { scrollToOffset: (params: { offset: number; animated: boolean }) => void };

/** Açık olan sekmenin düğmesine basınca liste yumuşakça başa döner; hızlıca iki kez basınca yenilenir de. */
export function useActiveTabPress(listRef: RefObject<ScrollableList | null>, refresh: () => void) {
  const navigation = useNavigation<BottomTabNavigationProp<Record<string, undefined>>>();
  const lastPressAt = useRef(0);
  const refreshTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const refreshList = useEffectEvent(refresh);

  useEffect(() => {
    const unsubscribe = navigation.addListener('tabPress', () => {
      // Başka sekmeden buraya geçiliyor: liste kaldığı yerde durur.
      if (!navigation.isFocused()) return;

      const isDoublePress = Date.now() - lastPressAt.current < DOUBLE_PRESS_MS;
      lastPressAt.current = isDoublePress ? 0 : Date.now();

      if (isDoublePress) {
        // Yenileme listeyi kısaltır; önce kaydırma bitsin ki liste zıplamasın.
        clearTimeout(refreshTimer.current);
        refreshTimer.current = setTimeout(() => refreshList(), SCROLL_MS);
      } else {
        listRef.current?.scrollToOffset({ offset: 0, animated: true });
      }
    });

    return () => {
      unsubscribe();
      clearTimeout(refreshTimer.current);
    };
  }, [navigation, listRef]);
}
