import { formatRelativeDate } from '../utils/formatDate';

const now = new Date(2026, 11, 27, 0, 30); // 27 Aralık 2026, 00:30

test.each([
  ['2026-12-27', 'Bugün'],
  ['2026-12-26', 'Dün'],
  ['2026-12-25', '2 gün önce'],
  ['2026-12-20', '7 gün önce'],
  ['2026-12-19', '19 Aralık 2026'],
])('%s tarihli ilanda "%s" yazar', (postedAt, expected) => {
  expect(formatRelativeDate(postedAt, now)).toBe(expected);
});
