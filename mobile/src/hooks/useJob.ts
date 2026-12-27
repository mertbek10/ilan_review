import { useQuery } from '@tanstack/react-query';

import { getJob } from '../api/jobs';

export function useJob(id: number) {
  return useQuery({
    queryKey: ['job', id],
    queryFn: ({ signal }) => getJob(id, signal),
    // İlan her an kapanabilir; ekran her açıldığında güncel durumu sorarız.
    staleTime: 0,
  });
}
