import { useQuery } from '@tanstack/react-query';

import { getCities } from '../api/jobs';

export function useCities() {
  return useQuery({
    queryKey: ['cities'],
    queryFn: ({ signal }) => getCities(signal),
    // Şehir listesi uygulama açıkken pratikte değişmez; bir kez istemek yeterli.
    staleTime: Infinity,
  });
}
