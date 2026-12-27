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

**Karar:** Favori ilanın numarası, başlığı, şirketi, şehri, çalışma şekli, yayın tarihi ve maaş aralığı AsyncStorage'da duruyor. İlan kapandıysa bunu ilk gördüğümüz an da kaydediliyor. Açıklama, aranan nitelikler ve ilan listesi saklanmıyor.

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

Bu çözümü ek özellik olarak kodladım, ayrıntısı aşağıda.

## Ek özellik: Kapanan favorileri göstermek

**Karar:** Favoriler ekranı açılınca ya da aşağı çekilince her favorinin durumu API'ye soruluyor (`hooks/useCheckFavorites.ts`). Ekran açılışındaki kontrol arkada yapılıyor; yenileme simgesi yalnızca kullanıcı yenileyince çıkıyor. Kapanan ilan "Yayından kaldırıldı" yazısıyla kalıyor, kapandığını ilk gördüğümüz andan 7 gün sonraki ilk kontrolde listeden kalkıyor. API'ye ulaşılamazsa liste görünmeye devam ediyor ve üstte uyarı çıkıyor.

**Neden:** Bu olmadan Zeynep, kapanmış ilanı favorilerinde açık sanıyor ve ancak detayına girince öğreniyordu.

**Projeye kazandırdığı:** Favoriler listesi güncel durumu gösteriyor, ilanlar kullanıcıya haber vermeden kaybolmuyor. Yeni bir kütüphane eklemedim; detay ekranının isteğini kullandım.

**Alternatif:** Kapanan ilanı hemen silmek ya da kullanıcı çıkarana kadar tutmak.

**Bedeli:** API'de toplu durum sorgusu olmadığı için her favoriye ayrı istek gidiyor; yüzlerce favoride bu yavaş kalır. Sunucu hatası alınan ilanın eski durumu korunuyor ve bir sonraki kontrolde yeniden soruluyor.

## Ek özellik: Alan ve seviye filtresi

**Karar:** Arama kutusunun altında tek satırda üç düğme var: şehir, alan (Mobil, Backend…) ve seviye (Stajyer, Junior, Mid, Senior). Düğmeye basınca seçenekler alttan açılıyor, her birinden bir seçim yapılıyor. Alan ve seviye arama kutusunu dolduruyor: "Mobil" ve "Senior" seçilince "Senior Mobil" aranıyor.

**Neden:** API'de seviye veya alan filtresi yok, ama ilan başlıkları hep "Senior Mobil Geliştirici" düzeninde. Bu sayede filtreleme uygulamada değil, belgede istendiği gibi API'de yapılıyor. Seçenekler açılır listede olduğu için ekranda ilanlara daha çok yer kalıyor.

**Projeye kazandırdığı:** Sık yapılan aramalar yazmadan yapılıyor. Alan ve seviye için ayrı bir durum veya istek eklemedim; var olan aramayı kullanıyorlar.

**Alternatif:** Her filtre için yana kayan ayrı bir satır; tek dokunuşla seçilirdi ama üç satır yer kaplardı. Birden fazla seçim; API tek şehir ve tek arama metni kabul ettiği için her kombinasyona ayrı istek atmak ve sayfaları elle birleştirmek gerekirdi. Çalışma şekli ve maaş filtresi; API desteklemiyor, uygulamada filtrelesem yalnızca o ana kadar yüklenen ilanlara bakardım.

**Bedeli:** Alan veya seviye seçmek kutuya elle yazılmış metnin yerine geçiyor. Seçenekler kodda sabit; yeni bir alan açılırsa elle eklemek gerekir. Başlık düzeni değişirse seviye ve alan birlikte aranamaz.

## Ek özellik: Kaydırınca küçülen ekran ve çekerek yenileme

**Karar:** Aşağı kaydırınca başlık ve arama kutusu gizleniyor, filtreler tepede kalıyor, alt çubuk küçülüyor; yukarı kaydırınca hepsi geri geliyor. Açık sekmeye basınca liste başa dönüyor, hızlıca iki kez basınca yenileniyor. En üstteyken aşağı çekince kartlar da parmakla iniyor. İlanlar ve favoriler aynı kodu kullanıyor.

**Neden:** Başlık, arama, filtreler ve alt çubuk birlikte ekranın büyük bir kısmını kaplıyordu; ilan okurken yer açmak istedim. Expo Router'ın hazır başlığı ve çubuğu bu şekilde hareket etmediği için ikisini kendim çizdim. Android'in hazır yenilemesinde kartlar yerinde kalıyor, yalnızca simge iniyor.

**Projeye kazandırdığı:** Aynı anda daha çok ilan görünüyor. Uzun listede başa dönmek tek dokunuş, sekme değiştirince liste kaldığı yerde duruyor. Başlık listenin üstünde yüzdüğü için gizlenirken liste yeniden boyutlanmıyor ve zıplamıyor.

**Alternatif:** Hazır başlık, alt çubuk ve `RefreshControl`. Daha az kod olurdu ama bu davranışlar olmazdı.

**Bedeli:** Hazır gelen parçaların yerine bakımı bana ait kod var. Çekme hareketi için `react-native-gesture-handler` doğrudan bağımlılık oldu; Expo Router ile zaten kuruluyordu.

## Belgede olmayan durumlar

- **Para birimi:** API maaşın para birimini vermiyor, ₺ varsaydım.
- **İlan tarihi:** API yalnızca günü veriyor, saati vermiyor. Bu yüzden kartta "3 saat önce" yerine "Bugün" yazıyorum; son 7 gün "3 gün önce" gibi, daha eskisi tam tarihle görünüyor.
- **Eksik bilgi:** Detayda maaş veya nitelik yoksa alanı gizlemek yerine "Belirtilmemiş" yazıyorum; kullanıcı yüklenmediğini sanmasın.
