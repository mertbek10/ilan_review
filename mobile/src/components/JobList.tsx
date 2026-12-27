import { FlatList, StyleSheet, Text } from 'react-native';

import type { JobFilters } from '../api/jobs';
import { useJobs } from '../hooks/useJobs';
import { colors } from '../theme';
import { getErrorMessage } from '../utils/errorMessage';
import { JobCard } from './JobCard';
import { ListFooter } from './ListFooter';
import { LoadingView } from './LoadingView';
import { StatusMessage } from './StatusMessage';

/** Verilen filtrelere uyan ilanları; yükleniyor, hata ve boş durumlarıyla birlikte gösterir. */
export function JobList({ filters }: { filters: JobFilters }) {
  const list = useJobs(filters);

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
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      onEndReached={list.loadMore}
      onRefresh={list.refresh}
      refreshing={list.isRefreshing}
      ListHeaderComponent={
        isRefreshError ? (
          <Text style={styles.refreshError}>Liste yenilenemedi. Son yüklenen ilanları görüyorsun.</Text>
        ) : undefined
      }
      ListEmptyComponent={
        <StatusMessage
          title="Uygun ilan bulunamadı"
          description="Farklı bir kelime ya da şehir deneyebilirsin."
        />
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
  content: { flexGrow: 1, gap: 12, paddingHorizontal: 16, paddingBottom: 16 },
  refreshError: { color: colors.textMuted, textAlign: 'center' },
});
