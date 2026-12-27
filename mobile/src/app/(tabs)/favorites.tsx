import { FlatList, StyleSheet } from 'react-native';

import { JobCard } from '../../components/JobCard';
import { LoadingView } from '../../components/LoadingView';
import { StatusMessage } from '../../components/StatusMessage';
import { useFavorites } from '../../hooks/useFavorites';

/** Yalnızca telefondaki kayıtları gösterir, API'ye istek atmaz; bu yüzden bağlantı yokken de çalışır. */
export default function FavoritesScreen() {
  const { data: favorites, isError, refetch } = useFavorites();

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
    <FlatList
      data={favorites}
      keyExtractor={(job) => String(job.id)}
      renderItem={({ item }) => <JobCard job={item} />}
      contentContainerStyle={styles.content}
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
  content: { flexGrow: 1, gap: 12, padding: 16 },
});
