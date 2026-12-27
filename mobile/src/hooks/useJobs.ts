import { useInfiniteQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { useMemo, useState } from 'react';

import { getJobs, type JobFilters } from '../api/jobs';
import type { JobSummary, JobsPage } from '../api/types';

/** Sayfaları tek listede birleştirir. Sayfalar arasında ilan kayarsa aynı ilan iki kez gelebilir; tekini tutar. */
function mergePages(pages: JobsPage[]): JobSummary[] {
  const jobsById = new Map(pages.flatMap((page) => page.items).map((job) => [job.id, job]));
  return [...jobsById.values()];
}

export function useJobs(filters: JobFilters) {
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const queryKey = ['jobs', filters];

  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) => getJobs(filters, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.page + 1 : undefined),
  });

  const pages = query.data?.pages;
  const jobs = useMemo(() => mergePages(pages ?? []), [pages]);

  function loadMore() {
    // Hata varsa kendiliğinden tekrar denemeyiz; kullanıcı "Tekrar dene"ye basar.
    if (query.hasNextPage && !query.isFetching && !query.isFetchNextPageError) {
      query.fetchNextPage();
    }
  }

  async function refresh() {
    setIsRefreshing(true);
    // Yalnızca ilk sayfayı bırakırız; yoksa o ana kadar yüklenen bütün sayfalar yeniden istenir.
    queryClient.setQueryData<InfiniteData<JobsPage, number>>(queryKey, (data) =>
      data && { pages: data.pages.slice(0, 1), pageParams: data.pageParams.slice(0, 1) },
    );
    await query.refetch();
    setIsRefreshing(false);
  }

  return {
    jobs,
    error: query.error,
    isLoading: query.isPending,
    isLoadingMore: query.isFetchingNextPage,
    isLoadMoreError: query.isFetchNextPageError,
    isRefreshing,
    loadMore,
    retryLoadMore: () => query.fetchNextPage(),
    refresh,
    retry: () => query.refetch(),
  };
}
