import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { useCities } from '../hooks/useCities';
import { colors } from '../theme';

/** `null`: şehir filtresi yok. */
type Props = { selectedCity: string | null; onSelect: (city: string | null) => void };

export function CityFilter({ selectedCity, onSelect }: Props) {
  const { data: cities = [], isError, refetch } = useCities();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      <Chip label="Tüm şehirler" isSelected={selectedCity === null} onPress={() => onSelect(null)} />
      {cities.map((city) => (
        <Chip
          key={city}
          label={city}
          isSelected={city === selectedCity}
          onPress={() => onSelect(city)}
        />
      ))}
      {isError && (
        <Chip label="Şehirler yüklenemedi, tekrar dene" isSelected={false} onPress={() => refetch()} />
      )}
    </ScrollView>
  );
}

type ChipProps = { label: string; isSelected: boolean; onPress: () => void };

function Chip({ label, isSelected, onPress }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      hitSlop={4}
      onPress={onPress}
      style={[styles.chip, isSelected && styles.chipSelected]}
    >
      <Text style={[styles.label, isSelected && styles.labelSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // ScrollView normalde büyüyüp küçülür; burada hep içeriği kadar yer kaplamalı.
  scroll: { flexGrow: 0, flexShrink: 0 },
  content: { gap: 8, paddingHorizontal: 16 },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipSelected: { borderColor: colors.primary, backgroundColor: colors.primary },
  label: { color: colors.text },
  labelSelected: { color: colors.surface, fontWeight: '600' },
});
