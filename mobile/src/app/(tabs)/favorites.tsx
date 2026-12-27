import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { StyleSheet, Text, View, type FlatList } from 'react-native';

import { CollapsingHeader } from '../../components/CollapsingHeader';
import { JobCard } from '../../components/JobCard';
import { LoadingView } from '../../components/LoadingView';
import { RefreshableList } from '../../components/RefreshableList';
import { StatusMessage } from '../../components/StatusMessage';
import { useTabBarSpace } from '../../components/TabBar';
import { useActiveTabPress } from '../../hooks/useActiveTabPress';
import { useCheckFavorites } from '../../hooks/useCheckFavorites';
import { useCompactOnScroll } from '../../hooks/useCompactOnScroll';
import { useFavorites } from '../../hooks/useFavorites';
import type { FavoriteJob } from '../../storage/favorites';
import { colors } from '../../theme';

export default function FavoritesScreen() {
  const [headerHeight, setHeaderHeight] = useState(0);

  return (
    <View style={styles.container}>
      <CollapsingHeader title="Favoriler" onHeightChange={setHeaderHeight} />
      <FavoriteList topSpace={headerHeight} />
    </View>
  );
}

/** Liste telefondaki kayıttan gelir, bu yüzden bağlantı yokken de görünür. API yalnızca ilanların durumu için sorulur. */
function FavoriteList({ topSpace }: { topSpace: number }) {
  const { data: favorites, isError, refetch } = useFavorites();
  const { check, refresh, isRefreshing, isOffline } = useCheckFavorites();
  const tabBarSpace = useTabBarSpace();
  const listRef = useRef<FlatList<FavoriteJob>>(null);
  const onScroll = useCompactOnScroll(topSpace);

  useActiveTabPress(listRef, refresh);

  useFocusEffect(
    useCallback(() => {
      check();
    }, [check]),
  );

  if (isError) {
    return (
      <StatusMessage
        title="Favoriler okunamadı"
        description="Telefondaki kayıtlara ulaşılamadı."
        onRetry={() => refetch()}
      />
    );
  }
  if (!favorites) return <LoadingView label="Favoriler yükleniyor" />;

  return (
    <RefreshableList
      listRef={listRef}
      topSpace={topSpace}
      data={favorites}
      keyExtractor={(job) => String(job.id)}
      renderItem={({ item }) => <JobCard job={item} isClosed={item.closedAt !== undefined} />}
      contentContainerStyle={[styles.content, { paddingTop: topSpace + 16, paddingBottom: tabBarSpace }]}
      onScroll={onScroll}
      onRefresh={refresh}
      isRefreshing={isRefreshing}
      ListHeaderComponent={
        isOffline ? (
          <Text style={styles.offline}>
            Bağlantı yok. Bu ilanlardan bazıları yayından kalkmış olabilir. İnternete bağlanınca
            listeyi aşağı çekerek kontrol edebilirsin.
          </Text>
        ) : undefined
      }
      ListEmptyComponent={
        <StatusMessage
          title="Henüz favorin yok"
          description="Beğendiğin ilanlardaki kalbe dokunarak buraya ekleyebilirsin."
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flexGrow: 1, gap: 12, paddingHorizontal: 16 },
  offline: { fontSize: 14, lineHeight: 20, color: colors.textMuted },
});
