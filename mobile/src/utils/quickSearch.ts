/** İlan başlıkları "Senior Mobil Geliştirici" gibi seviye + alan düzeninde; aramalar da bu sırayla kurulur. */
export const LEVELS = ['Stajyer', 'Junior', 'Mid', 'Senior'];
export const FIELDS = [
  'Mobil',
  'Frontend',
  'Backend',
  'Arayüz Tasarımcısı',
  'Test Uzmanı',
  'Veri Analisti',
  'İş Analisti',
  'Proje Yöneticisi',
  'Ürün Yöneticisi',
  'Sistem Yöneticisi',
];

export type QuickSearch = { level: string | null; field: string | null };

export function toSearchText({ level, field }: QuickSearch): string {
  return [level, field].filter(Boolean).join(' ');
}

/** Arama metni filtrelerle kurulabilecek bir metinse hangi seviye ve alanın seçili olduğunu bulur. */
export function parseSearchText(text: string): QuickSearch {
  for (const level of [null, ...LEVELS]) {
    for (const field of [null, ...FIELDS]) {
      if (toSearchText({ level, field }) === text.trim()) return { level, field };
    }
  }
  return { level: null, field: null };
}
