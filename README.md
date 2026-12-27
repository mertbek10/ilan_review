# İş İlanları

İş ilanlarını listeleyen, aratan ve favorilere eklemeyi sağlayan React Native (Expo) uygulaması. Mobil geliştirici stajı vaka çalışması olarak hazırlandı.

**Neler yapabiliyor?**

- İlanları kaydırdıkça yükler, en üstteyken kartları aşağı çekince yeniler
- Metinle arar ve şehre göre filtreler; ikisi birlikte çalışır
- Alan (Mobil, Backend…) ve seviye (Junior, Senior…) listelerinden seçerek arar
- Aşağı kaydırınca başlık ve arama kutusu gizlenir, filtreler tepede kalır, alt çubuk küçülür; yukarı kaydırınca hepsi geri gelir
- Açık sekmeye basınca liste başa döner, hızlıca iki kez basınca yenilenir
- İlan detayını gösterir, yayından kaldırılan ilanı açıkça belirtir
- Favorileri telefonda saklar; favoriler bağlantı yokken de görünür
- Yayından kaldırılan favoriyi işaretler, 7 gün sonra listeden kaldırır

Kararlar ve gerekçeleri: [KARARLAR.md](KARARLAR.md)

## Ekran kaydı

[Ekran kaydını izle](https://drive.google.com/file/d/1gEhI_aWZvwV7WpvwxFbSG7ndp8RUGDF7/view?usp=drive_link)

## Gerekenler

- Node.js 22.13+ veya 24.3+ (24 ile denendi)
- Android telefon ve [Expo Go](https://github.com/expo/expo-go-releases/releases/download/Expo-Go-58.0.7/Expo-Go-58.0.7.apk) (SDK 58)
- Telefon ve bilgisayar aynı Wi-Fi ağında olmalı

## Kurulum ve çalıştırma

Önce projeyi indir:

```bash
git clone https://github.com/mertbek10/ilan_review.git
cd ilan_review
```

Sonra `ilan_review` klasöründe iki ayrı terminal aç; API ve uygulama aynı anda çalışmalı.

**1. Örnek API**

```bash
cd api
node sunucu.js
```

**2. Uygulama**

```bash
cd mobile
npm install
npx expo start
```

Terminaldeki QR kodu Expo Go ile okut. API adresini elle yazmak gerekmez; uygulama, Expo'nun çalıştığı bilgisayarın adresini ve 3000 portunu kullanır.

### Bağlantı sorunu olursa

- Güvenlik duvarında Node.js'e yerel ağ izni ver.
- Adresi elle vermek için `mobile/.env.local` dosyası oluştur ve Expo'yu yeniden başlat:

  ```
  EXPO_PUBLIC_API_URL=http://192.168.1.10:3000
  ```

  Android emülatöründe adres `http://10.0.2.2:3000` olur.

### Hata ve kapanan ilan durumlarını denemek

API varsayılan ayarda yaklaşık her 10 istekten birinde hata verir. Bunu değiştirmek için API'yi durdurup `api` klasöründe şunlardan biriyle yeniden başlat:

```bash
node sunucu.js --hata=0     # hiç hata vermez
node sunucu.js --hata=100   # her istek hata verir
```

Bağlantı yok durumunu görmek için API'yi `Ctrl + C` ile durdurman yeterli.

Bir ilanı (örneğin 12 numaralı) yayından kaldırmak için API açıkken başka bir terminalde:

```bash
node -e "fetch('http://localhost:3000/api/jobs/12/close',{method:'POST'})"
```

API yeniden başlayınca kapatılan ilanlar tekrar açılır.

## Testler

```bash
cd mobile
npm test
npm run typecheck
```

Testler API veya telefon gerektirmez. Kontrol edilen davranışlar:

- Geç gelen eski arama cevabı, son aramanın sonucunu ezmez
- Yeni arama yazılırken önceki sonuçlar gizlenir
- Arama ve şehir filtresi API'ye birlikte gönderilir
- Alan ve seviye seçimi tek aramada birleşir, elle yazınca seçimler kalkar
- Favoriler uygulama kapanıp açılınca, bağlantı olmadan da görünür
- Çıkarılan favori geri gelmez
- Yayından kaldırılan favori etiketiyle listede kalır, 7 gün geçince kalkar
- Açık sekmeye bir kez basınca liste başa döner, iki kez basınca yenilenir; sekme değişince liste yerinde kalır
- Aşağı kaydırınca başlık gizlenir ve alt çubuk küçülür, yukarı kaydırınca eski haline döner
- En üstteyken yeterince çekince yenilenir; az çekince ya da liste ortasındayken yenilenmez
- Dolu liste yenilenemezse ilanlar kalır, bağlantı mesajı ve çalışan "Tekrar dene" düğmesi çıkar
- Kartta ilan tarihi "Bugün", "Dün", "3 gün önce" ya da tam tarih olarak yazar

## Proje yapısı

```
api/                 Verilen örnek API (değiştirilmedi)
mobile/src/
├── app/             Ekranlar (Expo Router: dosya yolu = ekran adresi)
├── components/      Ekranlarda kullanılan parçalar
├── hooks/           Ekranlara veri sağlayan kodlar
├── api/             İstekler, veri tipleri ve hata türleri
├── storage/         Telefonda saklanan favoriler
├── utils/           Tarih, maaş, hızlı arama ve hata mesajı yardımcıları
└── tests/           Otomatik testler
```

## Denenen platform

Android telefonda Expo Go ile denendi. iOS'ta denenmedi.
