import { getJson } from './client';
import type { JobDetail, JobsPage } from './types';

const PAGE_SIZE = 20;

export type JobFilters = { search: string; city: string | null };

export function getJobs(filters: JobFilters, page: number, signal?: AbortSignal) {
  const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
  if (filters.search) params.set('search', filters.search);
  if (filters.city) params.set('city', filters.city);
  return getJson<JobsPage>(`/api/jobs?${params}`, signal);
}

export function getJob(id: number, signal?: AbortSignal) {
  return getJson<JobDetail>(`/api/jobs/${id}`, signal);
}

export function getCities(signal?: AbortSignal) {
  return getJson<string[]>('/api/cities', signal);
}
