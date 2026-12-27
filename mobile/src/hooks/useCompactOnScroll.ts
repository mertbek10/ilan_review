import { useNavigation } from 'expo-router';
import { useEffect, useRef } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

import { setCompact } from '../utils/compactMode';

/** Parmak titremesi yön değişikliği sayılmasın. */
const MIN_MOVE = 8;

/**
 * Aşağı kaydırınca başlığı gizleyip alt çubuğu küçültür, yukarı kaydırınca geri getirir.
 * `topSpace`: listenin başlık için üstte bıraktığı boşluk.
 */
export function useCompactOnScroll(topSpace: number) {
  const navigation = useNavigation();
  const lastY = useRef(0);

  // Filtre değişince liste baştan kurulur; başlık da geri gelmeli.
  useEffect(() => () => setCompact(false), []);

  return function onScroll({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
    // Sekme değişince eski liste hızını kaybedene kadar kaymaya devam edebilir.
    if (!navigation.isFocused()) return;

    const { y } = nativeEvent.contentOffset;
    const move = y - lastY.current;
    if (Math.abs(move) < MIN_MOVE && y > 0) return;

    lastY.current = y;
    // Bu boşluk ekrandan çıkmadan gizlersek başlığın yeri boş görünür.
    setCompact(move > 0 && y > topSpace);
  };
}
