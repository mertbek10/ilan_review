import { useState, type ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../theme';
import { compactProgress } from '../utils/compactMode';

const HEADER_HEIGHT = 56;

type Props = {
  title: string;
  /** Başlıkla birlikte gizlenen alan. */
  hideable?: ReactNode;
  /** Başlık gizlenince de en tepede kalan alan. */
  children?: ReactNode;
  onHeightChange: (height: number) => void;
};

/**
 * Listenin üstünde yüzen başlık. Aşağı kaydırınca yukarı kayar; yalnızca yeri değiştiği için
 * liste yeniden boyutlanmaz. Liste, başlığın altında kalmamak için üstten yüksekliği kadar boşluk bırakır.
 */
export function CollapsingHeader({ title, hideable, children, onHeightChange }: Props) {
  const { top } = useSafeAreaInsets();
  const [hideableHeight, setHideableHeight] = useState(0);
  const translateY = compactProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -(HEADER_HEIGHT + hideableHeight)],
  });
  // Yukarı kayan yazılar saat ve pil simgelerinin altında görünmesin diye solar.
  const opacity = compactProgress.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });

  return (
    <Animated.View
      onLayout={({ nativeEvent }) => onHeightChange(nativeEvent.layout.height)}
      style={[styles.container, { transform: [{ translateY }] }]}
    >
      <View style={[styles.header, { height: top + HEADER_HEIGHT, paddingTop: top }]}>
        <Animated.Text
          accessibilityRole="header"
          maxFontSizeMultiplier={1.4}
          style={[styles.title, { opacity }]}
        >
          {title}
        </Animated.Text>
      </View>
      {hideable && (
        <View
          onLayout={({ nativeEvent }) => setHideableHeight(nativeEvent.layout.height)}
          style={styles.hideable}
        >
          <Animated.View style={{ opacity }}>{hideable}</Animated.View>
        </View>
      )}
      {children && <View style={styles.toolbar}>{children}</View>}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1 },
  header: {
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  title: { fontSize: 20, fontWeight: '600', color: colors.text, textAlign: 'center' },
  hideable: { paddingTop: 12, backgroundColor: colors.background },
  toolbar: { paddingVertical: 12, backgroundColor: colors.background },
});
