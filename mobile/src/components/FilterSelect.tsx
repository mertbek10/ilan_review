import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Keyboard, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../theme';

/** `null`: bu filtre kullanılmıyor, yani "Tüm ..." seçili. */
type Value = string | null;

type Props = {
  title: string;
  allLabel: string;
  options: string[];
  selected: Value;
  onSelect: (value: Value) => void;
  /** Verilirse seçenekler yüklenememiş demektir; listede "tekrar dene" satırı çıkar. */
  onRetry?: () => void;
};

/** Seçili değeri gösteren düğme; basınca seçenekler ekranın altından açılır. */
export function FilterSelect({ title, allLabel, options, selected, onSelect, onRetry }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const { bottom } = useSafeAreaInsets();
  const isActive = selected !== null;

  function open() {
    Keyboard.dismiss();
    setIsOpen(true);
  }

  const close = () => setIsOpen(false);

  function choose(value: Value) {
    close();
    // Zaten seçili olana basmak bir şey değiştirmez; elle yazılmış arama da silinmez.
    if (value !== selected) onSelect(value);
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}: ${selected ?? allLabel}`}
        hitSlop={4}
        onPress={open}
        style={[styles.button, isActive && styles.buttonActive]}
      >
        <Text style={[styles.buttonText, isActive && styles.buttonTextActive]}>
          {selected ?? allLabel}
        </Text>
        <Ionicons
          name="chevron-down"
          size={16}
          color={isActive ? colors.surface : colors.textMuted}
        />
      </Pressable>

      <Modal
        visible={isOpen}
        transparent
        statusBarTranslucent
        navigationBarTranslucent
        animationType="fade"
        onRequestClose={close}
      >
        <View style={styles.overlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Kapat"
            onPress={close}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.sheet, { paddingBottom: 8 + bottom }]}>
            <Text accessibilityRole="header" style={styles.title}>
              {title}
            </Text>
            <ScrollView>
              {[null, ...options].map((value) => (
                <Pressable
                  key={value ?? allLabel}
                  accessibilityRole="button"
                  accessibilityState={{ selected: value === selected }}
                  onPress={() => choose(value)}
                  style={({ pressed }) => [styles.option, pressed && styles.pressed]}
                >
                  <Text style={[styles.optionText, value === selected && styles.optionSelected]}>
                    {value ?? allLabel}
                  </Text>
                  {value === selected && (
                    <Ionicons name="checkmark" size={20} color={colors.primary} />
                  )}
                </Pressable>
              ))}
              {onRetry && (
                <Pressable accessibilityRole="button" onPress={onRetry} style={styles.option}>
                  <Text style={styles.optionSelected}>Seçenekler yüklenemedi, tekrar dene</Text>
                </Pressable>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  buttonActive: { borderColor: colors.primary, backgroundColor: colors.primary },
  buttonText: { color: colors.text },
  buttonTextActive: { color: colors.surface, fontWeight: '600' },
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.overlay },
  sheet: {
    maxHeight: '75%',
    paddingTop: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    backgroundColor: colors.surface,
  },
  title: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
    paddingHorizontal: 16,
  },
  pressed: { opacity: 0.6 },
  optionText: { fontSize: 16, color: colors.text },
  optionSelected: { fontSize: 16, fontWeight: '600', color: colors.primary },
});
