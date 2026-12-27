const DAY_MS = 24 * 60 * 60 * 1000;
const RECENT_DAYS = 7;

/** "2026-12-23" → "23 Aralık 2026". Saat dilimi günü kaydırmasın diye UTC kullanılır. */
export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** Son 7 gün için "Bugün", "Dün", "3 gün önce"; daha eskisi için tam tarih. API saat vermediği için gün sayılır. */
export function formatRelativeDate(isoDate: string, now = new Date()): string {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const daysAgo = (today - Date.parse(isoDate)) / DAY_MS;

  if (daysAgo === 0) return 'Bugün';
  if (daysAgo === 1) return 'Dün';
  if (daysAgo > 1 && daysAgo <= RECENT_DAYS) return `${daysAgo} gün önce`;
  return formatDate(isoDate);
}
