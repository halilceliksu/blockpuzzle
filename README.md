# AURELIA — Meyve & Blok Bulmaca (Block Puzzle)

Aile dostu, 120 bölümlü, 4 mimari mozaik dünyalı, meyve ve renk toplamalı blok bulmaca oyunu (React 19 + TypeScript + Vite + Capacitor Android).

## Öne Çıkan Özellikler
- **120 El Yapımı 8×8 Bölüm & 4 Mimari Mozaik Dünya**: Şirin Ev (1–30), Deniz Feneri (31–60), Kale (61–90) ve Kraliyet Şatosu (91–120).
- **Çok Kolaydan Zora Akıcı İlerleme**: İlk bölümlerde 1–5 hamlede rahat ve keyifli başlangıç, dünyalar boyunca kademeli artan stratejik ustalık.
- **5 Meyve & Renk Hedefleri**: Çilek, Armut, Portakal, Ananas, Üzüm toplama + saf renk ve karma bölümler.
- **5 Oyun Modu**: Macera (120 Bölüm), Klasik Sonsuz, 9×9 Kare Modu, Günlük Takvim ve 2 Dakika Hız Modu.
- **Aile Dostu & İslami Değerlere Uygun**: Tamamen geometrik/botanik/mimari görsel dil, varsayılan olarak kapalı arka plan müziği, 6 dingin mat seramik tema ve Türkçe/İngilizce çift dil desteği.
- **Kapsamlı Doğrulama**: 5 test dosyasında 230 otomatik test ve 500 oyunluk Monte Carlo denge simülasyonu.

## Komutlar

```bash
npm install
npm run dev          # Geliştirme sunucusu (http://localhost:5173)
npm run typecheck    # TypeScript tip kontrolü
npm test             # 230 birim + 500-oyunluk denge testi
npm run build        # Üretim web derlemesi
npx cap sync android # Android web varlıklarını eşitle
```

## Android Release AAB Derleme

1. `android/keystore.properties` dosyasını yerel olarak oluşturun (`storeFile`, `storePassword`, `keyAlias`, `keyPassword`) — bu dosya ve `.jks` anahtar deposu `.gitignore` ile korunur.
2. Aşağıdaki komutla imzalı release AAB paketini üretin:

```powershell
npm run build
npx cap sync android
cd android
.\gradlew.bat bundleRelease
```

Çıktı: `android/app/build/outputs/bundle/release/app-release.aab` (kopya: `release/aurelia-block-puzzle-v1.0.1-release.aab`).

## Sürüm Notları
- [RELEASE_NOTES_v1.0.1.md](./RELEASE_NOTES_v1.0.1.md) (Güncel · `versionCode 2`)
- [RELEASE_NOTES_v1.0.0.md](./RELEASE_NOTES_v1.0.0.md) (`versionCode 1`)

## Geliştirme Yol Haritası Raporu
- [AURELIA_10_Ajan_Gelistirme_Raporu.pdf](./AURELIA_10_Ajan_Gelistirme_Raporu.pdf) — 10 uzman ajanın kapsamlı kod denetimi ve 30 görselli geliştirme raporu (10 sayfa)
