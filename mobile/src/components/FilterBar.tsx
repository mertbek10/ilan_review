import { ScrollView, StyleSheet } from 'react-native';

import { useCities } from '../hooks/useCities';
import { FIELDS, LEVELS, parseSearchText, toSearchText } from '../utils/quickSearch';
import { FilterSelect } from './FilterSelect';

type Props = {
  city: string | null;
  onCityChange: (city: string | null) => void;
  searchText: string;
  onSearchChange: (searchText: string) => void;
};

/**
 * Şehir, alan ve seviye filtreleri. API'de yalnızca şehir filtresi var; alan ve seviye
 * arama kutusunu doldurur, seçimlerini de oradan okur.
 */
export function FilterBar({ city, onCityChange, searchText, onSearchChange }: Props) {
  const { data: cities = [], isError, refetch } = useCities();
  const { level, field } = parseSearchText(searchText);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={styles.row}
      contentContainerStyle={styles.content}
    >
      <FilterSelect
        title="Şehir"
        allLabel="Tüm şehirler"
        options={cities}
        selected={city}
        onSelect={onCityChange}
        onRetry={isError ? () => refetch() : undefined}
      />
      <FilterSelect
        title="Alan"
        allLabel="Tüm alanlar"
        options={FIELDS}
        selected={field}
        onSelect={(value) => onSearchChange(toSearchText({ level, field: value }))}
      />
      <FilterSelect
        title="Seviye"
        allLabel="Tüm seviyeler"
        options={LEVELS}
        selected={level}
        onSelect={(value) => onSearchChange(toSearchText({ level: value, field }))}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // ScrollView normalde büyüyüp küçülür; burada hep içeriği kadar yer kaplamalı.
  row: { flexGrow: 0, flexShrink: 0 },
  content: { gap: 8, paddingHorizontal: 16 },
});
