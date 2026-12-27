import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CityFilter } from '../../components/CityFilter';
import { JobList } from '../../components/JobList';
import { LoadingView } from '../../components/LoadingView';
import { SearchInput } from '../../components/SearchInput';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';

const SEARCH_DELAY_MS = 400;

export default function JobListScreen() {
  const [searchText, setSearchText] = useState('');
  const [city, setCity] = useState<string | null>(null);

  const typedSearch = searchText.trim();
  const search = useDebouncedValue(typedSearch, SEARCH_DELAY_MS);

  return (
    <View style={styles.container}>
      <SearchInput value={searchText} onChange={setSearchText} />
      <CityFilter selectedCity={city} onSelect={setCity} />
      {typedSearch !== search ? (
        // Kullanıcı hâlâ yazıyor: önceki aramanın sonucunu yeni aramanınmış gibi göstermeyiz.
        <LoadingView label="İlanlar aranıyor" />
      ) : (
        // key: filtre değişince liste sıfırdan kurulur ve en baştan başlar.
        <JobList key={`${search}|${city}`} filters={{ search, city }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: 12, paddingTop: 12 },
});
