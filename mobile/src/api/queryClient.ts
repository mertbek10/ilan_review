import { QueryClient } from '@tanstack/react-query';

import { ApiError } from './client';

const MAX_RETRIES = 2;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      // Yalnızca geçici sunucu hataları sessizce tekrar denenir. Bağlantı yoksa kullanıcı
      // hemen haberdar olmalı; kapanmış ya da olmayan ilanı tekrar sormak ise sonucu değiştirmez.
      retry: (failureCount, error) =>
        error instanceof ApiError && error.kind === 'server' && failureCount < MAX_RETRIES,
    },
  },
});
