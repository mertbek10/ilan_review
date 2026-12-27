import { useRef } from 'react';
import { StyleSheet, Text, View, type FlatList } from 'react-native';

import type { JobFilters } from '../api/jobs';
import type { JobSummary } from '../api/types';
import { useActiveTabPress } from '../hooks/useActiveTabPress';
import { useCompactOnScroll } from '../hooks/useCompactOnScroll';
import { useJobs } from '../hooks/useJobs';
import { colors } from '../theme';
import { getErrorMessage } from '../utils/errorMessage';
import { JobCard } from './JobCard';
import { ListFooter } from './ListFooter';
import { LoadingView } from './LoadingView';
import { RefreshableList } from './RefreshableList';
import { RetryButton } from './RetryButton';
import { StatusMessage } from './StatusMessage';
import { useTabBarSpace } from './TabBar';

type Props = {
  filters: JobFilters;
  /** Üstte yüzen başlığın kapladığı yer. */
  topSpace: number;
};

/** Verilen filtrelere uyan ilanları; yükleniyor, hata ve boş durumlarıyla birlikte gösterir. */
export function JobList({ filters, topSpace }: Props) {
  const list = useJobs(filters);
  const tabBarSpace = useTabBarSpace();
  const listRef = useRef<FlatList<JobSummary>>(null);
  const onScroll = useCompactOnScroll(topSpace);

  useActiveTabPress(listRef, list.refresh);

  if (list.isLoading) {
    return (
      <View style={[styles.message, { paddingTop: topSpace }]}>
        <LoadingView label="İlanlar yükleniyor" />
      </View>
    );
  }
  if (list.error && list.jobs.length === 0) {
    return (
      <View style={[styles.message, { paddingTop: topSpace }]}>
        <StatusMessage {...getErrorMessage(list.error)} onRetry={list.retry} />
      </View>
    );
  }

  const isRefreshError = list.error !== null && !list.isLoadMoreError;

  return (
    <RefreshableList
      listRef={listRef}
      topSpace={topSpace}
      data={list.jobs}
      keyExtractor={(job) => String(job.id)}
      renderItem={({ item }) => <JobCard job={item} />}
      contentContainerStyle={[styles.content, { paddingTop: topSpace, paddingBottom: tabBarSpace }]}
      onScroll={onScroll}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      onEndReached={list.loadMore}
      onRefresh={list.refresh}
      isRefreshing={list.isRefreshing}
      ListHeaderComponent={
        isRefreshError ? (
          <View style={styles.refreshError}>
            <Text style={styles.refreshErrorText}>
              {getErrorMessage(list.error).title}. Liste yenilenemedi, son yüklenen ilanları görüyorsun.
            </Text>
            <RetryButton onPress={list.refresh} />
          </View>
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
  message: { flex: 1 },
  content: { flexGrow: 1, gap: 12, paddingHorizontal: 16 },
  refreshError: { alignItems: 'center', gap: 8 },
  refreshErrorText: { color: colors.textMuted, textAlign: 'center' },
});
