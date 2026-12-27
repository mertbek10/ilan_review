# İlerleme notları

## API bağlantısı (27 Aralık 2026)

### Ne yapıldı
- `mobile/src/api/config.ts`: API adresini Expo'nun bildirdiği bilgisayar adresinden alır. IP değişince kod değişmez.
- `mobile/src/api/client.ts`: Bütün istekler `getJson` içinden geçer. 10 sn zaman aşımı, istek iptali ve hata türleri burada.
- `mobile/src/api/jobs.ts`: İlan listesi, ilan detayı ve şehir istekleri.
- İlan listesi ekranı şimdilik yalnızca ilan sayısını veya hata türünü yazıyor.

### Hata türleri
| Tür | Ne zaman | Kullanıcıya mesaj |
|---|---|---|
| `network` | API'ye ulaşılamadı veya 10 sn cevap gelmedi | Bağlantını kontrol et |
| `server` | API hata döndü (ör. 500) | Tekrar dene |
| `closed` | 410, ilan kapandı | Yayından kaldırıldı |
| `notFound` | 404, ilan yok | İlan bulunamadı |

Neden ayırdık: Kullanıcının yapacağı şey farklı. `network` ve `server` için tekrar denemek işe yarar, `closed` ve `notFound` için yaramaz.

İptal edilen istek hata sayılmaz: Kullanıcı ekrandan çıktığında isteği biz iptal ediyoruz, hata mesajı göstermek yanlış olur.

### Otomatik deneme (bilgisayarda, gerçek `client.ts` ve örnek API ile)
- [x] Başarılı liste ve detay
- [x] `network`: API kapalı
- [x] `network`: 10 sn zaman aşımı
- [x] `server`: 500
- [x] `closed`: 410
- [x] `notFound`: 404
- [x] İptal edilen istek `ApiError` olmuyor
- [x] TypeScript kontrolü hatasız

### Telefonda deneme (Android, Expo Go)
- [x] Liste isteği: 499 ilan bulundu
- [ ] `network`: denendi, ekrandaki yazı net hatırlanmıyor, tekrar bakılacak
- [ ] `server`: denendi ama `500 ilan bulundu` göründü (başarılı cevap), tekrar denenecek
- [ ] `closed` (detay ekranı API'ye bağlanınca)
- [ ] `notFound` (detay ekranı API'ye bağlanınca)

### Bilinenler
- Dosyada 500 ilan var, telefonda 499 göründü. Kapatılan ilan listeye girmez; API yeniden başlayınca sayı 500'e döner.
- API varsayılan ayarda yaklaşık her 10 istekten 1'ine bilerek 500 döner.
- API 200 dönüp bozuk JSON gönderirse tür `network` oluyor. Örnek API bunu yapmıyor.

### Sonraki ekranlarda denenecekler
- Liste: "Tekrar dene" düğmesi, boş sonuç, sonraki sayfa yüklenirken hata, son sayfa
- Arama: 1-2 harfli aramalar 2,5 sn sürüyor; geç gelen eski cevap yeni sonucun üstüne yazmamalı
- Detay: maaşı (`salaryRange: null`) veya şartları (`requirements: []`) boş ilan

## Arama: eski cevap yenisini ezmesin

### Sorun
Örnek API 1-2 harfli aramalara bilerek 2,5 sn'de, diğerlerine 0,3-1 sn'de cevap verir (`api/sunucu.js`, `handle` içindeki `wait` satırı). "mo" yazıp "mobil"e devam edince "mobil"in cevabı önce, "mo"nun cevabı sonra gelebilir. Önlem alınmazsa eski sonuç ekrana yazılır (race condition).

### Önlemler ve yerleri
| Önlem | Dosya | Nerede |
|---|---|---|
| Bekleme (debounce, 400 ms) | `mobile/src/hooks/useDebouncedValue.ts` | `setTimeout` / `clearTimeout` |
| | `mobile/src/app/(tabs)/index.tsx` | `SEARCH_DELAY_MS`, `useDebouncedValue(...)` |
| İptal | `mobile/src/hooks/useJobs.ts` | `queryFn` içinde `signal`'in `getJobs`'a verilmesi |
| | `mobile/src/api/jobs.ts` → `client.ts` | `signal`'in `fetch`'e kadar taşınması |
| Ayrı kayıt | `mobile/src/hooks/useJobs.ts` | `queryKey = ['jobs', filters]` |
| Yazarken eski listeyi gizleme | `mobile/src/app/(tabs)/index.tsx` | `typedSearch !== search` kontrolü |
