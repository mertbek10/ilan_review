import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { queryClient } from '../api/queryClient';
import type { JobDetail } from '../api/types';

export function renderWithQuery(element: ReactElement) {
  return render(
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView>{element}</GestureHandlerRootView>
    </QueryClientProvider>,
  );
}

export const sampleJob: JobDetail = {
  id: 5,
  title: 'Senior Mobil Geliştirici',
  company: 'Örnek Medya',
  city: 'Eskişehir',
  workType: 'Yarı zamanlı',
  postedAt: '2026-12-23',
  salaryRange: { min: 105000, max: 125000 },
  description: 'Örnek açıklama',
  requirements: ['Öğrenme isteği'],
};

export function jsonResponse(body: unknown, status = 200) {
  return { ok: status < 400, status, json: async () => body } as Response;
}
