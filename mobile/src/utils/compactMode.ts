import { Animated } from 'react-native';

const DURATION_MS = 200;

/** 0: başlık görünür, alt çubuk büyük. 1: başlık gizli, alt çubuk küçük. */
export const compactProgress = new Animated.Value(0);

let isCompact = false;

export function setCompact(next: boolean) {
  if (next === isCompact) return;
  isCompact = next;
  Animated.timing(compactProgress, {
    toValue: next ? 1 : 0,
    duration: DURATION_MS,
    useNativeDriver: true,
  }).start();
}
