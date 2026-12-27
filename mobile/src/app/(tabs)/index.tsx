import { FlatList, StyleSheet, Text } from 'react-native';

import type { JobFilters } from '../../api/jobs';
import { JobCard } from '../../components/JobCard';
import { ListFooter } from '../../components/ListFooter';
import { LoadingView } from '../../components/LoadingView';
import { StatusMessage } from '../../components/StatusMessage';
import { useJobs } from '../../hooks/useJobs';
import { colors } from '../../theme';
import { getErrorMessage } from '../../utils/errorMessage';

const NO_FILTERS: JobFilters = { search: '', city: null };

export default function JobListScreen() {
  const list = useJobs(NO_FILTERS);

  if (list.isLoading) return <LoadingView label="İlanlar yükleniyor" />;
  if (list.error && list.jobs.length === 0) {
    return <StatusMessage {...getErrorMessage(list.error)} onRetry={list.retry} />;
  }

  const isRefreshError = list.error !== null && !list.isLoadMoreError;

  return (
    <FlatList
      data={list.jobs}
      keyExtractor={(job) => String(job.id)}
      renderItem={({ item }) => <JobCard job={item} />}
      contentContainerStyle={styles.content}
      onEndReached={list.loadMore}
      onRefresh={list.refresh}
      refreshing={list.isRefreshing}
      ListHeaderComponent={
        isRefreshError ? (
          <Text style={styles.refreshError}>Liste yenilenemedi. Son yüklenen ilanları görüyorsun.</Text>
        ) : undefined
      }
      ListEmptyComponent={
        <StatusMessage title="İlan bulunamadı" description="Şu anda gösterilecek ilan yok." />
      }
      ListFooterComponent={
        <ListFooter
          isLoading={list.isLoadingMore}
          isError={list.isLoadMoreError}
          onRetry={list.retryLoadMore}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, gap: 12, padding: 16 },
  refreshError: { color: colors.textMuted, textAlign: 'center' },
});
