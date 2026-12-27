# Block Boom — v1.3.0 (versionCode 4) · Google Play Store Release Notes (All 86 Official Locales)

- **App Name**: `Block Boom`
- **Application ID**: `com.blockboom.puzzle`
- **Version Name**: `1.3.0`
- **Version Code**: `4`
- **Android SDK**: `minSdk 26` · `compileSdk 37` · `targetSdk 37`
- **Release Bundle**: `release/block-boom-v1.3.0-release.aab` (`5.26 MB`, R8 minified & resource-shrunk)
- **Play Store App Icon**: `release/block-boom-play-store-icon-512.png` (`512×512` PNG)
- **SHA-256**: `95F7DA91F35A28FD0EA89E85E48B8DC8B7879DF81C9737AE349BEC390450B788`

---

## 1. What's New in v1.3.0 (Summary)

### Türkçe
- **5 Tam Dil Desteği & Otomatik Cihaz Dili Tespiti**:
  - **İngilizce (`en`)**, **Almanca (`de`)**, **Fransızca (`fr`)**, **Arapça (`ar`)** ve **Türkçe (`tr`)** tam desteği eklendi.
  - İlk açılışta cihaz/sistem dili otomatik tespit edilir; desteklenmeyen locale'lerde varsayılan olarak **İngilizce** açılır.
  - Ayarlar menüsüne kendi dil adlarıyla (`English`, `Deutsch`, `Français`, `العربية`, `Türkçe`) tek dokunuşlu 5'li dil seçici eklendi.
- **Yerel Arapça RTL & LTR Korumalı Oyun Tahtası**:
  - Arapça seçildiğinde tüm menüler, başlıklar, ayarlar ve harita kontrolleri sağdan sola (`dir="rtl"`) ve `Cairo` yazı tipiyle kusursuz akar; 8×8 oyun tahtası, parça tepsisi ve 30 tuğlalı yapı mozaiği ise `dir="ltr"` ile korunarak sürükleme/yerleştirme hassasiyeti %100 korunur.
- **500 Mimari Dünya (15.000 Bölüm) & 37 Blok Şekli Tam Çevrildi**:
  - Tüm 500 yapı adı (500/500 benzersiz), alt başlıklar, yapı görevleri, 6 atlas kategorisi, başarımlar, temalar, rütbeler ve oyun içi kombo çağrıları 5 dile tam uyarlandı.

### English
- **5 Full Languages & Automatic Device Locale Detection**:
  - Added full localization for **English (`en`)**, **German (`de`)**, **French (`fr`)**, **Arabic (`ar`)**, and **Turkish (`tr`)**.
  - Automatically detects the device language on launch and falls back cleanly to **English** for any unsupported locale.
  - Added a 1-tap 5-language picker with native labels right inside Settings.
- **Native Arabic RTL & Precision LTR-Isolated Board**:
  - Arabic switches UI chrome, headers, maps, and modals to right-to-left (`dir="rtl"`) with `Cairo` typography, while keeping the 8×8 game board, piece tray, dragged pieces, and 30-brick structure mosaics strictly `dir="ltr"` for exact touch physics.
- **All 500 Architectural Worlds (15,000 Levels) & 37 Shapes Localized**:
  - Every world name (500/500 unique per language), subtitle, caption, atlas category, achievement, theme, and floating combo callout is localized across all 5 languages.

---

## 2. Google Play Console — Ready-to-Paste Release Notes (All 86 Official Locales · Each ≤ 500 chars)

> Copy & paste this entire XML block directly into **Google Play Console → Production / Testing → Release notes**:

```xml
<tr-TR>
Block Boom v1.3.0 — 5 Dil Desteği, Arapça RTL & Otomatik Dil Tespiti!

• 5 Tam Dil Desteği: İngilizce, Almanca, Fransızca, Arapça ve Türkçe eklendi! İlk açılışta cihaz dili otomatik algılanır (desteklenmeyen dillerde varsayılan İngilizce).
• Yerel Arapça RTL & Hassas Tahta: Arapça arayüz sağdan sola (RTL) uyarlanırken oyun tahtası ve blok sürükleme hassasiyeti korundu.
• 500 Yapı (15.000 Bölüm) Tam Çevrildi + Ayarlar'da tek dokunuşlu 5'li dil seçici, kaçan süper bomba ve akıcı kombo hissi!
</tr-TR>
<en-US>
Block Boom v1.3.0 — 5 Languages, Native Arabic RTL & Auto-Detection!

• 5 Full Languages: Now playable in English, German, French, Arabic, and Turkish! Your device language is detected automatically (defaults to English for other locales).
• Native Arabic RTL & Precision Board: Smooth right-to-left Arabic menus with a rock-solid left-to-right game board & drag physics.
• All 500 Architectural Worlds (15,000 Levels) & 37 block shapes fully localized, plus 1-tap language switching in Settings!
</en-US>
<en-GB>
Block Boom v1.3.0 — 5 Languages, Native Arabic RTL & Auto-Detection!

• 5 Full Languages: Now playable in English, German, French, Arabic, and Turkish! Your device language is detected automatically (defaults to English for other locales).
• Native Arabic RTL & Precision Board: Smooth right-to-left Arabic menus with a rock-solid left-to-right game board & drag physics.
• All 500 Architectural Worlds (15,000 Levels) fully localised, plus 1-tap language switching in Settings!
</en-GB>
<en-AU>
Block Boom v1.3.0 — 5 Languages, Native Arabic RTL & Auto-Detection!

• 5 Full Languages: Play in English, German, French, Arabic, and Turkish with automatic device language detection (defaults to English).
• Native Arabic RTL: Right-to-left Arabic interface paired with a precision left-to-right board and tray.
• All 500 Worlds (15,000 Levels) fully localised, plus quick 1-tap switching in Settings and roaming mega-bomb gameplay!
</en-AU>
<en-CA>
Block Boom v1.3.0 — 5 Languages, Native Arabic RTL & Auto-Detection!

• 5 Full Languages: Play in English, German, French, Arabic, and Turkish with automatic device language detection (defaults to English).
• Native Arabic RTL: Right-to-left Arabic menus paired with a precision left-to-right board and tray.
• All 500 Worlds (15,000 Levels) fully localized, plus 1-tap switching in Settings and elusive roaming mega-bomb fun!
</en-CA>
<en-IN>
Block Boom v1.3.0 — 5 Languages, Native Arabic RTL & Auto-Detection!

• 5 Full Languages: Play in English, German, French, Arabic, and Turkish with automatic device language detection (defaults to English).
• Native Arabic RTL: Smooth right-to-left Arabic UI with a precision left-to-right puzzle board.
• All 500 Worlds (15,000 Levels) fully localised, plus instant 1-tap language picker in Settings!
</en-IN>
<en-SG>
Block Boom v1.3.0 — 5 Languages, Native Arabic RTL & Auto-Detection!

• 5 Full Languages: Play in English, German, French, Arabic, and Turkish with automatic device language detection (defaults to English).
• Native Arabic RTL: Smooth right-to-left Arabic UI with a precision left-to-right puzzle board.
• All 500 Worlds (15,000 Levels) fully localised, plus quick 1-tap language switching in Settings!
</en-SG>
<en-ZA>
Block Boom v1.3.0 — 5 Languages, Native Arabic RTL & Auto-Detection!

• 5 Full Languages: Play in English, German, French, Arabic, and Turkish with automatic device language detection (defaults to English).
• Native Arabic RTL: Smooth right-to-left Arabic UI with a precision left-to-right puzzle board.
• All 500 Worlds (15,000 Levels) fully localised, plus quick 1-tap language switching in Settings!
</en-ZA>
<ar>
Block Boom v1.3.0 — دعم 5 لغات، واجهة عربية RTL واكتشاف تلقائي للغة!

• 5 لغات كاملة: العربية، الإنجليزية، الألمانية، الفرنسية والتركية! يتم اكتشاف لغة جهازك تلقائياً (مع الإنجليزية كلغة افتراضية لبقية اللغات).
• تصميم عربي أصيل (RTL): قوائم وإعدادات عربية من اليمين لليسار مع لوحة لعب وصينية قطع بدقة عالية.
• ترجمة كاملة لـ 500 مَعلم (15,000 مستوى)، ومبدّل لغة بلمسة واحدة في الإعدادات مع القنبلة الذكية المتنقلة!
</ar>
<az-AZ>
Block Boom v1.3.0 — 5 Dil Dəstəyi, Ərəbcə RTL və Avtomatik Dil Təyini!

• 5 Tam Dil: İngilis, Alman, Fransız, Ərəb və Türk dilləri əlavə edildi! Cihaz dili avtomatik aşkarlanır (digər dillər üçün standart İngiliscə).
• Ərəbcə RTL interfeysi və dəqiq oyun lövhəsi tarazlığı.
• 500 memarlıq dünyası (15.000 səviyyə) tam tərcümə olundu, Ayarlarda 1 toxunuşlu dil seçicisi və qaçan super bomba!
</az-AZ>
<de-DE>
Block Boom v1.3.0 — 5 Sprachen, Arabisch-RTL & automatische Spracherkennung!

• 5 vollständige Sprachen: Jetzt auf Deutsch, Englisch, Französisch, Arabisch und Türkisch spielbar! Die Gerätesprache wird automatisch erkannt (sonst Englisch).
• Echtes Arabisch-RTL: Rechts-nach-links-Menüs bei präziser Spielfeld-Steuerung.
• Alle 500 Bauwerke (15.000 Level) komplett übersetzt plus 1-Tippen-Sprachauswahl in den Einstellungen und flinker Mega-Bombe!
</de-DE>
<fr-FR>
Block Boom v1.3.0 — 5 Langues, Arabe RTL & Détection Automatique !

• 5 langues complètes : Jouez en français, anglais, allemand, arabe et turc ! La langue de votre appareil est détectée automatiquement (anglais par défaut).
• Arabe RTL natif : Interface droite-à-gauche fluide avec plateau de jeu précis.
• Les 500 structures (15 000 niveaux) entièrement traduites, sélecteur 1 clic dans les Paramètres et méga-bombe mobile !
</fr-FR>
<fr-CA>
Block Boom v1.3.0 — 5 Langues, Arabe RTL & Détection Automatique !

• 5 langues complètes : Jouez en français, anglais, allemand, arabe et turc ! La langue de votre appareil est détectée automatiquement (anglais par défaut).
• Arabe RTL natif : Menus droite-à-gauche fluides avec plateau de jeu ultra précis.
• Les 500 structures (15 000 niveaux) entièrement traduites, changement rapide dans les Paramètres et méga-bombe agile !
</fr-CA>
<es-ES>
Block Boom v1.3.0 — ¡5 Idiomas, Árabe RTL y Detección Automática!

• 5 idiomas completos: inglés, alemán, francés, árabe y turco. Detecta el idioma del dispositivo automáticamente (inglés por defecto para otros idiomas).
• Árabe RTL nativo con tablero de juego de máxima precisión.
• ¡Los 500 mundos (15.000 niveles) traducidos, selector rápido en Ajustes y mega-bomba evasiva!
</es-ES>
<es-419>
Block Boom v1.3.0 — ¡5 Idiomas, Árabe RTL y Detección Automática!

• 5 idiomas completos: inglés, alemán, francés, árabe y turco. Detecta el idioma de tu dispositivo automáticamente (inglés por defecto para otros idiomas).
• Árabe RTL nativo con tablero de máxima precisión.
• ¡Los 500 mundos (15,000 niveles) traducidos, selector de idioma en Ajustes y mega-bomba móvil!
</es-419>
<es-US>
Block Boom v1.3.0 — ¡5 Idiomas, Árabe RTL y Detección Automática!

• 5 idiomas completos: inglés, alemán, francés, árabe y turco. Detecta el idioma de tu dispositivo automáticamente (inglés por defecto para otros idiomas).
• Árabe RTL nativo con tablero de máxima precisión.
• ¡Los 500 mundos (15,000 niveles) traducidos, selector rápido en Ajustes y mega-bomba móvil!
</es-US>
<it-IT>
Block Boom v1.3.0 — 5 Lingue, Arabo RTL e Rilevamento Automatico!

• 5 lingue complete: inglese, tedesco, francese, arabo e turco! Rileva automaticamente la lingua del dispositivo (inglese come predefinita per altre lingue).
• Interfaccia araba RTL nativa con plancia di gioco ad alta precisione.
• Tutti i 500 mondi (15.000 livelli) tradotti, cambio lingua in 1 tocco nelle Impostazioni e mega-bomba mobile!
</it-IT>
<pt-BR>
Block Boom v1.3.0 — 5 Idiomas, Árabe RTL e Detecção Automática!

• 5 idiomas completos: inglês, alemão, francês, árabe e turco! O idioma do dispositivo é detectado automaticamente (inglês por padrão para outros idiomas).
• Interface árabe RTL nativa com tabuleiro de alta precisão.
• Todos os 500 mundos (15.000 níveis) traduzidos, seletor rápido em Configurações e megabomba móvel!
</pt-BR>
<pt-PT>
Block Boom v1.3.0 — 5 Idiomas, Árabe RTL e Deteção Automática!

• 5 idiomas completos: inglês, alemão, francês, árabe e turco! O idioma do dispositivo é detetado automaticamente (inglês por predefinição para outros idiomas).
• Interface árabe RTL nativa com tabuleiro de precisão.
• Todos os 500 mundos (15 000 níveis) traduzidos, seletor rápido nas Definições e megabomba móvel!
</pt-PT>
<ru-RU>
Block Boom v1.3.0 — 5 языков, арабский RTL и автоопределение языка!

• 5 полных языков: английский, немецкий, французский, арабский и турецкий! Язык устройства определяется автоматически (для остальных языков — английский по умолчанию).
• Нативный арабский RTL-интерфейс и точное игровое поле.
• Переведены все 500 миров (15 000 уровней), переключение языка в 1 касание в Настройках и подвижная мега-бомба!
</ru-RU>
<id>
Block Boom v1.3.0 — 5 Bahasa, Arab RTL & Deteksi Otomatis!

• 5 Bahasa Lengkap: Inggris, Jerman, Prancis, Arab, dan Turki! Bahasa perangkat dideteksi otomatis (default Inggris untuk bahasa lain).
• Antarmuka Arab RTL yang rapi dengan papan permainan presisi tinggi.
• Seluruh 500 dunia (15.000 level) diterjemahkan, pemilih bahasa 1 ketuk di Pengaturan, dan mega-bom lincah!
</id>
<ms>
Block Boom v1.3.0 — 5 Bahasa, Arab RTL & Pengesanan Automatik!

• 5 Bahasa Penuh: Inggeris, Jerman, Perancis, Arab dan Turki! Bahasa peranti dikesan automatik (Inggeris sebagai lalai bagi bahasa lain).
• Antara muka Arab RTL asli dengan papan permainan tepat.
• Kesemua 500 dunia (15,000 tahap) diterjemah sepenuhnya, penukar bahasa 1 sentuh di Tetapan dan bom mega lincah!
</ms>
<ms-MY>
Block Boom v1.3.0 — 5 Bahasa, Arab RTL & Pengesanan Automatik!

• 5 Bahasa Penuh: Inggeris, Jerman, Perancis, Arab dan Turki! Bahasa peranti dikesan automatik (Inggeris sebagai lalai bagi bahasa lain).
• Antara muka Arab RTL asli dengan papan permainan tepat.
• Kesemua 500 dunia (15,000 tahap) diterjemah sepenuhnya, penukar bahasa pantas di Tetapan dan bom mega lincah!
</ms-MY>
<nl-NL>
Block Boom v1.3.0 — 5 Talen, Arabisch RTL & Automatische Detectie!

• 5 volledige talen: Engels, Duits, Frans, Arabisch en Turks! Je apparaattaal wordt automatisch herkend (standaard Engels voor andere talen).
• Natuurlijke Arabische RTL-interface met uiterst precies speelbord.
• Alle 500 bouwwerken (15.000 levels) vertaald, snelle taalkiezer in Instellingen en beweeglijke megabom!
</nl-NL>
<pl-PL>
Block Boom v1.3.0 — 5 języków, arabski RTL i automatyczne wykrywanie!

• 5 pełnych języków: angielski, niemiecki, francuski, arabski i turecki! Język urządzenia jest wykrywany automatycznie (domyślnie angielski dla innych).
• Natywny arabski interfejs RTL z precyzyjną planszą gry.
• Wszystkie 500 światów (15 000 poziomów) przetłumaczone, szybka zmiana języka w Ustawieniach i ruchoma megabomba!
</pl-PL>
<ja-JP>
Block Boom v1.3.0 — 5言語対応、アラビア語RTL＆自動言語検出！

• 5言語完全対応：英語・ドイツ語・フランス語・アラビア語・トルコ語に対応！端末の言語を自動検出し、未対応言語では英語がデフォルト設定されます。
• アラビア語ネイティブRTLと精密なパズル盤面を両立。
• 全500ワールド（15,000ステージ）を完全ローカライズ、設定から1タップで言語切替可能！
</ja-JP>
<ko-KR>
Block Boom v1.3.0 — 5개 언어 지원, 아랍어 RTL & 자동 언어 감지!

• 5개 언어 완전 지원: 영어, 독일어, 프랑스어, 아랍어, 터키어 지원! 기기 언어를 자동 감지하며 미지원 언어는 영어가 기본값으로 적용됩니다.
• 자연스러운 아랍어 RTL 메뉴와 정밀한 퍼즐 보드 유지.
• 500개 월드(15,000레벨) 전체 번역, 설정에서 원탭 언어 전환 및 움직이는 메가 폭탄!
</ko-KR>
<zh-CN>
Block Boom v1.3.0 — 新增5国语言、阿拉伯语RTL与自动语言检测！

• 支持5种完整语言：英语、德语、法语、阿拉伯语和土耳其语！自动检测设备语言，其他语言默认显示英语。
• 原生阿拉伯语RTL界面，同时保持精准流畅的棋盘操作。
• 500座建筑世界（15,000关）全面本地化，设置内一键切换语言！
</zh-CN>
<zh-TW>
Block Boom v1.3.0 — 新增5國語言、阿拉伯語RTL與自動語言偵測！

• 支援5種完整語言：英語、德語、法語、阿拉伯語與土耳其語！自動偵測裝置語言，其他語言預設顯示英語。
• 原生阿拉伯語RTL介面，同時維持精準流暢的棋盤手感。
• 500座建築世界（15,000關）全面在地化，設定內一鍵切換語言！
</zh-TW>
<zh-HK>
Block Boom v1.3.0 — 新增5國語言、阿拉伯語RTL與自動語言偵測！

• 支援5種完整語言：英語、德語、法語、阿拉伯語及土耳其語！自動偵測裝置語言，其他語言預設顯示英語。
• 原生阿拉伯語RTL介面，同時保持精準流暢的棋盤操作。
• 500座建築世界（15,000關）全面本地化，設定內一鍵切換語言！
</zh-HK>
<hi-IN>
Block Boom v1.3.0 — 5 भाषाएँ, अरबी RTL और ऑटो भाषा पहचान!

• 5 पूर्ण भाषाएँ: अंग्रेज़ी, जर्मन, फ़्रेंच, अरबी और तुर्की! डिवाइस की भाषा अपने आप पहचानी जाती है (अन्य भाषाओं के लिए डिफ़ॉल्ट अंग्रेज़ी)।
• स्मूद अरबी RTL मेन्यू के साथ सटीक पज़ल बोर्ड।
• सभी 500 दुनिया (15,000 लेवल) का पूरा अनुवाद और सेटिंग्स में 1-टैप भाषा चयन!
</hi-IN>
<ur>
Block Boom v1.3.0 — 5 زبانیں، عربی RTL اور خودکار زبان کی شناخت!

• 5 مکمل زبانیں: انگریزی، جرمن، فرانسیسی، عربی اور ترکی! ڈیوائس کی زبان خودکار طور پر پہچانی جاتی ہے (دیگر زبانوں کیلئے انگریزی بطور ڈیفالٹ)۔
• عربی RTL انٹرفیس کے ساتھ درست پزل بورڈ۔
• تمام 500 دنیائیں (15,000 لیولز) مکمل ترجمہ شدہ اور سیٹنگز میں فوری زبان کا انتخاب!
</ur>
<fa>
Block Boom v1.3.0 — پشتیبانی از ۵ زبان، عربی RTL و تشخیص خودکار زبان!

• ۵ زبان کامل: انگلیسی، آلمانی، فرانسوی، عربی و ترکی! زبان دستگاه به‌صورت خودکار تشخیص داده می‌شود (پیش‌فرض انگلیسی برای سایر زبان‌ها).
• رابط عربی RTL روان با صفحه بازی دقیق و استاندارد.
• ترجمه کامل ۵۰۰ دنیای معماری (۱۵٬۰۰۰ مرحله) و انتخاب زبان با یک لمس در تنظیمات!
</fa>
<fa-AE>
Block Boom v1.3.0 — پشتیبانی از ۵ زبان، عربی RTL و تشخیص خودکار!

• ۵ زبان کامل: انگلیسی، آلمانی، فرانسوی، عربی و ترکی! زبان دستگاه به‌طور خودکار شناسایی می‌شود (انگلیسی پیش‌فرض برای سایر زبان‌ها).
• رابط عربی RTL روان همراه با صفحه بازی دقیق.
• ترجمه کامل ۵۰۰ دنیای معماری (۱۵٬۰۰۰ مرحله) و تغییر سریع زبان در تنظیمات!
</fa-AE>
<fa-AF>
Block Boom v1.3.0 — پشتیبانی از ۵ زبان، عربی RTL و تشخیص خودکار!

• ۵ زبان کامل: انگلیسی، آلمانی، فرانسوی، عربی و ترکی! زبان دستگاه خودکار تشخیص می‌شود (برای سایر زبان‌ها انگلیسی پیش‌فرض است).
• رابط عربی RTL روان همراه با صفحه بازی دقیق.
• ترجمه کامل ۵۰۰ دنیای معماری (۱۵٬۰۰۰ مرحله) و تغییر سریع زبان در تنظیمات!
</fa-AF>
<fa-IR>
Block Boom v1.3.0 — پشتیبانی از ۵ زبان، عربی RTL و تشخیص خودکار!

• ۵ زبان کامل: انگلیسی، آلمانی، فرانسوی، عربی و ترکی! زبان دستگاه خودکار تشخیص داده می‌شود (پیش‌فرض انگلیسی برای سایر زبان‌ها).
• رابط عربی RTL روان همراه با صفحه بازی دقیق.
• ترجمه کامل ۵۰۰ دنیای معماری (۱۵٬۰۰۰ مرحله) و تغییر یک‌لمسی زبان در تنظیمات!
</fa-IR>
<kk>
Block Boom v1.3.0 — 5 тіл, араб RTL және тілді автоматты анықтау!

• 5 толық тіл: ағылшын, неміс, француз, араб және түрік! Құрылғы тілі автоматты анықталады (қолдау жоқ тілдерде әдепкі — ағылшын).
• Нақты ойын тақтасымен үйлескен арабша RTL интерфейсі.
• Барлық 500 әлем (15 000 деңгей) толық аударылды және Баптауларда 1 рет басып тіл ауыстыру!
</kk>
<ky-KG>
Block Boom v1.3.0 — 5 тил, араб RTL жана тилди автоматтык аныктоо!

• 5 толук тил: англис, немис, француз, араб жана түрк! Түзмөк тили автоматтык табылат (башка тилдерде демейки англисче).
• Арабча RTL меню жана так оюн тактасы.
• Бардык 500 дүйнө (15 000 деңгээл) которулду жана Жөндөөлөрдө тез тил алмаштыруу!
</ky-KG>
<vi>
Block Boom v1.3.0 — 5 Ngôn Ngữ, RTL Tiếng Ả Rập & Tự Động Nhận Diện!

• 5 ngôn ngữ đầy đủ: Anh, Đức, Pháp, Ả Rập và Thổ Nhĩ Kỳ! Tự động nhận diện ngôn ngữ thiết bị (mặc định tiếng Anh cho ngôn ngữ khác).
• Giao diện tiếng Ả Rập RTL chuẩn mực cùng bàn chơi chính xác.
• Dịch trọn bộ 500 thế giới (15.000 màn), đổi ngôn ngữ 1 chạm trong Cài đặt và siêu bom di động!
</vi>
<th>
Block Boom v1.3.0 — รองรับ 5 ภาษา อาหรับ RTL และตรวจจับภาษาอัตโนมัติ!

• รองรับเต็มรูปแบบ 5 ภาษา: อังกฤษ เยอรมัน ฝรั่งเศส อาหรับ และตุรกี ตรวจจับภาษาเครื่องอัตโนมัติ (ภาษาอื่นใช้ภาษาอังกฤษเป็นค่าเริ่มต้น)
• อินเทอร์เฟซอาหรับ RTL ลื่นไหล พร้อมกระดานเล่นที่แม่นยำ
• แปลครบ 500 โลก (15,000 ด่าน) พร้อมปุ่มเปลี่ยนภาษาในตั้งค่า!
</th>
<uk>
Block Boom v1.3.0 — 5 мов, арабський RTL і автовизначення мови!

• 5 повних мов: англійська, німецька, французька, арабська та турецька! Мова пристрою визначається автоматично (для інших — англійська за замовчуванням).
• Нативний арабський RTL-інтерфейс із точним ігровим полем.
• Перекладено всі 500 світів (15 000 рівнів), зміна мови в 1 дотик у Налаштуваннях і рухлива мега-бомба!
</uk>
<ro>
Block Boom v1.3.0 — 5 limbi, arabă RTL și detectare automată!

• 5 limbi complete: engleză, germană, franceză, arabă și turcă! Limba dispozitivului este detectată automat (engleză implicit pentru alte limbi).
• Interfață arabă RTL nativă cu tablă de joc de precizie.
• Toate cele 500 de lumi (15.000 niveluri) traduse, schimbare rapidă din Setări și mega-bombă mobilă!
</ro>
<rm>
Block Boom v1.3.0 — 5 linguas, arab RTL e renconuschientscha automatica!

• 5 linguas cumplettas: englais, tudestg, franzos, arab e tirc! La lingua dal sistem vegn renconuschida automaticamain (englais sco standard).
• Interfatscha araba RTL natiraivla cun tavla da gieu precisa.
• Tut ils 500 munds (15'000 nivels) translatads ed elecziun rapida en ils Parameters!
</rm>
<sv-SE>
Block Boom v1.3.0 — 5 språk, arabisk RTL & automatisk språkdetektering!

• 5 kompletta språk: engelska, tyska, franska, arabiska och turkiska! Enhetens språk känns igen automatiskt (engelska som standard för övriga språk).
• Äkta arabiskt RTL-gränssnitt med exakt spelbräde.
• Alla 500 världar (15 000 banor) helt översatta plus snabbt språkval i Inställningar!
</sv-SE>
<no-NO>
Block Boom v1.3.0 — 5 språk, arabisk RTL og automatisk språkgjenkjenning!

• 5 komplette språk: engelsk, tysk, fransk, arabisk og tyrkisk! Enhetsspråket oppdages automatisk (engelsk som standard for andre språk).
• Ekte arabisk RTL-grensesnitt med presist spillbrett.
• Alle 500 verdener (15 000 nivåer) fullt oversatt pluss raskt språkvalg i Innstillinger!
</no-NO>
<da-DK>
Block Boom v1.3.0 — 5 sprog, arabisk RTL og automatisk sproggenkendelse!

• 5 komplette sprog: engelsk, tysk, fransk, arabisk og tyrkisk! Enhedens sprog genkendes automatisk (engelsk som standard for andre sprog).
• Ægte arabisk RTL-brugerflade med præcist spillebræt.
• Alle 500 verdener (15.000 baner) oversat plus hurtigt sprogvalg i Indstillinger!
</da-DK>
<fi-FI>
Block Boom v1.3.0 — 5 kieltä, arabian RTL ja automaattinen tunnistus!

• 5 täyttä kieltä: englanti, saksa, ranska, arabia ja turkki! Laitteen kieli tunnistetaan automaattisesti (oletuksena englanti muille kielille).
• Aito arabiankielinen RTL-käyttöliittymä ja tarkka pelilauta.
• Kaikki 500 maailmaa (15 000 tasoa) käännetty sekä nopea kielivalitsin Asetuksissa!
</fi-FI>
<cs-CZ>
Block Boom v1.3.0 — 5 jazyků, arabské RTL a automatická detekce!

• 5 plných jazyků: angličtina, němčina, francouzština, arabština a turečtina! Jazyk zařízení se rozpozná automaticky (jinak výchozí angličtina).
• Nativní arabské RTL rozhraní s přesnou herní deskou.
• Přeloženo všech 500 světů (15 000 úrovní) a rychlá volba jazyka v Nastavení!
</cs-CZ>
<sk>
Block Boom v1.3.0 — 5 jazykov, arabské RTL a automatická detekcia!

• 5 plných jazykov: angličtina, nemčina, francúzština, arabčina a turečtina! Jazyk zariadenia sa rozpozná automaticky (inak predvolená angličtina).
• Natívne arabské RTL rozhranie s presnou hracou plochou.
• Preložených všetkých 500 svetov (15 000 úrovní) a rýchla zmena jazyka v Nastaveniach!
</sk>
<hu-HU>
Block Boom v1.3.0 — 5 nyelv, arab RTL és automatikus nyelvfelismerés!

• 5 teljes nyelv: angol, német, francia, arab és török! A készülék nyelve automatikusan felismerésre kerül (egyéb nyelveknél alapértelmezett angol).
• Natív arab RTL felület precíz játéktáblával.
• Mind az 500 világ (15 000 pálya) lefordítva, gyors nyelvválasztó a Beállításokban!
</hu-HU>
<el-GR>
Block Boom v1.3.0 — 5 Γλώσσες, Αραβικά RTL & Αυτόματη Ανίχνευση!

• 5 πλήρεις γλώσσες: Αγγλικά, Γερμανικά, Γαλλικά, Αραβικά και Τουρκικά! Η γλώσσα συσκευής εντοπίζεται αυτόματα (προεπιλογή Αγγλικά για άλλες γλώσσες).
• Αυθεντικό αραβικό RTL με ταμπλό υψηλής ακρίβειας.
• Και οι 500 κόσμοι (15.000 επίπεδα) μεταφρασμένοι + γρήγορη αλλαγή γλώσσας στις Ρυθμίσεις!
</el-GR>
<bg>
Block Boom v1.3.0 — 5 езика, арабски RTL и автоматично разпознаване!

• 5 пълни езика: английски, немски, френски, арабски и турски! Езикът на устройството се засича автоматично (английски по подразбиране за други).
• Истински арабски RTL интерфейс с прецизна игрална дъска.
• Всички 500 свята (15 000 нива) са преведени + бърз избор на език в Настройки!
</bg>
<hr>
Block Boom v1.3.0 — 5 jezika, arapski RTL i automatsko prepoznavanje!

• 5 potpunih jezika: engleski, njemački, francuski, arapski i turski! Jezik uređaja prepoznaje se automatski (engleski zadano za ostale).
• Izvorno arapsko RTL sučelje s preciznom pločom za igru.
• Svih 500 svjetova (15.000 razina) prevedeno + brzi odabir jezika u Postavkama!
</hr>
<sr>
Block Boom v1.3.0 — 5 језика, арапски RTL и аутоматско препознавање!

• 5 потпуних језика: енглески, немачки, француски, арапски и турски! Језик уређаја се аутоматски препознаје (подразумевано енглески за остале).
• Изворни арапски RTL интерфејс са прецизном таблом за игру.
• Свих 500 светова (15.000 нивоа) преведено + брз избор језика у Подешавањима!
</sr>
<sl>
Block Boom v1.3.0 — 5 jezikov, arabski RTL in samodejno zaznavanje!

• 5 polnih jezikov: angleščina, nemščina, francoščina, arabščina in turščina! Jezik naprave se zazna samodejno (privzeto angleščina za druge).
• Pravi arabski RTL vmesnik z natančno igralno ploščo.
• Vseh 500 svetov (15.000 stopenj) prevedenih + hitra izbira jezika v Nastavitvah!
</sl>
<et>
Block Boom v1.3.0 — 5 keelt, araabia RTL ja automaatne keeletuvastus!

• 5 täiskeelt: inglise, saksa, prantsuse, araabia ja türgi! Seadme keel tuvastatakse automaatselt (teiste puhul vaikimisi inglise keel).
• Loomulik araabia RTL-liides ja täpne mängulaud.
• Kõik 500 maailma (15 000 taset) tõlgitud ning kiire keelevalik Seadetes!
</et>
<lv>
Block Boom v1.3.0 — 5 valodas, arābu RTL un automātiska noteikšana!

• 5 pilnas valodas: angļu, vācu, franču, arābu un turku! Ierīces valoda tiek noteikta automātiski (citām pēc noklusējuma angļu).
• Dabiska arābu RTL saskarne ar precīzu spēles laukumu.
• Visas 500 pasaules (15 000 līmeņi) iztulkotas + ātra valodas maiņa Iestatījumos!
</lv>
<lt>
Block Boom v1.3.0 — 5 kalbos, arabų RTL ir automatinis aptikimas!

• 5 visos kalbos: anglų, vokiečių, prancūzų, arabų ir turkų! Įrenginio kalba aptinkama automatiškai (kitoms — numatytoji anglų).
• Natūrali arabų RTL sąsaja su tikslia žaidimo lenta.
• Išversti visi 500 pasaulių (15 000 lygių) ir greitas kalbos pasirinkimas Nustatymuose!
</lt>
<ca>
Block Boom v1.3.0 — 5 idiomes, àrab RTL i detecció automàtica!

• 5 idiomes complets: anglès, alemany, francès, àrab i turc! Detecta l’idioma del dispositiu automàticament (anglès per defecte per a la resta).
• Interfície àrab RTL nativa amb tauler de joc precís.
• Tots els 500 mons (15.000 nivells) traduïts i selector ràpid a Configuració!
</ca>
<eu-ES>
Block Boom v1.3.0 — 5 hizkuntza, arabiera RTL eta detekzio automatikoa!

• 5 hizkuntza oso: ingelesa, alemana, frantsesa, arabiera eta turkiera! Gailuaren hizkuntza automatikoki hautematen da (besteetan ingelesa lehenetsita).
• Arabierazko RTL interfazea eta joko-taula zehatza.
• 500 mundu guztiak (15.000 maila) itzulita eta hizkuntza-hautatzailea Ezarpenetan!
</eu-ES>
<gl-ES>
Block Boom v1.3.0 — 5 idiomas, árabe RTL e detección automática!

• 5 idiomas completos: inglés, alemán, francés, árabe e turco! Detecta o idioma do dispositivo automaticamente (inglés por defecto para o resto).
• Interface árabe RTL nativa con taboleiro de precisión.
• Os 500 mundos (15.000 niveis) traducidos e selector rápido en Axustes!
</gl-ES>
<fil>
Block Boom v1.3.0 — 5 Wika, Arabic RTL at Auto-Detection!

• 5 Kumpletong Wika: English, German, French, Arabic, at Turkish! Awtomatikong nakikilala ang wika ng device (English ang default para sa ibang wika).
• Maayos na Arabic RTL interface na may eksaktong puzzle board.
• Lahat ng 500 mundo (15,000 level) isinalin at may 1-tap na pagpalit ng wika sa Settings!
</fil>
<sw>
Block Boom v1.3.0 — Lugha 5, Kiarabu RTL na Utambuzi wa Kiotomatiki!

• Lugha 5 Kamili: Kiingereza, Kijerumani, Kifaransa, Kiarabu na Kituruki! Lugha ya kifaa hutambuliwa kiotomatiki (Kiingereza kama chaguo-msingi kwa nyingine).
• Kiolesura halisi cha Kiarabu RTL na ubao sahihi wa mchezo.
• Dunia zote 500 (viwango 15,000) zimetafsiriwa pamoja na kibadilishaji lugha katika Mipangilio!
</sw>
<af>
Block Boom v1.3.0 — 5 Tale, Arabies RTL & Outomatiese Opsporing!

• 5 Volledige Tale: Engels, Duits, Frans, Arabies en Turks! Jou toesteltaal word outomaties opgespoor (standaard Engels vir ander tale).
• Natuurlike Arabiese RTL-koppelvlak met presiese spelbord.
• Al 500 wêrelde (15 000 vlakke) vertaal plus vinnige taalkeuse in Instellings!
</af>
<sq>
Block Boom v1.3.0 — 5 Gjuhë, Arabisht RTL & Zbulim Automatik!

• 5 gjuhë të plota: anglisht, gjermanisht, frëngjisht, arabisht dhe turqisht! Gjuha e pajisjes zbulohet automatikisht (anglisht si parazgjedhje për të tjerat).
• Ndërfaqe origjinale arabe RTL me tabelë loje të saktë.
• Të gjitha 500 botët (15,000 nivele) të përkthyera + ndërrim i shpejtë gjuhe te Cilësimet!
</sq>
<am>
Block Boom v1.3.0 — 5 ቋንቋዎች፣ አረብኛ RTL እና ራስ-ሰር ቋንቋ መለያ!

• 5 ሙሉ ቋንቋዎች፦ እንግሊዝኛ፣ ጀርመንኛ፣ ፈረንሳይኛ፣ አረብኛ እና ቱርክኛ! የመሣሪያዎ ቋንቋ በራስ-ሰር ይታወቃል (ለሌሎች እንግሊዝኛ ነባሪ ነው)።
• ትክክለኛ የአረብኛ RTL ገጽታ እና የተስተካከለ የጨዋታ ሰሌዳ።
• ሁሉም 500 ዓለማት (15,000 ደረጃዎች) ተተርጉመዋል + በቅንብሮች ውስጥ ፈጣን የቋንቋ ምርጫ!
</am>
<hy-AM>
Block Boom v1.3.0 — 5 լեզու, արաբերեն RTL և ավտոմատ հայտնաբերում!

• 5 ամբողջական լեզու՝ անգլերեն, գերմաներեն, ֆրանսերեն, արաբերեն և թուրքերեն։ Սարքի լեզուն ավտոմատ է որոշվում (մյուսների համար՝ անգլերեն)։
• Հարմարավետ արաբերեն RTL միջերես և ճշգրիտ խաղատախտակ։
• Բոլոր 500 աշխարհները (15,000 մակարդակ) թարգմանված են + արագ լեզվի ընտրություն Կարգավորումներում։
</hy-AM>
<bn-BD>
Block Boom v1.3.0 — ৫টি ভাষা, আরবি RTL ও অটো ভাষা শনাক্তকরণ!

• ৫টি সম্পূর্ণ ভাষা: ইংরেজি, জার্মান, ফরাসি, আরবি ও তুর্কি! ডিভাইসের ভাষা স্বয়ংক্রিয়ভাবে শনাক্ত হয় (অন্যান্য ভাষার জন্য ডিফল্ট ইংরেজি)।
• মসৃণ আরবি RTL মেনু ও নিখুঁত পাজল বোর্ড।
• সব ৫০০টি ওয়ার্ল্ড (১৫,০০০ লেভেল) অনুবাদ করা হয়েছে এবং সেটিংসে ১-ট্যাপ ভাষা পরিবর্তন!
</bn-BD>
<be>
Block Boom v1.3.0 — 5 моў, арабскі RTL і аўтавызначэнне мовы!

• 5 поўных моў: англійская, нямецкая, французская, арабская і турэцкая! Мова прылады вызначаецца аўтаматычна (для астатніх — англійская).
• Натыўны арабскі RTL-інтэрфейс і дакладнае гульнявое поле.
• Перакладзены ўсе 500 светаў (15 000 узроўняў) і хуткі выбар мовы ў Наладах!
</be>
<my-MM>
Block Boom v1.3.0 — ဘာသာစကား ၅ မျိုး၊ အာရဗီ RTL နှင့် အလိုအလျောက် ဘာသာရွေးချယ်မှု!

• ဘာသာစကား ၅ မျိုး အပြည့်အစုံ- အင်္ဂလိပ်၊ ဂျာမန်၊ ပြင်သစ်၊ အာရဗီနှင့် တူရကီ! စက်ဘာသာစကားကို အလိုအလျောက် သိရှိပြီး အခြားဘာသာများအတွက် အင်္ဂလိပ်ကို မူလထားသည်။
• အာရဗီ RTL မီနူးနှင့် တိကျသော ဂိမ်းဘုတ်။
• ကမ္ဘာ ၅၀၀ (အဆင့် ၁၅,၀၀၀) လုံး ဘာသာပြန်ပြီး Settings တွင် တစ်ချက်နှိပ် ပြောင်းနိုင်သည်!
</my-MM>
<ka-GE>
Block Boom v1.3.0 — 5 ენა, არაბული RTL და ავტომატური ამოცნობა!

• 5 სრული ენა: ინგლისური, გერმანული, ფრანგული, არაბული და თურქული! მოწყობილობის ენა ავტომატურად ირჩევა (სხვა ენებისთვის ნაგულისხმევად ინგლისური).
• ბუნებრივი არაბული RTL ინტერფეისი და ზუსტი სათამაშო დაფა.
• თარგმნილია 500-ვე სამყარო (15,000 დონე) და სწრაფი ენის შეცვლა პარამეტრებში!
</ka-GE>
<gu>
Block Boom v1.3.0 — 5 ભાષાઓ, અરબી RTL અને ઓટો ભાષા ઓળખ!

• 5 સંપૂર્ણ ભાષાઓ: અંગ્રેજી, જર્મન, ફ્રેન્ચ, અરબી અને તુર્કી! ઉપકરણની ભાષા આપમેળે ઓળખાય છે (અન્ય ભાષાઓ માટે ડિફોલ્ટ અંગ્રેજી).
• સરળ અરબી RTL મેનુ અને ચોક્કસ પઝલ બોર્ડ.
• તમામ 500 વિશ્વ (15,000 લેવલ) અનુવાદિત અને સેટિંગ્સમાં 1-ટૅપ ભાષા પસંદગી!
</gu>
<iw-IL>
Block Boom v1.3.0 — 5 שפות, ערבית RTL וזיהוי שפה אוטומטי!

• 5 שפות מלאות: אנגלית, גרמנית, צרפתית, ערבית וטורקית! שפת המכשיר מזוהה אוטומטית (ברירת מחדל אנגלית לשפות אחרות).
• ממשק ערבי RTL טבעי לצד לוח משחק מדויק ונוח.
• כל 500 העולמות (15,000 שלבים) מתורגמים + החלפת שפה מהירה בהגדרות!
</iw-IL>
<is-IS>
Block Boom v1.3.0 — 5 tungumál, arabíska RTL og sjálfvirk greining!

• 5 heildartungumál: enska, þýska, franska, arabíska og tyrkneska! Tungumál tækisins greinist sjálfkrafa (enska sjálfgefin fyrir önnur mál).
• Náttúrulegt arabískt RTL-viðmót með nákvæmu leikborði.
• Allir 500 heimar (15.000 borð) þýddir og fljótlegt málval í Stillingum!
</is-IS>
<kn-IN>
Block Boom v1.3.0 — 5 ಭಾಷೆಗಳು, ಅರೇಬಿಕ್ RTL ಮತ್ತು ಸ್ವಯಂ ಭಾಷಾ ಗುರುತಿಸುವಿಕೆ!

• 5 ಪೂರ್ಣ ಭಾಷೆಗಳು: ಇಂಗ್ಲಿಷ್, ಜರ್ಮನ್, ಫ್ರೆಂಚ್, ಅರೇಬಿಕ್ ಮತ್ತು ಟರ್ಕಿಶ್! ಸಾಧನದ ಭಾಷೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಗುರುತಿಸಲ್ಪಡುತ್ತದೆ (ಇತರ ಭಾಷೆಗಳಿಗೆ ಡೀಫಾಲ್ಟ್ ಇಂಗ್ಲಿಷ್).
• ಸುಗಮ ಅರೇಬಿಕ್ RTL ಮೆನು ಮತ್ತು ನಿಖರ ಪಜಲ್ ಬೋರ್ಡ್.
• ಎಲ್ಲಾ 500 ಪ್ರಪಂಚಗಳು (15,000 ಲೆವೆಲ್‌ಗಳು) ಅನುವಾದಗೊಂಡಿವೆ ಮತ್ತು ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ 1-ಟ್ಯಾಪ್ ಭಾಷಾ ಆಯ್ಕೆ!
</kn-IN>
<km-KH>
Block Boom v1.3.0 — គាំទ្រ 5 ភាសា អារ៉ាប់ RTL និងស្គាល់ភាសាស្វ័យប្រវត្តិ!

• 5 ភាសាពេញលេញ៖ អង់គ្លេស អាល្លឺម៉ង់ បារាំង អារ៉ាប់ និងទួរគី! ស្គាល់ភាសាឧបករណ៍ដោយស្វ័យប្រវត្តិ (ភាសាផ្សេងកំណត់ជាអង់គ្លេស)។
• ផ្ទៃអារ៉ាប់ RTL រលូន និងក្តារលេងច្បាស់លាស់។
• បកប្រែពិភពទាំង 500 (15,000 វគ្គ) និងប្តូរភាសារហ័សក្នុងការកំណត់!
</km-KH>
<lo-LA>
Block Boom v1.3.0 — ຮອງຮັບ 5 ພາສາ, ອາຣັບ RTL ແລະກວດຈັບພາສາອັດຕະໂນມັດ!

• 5 ພາສາຄົບຖ້ວນ: ອັງກິດ, ເຢຍລະມັນ, ຝຣັ່ງ, ອາຣັບ ແລະ ຕຸລະກີ! ກວດຈັບພາສາອຸປະກອນອັດຕະໂນມັດ (ພາສາອື່ນໃຊ້ພາສາອັງກິດເປັນຄ່າເລີ່ມຕົ້ນ).
• ໜ້າຈໍອາຣັບ RTL ລື່ນໄຫຼພ້ອມກະດານເກມແມ່ນຍຳ.
• ແປຄົບ 500 ໂລກ (15,000 ດ່ານ) ແລະປ່ຽນພາສາໄວໃນການຕັ້ງຄ່າ!
</lo-LA>
<mk-MK>
Block Boom v1.3.0 — 5 јазици, арапски RTL и автоматско препознавање!

• 5 целосни јазици: англиски, германски, француски, арапски и турски! Јазикот на уредот се открива автоматски (стандардно англиски за другите).
• Природен арапски RTL интерфејс со прецизна табла за игра.
• Сите 500 светови (15.000 нивоа) преведени + брз избор на јазик во Поставки!
</mk-MK>
<ml-IN>
Block Boom v1.3.0 — 5 ഭാഷകൾ, അറബിക് RTL & ഓട്ടോ ഭാഷാ തിരിച്ചറിയൽ!

• 5 പൂർണ്ണ ഭാഷകൾ: ഇംഗ്ലീഷ്, ജർമ്മൻ, ഫ്രഞ്ച്, അറബിക്, ടർക്കിഷ്! ഉപകരണ ഭാഷ സ്വയം തിരിച്ചറിയുന്നു (മറ്റു ഭാഷകൾക്ക് ഡിഫോൾട്ട് ഇംഗ്ലീഷ്).
• മനോഹരമായ അറബിക് RTL മെനുവും കൃത്യമായ പസിൽ ബോർഡും.
• 500 ലോകങ്ങളും (15,000 ലെവലുകൾ) വിവർത്തനം ചെയ്തു + സെറ്റിംഗ്സിൽ 1-ടാപ്പ് ഭാഷാ മാറ്റം!
</ml-IN>
<mr-IN>
Block Boom v1.3.0 — ५ भाषा, अरबी RTL आणि ऑटो भाषा ओळख!

• ५ पूर्ण भाषा: इंग्रजी, जर्मन, फ्रेंच, अरबी आणि तुर्की! डिव्हाइसची भाषा आपोआप ओळखली जाते (इतर भाषांसाठी डीफॉल्ट इंग्रजी).
• गुळगुळीत अरबी RTL मेन्यू आणि अचूक पझल बोर्ड.
• सर्व ५०० विश्व (१५,००० लेव्हल) भाषांतरित आणि सेटिंग्जमध्ये १-टॅप भाषा निवड!
</mr-IN>
<mn-MN>
Block Boom v1.3.0 — 5 хэл, Араб RTL ба хэл автоматаар таних!

• 5 бүрэн хэл: Англи, Герман, Франц, Араб, Турк! Төхөөрөмжийн хэлийг автоматаар танина (бусад хэлэнд анхдагчаар Англи).
• Араб RTL цэс ба нарийн тоглоомын самбар.
• Бүх 500 ертөнц (15,000 үе) орчуулагдсан ба Тохиргоонд 1 товшилтоор хэл солино!
</mn-MN>
<ne-NP>
Block Boom v1.3.0 — ५ भाषा, अरबी RTL र स्वचालित भाषा पहिचान!

• ५ पूर्ण भाषाहरू: अङ्ग्रेजी, जर्मन, फ्रेन्च, अरबी र टर्किस! डिभाइसको भाषा स्वतः पहिचान हुन्छ (अन्य भाषाका लागि डिफल्ट अङ्ग्रेजी)।
• सहज अरबी RTL मेनु र सटीक पजल बोर्ड।
• सबै ५०० संसार (१५,००० लेभल) अनुवादित र सेटिङमा १-ट्याप भाषा छनोट!
</ne-NP>
<pa>
Block Boom v1.3.0 — 5 ਭਾਸ਼ਾਵਾਂ, ਅਰਬੀ RTL ਅਤੇ ਆਟੋ ਭਾਸ਼ਾ ਪਛਾਣ!

• 5 ਪੂਰੀਆਂ ਭਾਸ਼ਾਵਾਂ: ਅੰਗਰੇਜ਼ੀ, ਜਰਮਨ, ਫ੍ਰੈਂਚ, ਅਰਬੀ ਅਤੇ ਤੁਰਕੀ! ਡਿਵਾਈਸ ਦੀ ਭਾਸ਼ਾ ਆਪਣੇ-ਆਪ ਪਛਾਣੀ ਜਾਂਦੀ ਹੈ (ਹੋਰ ਭਾਸ਼ਾਵਾਂ ਲਈ ਡਿਫਾਲਟ ਅੰਗਰੇਜ਼ੀ)।
• ਸਮੂਥ ਅਰਬੀ RTL ਮੀਨੂ ਅਤੇ ਸਹੀ ਪਜ਼ਲ ਬੋਰਡ।
• ਸਾਰੇ 500 ਸੰਸਾਰ (15,000 ਲੈਵਲ) ਅਨੁਵਾਦਿਤ ਅਤੇ ਸੈਟਿੰਗਾਂ 'ਚ 1-ਟੈਪ ਭਾਸ਼ਾ ਚੋਣ!
</pa>
<si-LK>
Block Boom v1.3.0 — භාෂා 5ක්, අරාබි RTL සහ ස්වයංක්‍රීය භාෂා හඳුනාගැනීම!

• සම්පූර්ණ භාෂා 5: ඉංග්‍රීසි, ජර්මන්, ප්‍රංශ, අරාබි සහ තුර්කි! උපාංග භාෂාව ස්වයංක්‍රීයව හඳුනාගනී (අනෙකුත් භාෂා සඳහා පෙරනිමි ඉංග්‍රීසි).
• සුමට අරාබි RTL මෙනුව සහ නිවැරදි ක්‍රීඩා පුවරුව.
• ලෝක 500 (මට්ටම් 15,000) සම්පූර්ණයෙන් පරිවර්තනය කළ අතර සැකසුම් තුළ ඉක්මන් භාෂා තේරීම!
</si-LK>
<ta-IN>
Block Boom v1.3.0 — 5 மொழிகள், அரபு RTL & தானியங்கி மொழி கண்டறிதல்!

• 5 முழு மொழிகள்: ஆங்கிலம், ஜெர்மன், பிரெஞ்சு, அரபு, துருக்கி! சாதன மொழி தானாக கண்டறியப்படும் (மற்ற மொழிகளுக்கு இயல்புநிலை ஆங்கிலம்).
• நேர்த்தியான அரபு RTL மற்றும் துல்லியமான விளையாட்டு பலகை.
• 500 உலகங்களும் (15,000 நிலைகள்) முழுமையாக மொழிபெயர்க்கப்பட்டன + அமைப்புகளில் 1-தொடு மொழி தேர்வு!
</ta-IN>
<te-IN>
Block Boom v1.3.0 — 5 భాషలు, అరబిక్ RTL & ఆటో భాషా గుర్తింపు!

• 5 పూర్తి భాషలు: ఇంగ్లీష్, జర్మన్, ఫ్రెంచ్, అరబిక్ మరియు టర్కిష్! పరికర భాష స్వయంచాలకంగా గుర్తించబడుతుంది (ఇతర భాషలకు డిఫాల్ట్ ఇంగ్లీష్).
• సున్నితమైన అరబిక్ RTL మెనూ మరియు ఖచ్చితమైన పజిల్ బోర్డు.
• మొత్తం 500 ప్రపంచాలు (15,000 లెవల్స్) అనువదించబడ్డాయి + సెట్టింగ్స్‌లో 1-ట్యాప్ భాషా ఎంపిక!
</te-IN>
```
