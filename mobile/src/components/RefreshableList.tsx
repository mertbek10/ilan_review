import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  StyleSheet,
  View,
  type FlatListProps,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import {
  GestureDetector,
  useNativeGesture,
  usePanGesture,
  useSimultaneousGestures,
} from 'react-native-gesture-handler';

import { colors } from '../theme';

/** Yenilenirken kartların üstünde açılan boşluk; bırakınca yenilenmesi için de en az bu kadar çekilmeli. */
const REFRESH_SPACE = 64;
const MAX_PULL = 120;
/** Liste parmağın yarısı kadar iner; çekerken hafif bir direnç hissi verir. */
const RESISTANCE = 0.5;
const START_DISTANCE = 10;

type Props<T> = Omit<FlatListProps<T>, 'onRefresh' | 'refreshing' | 'refreshControl'> & {
  listRef: RefObject<FlatList<T> | null>;
  /** Üstte yüzen başlığın kapladığı yer; yenileme simgesi bunun altında çıkar. */
  topSpace: number;
  isRefreshing: boolean;
  onRefresh: () => void;
};

function slideTo(value: Animated.Value, toValue: number) {
  Animated.timing(value, { toValue, duration: 200, useNativeDriver: true }).start();
}

/**
 * En üstteyken aşağı çekince kartların da indiği liste.
 * Android'in hazır yenilemesinde kartlar yerinde kalır, yalnızca simge iner.
 */
export function RefreshableList<T>({
  listRef,
  topSpace,
  isRefreshing,
  onRefresh,
  onScroll,
  ...listProps
}: Props<T>) {
  const [translateY] = useState(() => new Animated.Value(0));
  const [isPulling, setIsPulling] = useState(false);
  const scrollY = useRef(0);
  const pull = useRef(0);
  const canPull = useRef(false);

  useEffect(() => slideTo(translateY, isRefreshing ? REFRESH_SPACE : 0), [isRefreshing, translateY]);

  const pan = usePanGesture({
    testID: 'pull-to-refresh',
    runOnJS: true,
    disableReanimated: true,
    activeOffsetY: START_DISTANCE,
    failOffsetX: [-20, 20],
    onActivate: () => {
      pull.current = 0;
      canPull.current = scrollY.current <= 0 && !isRefreshing;
      // Çekerken liste kendi kendine kaymasın.
      if (canPull.current) setIsPulling(true);
    },
    onUpdate: ({ translationY }) => {
      if (!canPull.current) return;
      const distance = (translationY - START_DISTANCE) * RESISTANCE;
      pull.current = Math.min(Math.max(distance, 0), MAX_PULL);
      translateY.setValue(pull.current);
    },
    onFinalize: () => {
      if (!canPull.current) return;
      canPull.current = false;
      setIsPulling(false);
      if (pull.current >= REFRESH_SPACE) onRefresh();
      else slideTo(translateY, 0);
    },
  });
  // Listenin kendi kaydırması da çalışmaya devam etsin.
  const scroll = useNativeGesture({ disableReanimated: true });
  const gesture = useSimultaneousGestures(pan, scroll);

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    scrollY.current = event.nativeEvent.contentOffset.y;
    onScroll?.(event);
  }

  const spinnerOpacity = translateY.interpolate({
    inputRange: [0, REFRESH_SPACE],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.spinner, { top: topSpace, opacity: spinnerOpacity }]}>
        <ActivityIndicator
          accessibilityLabel="Yenileniyor"
          animating={isPulling || isRefreshing}
          size="large"
          color={colors.primary}
        />
      </Animated.View>
      <Animated.View style={[styles.container, { transform: [{ translateY }] }]}>
        <GestureDetector gesture={gesture}>
          <FlatList
            {...listProps}
            ref={listRef}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            scrollEnabled={!isPulling}
            overScrollMode="never"
          />
        </GestureDetector>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  spinner: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: REFRESH_SPACE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
