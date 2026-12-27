# Kararlar

## 1. Expo ve Expo Router, hedef Android

**Karar:** Uygulamayı Expo (SDK 58) ve TypeScript ile yazdım, ekran geçişleri için Expo Router kullandım. Yalnızca Android'i hedefledim.

**Neden:** Expo'yu önceki projelerimde kullandım. Kamera veya bildirim gibi özel bir native ihtiyaç yok; Expo Go ile Android derlemesi kurmadan gerçek telefonda deneyebildim. Üç ekranın (ilanlar, favoriler, detay) yolu dosya yapısından okunuyor: `jobs/[id].tsx`, API'deki `/api/jobs/12` ile aynı mantıkta.

**Alternatif:** React Native CLI ve React Navigation.

**Bedeli:** Denemek için Expo Go'nun SDK sürümü projeyle uyuşmalı. iOS'ta denemediğim için orada çalıştığını söyleyemem.

## 2. Sunucu verisi için TanStack Query

**Karar:** API'den gelen her veri TanStack Query ile yönetiliyor. Redux gibi ayrı bir durum yönetimi eklemedim; arama metni ve seçili şehir ilan ekranında `useState` ile duruyor.

**Neden:** Uygulamadaki durumun çoğu sunucu verisi. Sayfalama, istek iptali ve tekrar deneme hazır geliyor. Aşağı çekip yenileyince yalnızca ilk sayfayı istiyorum; yoksa kütüphane o ana kadar yüklenen bütün sayfaları yeniden ister.

**Alternatif:** `useEffect` ve `useState` ile elle yazmak.

**Bedeli:** Bir bağımlılık daha ve öğrenilmesi gereken önbellek kuralları var. Yenileme sırasında kullanıcı daha önce yüklediği alt sayfaları kaybeder.

## 3. Ekranda hep son aramanın sonucu

**Karar:** Yazma bitince 400 ms bekleyip istek atıyorum, eski isteği iptal ediyorum ve her arama + şehir sonucunu ayrı anahtarla saklıyorum. Kullanıcı yazarken önceki liste gizleniyor.

**Neden:** Örnek API 1-2 harfli aramalara 2,5 saniyede, diğerlerine en fazla 1 saniyede cevap veriyor. "mo" yazıp "mobil"e devam edince eski cevap sonra gelebilir. Bekleme yalnızca istek sayısını azaltır; yanlış sonucu asıl önleyen iptal ve ayrı anahtar.

**Alternatif:** Yalnızca bekleme kullanmak ya da yeni sonuç gelene kadar eski listeyi göstermek.

**Bedeli:** Her yeni aramada liste kısa süre kaybolup yükleniyor görünümü çıkıyor.

## 4. Hataları türüne göre ayırmak

**Karar:** İstekler tek yerden (`api/client.ts`) geçiyor ve dört hata türü var: bağlantı yok, sunucu hatası, ilan yayından kalkmış (410), ilan yok (404). Yalnızca sunucu hatası kendiliğinden en fazla 2 kez daha deneniyor.

**Neden:** API yaklaşık her 10 istekten birinde hata veriyor; sessiz tekrar sayesinde kullanıcı bunların çoğunu görmez. Bağlantı yoksa beklemeden söylemek, kapanmış ilanda ise hiç "Tekrar dene" göstermemek gerekiyor.

**Alternatif:** Bütün hatalarda aynı mesajı göstermek.

**Bedeli:** Sunucu gerçekten çöktüyse kullanıcı hata mesajını birkaç saniye geç görür.

## 5. Telefonda yalnızca favorilerin kart bilgisi saklanıyor

**Karar:** Favori ilanın numarası, başlığı, şirketi, şehri, çalışma şekli, yayın tarihi ve maaş aralığı AsyncStorage'da duruyor. Açıklama, aranan nitelikler ve ilan listesi saklanmıyor.

**Neden:** API'de kullanıcı girişi ve favori kaydı yok, bu yüzden favorilerin tek yeri telefon. Yalnızca numarayı saklasaydım bağlantı yokken listede gösterecek bilgi olmazdı.

**Alternatif:** Yalnızca numaraları saklayıp bilgileri API'den istemek ya da SQLite kullanmak. Küçük ve tek bir liste için SQLite fazla olurdu.

**Bedeli:** İlan sonradan değişirse favorilerde eski hali görünür. Uygulama silinirse favoriler de gider. Bağlantı yokken favori listesi açılır, ama daha önce açılmamış bir ilanın detayı açılmaz.

## Düşünme sorusu: Zeynep'in favorisi

### 1. Zeynep ne görmeli, neden?

**İnternet yokken:** Favorilerini görmeye devam etmeli. Üstte "Bağlantı yok. Bu ilanlardan bazıları yayından kalkmış olabilir, güncel durum için internete bağlan." gibi bir uyarı olmalı. Telefon ilanın kapandığını bilemez; kesin bilgi vermek yerine bilginin eski olabileceğini söylemek gerekir.

**İnternet varken:** İlan hemen silinmemeli, üzerinde "Yayından kaldırıldı" yazmalı. Favorilediği ilan birden kaybolursa Zeynep nedenini anlamaz ve uygulamada aramaya devam edebilir. Bir süre sonra, örneğin 7 günün ardından, ilan listeden kendiliğinden kalkabilir. İsterse daha önce kendisi de çıkarabilir.

### 2. Telefonda hangi bilgileri saklardım?

- İlanın kart bilgileri: bağlantı yokken listeyi göstermek için
- İlanın kapandığının görüldüğü tarih: "Yayından kaldırıldı" yazısını bağlantı yokken de göstermek ve 7 günü saymak için

**Şu anki durum:** Kart bilgileri saklanıyor ve favoriler bağlantı yokken görünüyor. Uyarı, "Yayından kaldırıldı" etiketi ve otomatik kaldırma henüz kodlanmadı; kapanan ilan favorilerde normal görünüyor, kapandığı detayına girince anlaşılıyor.

## Belgede olmayan durumlar

- **Para birimi:** API maaşın para birimini vermiyor, ₺ varsaydım.
- **Eksik bilgi:** Detayda maaş veya nitelik yoksa alanı gizlemek yerine "Belirtilmemiş" yazıyorum; kullanıcı yüklenmediğini sanmasın.
