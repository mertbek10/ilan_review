import type { SalaryRange } from '../api/types';

export function formatSalary({ min, max }: SalaryRange): string {
  return `${min.toLocaleString('tr-TR')} – ${max.toLocaleString('tr-TR')} ₺`;
}
