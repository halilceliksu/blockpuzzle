# Block Boom — Canlı Meyve, Renk & Gözlü Bombalı Blok Bulmaca

Aile dostu, **500 mimari mozaik dünyalı (15.000 bölüm)**, canlı düşünceli→gülümseyen meyve ve gözlü bomba karakterli, Block Blast! akıcılığında ve mekansal Ahşap-Seramik akustikli yeni nesil blok bulmaca oyunu (React 19 + TypeScript + Vite + Capacitor Android).

- **Paket Adı (Application ID)**: `com.blockboom.puzzle`
- **Sürüm**: `v1.4.0` (`versionCode 5`)

## Öne Çıkan Özellikler
- **500 Mimari Mozaik Dünya · 15.000 Bölüm & Canlı Diorama Ödülleri**: Şirin Ev (1–30 · rahat) korundu; Deniz Feneri (31–60) ve sonraki dünyalarda 3 dönüşümlü bölüm tipi (**Meyve Kurtarma**, **Renk Tamamlama** ve **2/3'ü Dolu Farklı Tonlu Başlangıç Taşlarını Temizle**) + **Ahşap & Seramik Atölyesi** dahil 25 yapı şablonu. Bir yapının 30/30 tuğlası tamamlandığında haritada bacadan duman, dönen fener ışığı, akan su veya dalgalanan kale flamalarıyla canlanır.
- **Canlı Renk Paletleri, Meyveye Özel Sırlı Çerçeveler & 2 Aşamalı Çiy/Cam Meyve Kabuğu**: OKLCH canlı seramik bloklar, meyveye özel 4 yüzlü sırlı çerçeveler, ferah 60–30–10 bölüm atmosferleri + güneşli bokeh, komboya duyarlı tahta çerçevesi, çok renkli konfeti şeritleri ve Deniz Feneri sonrası uyuyan 2 aşamalı şeker-cam meyve kubbeleri.
- **5 Saniyede Bir 8 Yöne Kaçan Süper Bomba — Patlatınca Anında Bölüm Zaferi**: Her bölümde tam 1 canlı gözlü bomba yer alır; 5 saniyede bir boş komşu karelerden birine zıplar ve satır/sütunuyla patlatıldığında tahtadaki tüm kareleri patlatıp o bölümü anında kazandırır.
- **Görünmez Akış Motoru (Sessiz DDA)**: Aynı bölümde üst üste takılmalarda sessizce hassas kurtarıcı parça, akıcı gidişatta L/T/2×2 kombo katalizörleri sunan görünmez dengeleme.
- **Block Blast! Akıcılığı & 3 Hamlelik Kombo Zinciri**:
  - **Renk-Senkronize Temizlik Önizlemesi**: Satır/sütun tamamlayacak konuma gelindiğinde şeritteki düz bloklar sürüklenen parçanın rengine bürünür.
  - **3 Hamlelik Bağışlayıcı Kombo Zinciri (`✦ ×N •••`)**: 3 hamle penceresinde süren tırmanan kombo zinciri, domino dalgalı 3D mini-küp patlamaları, çerçevesiz parlak kayan tebrik yazıları (`Süper! / Harika! / Muhteşem! / Efsane!`), elastik yerleşme/kaldırma fiziği ve alt-bas darbeli ses/titreşim tepkisi.
- **10 Canlı Karakter (Düşünceli → Gülümseyen & Net Kare Çerçeveli)**:
  - **5 Canlı Meyve**: Çilek, Armut, Portakal, Ananas ve Üzüm net kare çerçeveler içinde huzurlu ritimle 4–5 saniye düşünceli bakıp ardından tatlıca gülümser.
  - **Canlı Gözlü Bomba (5×5 Patlama) & Güç Taşları**: Gözlü bomba, `↔`/`↕` lazer okları, prizma (`✦`) ve altın `2×` taşları büyüyüp patlayarak geniş alanları temizler.
- **Mekansal Ahşap-Seramik Akustik Sentez**: Ahşap & Seramik Atölyesi dünyalarında ve her 4 bölümde bir devreye giren `glazed_ceramic` ses paketi, ±0.65 sütun stereo panlama, 38 ms avlu yansıması ve sıcak ceviz-seramik yüzey.
- **Sade Tek Tuşlu Ana Ekran & Uygulama İçi Güncelleme**: Sadece logo, tek büyük Oynat (`▶`) düğmesi, Ayarlar ve yalnızca yeni sürüm çıktığında görünen Google Play In-App Update (`Güncelle`) düğmesi (güncellenince otomatik kaybolur).
- **3'lü Belirgin 3D Destek Çubuğu & Akıllı Kurtarma Nabzı**: Döndür, Çekiç ve Karıştır; hamle tıkandığında tam gereken düğme nabız gibi büyüyüp küçülerek dikkat çeker.
- **5 Dil Desteği & Otomatik Cihaz Dili Tespiti (EN · DE · FR · AR RTL · TR)**: İlk açılışta sistem dili otomatik tespit edilir (desteklenmeyen dillerde varsayılan **İngilizce**). Arapça'da yerel **RTL** arayüz ve koordinatları koruyan **LTR** oyun tahtası, 500 mimari dünyanın tamamı ve Ayarlar'da tek dokunuşlu 5'li dil seçici.
- **Aile Dostu & İslami Değerlere Uygun**: Çevrimdışı çalışma, varsayılan kapalı arka plan müziği ve 6 dingin mat tema.
- **Kapsamlı Doğrulama**: 12 test dosyasında **279 otomatik test** ve 500 oyunluk Monte Carlo denge simülasyonu.

## Komutlar

```bash
npm install
npm run dev          # Geliştirme sunucusu (http://localhost:5173)
npm run typecheck    # TypeScript tip kontrolü
npm test             # 279 birim + 500-oyunluk denge testi
npm run build        # Üretim web derlemesi
npx cap sync android # Android web varlıklarını eşitle
```

## Android Release AAB Derleme

1. `android/keystore.properties` dosyasını yerel olarak oluşturun (`storeFile`, `storePassword`, `keyAlias`, `keyPassword`) — bu dosya ve `.jks` anahtar deposu `.gitignore` ile korunur.
2. İmzalı release AAB paketini üretin:

```powershell
npm run build
npx cap sync android
cd android
.\gradlew.bat bundleRelease
```

Çıktı: `android/app/build/outputs/bundle/release/app-release.aab` (kopya: `release/block-boom-v1.4.0-release.aab`).

## Sürüm Notları (Tüm 86 Resmi Google Play Locale'i)
- [RELEASE_NOTES_v1.4.0.md](./RELEASE_NOTES_v1.4.0.md) (`v1.4.0` · `versionCode 5` · Tüm 86 resmi Google Play Console locale'i için hazır `<locale>...</locale>` sürüm notları)
- [RELEASE_NOTES_v1.3.0.md](./RELEASE_NOTES_v1.3.0.md) (`v1.3.0` · `versionCode 4` arşivi)
- [RELEASE_NOTES_v1.2.0.md](./RELEASE_NOTES_v1.2.0.md) (`v1.2.0` · `versionCode 3` arşivi)
- [RELEASE_NOTES_v1.1.0.md](./RELEASE_NOTES_v1.1.0.md) (`v1.1.0` · `versionCode 2` arşivi)
- [RELEASE_NOTES_v1.0.0.md](./RELEASE_NOTES_v1.0.0.md) (`v1.0.0` · `versionCode 1` arşivi)

## Yasal Sayfalar & Sürüm Manifesti (`docs/` · GitHub Pages)
- **Genel Bakış**: [docs/index.html](./docs/index.html) → `https://halilceliksu.github.io/blockpuzzle/`
- **Gizlilik Politikası (Privacy Policy)**: [docs/privacy-policy.html](./docs/privacy-policy.html) → `https://halilceliksu.github.io/blockpuzzle/privacy-policy.html`
- **Kullanım Koşulları (Terms & Conditions)**: [docs/terms-and-conditions.html](./docs/terms-and-conditions.html) → `https://halilceliksu.github.io/blockpuzzle/terms-and-conditions.html`
- **Hesap ve Veri Silme (Delete Account)**: [docs/delete-account.html](./docs/delete-account.html) → `https://halilceliksu.github.io/blockpuzzle/delete-account.html`
- **Sürüm Manifesti**: [docs/version.json](./docs/version.json) → `https://halilceliksu.github.io/blockpuzzle/version.json`

## Geliştirme Yol Haritası Raporu
- [AURELIA_10_Ajan_Gelistirme_Raporu.pdf](./AURELIA_10_Ajan_Gelistirme_Raporu.pdf) — 10 uzman ajanın kapsamlı kod denetimi ve 30 görselli geliştirme raporu (10 sayfa)
