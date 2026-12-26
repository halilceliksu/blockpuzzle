# Block Boom — Canlı Meyve, Renk & Gözlü Bombalı Blok Bulmaca

Aile dostu, 120 bölümlü, 4 mimari mozaik dünyalı, tüm meyveleri ve özel eşyaları çerçevesiz canlı karakterlerden oluşan yeni nesil blok bulmaca oyunu (React 19 + TypeScript + Vite + Capacitor Android).

- **Paket Adı (Application ID)**: `com.blockboom.puzzle`
- **Sürüm**: `v1.0.0` (`versionCode 1`)

## Öne Çıkan Özellikler
- **10 Çerçevesiz Canlı Karakter (5 Meyve + 5 Özel Eşya)**:
  - **5 Canlı Meyve/Mücevher**: Çilek, Armut, Portakal, Ananas ve Üzüm taşları kare arka plansız şekilde tek hücre içinde zıplar, gözleri sağa-sola bakar, 3 yüz ifadesi arasında döner, el sallar ve toplanırken büyüyüp parıltılarla üstteki hedef sayacına uçar (120 FPS GPU-önbellekli parça dokularıyla).
  - **Canlı Gözlü Bomba (5×5 Patlama)**: Her bölümde tahtada 1 veya 2 sevimli taçlı bomba karakteri bulunur; patlayınca büyüyerek ikişer sıra etrafını (5×5) tatlı çizgi bulutlar ve yıldızlarla temizler.
  - **Canlı `↔` / `↕` Oklar, Gökkuşağı Prizma (`✦`) & Altın `2×`**: Tüm özel güç taşları da çerçevesiz canlı karakter olarak hareket eder, büyüyüp patlayarak ikiz lazer, 8 ışınlı prizma veya altın `2×` çarpan efektiyle patlar.
- **120 El Yapımı 8×8 Bölüm & 4 Mimari Mozaik Dünya**: Şirin Ev (1–30 · ~15 hamle, çok rahat), Deniz Feneri (31–60 · 20–25 hamle, keyifli), Kale (61–90 · 20–25 hamle) ve Kraliyet Şatosu (91–120 · 20–25 hamle).
- **5 Oyun Modu**: Macera (120 Bölüm), Klasik Sonsuz, 9×9 Kare Modu, 365 Günlük Takvim ve 2 Dakika Hız Modu.
- **60–120 FPS Akıcı Android WebView Motoru**: Sıfır React yeniden render ile Direct-DOM sürükleme, yalnızca uygun boşluklarda görünen akıllı gölge önizlemesi, GPU önbellekli canlı meyve dokuları ve anında gizlenen alt tepsi taşı.
- **Aile Dostu & İslami Değerlere Uygun**: Varsayılan kapalı arka plan müziği, 6 dingin mat seramik tema ve Türkçe/İngilizce tam dil desteği.
- **Kapsamlı Doğrulama**: 5 test dosyasında **233 otomatik test** ve 500 oyunluk Monte Carlo denge simülasyonu.

## Komutlar

```bash
npm install
npm run dev          # Geliştirme sunucusu (http://localhost:5173)
npm run typecheck    # TypeScript tip kontrolü
npm test             # 233 birim + 500-oyunluk denge testi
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

Çıktı: `android/app/build/outputs/bundle/release/app-release.aab` (kopya: `release/block-boom-v1.0.0-release.aab`).

## Sürüm Notları (Tüm Google Play Locale'leri)
- [RELEASE_NOTES_v1.0.0.md](./RELEASE_NOTES_v1.0.0.md) (`v1.0.0` · `versionCode 1` · Tüm 86 resmi Google Play Console locale'i için hazır `<locale>...</locale>` sürüm notları ve mağaza metinleri)

## Yasal Sayfalar (`docs/` · GitHub Pages Hazır)
- **Genel Bakış**: [docs/index.html](./docs/index.html) → `https://halilceliksu.github.io/blockpuzzle/`
- **Gizlilik Politikası (Privacy Policy)**: [docs/privacy-policy.html](./docs/privacy-policy.html) → `https://halilceliksu.github.io/blockpuzzle/privacy-policy.html`
- **Kullanım Koşulları (Terms & Conditions)**: [docs/terms-and-conditions.html](./docs/terms-and-conditions.html) → `https://halilceliksu.github.io/blockpuzzle/terms-and-conditions.html`
- **Hesap ve Veri Silme (Delete Account)**: [docs/delete-account.html](./docs/delete-account.html) → `https://halilceliksu.github.io/blockpuzzle/delete-account.html`

## Geliştirme Yol Haritası Raporu
- [AURELIA_10_Ajan_Gelistirme_Raporu.pdf](./AURELIA_10_Ajan_Gelistirme_Raporu.pdf) — 10 uzman ajanın kapsamlı kod denetimi ve 30 görselli geliştirme raporu (10 sayfa)
