import type { Language } from '../types/game';
import type { WorldArchetypeId, WorldCategoryId } from './worldCatalog';

export interface LocalizedWorldPrefix {
  tr: string;
  en: string;
  de: string;
  fr: string;
  ar: string;
}

/**
 * 30 poetic, 100% family-friendly prefixes crafted for natural grammar in each language:
 * - TR / EN: Prefix + Noun ("Güneş Evi", "Sunlit Cottage")
 * - DE: Hyphenated compound ("Sonnen-Häuschen", "Smaragd-Palast") — gender-neutral & natural
 * - FR: Noun + prepositional phrase ("Chalet du Soleil", "Palais d’Émeraude")
 * - AR: Arabic Idafa construct ("بيت الشمس", "قصر الزمرد")
 */
export const WORLD_PREFIXES_I18N: readonly LocalizedWorldPrefix[] = [
  { tr: 'Güneş', en: 'Sunlit', de: 'Sonnen', fr: 'du Soleil', ar: 'الشمس' },
  { tr: 'Zümrüt', en: 'Emerald', de: 'Smaragd', fr: 'd’Émeraude', ar: 'الزمرد' },
  { tr: 'Sahil', en: 'Coastal', de: 'Küsten', fr: 'du Rivage', ar: 'الساحل' },
  { tr: 'Altın', en: 'Golden', de: 'Gold', fr: 'd’Or', ar: 'الذهب' },
  { tr: 'Sedef', en: 'Pearl', de: 'Perlmutt', fr: 'de Nacre', ar: 'اللؤلؤ' },
  { tr: 'Yıldız', en: 'Starlit', de: 'Sternen', fr: 'des Étoiles', ar: 'النجوم' },
  { tr: 'Bahar', en: 'Spring', de: 'Frühlings', fr: 'du Printemps', ar: 'الربيع' },
  { tr: 'Mercan', en: 'Coral', de: 'Korallen', fr: 'de Corail', ar: 'المرجان' },
  { tr: 'Gök', en: 'Skyline', de: 'Wolken', fr: 'des Nuages', ar: 'السحاب' },
  { tr: 'Buzul', en: 'Glacier', de: 'Gletscher', fr: 'du Glacier', ar: 'الجليد' },
  { tr: 'Lale', en: 'Tulip', de: 'Tulpen', fr: 'des Tulipes', ar: 'التوليب' },
  { tr: 'Çınar', en: 'Sycamore', de: 'Platanen', fr: 'du Platane', ar: 'الدلب' },
  { tr: 'Pınar', en: 'Springwater', de: 'Quell', fr: 'de la Source', ar: 'الينبوع' },
  { tr: 'Defne', en: 'Laurel', de: 'Lorbeer', fr: 'du Laurier', ar: 'الغار' },
  { tr: 'Ege', en: 'Aegean', de: 'Ägäis', fr: 'd’Égée', ar: 'إيجة' },
  { tr: 'Akdeniz', en: 'Azure Sea', de: 'Azurmeer', fr: 'd’Azur', ar: 'اللازورد' },
  { tr: 'Anadolu', en: 'Anatolian', de: 'Anatolien', fr: 'd’Anatolie', ar: 'الأناضول' },
  { tr: 'Kuzey', en: 'Northern', de: 'Nord', fr: 'du Nord', ar: 'الشمال' },
  { tr: 'Doğu', en: 'Eastern', de: 'Ost', fr: 'de l’Est', ar: 'الشرق' },
  { tr: 'Batı', en: 'Western', de: 'West', fr: 'de l’Ouest', ar: 'الغرب' },
  { tr: 'Söğüt', en: 'Willow', de: 'Weiden', fr: 'du Saule', ar: 'الصفصاف' },
  { tr: 'Ihlamur', en: 'Linden', de: 'Linden', fr: 'du Tilleul', ar: 'الزيزفون' },
  { tr: 'Kehribar', en: 'Amber', de: 'Bernstein', fr: 'd’Ambre', ar: 'الكهرمان' },
  { tr: 'Safir', en: 'Sapphire', de: 'Saphir', fr: 'de Saphir', ar: 'السفير' },
  { tr: 'Yakut', en: 'Crimson', de: 'Rubin', fr: 'de Rubis', ar: 'الياقوت' },
  { tr: 'Zeytin', en: 'Olive', de: 'Oliven', fr: 'd’Olivier', ar: 'الزيتون' },
  { tr: 'Manolya', en: 'Magnolia', de: 'Magnolien', fr: 'de Magnolia', ar: 'الماغنوليا' },
  { tr: 'Yasemin', en: 'Jasmine', de: 'Jasmin', fr: 'de Jasmin', ar: 'الياسمين' },
  { tr: 'Karanfil', en: 'Carnation', de: 'Nelken', fr: 'd’Œillet', ar: 'القرنفل' },
  { tr: 'Gül', en: 'Rose', de: 'Rosen', fr: 'des Roses', ar: 'الورد' },
];

export const WORLD_CATEGORY_LABELS_I18N: Readonly<
  Record<WorldCategoryId, Record<Language, string>>
> = {
  all: { en: 'All', de: 'Alle', fr: 'Tout', ar: 'الكل', tr: 'Tümü' },
  houses: {
    en: 'Houses',
    de: 'Häuser & Villen',
    fr: 'Maisons',
    ar: 'البيوت والفلل',
    tr: 'Ev & Villa',
  },
  bridges: {
    en: 'Bridges',
    de: 'Brücken',
    fr: 'Ponts',
    ar: 'الجسور',
    tr: 'Köprü',
  },
  castles: {
    en: 'Castles',
    de: 'Burgen & Paläste',
    fr: 'Châteaux',
    ar: 'القلاع والقصور',
    tr: 'Kale & Saray',
  },
  towers: {
    en: 'Apartments & Towers',
    de: 'Türme & Häuser',
    fr: 'Tours & Immeubles',
    ar: 'الأبراج والمباني',
    tr: 'Apartman & Kule',
  },
  landmarks: {
    en: 'Landmarks',
    de: 'Wahrzeichen',
    fr: 'Monuments',
    ar: 'المعالم',
    tr: 'Köşk & Yapılar',
  },
};

export interface ArchetypeI18nSpec {
  primary: Record<Language, string>;
  alt: Record<Language, string>;
  subtitle: Record<Language, string>;
  caption: Record<Language, string>;
}

export const ARCHETYPE_I18N: Readonly<Record<WorldArchetypeId, ArchetypeI18nSpec>> = {
  house: {
    primary: { en: 'Cottage', de: 'Häuschen', fr: 'Chalet', ar: 'بيت', tr: 'Evi' },
    alt: { en: 'Garden House', de: 'Gartenhaus', fr: 'Maison de jardin', ar: 'دار حديقة', tr: 'Bahçe Evi' },
    subtitle: {
      en: 'Warm garden cottage & cozy roof',
      de: 'Warmes Gartenhaus & gemütliches Dach',
      fr: 'Maison de jardin chaleureuse et toit doré',
      ar: 'حديقة دافئة وسقف هادئ',
      tr: 'Sıcak bahçe ve huzurlu çatı',
    },
    caption: {
      en: 'Build the house and win the trophy',
      de: 'Baue das Haus und gewinne den Pokal',
      fr: 'Construisez la maison et gagnez le trophée',
      ar: 'أكمل بناء البيت واربح الكأس',
      tr: 'Evi tamamla ve kupayı kazan',
    },
  },
  lighthouse: {
    primary: { en: 'Lighthouse', de: 'Leuchtturm', fr: 'Phare', ar: 'منارة', tr: 'Deniz Feneri' },
    alt: { en: 'Harbor Beacon', de: 'Hafenfeuer', fr: 'Fanal', ar: 'فنار', tr: 'Kıyı Feneri' },
    subtitle: {
      en: 'Coastal tower & ocean starlight',
      de: 'Küstenturm & Ozeanlicht',
      fr: 'Tour côtière et lumière océane',
      ar: 'برج ساحلي ونور المحيط',
      tr: 'Kıyı kulesi ve okyanus ışığı',
    },
    caption: {
      en: 'Build the lighthouse and win the trophy',
      de: 'Baue den Leuchtturm und gewinne den Pokal',
      fr: 'Construisez le phare et gagnez le trophée',
      ar: 'أكمل بناء المنارة واربح الكأس',
      tr: 'Deniz fenerini tamamla ve kupayı kazan',
    },
  },
  castle: {
    primary: { en: 'Castle', de: 'Burg', fr: 'Forteresse', ar: 'قلعة', tr: 'Kalesi' },
    alt: { en: 'Stone Fortress', de: 'Feste', fr: 'Bastion', ar: 'حصن', tr: 'Burç Kalesi' },
    subtitle: {
      en: 'Stone ramparts & royal bastions',
      de: 'Steinmauern & königliche Bastionen',
      fr: 'Remparts de pierre et bastions royaux',
      ar: 'أسوار حجرية وأبراج شامخة',
      tr: 'Taş surlar ve görkemli burçlar',
    },
    caption: {
      en: 'Build the castle and win the trophy',
      de: 'Baue die Burg und gewinne den Pokal',
      fr: 'Construisez la forteresse et gagnez le trophée',
      ar: 'أكمل بناء القلعة واربح الكأس',
      tr: 'Kaleyi tamamla ve kupayı kazan',
    },
  },
  chateau: {
    primary: { en: 'Chateau', de: 'Schloss', fr: 'Château', ar: 'قصر عتيق', tr: 'Şatosu' },
    alt: { en: 'Grand Chateau', de: 'Prunkschloss', fr: 'Manoir', ar: 'قصر ملكي', tr: 'Kraliyet Şatosu' },
    subtitle: {
      en: 'Crystal halls & sovereign dome',
      de: 'Kristallsäle & stolze Kuppel',
      fr: 'Salles de cristal et dôme majestueux',
      ar: 'قاعات بلورية وقبة فخمة',
      tr: 'Kristal salonlar ve zarif kubbe',
    },
    caption: {
      en: 'Build the chateau and win the trophy',
      de: 'Baue das Schloss und gewinne den Pokal',
      fr: 'Construisez le château et gagnez le trophée',
      ar: 'أكمل بناء القصر واربح الكأس',
      tr: 'Şatoyu tamamla ve kupayı kazan',
    },
  },
  bridge: {
    primary: { en: 'Arch Bridge', de: 'Steinbrücke', fr: 'Pont de pierre', ar: 'جسر', tr: 'Taş Köprüsü' },
    alt: { en: 'River Bridge', de: 'Bogenbrücke', fr: 'Pont à arches', ar: 'قنطرة', tr: 'Kemer Köprüsü' },
    subtitle: {
      en: 'Twin stone arches over sunlit waters',
      de: 'Zwei Steinbögen über glitzerndem Wasser',
      fr: 'Arches de pierre au-dessus des eaux claires',
      ar: 'أقواس حجرية تعبر المياه الصافية',
      tr: 'İki yakayı birleştiren taş kemerler',
    },
    caption: {
      en: 'Build the stone bridge and win the trophy',
      de: 'Baue die Brücke und gewinne den Pokal',
      fr: 'Construisez le pont et gagnez le trophée',
      ar: 'أكمل بناء الجسر واربح الكأس',
      tr: 'Köprüyü tamamla ve kupayı kazan',
    },
  },
  suspension_bridge: {
    primary: { en: 'Suspension Bridge', de: 'Hängebrücke', fr: 'Pont suspendu', ar: 'جسر معلق', tr: 'Asma Köprüsü' },
    alt: { en: 'Strait Bridge', de: 'Seilbrücke', fr: 'Viaduc', ar: 'معبر معلق', tr: 'Boğaz Köprüsü' },
    subtitle: {
      en: 'Twin-pylon cables spanning the strait',
      de: 'Zwei Pylone und Seile über der Meerenge',
      fr: 'Câbles et pylônes reliant les deux rives',
      ar: 'برجان وكابلات تربط الضفتين',
      tr: 'İki kuleli görkemli halat geçidi',
    },
    caption: {
      en: 'Build the suspension bridge and win the trophy',
      de: 'Baue die Hängebrücke und gewinne den Pokal',
      fr: 'Construisez le pont suspendu et gagnez le trophée',
      ar: 'أكمل بناء الجسر المعلق واربح الكأس',
      tr: 'Asma köprüyü tamamla ve kupayı kazan',
    },
  },
  apartment: {
    primary: { en: 'Apartments', de: 'Wohnhaus', fr: 'Résidence', ar: 'عمارة', tr: 'Apartmanı' },
    alt: { en: 'Terrace Flats', de: 'Terrassenhaus', fr: 'Immeuble', ar: 'مبنى شرفات', tr: 'Teras Apartmanı' },
    subtitle: {
      en: 'Sunlit windows & balcony terraces',
      de: 'Helle Fenster & sonnige Balkone',
      fr: 'Fenêtres lumineuses et balcons fleuris',
      ar: 'نوافذ مضيئة وشرفات دافئة',
      tr: 'Işıklı pencereler ve balkonlu katlar',
    },
    caption: {
      en: 'Build the apartment and win the trophy',
      de: 'Baue das Wohnhaus und gewinne den Pokal',
      fr: 'Construisez la résidence et gagnez le trophée',
      ar: 'أكمل بناء العمارة واربح الكأس',
      tr: 'Apartmanı tamamla ve kupayı kazan',
    },
  },
  skyscraper: {
    primary: { en: 'Skyscraper', de: 'Wolkenkratzer', fr: 'Gratte-ciel', ar: 'ناطحة سحاب', tr: 'Gökdeleni' },
    alt: { en: 'Skyline Tower', de: 'Glasturm', fr: 'Tour de verre', ar: 'برج زجاجي', tr: 'Cam Kulesi' },
    subtitle: {
      en: 'Soaring glass tower above the clouds',
      de: 'Moderner Glasturm hoch über den Wolken',
      fr: 'Tour de verre élancée vers les nuages',
      ar: 'برج زجاجي شاهق فوق السحاب',
      tr: 'Bulutlara uzanan modern cam kule',
    },
    caption: {
      en: 'Build the skyscraper and win the trophy',
      de: 'Baue den Wolkenkratzer und gewinne den Pokal',
      fr: 'Construisez le gratte-ciel et gagnez le trophée',
      ar: 'أكمل بناء البرج واربح الكأس',
      tr: 'Gökdeleni tamamla ve kupayı kazan',
    },
  },
  windmill: {
    primary: { en: 'Windmill', de: 'Windmühle', fr: 'Moulin à vent', ar: 'طاحونة هواء', tr: 'Yel Değirmeni' },
    alt: { en: 'Breeze Mill', de: 'Flügelmühle', fr: 'Moulin', ar: 'طاحونة نسيم', tr: 'Rüzgâr Değirmeni' },
    subtitle: {
      en: 'Turning sails & meadow breeze',
      de: 'Drehende Flügel im frischen Wiesenwind',
      fr: 'Ailes tournantes dans la brise des prés',
      ar: 'أجنحة دوارة ونسيم المروج',
      tr: 'Dönen kanatlar ve bereketli rüzgâr',
    },
    caption: {
      en: 'Build the windmill and win the trophy',
      de: 'Baue die Windmühle und gewinne den Pokal',
      fr: 'Construisez le moulin et gagnez le trophée',
      ar: 'أكمل بناء الطاحونة واربح الكأس',
      tr: 'Yel değirmenini tamamla ve kupayı kazan',
    },
  },
  clock_tower: {
    primary: { en: 'Clock Tower', de: 'Uhrturm', fr: 'Tour de l’horloge', ar: 'برج ساعة', tr: 'Saat Kulesi' },
    alt: { en: 'Civic Clocktower', de: 'Glockenturm', fr: 'Beffroi', ar: 'برج الساحة', tr: 'Meydan Kulesi' },
    subtitle: {
      en: 'Historic timepiece over the plaza',
      de: 'Historische Uhr hoch über dem Platz',
      fr: 'Horloge historique dominant la place',
      ar: 'ساعة تاريخية في قلب الساحة',
      tr: 'Zamanın ritmini tutan tarihi kule',
    },
    caption: {
      en: 'Build the clock tower and win the trophy',
      de: 'Baue den Uhrturm und gewinne den Pokal',
      fr: 'Construisez le beffroi et gagnez le trophée',
      ar: 'أكمل بناء برج الساعة واربح الكأس',
      tr: 'Saat kulesini tamamla ve kupayı kazan',
    },
  },
  villa: {
    primary: { en: 'Villa', de: 'Villa', fr: 'Villa', ar: 'فيلا', tr: 'Villası' },
    alt: { en: 'Courtyard Villa', de: 'Gartenvilla', fr: 'Bastide', ar: 'فيلا حديقة', tr: 'Bahçe Villası' },
    subtitle: {
      en: 'Sun-drenched veranda & tiled eaves',
      de: 'Sonnige Veranda & gemütlicher Innenhof',
      fr: 'Véranda ensoleillée et patio paisible',
      ar: 'شرفة مشمسة وفناء هادئ',
      tr: 'Geniş teras ve güneşli avlu',
    },
    caption: {
      en: 'Build the villa and win the trophy',
      de: 'Baue die Villa und gewinne den Pokal',
      fr: 'Construisez la villa et gagnez le trophée',
      ar: 'أكمل بناء الفيلا واربح الكأس',
      tr: 'Villayı tamamla ve kupayı kazan',
    },
  },
  aqueduct: {
    primary: { en: 'Aqueduct', de: 'Aquädukt', fr: 'Aqueduc', ar: 'قناة مائية', tr: 'Su Kemeri' },
    alt: { en: 'Stone Aqueduct', de: 'Wasserbogen', fr: 'Pont-aqueduc', ar: 'قناطر ماء', tr: 'Taş Su Kemeri' },
    subtitle: {
      en: 'Two-tier arches carrying fresh springs',
      de: 'Zweistöckige Bögen für klares Quellwasser',
      fr: 'Arches doubles portant les eaux vives',
      ar: 'أقواس حجرية تحمل المياه العذبة',
      tr: 'Berrak suları taşıyan çift katlı kemer',
    },
    caption: {
      en: 'Build the aqueduct and win the trophy',
      de: 'Baue das Aquädukt und gewinne den Pokal',
      fr: 'Construisez l’aqueduc et gagnez le trophée',
      ar: 'أكمل بناء القناطر واربح الكأس',
      tr: 'Su kemerini tamamla ve kupayı kazan',
    },
  },
  pavilion: {
    primary: { en: 'Pavilion', de: 'Pavillon', fr: 'Pavillon', ar: 'جناح', tr: 'Köşkü' },
    alt: { en: 'Garden Pavilion', de: 'Gartenpavillon', fr: 'Kiosque', ar: 'كشك حديقة', tr: 'Bahçe Köşkü' },
    subtitle: {
      en: 'Graceful double-eaved garden pavilion',
      de: 'Eleganter Gartenpavillon mit Doppeldach',
      fr: 'Pavillon élégant au cœur d’un jardin fleuri',
      ar: 'جناح حديقة أنيق محاط بالأزهار',
      tr: 'Çift saçaklı zarif seyir köşkü',
    },
    caption: {
      en: 'Build the pavilion and win the trophy',
      de: 'Baue den Pavillon und gewinne den Pokal',
      fr: 'Construisez le pavillon et gagnez le trophée',
      ar: 'أكمل بناء الجناح واربح الكأس',
      tr: 'Köşkü tamamla ve kupayı kazan',
    },
  },
  station: {
    primary: { en: 'Train Station', de: 'Bahnhof', fr: 'Gare', ar: 'محطة قطار', tr: 'Tren Garı' },
    alt: { en: 'Rail Terminal', de: 'Stadtbahnhof', fr: 'Terminus', ar: 'محطة تاريخية', tr: 'Tren İstasyonu' },
    subtitle: {
      en: 'Clock gable & grand arched platforms',
      de: 'Uhrgiebel & nostalgische Bahnsteige',
      fr: 'Fronton à horloge et quais voûtés',
      ar: 'أقواس عريقة وأرصفة تاريخية',
      tr: 'Saatli kemer ve nostaljik peronlar',
    },
    caption: {
      en: 'Build the station and win the trophy',
      de: 'Baue den Bahnhof und gewinne den Pokal',
      fr: 'Construisez la gare et gagnez le trophée',
      ar: 'أكمل بناء المحطة واربح الكأس',
      tr: 'Tren garını tamamla ve kupayı kazan',
    },
  },
  palace: {
    primary: { en: 'Palace', de: 'Palast', fr: 'Palais', ar: 'قصر', tr: 'Sarayı' },
    alt: { en: 'Marble Palace', de: 'Marmorpalast', fr: 'Palais de marbre', ar: 'قصر رخام', tr: 'Mermer Sarayı' },
    subtitle: {
      en: 'Three-domed marble courtyard palace',
      de: 'Marmorpalast mit drei prachtvollen Kuppeln',
      fr: 'Palais de marbre aux trois coupoles',
      ar: 'قصر رخامي فخم بثلاث قباب',
      tr: 'Üç kubbeli görkemli mermer saray',
    },
    caption: {
      en: 'Build the palace and win the trophy',
      de: 'Baue den Palast und gewinne den Pokal',
      fr: 'Construisez le palais et gagnez le trophée',
      ar: 'أكمل بناء القصر واربح الكأس',
      tr: 'Sarayı tamamla ve kupayı kazan',
    },
  },
  observatory: {
    primary: { en: 'Observatory', de: 'Sternwarte', fr: 'Observatoire', ar: 'مرصد', tr: 'Rasathanesi' },
    alt: { en: 'Star Dome', de: 'Sternenkuppel', fr: 'Coupole céleste', ar: 'قبة النجوم', tr: 'Yıldız Rasathanesi' },
    subtitle: {
      en: 'Domed hilltop window to the stars',
      de: 'Kuppel auf dem Hügel mit Blick zu den Sternen',
      fr: 'Coupole perchée tournée vers les étoiles',
      ar: 'قبة تطل على السماء المرصعة بالنجوم',
      tr: 'Yıldızlara açılan kubbeli gözlemevi',
    },
    caption: {
      en: 'Build the observatory and win the trophy',
      de: 'Baue die Sternwarte und gewinne den Pokal',
      fr: 'Construisez l’observatoire et gagnez le trophée',
      ar: 'أكمل بناء المرصد واربح الكأس',
      tr: 'Rasathaneyi tamamla ve kupayı kazan',
    },
  },
  twin_towers: {
    primary: { en: 'Twin Towers', de: 'Zwillingstürme', fr: 'Tours jumelles', ar: 'البرجان التوأم', tr: 'İkiz Kuleleri' },
    alt: { en: 'Skybridge Towers', de: 'Brückentürme', fr: 'Tours passerelles', ar: 'برجا الجسر', tr: 'Gök Köprü Kuleleri' },
    subtitle: {
      en: 'Twin spires linked by a skybridge',
      de: 'Zwei Türme verbunden durch eine Himmelsbrücke',
      fr: 'Deux tours reliées par une passerelle aérienne',
      ar: 'برجان يربط بينهما جسر سماوي',
      tr: 'Gökyüzü köprüsüyle birleşen kuleler',
    },
    caption: {
      en: 'Build the twin towers and win the trophy',
      de: 'Baue die Zwillingstürme und gewinne den Pokal',
      fr: 'Construisez les tours jumelles et gagnez le trophée',
      ar: 'أكمل بناء البرجين واربح الكأس',
      tr: 'İkiz kuleleri tamamla ve kupayı kazan',
    },
  },
  caravanserai: {
    primary: { en: 'Caravanserai', de: 'Karawanserei', fr: 'Caravansérail', ar: 'خان', tr: 'Kervansarayı' },
    alt: { en: 'Silk Road Inn', de: 'Seidenhof', fr: 'Relais de pierre', ar: 'رباط حجري', tr: 'Taş Hanı' },
    subtitle: {
      en: 'Stone courtyard oasis of the Silk Road',
      de: 'Friedlicher Steinhof an der Seidenstraße',
      fr: 'Cour de pierre paisible sur la route de la soie',
      ar: 'واحة حجرية هادئة على طريق الحرير',
      tr: 'İpek Yolu’nun huzurlu taş konağı',
    },
    caption: {
      en: 'Build the caravanserai and win the trophy',
      de: 'Baue die Karawanserei und gewinne den Pokal',
      fr: 'Construisez le caravansérail et gagnez le trophée',
      ar: 'أكمل بناء الخان واربح الكأس',
      tr: 'Kervansarayı tamamla ve kupayı kazan',
    },
  },
  chalet: {
    primary: { en: 'Alpine Chalet', de: 'Berghütte', fr: 'Chalet alpin', ar: 'كوخ جبل', tr: 'Dağ Evi' },
    alt: { en: 'Mountain Lodge', de: 'Alpenhaus', fr: 'Refuge', ar: 'نُزل جبل', tr: 'Yayla Evi' },
    subtitle: {
      en: 'Pine ridges & warm hearth chimney',
      de: 'Kiefernwald & warmer Kamin',
      fr: 'Forêt de pins et cheminée chaleureuse',
      ar: 'غابات الصنوبر ومدفأة دافئة',
      tr: 'Çam ormanı ve sıcak bacalı çatı',
    },
    caption: {
      en: 'Build the chalet and win the trophy',
      de: 'Baue die Berghütte und gewinne den Pokal',
      fr: 'Construisez le chalet et gagnez le trophée',
      ar: 'أكمل بناء الكوخ الجبلي واربح الكأس',
      tr: 'Dağ evini tamamla ve kupayı kazan',
    },
  },
  library: {
    primary: { en: 'Grand Library', de: 'Bibliothek', fr: 'Bibliothèque', ar: 'مكتبة', tr: 'Kütüphanesi' },
    alt: { en: 'Hall of Books', de: 'Bücherhalle', fr: 'Maison des livres', ar: 'دار كتب', tr: 'Kitap Konağı' },
    subtitle: {
      en: 'Columned facade & timeless scrolls',
      de: 'Säulenfassade & zeitlose Bücher',
      fr: 'Colonnade de marbre et livres anciens',
      ar: 'أعمدة رخامية وكنوز المعرفة',
      tr: 'Sütunlu cephe ve bilgi hazinesi',
    },
    caption: {
      en: 'Build the library and win the trophy',
      de: 'Baue die Bibliothek und gewinne den Pokal',
      fr: 'Construisez la bibliothèque et gagnez le trophée',
      ar: 'أكمل بناء المكتبة واربح الكأس',
      tr: 'Kütüphaneyi tamamla ve kupayı kazan',
    },
  },
  townhouse: {
    primary: { en: 'Townhouse', de: 'Stadthaus', fr: 'Maison de ville', ar: 'منزل مدينة', tr: 'Şehir Konağı' },
    alt: { en: 'Row Houses', de: 'Giebelhaus', fr: 'Maisons jumelles', ar: 'دار عتيقة', tr: 'İkiz Konağı' },
    subtitle: {
      en: 'Twin-gabled neighborhood residences',
      de: 'Gemütliche Häuser mit Doppelgiebel',
      fr: 'Maisons de quartier aux pignons jumeaux',
      ar: 'منازل حي دافئة بسقف مزدوج',
      tr: 'Çift çatılı samimi mahalle konakları',
    },
    caption: {
      en: 'Build the townhouse and win the trophy',
      de: 'Baue das Stadthaus und gewinne den Pokal',
      fr: 'Construisez la maison de ville et gagnez le trophée',
      ar: 'أكمل بناء منزل المدينة واربح الكأس',
      tr: 'Şehir konağını tamamla ve kupayı kazan',
    },
  },
  watermill: {
    primary: { en: 'Watermill', de: 'Wassermühle', fr: 'Moulin à eau', ar: 'طاحونة ماء', tr: 'Su Değirmeni' },
    alt: { en: 'Stream Mill', de: 'Bachmühle', fr: 'Moulin de rivière', ar: 'طاحونة نهر', tr: 'Dere Değirmeni' },
    subtitle: {
      en: 'Turning millwheel beside cool waters',
      de: 'Drehendes Mühlrad am klaren Bach',
      fr: 'Roue à eau tournant au bord du ruisseau',
      ar: 'دولاب مائي يدور بجانب النهر الصافي',
      tr: 'Dönen su çarkı ve berrak dere',
    },
    caption: {
      en: 'Build the watermill and win the trophy',
      de: 'Baue die Wassermühle und gewinne den Pokal',
      fr: 'Construisez le moulin à eau et gagnez le trophée',
      ar: 'أكمل بناء الطاحونة المائية واربح الكأس',
      tr: 'Su değirmenini tamamla ve kupayı kazan',
    },
  },
  greenhouse: {
    primary: { en: 'Glasshouse', de: 'Glashaus', fr: 'Serre royale', ar: 'بيت زجاجي', tr: 'Cam Serası' },
    alt: { en: 'Conservatory', de: 'Gewächshaus', fr: 'Verrière', ar: 'حديقة زجاجية', tr: 'Botanik Serası' },
    subtitle: {
      en: 'Sunlit glass dome & lush palms',
      de: 'Sonnige Glaskuppel & üppige Pflanzen',
      fr: 'Dôme de verre lumineux et jardin botanique',
      ar: 'قبة زجاجية مشمسة وحديقة نباتية',
      tr: 'Işıl ışıl cam kubbe ve yeşil bahçe',
    },
    caption: {
      en: 'Build the glasshouse and win the trophy',
      de: 'Baue das Glashaus und gewinne den Pokal',
      fr: 'Construisez la serre et gagnez le trophée',
      ar: 'أكمل بناء البيت الزجاجي واربح الكأس',
      tr: 'Cam serayı tamamla ve kupayı kazan',
    },
  },
  citadel: {
    primary: { en: 'Citadel', de: 'Zitadelle', fr: 'Citadelle', ar: 'حصن عالٍ', tr: 'Hisarı' },
    alt: { en: 'Stronghold', de: 'Felsburg', fr: 'Donjon', ar: 'معقل', tr: 'Zirve Hisarı' },
    subtitle: {
      en: 'Twin-keep fortress crowning the ridge',
      de: 'Zweitürmige Felsenfestung auf dem Gipfel',
      fr: 'Forteresse jumelle couronnant la crête',
      ar: 'قلعة شامخة ببرجين فوق القمة',
      tr: 'İkiz kuleli sarsılmaz kaya hisarı',
    },
    caption: {
      en: 'Build the citadel and win the trophy',
      de: 'Baue die Zitadelle und gewinne den Pokal',
      fr: 'Construisez la citadelle et gagnez le trophée',
      ar: 'أكمل بناء الحصن واربح الكأس',
      tr: 'Hisarı tamamla ve kupayı kazan',
    },
  },
  ceramic_atelier: {
    primary: { en: 'Ceramic Atelier', de: 'Keramikatelier', fr: 'Atelier céramique', ar: 'مرسم خزف', tr: 'Seramik Atölyesi' },
    alt: { en: 'Woodcraft Atelier', de: 'Holzatelier', fr: 'Atelier bois', ar: 'مرسم خشب', tr: 'Ahşap Konağı' },
    subtitle: {
      en: 'Carved wood, glazed ceramic & quiet court',
      de: 'Geschnitztes Holz, glasierte Keramik & stiller Hof',
      fr: 'Bois sculpté, céramique émaillée et cour sereine',
      ar: 'خشب منحوت وخزف مصقول وفناء هادئ',
      tr: 'Oyma ahşap, sırlı seramik ve huzurlu avlu',
    },
    caption: {
      en: 'Build the ceramic atelier and win the trophy',
      de: 'Baue das Keramikatelier und gewinne den Pokal',
      fr: 'Construisez l’atelier céramique et gagnez le trophée',
      ar: 'أكمل بناء مرسم الخزف واربح الكأس',
      tr: 'Seramik atölyesini tamamla ve kupayı kazan',
    },
  },
};

export const SHOWCASE_WORLD_NAMES_I18N: Readonly<
  Record<string, { name: Record<Language, string>; subtitle: Record<Language, string> }>
> = {
  cozy_house: {
    name: { en: 'Cozy House', de: 'Gemütliches Haus', fr: 'Maison Douillette', ar: 'البيت الدافئ', tr: 'Şirin Ev' },
    subtitle: { en: 'Warm garden cottage & golden roof', de: 'Warmer Garten & goldenes Dach', fr: 'Jardin fleuri et toit doré', ar: 'حديقة دافئة وسقف ذهبي', tr: 'Sıcak bahçe ve altın çatı' },
  },
  lighthouse: {
    name: { en: 'Lighthouse', de: 'Leuchtturm', fr: 'Phare', ar: 'المنارة', tr: 'Deniz Feneri' },
    subtitle: { en: 'Coastal beacon & ocean starlight', de: 'Küstenturm & Ozeanlicht', fr: 'Phare côtier et lumière marine', ar: 'برج ساحلي ونور المحيط', tr: 'Kıyı kulesi ve okyanus ışığı' },
  },
  fortress_castle: {
    name: { en: 'Fortress Castle', de: 'Festungsburg', fr: 'Château Fort', ar: 'القلعة الحصينة', tr: 'Kale' },
    subtitle: { en: 'Stone ramparts & royal bastions', de: 'Steinmauern & stolze Türme', fr: 'Remparts de pierre et bastions royaux', ar: 'أسوار حجرية وأبراج عظيمة', tr: 'Taş surlar ve görkemli burçlar' },
  },
  royal_chateau: {
    name: { en: 'Royal Chateau', de: 'Königsschloss', fr: 'Château Royal', ar: 'القصر الملكي', tr: 'Kraliyet Şatosu' },
    subtitle: { en: 'Crystal halls & sovereign crown', de: 'Kristallsäle & königliche Krone', fr: 'Salles de cristal et couronne royale', ar: 'قاعات بلورية وتاج إمبراطوري', tr: 'Kristal salonlar ve imparatorluk tacı' },
  },
  stone_arch_bridge: {
    name: { en: 'Stone Arch Bridge', de: 'Steinbogenbrücke', fr: 'Pont de Pierre', ar: 'الجسر الحجري', tr: 'Taş Köprü' },
    subtitle: { en: 'Twin stone arches over sunlit waters', de: 'Steinbögen über sonnigem Wasser', fr: 'Arches de pierre sur eaux claires', ar: 'أقواس حجرية فوق المياه الصافية', tr: 'İki yakayı birleştiren taş kemerler' },
  },
  sunlit_apartments: {
    name: { en: 'Sunlit Apartments', de: 'Sonnen-Wohnhaus', fr: 'Résidence du Soleil', ar: 'عمارة الشمس', tr: 'Güneş Apartmanı' },
    subtitle: { en: 'Balcony tiers & warm neighborhood glow', de: 'Sonnige Balkone & freundliche Nachbarschaft', fr: 'Balcons fleuris et douce lumière', ar: 'شرفات دافئة وحي مشرق', tr: 'Balkonlu katlar ve sıcak mahalle' },
  },
  wood_ceramic_atelier: {
    name: { en: 'Wood & Ceramic Atelier', de: 'Holz- & Keramikatelier', fr: 'Atelier Bois & Céramique', ar: 'مرسم الخشب والخزف', tr: 'Ahşap & Seramik Atölyesi' },
    subtitle: { en: 'Carved rosewood, glazed ceramic & acoustic court', de: 'Geschnitztes Holz, Keramik & stiller Hof', fr: 'Bois sculpté, céramique émaillée et cour acoustique', ar: 'خشب منحوت وخزف مصقول وفناء هادئ', tr: 'Oyma gül ağacı, sırlı seramik ve akustik avlu' },
  },
  tulip_windmill: {
    name: { en: 'Tulip Windmill', de: 'Tulpen-Windmühle', fr: 'Moulin des Tulipes', ar: 'طاحونة التوليب', tr: 'Lale Yel Değirmeni' },
    subtitle: { en: 'Meadow breeze & turning golden sails', de: 'Wiesenwind & goldene Flügel', fr: 'Brise des prés et ailes dorées', ar: 'نسيم المروج وأجنحة ذهبية', tr: 'Çayır rüzgârı ve dönen kanatlar' },
  },
  grand_clock_tower: {
    name: { en: 'Grand Clock Tower', de: 'Großer Uhrturm', fr: 'Grande Tour de l’Horloge', ar: 'برج الساعة الكبير', tr: 'Meydan Saat Kulesi' },
    subtitle: { en: 'Historic timepiece at the city square', de: 'Historische Uhr am Stadtplatz', fr: 'Horloge historique au cœur de la place', ar: 'ساعة تاريخية في قلب المدينة', tr: 'Şehrin kalbindeki tarihi kule' },
  },
  aegean_villa: {
    name: { en: 'Aegean Garden Villa', de: 'Ägäis-Gartenvilla', fr: 'Villa d’Égée', ar: 'فيلا حديقة إيجة', tr: 'Ege Bahçe Villası' },
    subtitle: { en: 'Whitewashed terraces & olive shade', de: 'Weiße Terrassen & Olivenschatten', fr: 'Terrasses blanches et ombre d’olivier', ar: 'شرفات بيضاء وظلال الزيتون', tr: 'Bembeyaz duvarlar ve zeytin gölgesi' },
  },
  bosphorus_bridge: {
    name: { en: 'Strait Suspension Bridge', de: 'Meerengen-Hängebrücke', fr: 'Pont Suspendu du Détroit', ar: 'جسر المضيق المعلق', tr: 'Boğaz Asma Köprüsü' },
    subtitle: { en: 'Twin-pylon cables spanning the strait', de: 'Zwei Pylone verbinden beide Ufer', fr: 'Câbles reliant deux continents', ar: 'أبراج وكابلات تصل الضفتين', tr: 'İki kıtayı bağlayan halat kuleler' },
  },
  emerald_palace: {
    name: { en: 'Emerald Palace', de: 'Smaragd-Palast', fr: 'Palais d’Émeraude', ar: 'قصر الزمرد', tr: 'Zümrüt Saray' },
    subtitle: { en: 'Three-domed marble courtyard palace', de: 'Marmorpalast mit drei Kuppeln', fr: 'Palais de marbre aux trois coupoles', ar: 'قصر رخامي بثلاث قباب', tr: 'Üç kubbeli görkemli mermer saray' },
  },
  cloudline_skyscraper: {
    name: { en: 'Cloudline Skyscraper', de: 'Wolken-Hochhaus', fr: 'Gratte-ciel des Nuages', ar: 'برج السحاب', tr: 'Bulut Gökdeleni' },
    subtitle: { en: 'Modern glass spire above the clouds', de: 'Moderner Glasturm über den Wolken', fr: 'Flèche de verre au-dessus des nuages', ar: 'برج زجاجي حديث يعانق السحاب', tr: 'Bulutları delen modern cam kule' },
  },
  heritage_station: {
    name: { en: 'Heritage Rail Station', de: 'Historischer Bahnhof', fr: 'Gare Historique', ar: 'المحطة التاريخية', tr: 'Tarihi Tren Garı' },
    subtitle: { en: 'Clock gable & vintage arched platforms', de: 'Uhrgiebel & klassische Bahnsteige', fr: 'Horloge ancienne et quais voûtés', ar: 'أقواس تاريخية وأرصفة عريقة', tr: 'Saatli kemer ve nostaljik peronlar' },
  },
  grand_aqueduct: {
    name: { en: 'Grand Stone Aqueduct', de: 'Großes Stein-Aquädukt', fr: 'Grand Aqueduc de Pierre', ar: 'القناطر الحجرية الكبرى', tr: 'Bozdoğan Su Kemeri' },
    subtitle: { en: 'Monumental two-tier stone water arches', de: 'Zweistöckige Steinbögen für klares Wasser', fr: 'Arches monumentales sur deux niveaux', ar: 'أقواس حجرية مزدوجة تحمل المياه', tr: 'Berrak suları taşıyan taş kemerler' },
  },
  waterfront_pavilion: {
    name: { en: 'Waterfront Pavilion', de: 'Ufer-Pavillon', fr: 'Pavillon du Rivage', ar: 'جناح الساحل', tr: 'Boğaz Köşkü' },
    subtitle: { en: 'Blossom garden & double-eaved pavilion', de: 'Blütengarten & eleganter Pavillon', fr: 'Jardin fleuri et pavillon double toit', ar: 'حديقة مزهرة وجناح أنيق', tr: 'Çiçekli bahçe ve çift saçaklı köşk' },
  },
  pine_chalet: {
    name: { en: 'Pine Ridge Chalet', de: 'Kiefern-Berghütte', fr: 'Chalet des Pins', ar: 'كوخ الصنوبر الجبلي', tr: 'Çamlı Dağ Evi' },
    subtitle: { en: 'Snowy peaks & cozy timber hearth', de: 'Schneegipfel & gemütlicher Holzofen', fr: 'Sommets enneigés et foyer chaleureux', ar: 'قمم ثلجية ومدفأة خشبية دافئة', tr: 'Karlı doruklar ve sıcak bacalı ev' },
  },
  wisdom_library: {
    name: { en: 'Wisdom Library', de: 'Bibliothek der Weisheit', fr: 'Bibliothèque de Sagesse', ar: 'مكتبة الحكمة', tr: 'Bilgelik Kütüphanesi' },
    subtitle: { en: 'Marble colonnade & timeless books', de: 'Marmorsäulen & zeitlose Bücher', fr: 'Colonnade de marbre et livres anciens', ar: 'أعمدة رخامية وكتب خالدة', tr: 'Mermer sütunlar ve kadim kitaplar' },
  },
  star_observatory: {
    name: { en: 'Star Observatory', de: 'Sternen-Observatorium', fr: 'Observatoire des Étoiles', ar: 'مرصد النجوم', tr: 'Yıldız Rasathanesi' },
    subtitle: { en: 'Hilltop dome gazing at starlight', de: 'Kristallkuppel unter dem Sternenhimmel', fr: 'Coupole de cristal tournée vers les astres', ar: 'قبة بلورية تطل على النجوم', tr: 'Gece göğüne açılan kristal kubbe' },
  },
  horizon_twin_towers: {
    name: { en: 'Horizon Twin Towers', de: 'Horizont-Zwillingstürme', fr: 'Tours Jumelles de l’Horizon', ar: 'برجا الأفق التوأم', tr: 'Ufuk İkiz Kuleleri' },
    subtitle: { en: 'Connected towers with a high skybridge', de: 'Verbundene Türme mit hoher Himmelsbrücke', fr: 'Tours jumelles reliées par une passerelle', ar: 'برجان متصلان بجسر سماوي عالٍ', tr: 'Gökyüzü köprüsüyle birleşen kuleler' },
  },
  silk_road_caravanserai: {
    name: { en: 'Silk Road Caravanserai', de: 'Seidenstraßen-Karawanserei', fr: 'Caravansérail de la Soie', ar: 'خان طريق الحرير', tr: 'İpek Yolu Kervansarayı' },
    subtitle: { en: 'Historic stone portal & sheltered court', de: 'Historisches Steintor & ruhiger Innenhof', fr: 'Portail de pierre et cour abritée', ar: 'بوابة حجرية تاريخية وفناء هادئ', tr: 'Tarihi taş kapı ve huzurlu avlu' },
  },
  painted_townhouses: {
    name: { en: 'Painted Townhouses', de: 'Bunte Stadthäuser', fr: 'Maisons de Ville Colorées', ar: 'منازل المدينة الملونة', tr: 'Renkli Şehir Konakları' },
    subtitle: { en: 'Cheerful twin-gabled street houses', de: 'Fröhliche Stadthäuser mit Doppelgiebel', fr: 'Maisons joyeuses aux pignons jumeaux', ar: 'منازل مبهجة بسقوف مزدوجة', tr: 'Çift çatılı neşeli sokak evleri' },
  },
  riverside_watermill: {
    name: { en: 'Riverside Watermill', de: 'Fluss-Wassermühle', fr: 'Moulin de la Rivière', ar: 'طاحونة النهر المائية', tr: 'Dere Su Değirmeni' },
    subtitle: { en: 'Spinning wheel along a woodland stream', de: 'Drehendes Mühlrad am Waldbach', fr: 'Roue tournante au fil du ruisseau', ar: 'دولاب مائي يدور على ضفة النهر', tr: 'Berrak dere kenarında dönen çark' },
  },
  royal_glasshouse: {
    name: { en: 'Royal Glasshouse', de: 'Königliches Glashaus', fr: 'Serre Royale', ar: 'البيت الزجاجي الملكي', tr: 'Kraliyet Cam Serası' },
    subtitle: { en: 'Sunlit conservatory & botanical palms', de: 'Sonniger Wintergarten & grüne Palmen', fr: 'Verrière ensoleillée et palmiers', ar: 'قبة زجاجية مشمسة وحديقة خضراء', tr: 'Güneşli cam kubbe ve botanik bahçe' },
  },
  eagle_citadel: {
    name: { en: 'Eagle Citadel', de: 'Adler-Zitadelle', fr: 'Citadelle de l’Aigle', ar: 'حصن النسر', tr: 'Kartal Hisarı' },
    subtitle: { en: 'Twin-keep mountain ridge fortress', de: 'Felsenfestung mit zwei hohen Türmen', fr: 'Forteresse jumelle sur la crête', ar: 'حصن جبلي شامخ ببرجين', tr: 'İkiz burçlu yüksek kaya hisarı' },
  },
};

export function composeLocalizedWorldName(
  prefix: LocalizedWorldPrefix,
  archetype: WorldArchetypeId,
  useAltNoun: boolean,
  lang: Language
): string {
  const spec = ARCHETYPE_I18N[archetype];
  const noun = useAltNoun ? spec.alt[lang] : spec.primary[lang];
  if (lang === 'de') {
    return `${prefix.de}-${noun}`;
  }
  if (lang === 'fr') {
    return `${noun} ${prefix.fr}`;
  }
  if (lang === 'ar') {
    return `${noun} ${prefix.ar}`;
  }
  return `${prefix[lang]} ${noun}`;
}
