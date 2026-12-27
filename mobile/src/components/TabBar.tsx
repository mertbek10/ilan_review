import type { BottomTabBarProps } from 'expo-router/tabs';
import { useEffect } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../theme';
import { compactProgress, setCompact } from '../utils/compactMode';

const BAR_HEIGHT = 62;
const GAP = 12;
const COMPACT_SCALE = 0.72;
/** Küçülünce yazı kaybolur; ikon onun yerine doğru iner ve çubuk kadar küçülmez. */
const COMPACT_ICON = { translateY: 9, scale: 1.25 };

/** Çubuk listenin üstünde yüzer; son kart altında kalmasın diye listelerin altta bırakacağı boşluk. */
export function useTabBarSpace() {
  const { bottom } = useSafeAreaInsets();
  return bottom + GAP + BAR_HEIGHT + GAP;
}

/** Ekranın altında ortada duran, yuvarlak köşeli sekme çubuğu. */
export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const { bottom } = useSafeAreaInsets();
  const animate = (from: number, to: number) =>
    compactProgress.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
  const iconTransform = [
    { translateY: animate(0, COMPACT_ICON.translateY) },
    { scale: animate(1, COMPACT_ICON.scale) },
  ];

  // Sekme değişince yeni ekran her zaman büyük haliyle açılır.
  useEffect(() => setCompact(false), [state.index]);

  return (
    <View style={[styles.container, { bottom: bottom + GAP }]}>
      <Animated.View accessibilityRole="tablist" style={[styles.bar, { transform: [{ scale: animate(1, COMPACT_SCALE) }] }]}>
        {state.routes.map((route, index) => {
          const { title = route.name, tabBarIcon } = descriptors[route.key].options;
          const isActive = index === state.index;
          const color = isActive ? colors.primary : colors.textMuted;

          function onPress() {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isActive && !event.defaultPrevented) navigateToTab(route.key);
          }

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={title}
              accessibilityState={{ selected: isActive }}
              onPress={onPress}
              style={[styles.tab, isActive && styles.tabActive]}
            >
              <Animated.View style={{ transform: iconTransform }}>
                {tabBarIcon?.({ focused: isActive, color, size: 22 })}
              </Animated.View>
              {/* Çubuğun yüksekliği sabit; çok büyük yazı ayarında metin dışarı taşmasın. */}
              <Animated.Text
                maxFontSizeMultiplier={1.2}
                style={[styles.label, { color, opacity: animate(1, 0) }]}
              >
                {title}
              </Animated.Text>
            </Pressable>
          );
        })}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  // box-none: çubuğun iki yanındaki boşluğa dokununca alttaki liste çalışmaya devam eder.
  container: { position: 'absolute', left: 0, right: 0, alignItems: 'center', pointerEvents: 'box-none' },
  bar: {
    flexDirection: 'row',
    gap: 4,
    height: BAR_HEIGHT,
    padding: 5,
    borderRadius: BAR_HEIGHT / 2,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    transformOrigin: 'bottom',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
  },
  tab: {
    minWidth: 96,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: 12,
    borderRadius: 25,
  },
  tabActive: { backgroundColor: colors.primarySoft },
  label: { fontSize: 12, fontWeight: '600' },
});
