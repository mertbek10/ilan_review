import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CollapsingHeader } from '../../components/CollapsingHeader';
import { FilterBar } from '../../components/FilterBar';
import { JobList } from '../../components/JobList';
import { LoadingView } from '../../components/LoadingView';
import { SearchInput } from '../../components/SearchInput';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';

const SEARCH_DELAY_MS = 400;

export default function JobListScreen() {
  const [searchText, setSearchText] = useState('');
  const [city, setCity] = useState<string | null>(null);
  const [headerHeight, setHeaderHeight] = useState(0);

  const typedSearch = searchText.trim();
  const search = useDebouncedValue(typedSearch, SEARCH_DELAY_MS);

  return (
    <View style={styles.container}>
      <CollapsingHeader
        title="İlanlar"
        hideable={<SearchInput value={searchText} onChange={setSearchText} />}
        onHeightChange={setHeaderHeight}
      >
        <FilterBar
          city={city}
          onCityChange={setCity}
          searchText={searchText}
          onSearchChange={setSearchText}
        />
      </CollapsingHeader>
      {typedSearch !== search ? (
        // Kullanıcı hâlâ yazıyor: önceki aramanın sonucunu yeni aramanınmış gibi göstermeyiz.
        <View style={[styles.container, { paddingTop: headerHeight }]}>
          <LoadingView label="İlanlar aranıyor" />
        </View>
      ) : (
        // key: filtre değişince liste sıfırdan kurulur ve en baştan başlar.
        <JobList key={`${search}|${city}`} filters={{ search, city }} topSpace={headerHeight} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
