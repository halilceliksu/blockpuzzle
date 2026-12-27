import type { GameMode, Language, MoveGrade } from '../types/game';

const TR_TRANSLATIONS = {
  // Brand & Home screen
  appTitle: 'Block Boom',
  appSubtitle: 'Meyve & Blok Bulmaca',
  continueLevel: 'Devam Et',
  continueLevelNumber: 'Bölüm {level} ile Devam Et',
  levelMap: 'Bölüm Haritası',
  endlessMode: 'Sonsuz Mod',
  endlessSubtitle: 'Sınırsız skor ve meyve hasadı',
  dailyChest: 'Günlük Sandık',
  dailyClaimed: 'Bugün Alındı',
  shop: 'Mağaza',
  achievements: 'Başarımlar',
  settings: 'Ayarlar',
  gold: 'Altın',
  stars: 'Yıldız',
  bestScore: 'En İyi Skor',
  playNow: 'Hemen Oyna',
  home: 'Ana Ekran',
  back: 'Geri',
  gemBank: 'Meyve Sepeti',

  // Resume Saved Session
  resumeGame: 'Kaldığın Oyuna Devam Et',
  resumeGameSubtitle: 'Kaydedilmiş tahtan seni bekliyor',
  discardSession: 'Kaydı Sil',

  // New Game Modes (Daily Challenge, 9x9 Blockudoku, Blitz Rush)
  dailyChallenge: 'Günlük Bulmaca',
  dailyChallengeSubtitle: 'Her gün tüm oyuncular için taze özel bulmaca',
  dailyCompletedBadge: 'Bugün Tamamlandı',
  dailyCalendarTitle: 'Günlük Bulmaca Takvimi',
  dailyMonthlyTrophy: 'Aylık Kupa',
  dailyTrophyProgress: '{count}/{target} Gün',
  trophy_none: 'Kupa Yok',
  trophy_bronze: 'Bronz Kupa',
  trophy_silver: 'Gümüş Kupa',
  trophy_gold: 'Altın Kupa',
  subgridMode: '9×9 Blockudoku',
  subgridModeSubtitle: 'Satır, sütun ve 3×3 bölgeleri temizle',
  blitzMode: 'Hızlı Mod',
  blitzModeSubtitle: 'Zamana karşı yüksek tempo kombo yarışı',
  blitzTimeLeft: '{seconds} sn',
  blitzTimeBonus: '+{sec}sn',
  blitzTimeUp: 'Süre Doldu!',

  // Daily Chest modal
  dailyChestTitle: 'Günlük Hazine Sandığı',
  dailyChestSubtitle: 'Her gün giriş yap, artan altın ve güçlendirici ödüllerini topla.',
  dailyDayLabel: 'Gün {day}',
  dailyStreakLabel: '{days} Günlük Seri',
  dailyClaimButton: 'Sandığı Aç',
  claimDaily: 'Sandığı Aç',
  dailyRewardReceived: '+{gold} Altın kazanıldı!',
  dailyComeBackTomorrow: 'Yarın yeni ödül için tekrar gel!',
  dailyRewardGold: '+{amount} Altın',

  // Daily Quests
  dailyQuests: 'Günlük Görevler',
  dailyQuestsSubtitle: 'Görevleri tamamla, her gün ekstra altın ve XP kazan.',
  rerollQuest: 'Değiştir',
  rerollUsed: 'Günlük hak kullanıldı',
  questCompleted: 'Tamamlandı!',
  questProgress: '{current}/{target}',

  // Crown Rank & XP
  crownRank: 'Taç Rütbesi',
  rankLevel: 'Rütbe {level}',
  xpLabel: '{xp} XP',
  xpEarned: '+{xp} XP',
  maxRankReached: 'En Yüksek Rütbe!',

  // Hall of Fame & Win Streak
  hallOfFame: 'Şöhretler Salonu',
  hallOfFameEmpty: 'Henüz kayıtlı rekor yok.',
  winStreak: 'Galibiyet Serisi',
  winStreakCount: '{count} Galibiyet Serisi',

  // Map & Chapters
  mapTitle: 'Kraliyet Haritası',
  chapterLabel: 'Bölüm {index}',
  chapterProgress: '{completed}/{total} Tamamlandı',
  lockedLevel: 'Önceki bölümü tamamla',
  allLevelsCompleted: 'Tüm 500 Yapı (15.000 Bölüm) Tamamlandı!',
  bossLevelBadge: 'Büyük Hazine',
  chapterChest: 'Diyar Hazine Sandığı',
  claimChapterChest: 'Hazineyi Aç',
  chapterChestClaimed: 'Hazine Açıldı',
  chapterChestLocked: 'Diyardaki tüm bölümleri bitir',
  parMovesLabel: 'Hedef Hamle: {par}',
  parAchieved: 'Par Başarısı!',
  difficulty_easy: 'Kolay',
  difficulty_medium: 'Orta',
  difficulty_hard: 'Zor',
  difficulty_expert: 'Uzman',
  difficulty_master: 'Usta',

  // Gameplay HUD
  levelLabel: 'Bölüm',
  levelNumber: 'Bölüm {level}',
  score: 'Skor',
  goals: 'Hedefler',
  streak: 'Seri',
  combo: 'Kombo',
  moves: 'Hamle',
  pause: 'Duraklat',
  restart: 'Yeniden Başlat',
  hint: 'İpucu',
  hintActive: 'Önerilen Hamle',
  hintUnavailable: 'Uygun hamle bulunamadı',
  noFitBadge: 'Sığmıyor',
  boosterHammer: 'Çekiç',
  boosterShuffle: 'Karıştır',
  boosterBomb: '3×3 Yıldız',
  boosterUndo: 'Geri Al',
  boosterRotate: 'Döndür',
  boosterSelectCell: 'Kırmak istediğin bir kareye dokun',
  boosterSelectBombCell: 'Temizlemek istediğin 3×3 merkeze dokun',
  boosterSelectRotatePiece: 'Döndürmek istediğin tepsi parçasına dokun',
  boosterCancel: 'İptal',
  undoUnavailable: 'Geri alınacak hamle yok',

  // Hold / Reserve Slot
  holdSlot: 'Yedek',
  holdEmpty: 'Parça Sakla',
  holdSwap: 'Değiştir',
  holdUsed: 'Bu Elde Kullanıldı',
  holdHint: 'Seçili parçayı saklamak için Yedek yuvasına dokun',

  // Golden Rush (Fever Mode) & Board Tension
  feverMode: 'Altın Tempo',
  feverActive: 'ALTIN TEMPO AKTİF!',
  feverCharge: 'Altın Tempo Barı',
  feverTurnsLeft: '{turns} Hamle Kaldı',
  feverMultiplier: '2× Skor Çarpanı',
  boardTensionSafe: 'Rahat',
  boardTensionCaution: 'Dikkat',
  boardTensionCritical: 'Kritik!',

  // Fruits, Block Colors, Goals & Special Tiles
  gem_diamond: 'Ananas',
  gem_gold: 'Portakal',
  gem_ruby: 'Çilek',
  gem_emerald: 'Armut',
  gem_sapphire: 'Üzüm',
  color_amber: 'Altın',
  color_crimson: 'Kırmızı',
  color_emerald: 'Yeşil',
  color_sapphire: 'Mavi',
  color_amethyst: 'Mor',
  color_cyan: 'Turkuaz',
  color_rose: 'Pembe',
  color_obsidian: 'Obsidyen',
  goal_clear_ice: 'Buz Erit',
  goal_clear_lines: 'Satır Temizle',
  goal_score: 'Hedef Skor',
  special_multiplier2x: '2× Çarpan',
  special_row_blast: 'Satır Işını',
  special_col_blast: 'Sütun Işını',
  special_prism: 'Prizma Yıldızı',

  // Combo callouts
  callout_double: 'ÇİFTE TEMİZLİK!',
  callout_triple: 'ÜÇLÜ HASAT!',
  callout_quad: 'MUHTEŞEM DÖRTLÜ!',
  callout_allclear: 'TAHTA TERTEMİZ!',
  callout_streak: 'SERİ x{count}!',
  callout_subgrid: '3×3 BÖLGE TEMİZ!',
  callout_clutch: 'SON AN KURTARIŞI!',
  callout_harmony: 'RENK UYUMU BONUSU!',
  callout_fever: 'ALTIN TEMPO!',

  // Victory / Defeat / Pause modals & Grades
  victoryTitle: 'Bölüm Tamamlandı!',
  victorySubtitle: 'Meyveler ustalıkla toplandı.',
  nextLevel: 'Sonraki Bölüm',
  replay: 'Tekrar Oyna',
  backToMap: 'Haritaya Dön',
  goldEarned: 'Kazanılan Altın',
  newRecord: 'Yeni Rekor!',
  defeatTitle: 'Hamle Kalmadı',
  defeatSubtitle: 'Kalan parçalar tahtaya sığmıyor.',
  defeatReason: 'Tahtada uygun boş alan kalmadığı için tur sona erdi.',
  reviveShuffle: 'Karıştır ve Devam Et',
  tryAgain: 'Tekrar Dene',
  pausedTitle: 'Oyun Duraklatıldı',
  resume: 'Devam Et',
  quitToMap: 'Haritaya Çık',
  shareScore: 'Skoru Paylaş',
  scoreCopied: 'Skor kartı panoya kopyalandı!',
  gradeLabel: 'Derece',
  grade_S: 'S — Efsanevi',
  grade_A: 'A — Usta',
  grade_B: 'B — Harika',
  grade_C: 'C — Tamamlandı',

  // Shop & Themes
  shopTitle: 'Block Boom Mağazası',
  boostersTab: 'Güçlendiriciler',
  themesTab: 'Temalar',
  owned: 'Sahipsin',
  equipped: 'Aktif',
  equip: 'Kuşan',
  buy: 'Satın Al',
  free: 'Ücretsiz',
  notEnoughGold: 'Yetersiz Altın',
  hammerDesc: 'Seçtiğin tek bir dolu kareyi, buzu veya kilidi anında kırar.',
  shuffleDesc: 'Elindeki 3 parçayı tahtaya uyumlu yepyeni parçalarla değiştirir.',
  bombDesc: 'Seçtiğin merkezin etrafındaki 3×3 alanı temizleyip meyveleri toplar.',
  undoDesc: 'Son yerleştirdiğin hamleyi geri alır ve tahtayı önceki haline döndürür.',
  rotateDesc: 'Seçtiğin tepsi parçasını saat yönünde 90° döndürür.',
  royalBundle: 'Kraliyet Paketi',
  royalBundleDesc: '2 Çekiç, 2 Karıştır, 1 3×3 Yıldız, 3 Geri Al ve 3 Döndür — büyük fırsat!',
  royalBundleSavings: '%58 İndirim',
  bundlePurchased: 'Kraliyet Paketi envantere eklendi!',
  theme_obsidian_gold: 'Obsidyen & Altın',
  theme_emerald_palace: 'Zümrüt Saray',
  theme_midnight_sapphire: 'Gece Safiri',
  theme_ivory_marble: 'Fildişi Mermer',
  theme_royal_amethyst: 'Kraliyet Ametisti',
  theme_warm_walnut: 'Sıcak Ceviz',

  // Achievements & Stats
  achievementsTitle: 'Başarımlar & İstatistikler',
  statsTab: 'İstatistikler',
  trophiesTab: 'Başarımlar',
  claimReward: 'Ödülü Al',
  claimed: 'Alındı',
  locked: 'Kilitli',
  achievementUnlocked: 'Başarım Açıldı!',
  statGamesPlayed: 'Oynanan Oyun',
  statLevelsCompleted: 'Tamamlanan Bölüm',
  statTotalLines: 'Temizlenen Satır',
  statDiamonds: 'Toplam Ananas',
  statGoldGems: 'Toplam Portakal',
  statRubies: 'Toplam Çilek',
  statEmeralds: 'Toplam Armut',
  statSapphires: 'Toplam Üzüm',
  statTotalGems: 'Toplam Meyve',
  statBlocksPlaced: 'Yerleştirilen Blok',
  statMaxStreak: 'En Uzun Seri',
  statMaxMultiClear: 'En Yüksek Çoklu Temizlik',
  statTotalStars: 'Toplam Yıldız',
  statEndlessBest: 'Sonsuz Mod Rekoru',
  statDailyCompleted: 'Günlük Bulmacalar',
  statSubgridClears: '3×3 Bölge Temizliği',
  statSubgridBest: '9×9 En İyi Skor',
  statBlitzBest: 'Hızlı Mod Rekoru',
  statFeverActivations: 'Altın Tempo Aktivasyonu',
  statClutchSaves: 'Son An Kurtarışı',
  statChapterChests: 'Açılan Diyar Hazinesi',

  // Settings & Backup
  settingsTitle: 'Ayarlar',
  language: 'Dil',
  languageTr: 'Türkçe',
  languageEn: 'English',
  sfx: 'Ses Efektleri',
  music: 'Arka Plan Müziği',
  sfxVolume: 'Efekt Seviyesi',
  musicVolume: 'Müzik Seviyesi',
  soundPack: 'Ses Paketi',
  soundPack_crystal_harp: 'Kristal Tını',
  soundPack_artisan_wood: 'Ahşap Tını',
  soundPack_celestial_synth: 'Yumuşak Tını',
  haptics: 'Dokunsal Titreşim',
  colorblindMode: 'Renk Körü Desenleri',
  highContrast: 'Yüksek Kontrast',
  reducedMotion: 'Azaltılmış Hareket',
  placementHints: 'Yerleştirme İpuçları',
  keyboardHints: 'Klavye Kısayolları',
  keyboardShortcutBar: '1–3 Parça · R Döndür · H Yedek · Z Geri Al · ? İpucu',
  backupSection: 'Yedekleme & Aktarım',
  backupSectionTitle: 'Yedekleme & Aktarım',
  exportBackup: 'Yedeği Dışa Aktar',
  exportCopyJson: 'Kodu Kopyala',
  exportDownloadJson: 'Dosya İndir',
  importBackup: 'Yedeği İçe Aktar',
  importApply: 'Yedeği Yükle',
  importFromFile: 'Dosyadan Seç',
  backupCopied: 'Yedek kodu panoya kopyalandı!',
  backupDownloaded: 'Yedek dosyası indirildi!',
  backupImported: 'Profil yedeği başarıyla geri yüklendi!',
  backupRestored: 'Profil yedeği başarıyla geri yüklendi!',
  backupInvalid: 'Geçersiz yedek verisi. Lütfen kontrol et.',
  backupPastePlaceholder: 'Dışa aktarılan JSON yedeğini buraya yapıştır...',
  importPastePlaceholder: 'Dışa aktarılan JSON yedeğini buraya yapıştır...',
  resetProgress: 'İlerlemeyi Sıfırla',
  resetConfirm: 'Tüm bölümler, altınlar ve başarımlar kalıcı olarak silinecek. Emin misin?',
  confirm: 'Onayla',
  cancel: 'Vazgeç',
  close: 'Kapat',

  // Onboarding
  onboardingTitle: 'Block Boom’a Hoş Geldin',
  onboardingStep1: 'Meyveli Tetris parçalarını ızgaraya sürükleyip yerleştir.',
  onboardingStep2: 'Yatay veya dikey satırları tamamlayarak çilek, armut ve ananas gibi meyveleri topla.',
  onboardingStep3: 'Ardışık kombolarla seri bonusları kazan, zor anlarda güçlendiricileri kullan.',
  onboardingStart: 'Maceraya Başla',

  // Hall of Fame Modal
  hallOfFameTitle: 'Şöhretler Salonu',
  hallOfFameSubtitle: 'Sonsuz, 9×9 ve Hızlı Moddaki en yüksek 5 skorun',
  hallOfFameRank: '#{rank}',
  hallOfFameLines: '{lines} satır',
  hallOfFameStreak: '{streak}× seri',

  // Mastery & Completionist Tracker
  masteryTitle: 'Block Boom Ustalığı',
  masteryPercent: '%{percent} Tamamlandı',
  masteryLevels: '{done}/{total} Bölüm',
  masteryStars: '{done}/{total} Yıldız',
  masteryAchievements: '{done}/{total} Başarım',
  masteryThemes: '{done}/{total} Tema',
  masteryChests: '{done}/{total} Sandık',

  // Win-Streak Bonus
  winStreakBonusActive: 'Seri Bonusu: +%{percent} Altın',
  winStreakBonusNext: 'Üst üste 2 galibiyetle +%10 altın bonusu aç!',
  winStreakGoldBonus: '+{amount} Seri Bonusu',

  // How to Play Modal
  howToPlay: 'Nasıl Oynanır',
  howToPlayTitle: 'Block Boom Rehberi',
  howToPlayBasicsTitle: 'Temel Kurallar',
  howToPlayBasicsBody:
    'Tepsideki 3 parçayı ızgaraya yerleştir. Yatay veya dikey satırları doldurarak meyveleri ve bölüm hedeflerini tamamla.',
  howToPlayFeverTitle: 'Seri & Altın Tempo',
  howToPlayFeverBody:
    'Üst üste temizlik yaparak Altın Tempo barını doldur. Altın Tempo aktifken 3 hamle boyunca 2× skor kazanırsın!',
  howToPlayToolsTitle: 'Güçlendiriciler',
  howToPlayToolsBody:
    'Sıkıştığında Döndür, Çekiç ve Karıştır butonlarıyla yol açıp bölüm hedeflerini tamamlayabilirsin.',
  howToPlaySpecialsTitle: 'Özel Taşlar',
  howToPlaySpecialsBody:
    '2× Çarpan, Satır/Sütun Işını ve Prizma taşlarını temizleyerek zincirleme temizlikler oluştur.',

  // Share & Backup polish
  shareFailed: 'Skor kartı kopyalanamadı.',
  backupExportHint: 'İlerlemeni cihazlar arasında taşımak için yedek kodunu kopyala.',
  backupImportButton: 'Yedeği Yükle',
  chapterChestBonusLabel: '+{gold} Altın & Güçlendirici',

  // Cycle 3 Polish, Offline & Gameplay Hints
  offlineReady: 'Çevrimdışı Hazır',
  offlineNotice: 'İnternet yok — ilerlemen cihazında güvenle saklanıyor.',
  updateButton: 'Güncelle',
  updatingButton: 'İndiriliyor...',
  restartToUpdateButton: 'Yeniden Başlat',
  updateAvailableAria: 'Yeni güncelleme mevcut, güncellemek için dokun',
  storageUnavailableNotice:
    'Tarayıcı depolaması kapalı — ilerleme bu oturumda bellekte tutuluyor.',
  criticalMovesLeft: 'Son {count} Hamle!',
  symmetricNoRotate: 'Bu şekil döndürüldüğünde değişmez',
  dailyVaultLabel: 'Günlük Kasa',
  restockBadge: 'Tükendi',
  recommendedLabel: 'Önerilen',
} as const;

export type TranslationKey = keyof typeof TR_TRANSLATIONS;

const EN_TRANSLATIONS: Record<TranslationKey, string> = {
  // Brand & Home screen
  appTitle: 'Block Boom',
  appSubtitle: 'Fruit & Block Puzzle',
  continueLevel: 'Continue',
  continueLevelNumber: 'Continue Level {level}',
  levelMap: 'Level Map',
  endlessMode: 'Endless Mode',
  endlessSubtitle: 'Limitless high-score & fruit harvest',
  dailyChest: 'Daily Chest',
  dailyClaimed: 'Claimed Today',
  shop: 'Shop',
  achievements: 'Achievements',
  settings: 'Settings',
  gold: 'Gold',
  stars: 'Stars',
  bestScore: 'Best Score',
  playNow: 'Play Now',
  home: 'Home',
  back: 'Back',
  gemBank: 'Fruit Basket',

  // Resume Saved Session
  resumeGame: 'Resume Saved Game',
  resumeGameSubtitle: 'Your saved board is waiting for you',
  discardSession: 'Discard',

  // New Game Modes (Daily Challenge, 9x9 Blockudoku, Blitz Rush)
  dailyChallenge: 'Daily Challenge',
  dailyChallengeSubtitle: 'A fresh handcrafted puzzle shared daily',
  dailyCompletedBadge: 'Completed Today',
  dailyCalendarTitle: 'Daily Challenge Calendar',
  dailyMonthlyTrophy: 'Monthly Trophy',
  dailyTrophyProgress: '{count}/{target} Days',
  trophy_none: 'No Trophy Yet',
  trophy_bronze: 'Bronze Trophy',
  trophy_silver: 'Silver Trophy',
  trophy_gold: 'Gold Trophy',
  subgridMode: '9×9 Blockudoku',
  subgridModeSubtitle: 'Clear rows, columns, and 3×3 subgrids',
  blitzMode: 'Blitz Rush',
  blitzModeSubtitle: 'High-speed combo race against the clock',
  blitzTimeLeft: '{seconds}s',
  blitzTimeBonus: '+{sec}s',
  blitzTimeUp: 'Time’s Up!',

  // Daily Chest modal
  dailyChestTitle: 'Daily Treasure Chest',
  dailyChestSubtitle: 'Return each day for escalating gold and luxury booster rewards.',
  dailyDayLabel: 'Day {day}',
  dailyStreakLabel: '{days}-Day Streak',
  dailyClaimButton: 'Open Chest',
  claimDaily: 'Open Chest',
  dailyRewardReceived: '+{gold} Gold earned!',
  dailyComeBackTomorrow: 'Come back tomorrow for your next reward!',
  dailyRewardGold: '+{amount} Gold',

  // Daily Quests
  dailyQuests: 'Daily Quests',
  dailyQuestsSubtitle: 'Complete missions each day for extra gold and XP.',
  rerollQuest: 'Reroll',
  rerollUsed: 'Reroll used today',
  questCompleted: 'Completed!',
  questProgress: '{current}/{target}',

  // Crown Rank & XP
  crownRank: 'Crown Rank',
  rankLevel: 'Rank {level}',
  xpLabel: '{xp} XP',
  xpEarned: '+{xp} XP',
  maxRankReached: 'Maximum Rank!',

  // Hall of Fame & Win Streak
  hallOfFame: 'Hall of Fame',
  hallOfFameEmpty: 'No records logged yet.',
  winStreak: 'Win Streak',
  winStreakCount: '{count} Win Streak',

  // Map & Chapters
  mapTitle: 'Royal Campaign Map',
  chapterLabel: 'Chapter {index}',
  chapterProgress: '{completed}/{total} Cleared',
  lockedLevel: 'Complete the previous level to unlock',
  allLevelsCompleted: 'All 500 Structures (15,000 Levels) Completed!',
  bossLevelBadge: 'Grand Vault',
  chapterChest: 'Chapter Vault Chest',
  claimChapterChest: 'Open Vault',
  chapterChestClaimed: 'Vault Claimed',
  chapterChestLocked: 'Clear all levels in this chapter',
  parMovesLabel: 'Par Moves: {par}',
  parAchieved: 'Under Par!',
  difficulty_easy: 'Easy',
  difficulty_medium: 'Medium',
  difficulty_hard: 'Hard',
  difficulty_expert: 'Expert',
  difficulty_master: 'Master',

  // Gameplay HUD
  levelLabel: 'Level',
  levelNumber: 'Level {level}',
  score: 'Score',
  goals: 'Goals',
  streak: 'Streak',
  combo: 'Combo',
  moves: 'Moves',
  pause: 'Pause',
  restart: 'Restart',
  hint: 'Hint',
  hintActive: 'Suggested Move',
  hintUnavailable: 'No valid move found',
  noFitBadge: 'No Fit',
  boosterHammer: 'Hammer',
  boosterShuffle: 'Shuffle',
  boosterBomb: 'Star Clear',
  boosterUndo: 'Undo',
  boosterRotate: 'Rotate',
  boosterSelectCell: 'Tap a cell on the board to clear',
  boosterSelectBombCell: 'Tap the center of a 3×3 area to clear',
  boosterSelectRotatePiece: 'Tap a tray piece to rotate it 90°',
  boosterCancel: 'Cancel',
  undoUnavailable: 'No move to undo',

  // Hold / Reserve Slot
  holdSlot: 'Hold',
  holdEmpty: 'Hold Piece',
  holdSwap: 'Swap',
  holdUsed: 'Used This Deal',
  holdHint: 'Tap Hold to bank the selected piece for later',

  // Golden Rush (Fever Mode) & Board Tension
  feverMode: 'Golden Rush',
  feverActive: 'GOLDEN RUSH ACTIVE!',
  feverCharge: 'Golden Rush Gauge',
  feverTurnsLeft: '{turns} Turns Left',
  feverMultiplier: '2× Score Multiplier',
  boardTensionSafe: 'Safe',
  boardTensionCaution: 'Caution',
  boardTensionCritical: 'Critical!',

  // Fruits, Block Colors, Goals & Special Tiles
  gem_diamond: 'Pineapple',
  gem_gold: 'Orange',
  gem_ruby: 'Strawberry',
  gem_emerald: 'Pear',
  gem_sapphire: 'Grape',
  color_amber: 'Amber',
  color_crimson: 'Crimson',
  color_emerald: 'Emerald',
  color_sapphire: 'Sapphire',
  color_amethyst: 'Amethyst',
  color_cyan: 'Cyan',
  color_rose: 'Rose',
  color_obsidian: 'Obsidian',
  goal_clear_ice: 'Melt Ice',
  goal_clear_lines: 'Clear Lines',
  goal_score: 'Target Score',
  special_multiplier2x: '2× Multiplier',
  special_row_blast: 'Row Beam',
  special_col_blast: 'Column Beam',
  special_prism: 'Prism Star',

  // Combo callouts
  callout_double: 'DOUBLE CLEAR!',
  callout_triple: 'TRIPLE CLEAR!',
  callout_quad: 'QUAD CLEAR!',
  callout_allclear: 'ALL CLEAR!',
  callout_streak: 'STREAK x{count}!',
  callout_subgrid: '3×3 SUBGRID CLEAR!',
  callout_clutch: 'CLUTCH SAVE!',
  callout_harmony: 'HARMONY BONUS!',
  callout_fever: 'GOLDEN RUSH!',

  // Victory / Defeat / Pause modals & Grades
  victoryTitle: 'Level Complete!',
  victorySubtitle: 'All fruits harvested cleanly.',
  nextLevel: 'Next Level',
  replay: 'Replay',
  backToMap: 'Back to Map',
  goldEarned: 'Gold Earned',
  newRecord: 'New Record!',
  defeatTitle: 'Out of Moves',
  defeatSubtitle: 'No remaining pieces fit on the board.',
  defeatReason: 'The round ended because no valid placement remained.',
  reviveShuffle: 'Shuffle & Revive',
  tryAgain: 'Try Again',
  pausedTitle: 'Game Paused',
  resume: 'Resume',
  quitToMap: 'Quit to Map',
  shareScore: 'Share Score',
  scoreCopied: 'Score card copied to clipboard!',
  gradeLabel: 'Grade',
  grade_S: 'S — Legendary',
  grade_A: 'A — Masterful',
  grade_B: 'B — Great',
  grade_C: 'C — Cleared',

  // Shop & Themes
  shopTitle: 'Block Boom Boutique',
  boostersTab: 'Boosters',
  themesTab: 'Themes',
  owned: 'Owned',
  equipped: 'Equipped',
  equip: 'Equip',
  buy: 'Buy',
  free: 'Free',
  notEnoughGold: 'Not Enough Gold',
  hammerDesc: 'Instantly shatters any single filled cell, frost layer, or lock.',
  shuffleDesc: 'Replaces your current tray with 3 fresh board-friendly pieces.',
  bombDesc: 'Clears a 3×3 area around your target cell and collects its fruits.',
  undoDesc: 'Rewinds your last placement and restores the previous board state.',
  rotateDesc: 'Rotates your selected tray piece 90° clockwise.',
  royalBundle: 'Royal Bundle',
  royalBundleDesc: '2 Hammers, 2 Shuffles, 1 Star Clear, 3 Undos & 3 Rotates — massive savings!',
  royalBundleSavings: '58% Off',
  bundlePurchased: 'Royal Bundle added to your inventory!',
  theme_obsidian_gold: 'Obsidian & Gold',
  theme_emerald_palace: 'Emerald Palace',
  theme_midnight_sapphire: 'Midnight Sapphire',
  theme_ivory_marble: 'Ivory Marble',
  theme_royal_amethyst: 'Royal Amethyst',
  theme_warm_walnut: 'Warm Walnut',

  // Achievements & Stats
  achievementsTitle: 'Achievements & Stats',
  statsTab: 'Statistics',
  trophiesTab: 'Trophies',
  claimReward: 'Claim Reward',
  claimed: 'Claimed',
  locked: 'Locked',
  achievementUnlocked: 'Achievement Unlocked!',
  statGamesPlayed: 'Games Played',
  statLevelsCompleted: 'Levels Completed',
  statTotalLines: 'Lines Cleared',
  statDiamonds: 'Total Pineapples',
  statGoldGems: 'Total Oranges',
  statRubies: 'Total Strawberries',
  statEmeralds: 'Total Pears',
  statSapphires: 'Total Grapes',
  statTotalGems: 'Total Fruits',
  statBlocksPlaced: 'Blocks Placed',
  statMaxStreak: 'Best Streak',
  statMaxMultiClear: 'Best Multi-Clear',
  statTotalStars: 'Total Stars',
  statEndlessBest: 'Endless Best',
  statDailyCompleted: 'Daily Puzzles',
  statSubgridClears: '3×3 Subgrid Clears',
  statSubgridBest: '9×9 Best Score',
  statBlitzBest: 'Blitz Best Score',
  statFeverActivations: 'Golden Rush Activations',
  statClutchSaves: 'Clutch Saves',
  statChapterChests: 'Chapter Vaults Claimed',

  // Settings & Backup
  settingsTitle: 'Settings',
  language: 'Language',
  languageTr: 'Türkçe',
  languageEn: 'English',
  sfx: 'Sound Effects',
  music: 'Background Music',
  sfxVolume: 'SFX Volume',
  musicVolume: 'Music Volume',
  soundPack: 'Sound Pack',
  soundPack_crystal_harp: 'Crystal Chime',
  soundPack_artisan_wood: 'Warm Wood',
  soundPack_celestial_synth: 'Soft Tone',
  haptics: 'Haptic Feedback',
  colorblindMode: 'Colorblind Symbols',
  highContrast: 'High Contrast',
  reducedMotion: 'Reduced Motion',
  placementHints: 'Placement Hints',
  keyboardHints: 'Keyboard Shortcuts',
  keyboardShortcutBar: '1–3 Piece · R Rotate · H Hold · Z Undo · ? Hint',
  backupSection: 'Backup & Transfer',
  backupSectionTitle: 'Backup & Transfer',
  exportBackup: 'Export Backup',
  exportCopyJson: 'Copy Code',
  exportDownloadJson: 'Download File',
  importBackup: 'Import Backup',
  importApply: 'Restore Backup',
  importFromFile: 'Choose File',
  backupCopied: 'Backup code copied to clipboard!',
  backupDownloaded: 'Backup file downloaded!',
  backupImported: 'Profile backup restored successfully!',
  backupRestored: 'Profile backup restored successfully!',
  backupInvalid: 'Invalid backup data. Please check and try again.',
  backupPastePlaceholder: 'Paste exported JSON backup here...',
  importPastePlaceholder: 'Paste exported JSON backup here...',
  resetProgress: 'Reset Progress',
  resetConfirm: 'All levels, gold, and achievements will be permanently cleared. Are you sure?',
  confirm: 'Confirm',
  cancel: 'Cancel',
  close: 'Close',

  // Onboarding
  onboardingTitle: 'Welcome to Block Boom',
  onboardingStep1: 'Drag and place fruit-topped Tetris blocks onto the board.',
  onboardingStep2: 'Complete full rows or columns to shatter lines and collect juicy fruits like strawberries & pears.',
  onboardingStep3: 'Chain consecutive clears for streak bonuses and use boosters when stuck.',
  onboardingStart: 'Start Playing',

  // Hall of Fame Modal
  hallOfFameTitle: 'Hall of Fame',
  hallOfFameSubtitle: 'Your top 5 high scores across Endless, 9×9, and Blitz',
  hallOfFameRank: '#{rank}',
  hallOfFameLines: '{lines} lines',
  hallOfFameStreak: '{streak}× streak',

  // Mastery & Completionist Tracker
  masteryTitle: 'Block Boom Mastery',
  masteryPercent: '{percent}% Complete',
  masteryLevels: '{done}/{total} Levels',
  masteryStars: '{done}/{total} Stars',
  masteryAchievements: '{done}/{total} Achievements',
  masteryThemes: '{done}/{total} Themes',
  masteryChests: '{done}/{total} Chests',

  // Win-Streak Bonus
  winStreakBonusActive: 'Streak Bonus: +{percent}% Gold',
  winStreakBonusNext: 'Win 2 levels in a row to unlock +10% bonus gold!',
  winStreakGoldBonus: '+{amount} Streak Bonus',

  // How to Play Modal
  howToPlay: 'How to Play',
  howToPlayTitle: 'How to Play Block Boom',
  howToPlayBasicsTitle: 'Core Rules',
  howToPlayBasicsBody:
    'Place pieces from your tray onto the grid. Fill full rows or columns to collect fruits and complete level goals.',
  howToPlayFeverTitle: 'Streaks & Golden Rush',
  howToPlayFeverBody:
    'Chain consecutive clears to fill the Golden Rush gauge. While active, earn 2× score for 3 turns!',
  howToPlayToolsTitle: 'Boosters',
  howToPlayToolsBody:
    'When the board gets tight, use Rotate, Hammer, and Shuffle to open space and complete your level goals.',
  howToPlaySpecialsTitle: 'Special Tiles',
  howToPlaySpecialsBody:
    'Clear 2× Multipliers, Row/Column Beams, and Prism Stars to trigger sparkling chain clears.',

  // Share & Backup polish
  shareFailed: 'Could not copy score card.',
  backupExportHint: 'Copy your backup JSON to transfer progress across devices.',
  backupImportButton: 'Restore Backup',
  chapterChestBonusLabel: '+{gold} Gold & Boosters',

  // Cycle 3 Polish, Offline & Gameplay Hints
  offlineReady: 'Offline Ready',
  offlineNotice: 'You are offline — your progress is safely saved on this device.',
  updateButton: 'Update',
  updatingButton: 'Updating...',
  restartToUpdateButton: 'Restart',
  updateAvailableAria: 'New update available, tap to update',
  storageUnavailableNotice:
    'Browser storage is disabled — progress is kept in memory for this session.',
  criticalMovesLeft: '{count} Moves Left!',
  symmetricNoRotate: 'This shape is already symmetric',
  dailyVaultLabel: 'Daily Vault',
  restockBadge: 'Restock',
  recommendedLabel: 'Recommended',
};

export const TRANSLATIONS: Record<Language, Record<string, string>> = {
  tr: { ...TR_TRANSLATIONS },
  en: { ...EN_TRANSLATIONS },
};

export function t(
  lang: Language,
  key: string,
  params?: Record<string, string | number>
): string {
  const dictionary = TRANSLATIONS[lang] ?? TRANSLATIONS.tr;
  const template =
    dictionary[key] ?? TRANSLATIONS.tr[key] ?? TRANSLATIONS.en[key] ?? key;

  if (!params) {
    return template;
  }

  return template.replace(/\{(\w+)\}/g, (match, token: string) => {
    let value = params[token];
    if (value === undefined && token === 'sec') {
      value = params.seconds;
    } else if (value === undefined && token === 'seconds') {
      value = params.sec;
    }
    return value !== undefined ? String(value) : match;
  });
}

export function formatNumber(lang: Language, value: number): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US';
  return new Intl.NumberFormat(locale).format(safeValue);
}

export interface ShareCardParams {
  lang: Language;
  mode: GameMode;
  levelId?: number | null;
  levelName?: string;
  dailyDateKey?: string | null;
  score: number;
  stars?: number;
  grade?: MoveGrade;
  linesCleared: number;
  maxStreak: number;
  diamonds: number;
  goldGems: number;
}

export function formatShareCard(params: ShareCardParams): string {
  const {
    lang,
    mode,
    levelId,
    levelName,
    dailyDateKey,
    score,
    stars,
    grade,
    linesCleared,
    maxStreak,
    diamonds,
    goldGems,
  } = params;

  let modeLabel: string;
  if (mode === 'level') {
    const num = levelId ?? 1;
    const baseLabel = t(lang, 'levelNumber', { level: num });
    modeLabel = levelName ? `${baseLabel} (${levelName})` : baseLabel;
  } else if (mode === 'daily') {
    const baseLabel = t(lang, 'dailyChallenge');
    modeLabel = dailyDateKey ? `${baseLabel} (${dailyDateKey})` : baseLabel;
  } else if (mode === 'subgrid') {
    modeLabel = t(lang, 'subgridMode');
  } else if (mode === 'blitz') {
    modeLabel = t(lang, 'blitzMode');
  } else {
    modeLabel = t(lang, 'endlessMode');
  }

  const lines: string[] = [`🍓 ${t(lang, 'appTitle')} · ${modeLabel}`];

  const badgeParts: string[] = [];
  if (typeof stars === 'number' && Number.isFinite(stars)) {
    const clampedStars = Math.min(3, Math.max(0, Math.floor(stars)));
    badgeParts.push('⭐'.repeat(clampedStars) + '☆'.repeat(3 - clampedStars));
  }
  if (grade) {
    badgeParts.push(`🏅 ${t(lang, 'gradeLabel')}: ${grade}`);
  }
  if (badgeParts.length > 0) {
    lines.push(badgeParts.join(' · '));
  }

  lines.push(`🏆 ${t(lang, 'score')}: ${formatNumber(lang, score)}`);

  const linesWord = lang === 'tr' ? 'Satır' : 'Lines';
  const streakWord = t(lang, 'streak');
  lines.push(
    `✨ ${formatNumber(lang, linesCleared)} ${linesWord} · 🌟 ${formatNumber(lang, maxStreak)}× ${streakWord}`
  );

  lines.push(
    `🍍 ${formatNumber(lang, diamonds)} · 🍊 ${formatNumber(lang, goldGems)}`
  );

  return lines.join('\n');
}
