import type { AchievementDefinition, BoosterType } from '../types/game';

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_spark',
    titleTr: 'İlk Kıvılcım',
    titleEn: 'First Spark',
    descTr: 'İlk bölümünü başarıyla tamamla.',
    descEn: 'Complete your very first campaign level.',
    rewardGold: 50,
    icon: 'sparkles',
    target: 1,
    statKey: 'levelsCompleted',
  },
  {
    id: 'courtyard_master',
    titleTr: 'Avlu Ustası',
    titleEn: 'Courtyard Master',
    descTr: 'Kampanyada 6 bölüm tamamlayarak ilk diyarı bitir.',
    descEn: 'Complete 6 levels to finish the first chapter.',
    rewardGold: 100,
    icon: 'castle',
    target: 6,
    statKey: 'levelsCompleted',
  },
  {
    id: 'crown_sovereign',
    titleTr: 'Taç Ustası',
    titleEn: 'Crown Master',
    descTr: 'İlk 30 kampanya bölümünü başarıyla tamamla.',
    descEn: 'Complete the first 30 handcrafted campaign levels.',
    rewardGold: 300,
    icon: 'crown',
    target: 30,
    statKey: 'levelsCompleted',
  },
  {
    id: 'diamond_seeker',
    titleTr: 'Ananas Kaşifi',
    titleEn: 'Pineapple Seeker',
    descTr: 'Toplam 25 ananas topla.',
    descEn: 'Collect a total of 25 pineapples.',
    rewardGold: 120,
    icon: 'gem',
    target: 25,
    statKey: 'totalDiamonds',
  },
  {
    id: 'diamond_magnate',
    titleTr: 'Ananas Ustası',
    titleEn: 'Pineapple Master',
    descTr: 'Toplam 100 ananas toplayarak büyük meyve sepetini doldur.',
    descEn: 'Collect 100 pineapples to fill the grand fruit basket.',
    rewardGold: 250,
    icon: 'diamond',
    target: 100,
    statKey: 'totalDiamonds',
  },
  {
    id: 'gold_treasurer',
    titleTr: 'Portakal Bahçıvanı',
    titleEn: 'Orange Harvester',
    descTr: 'Tahtadan toplam 40 portakal topla.',
    descEn: 'Collect 40 juicy oranges from the board.',
    rewardGold: 110,
    icon: 'coins',
    target: 40,
    statKey: 'totalGoldGems',
  },
  {
    id: 'line_architect',
    titleTr: 'Satır Mimarı',
    titleEn: 'Line Architect',
    descTr: 'Toplam 50 satır veya sütun temizle.',
    descEn: 'Clear a total of 50 rows or columns.',
    rewardGold: 90,
    icon: 'layers',
    target: 50,
    statKey: 'totalLinesCleared',
  },
  {
    id: 'grand_architect',
    titleTr: 'Usta Mimar',
    titleEn: 'Grand Architect',
    descTr: 'Toplam 250 satır veya sütun temizle.',
    descEn: 'Clear a total of 250 rows or columns.',
    rewardGold: 220,
    icon: 'grid',
    target: 250,
    statKey: 'totalLinesCleared',
  },
  {
    id: 'streak_blazer',
    titleTr: 'Yıldız Serisi',
    titleEn: 'Star Streak',
    descTr: 'Tek oyunda arka arkaya 5 kez temizlik serisi yakala.',
    descEn: 'Reach a consecutive clear streak of 5 in a single run.',
    rewardGold: 130,
    icon: 'sparkles',
    target: 5,
    statKey: 'maxStreak',
  },
  {
    id: 'triple_virtuoso',
    titleTr: 'Üçlü Virtüöz',
    titleEn: 'Triple Virtuoso',
    descTr: 'Tek bir hamlede en az 3 satır veya sütunu aynı anda temizle.',
    descEn: 'Clear at least 3 rows or columns in a single placement.',
    rewardGold: 150,
    icon: 'zap',
    target: 3,
    statKey: 'maxMultiClear',
  },
  {
    id: 'star_collector',
    titleTr: 'Yıldız Koleksiyoneri',
    titleEn: 'Star Collector',
    descTr: 'Kampanya bölümlerinden toplam 45 yıldız kazan.',
    descEn: 'Earn a total of 45 stars across campaign levels.',
    rewardGold: 200,
    icon: 'star',
    target: 45,
    statKey: 'totalStars',
  },
  {
    id: 'endless_legend',
    titleTr: 'Sonsuzluk Efsanesi',
    titleEn: 'Endless Legend',
    descTr: 'Sonsuz Modda 5.000 veya üzeri skora ulaş.',
    descEn: 'Reach a score of 5,000 or more in Endless Mode.',
    rewardGold: 260,
    icon: 'infinity',
    target: 5000,
    statKey: 'endlessBestScore',
  },
  // Phase II Benchmark Achievements (13–18)
  {
    id: 'daily_explorer',
    titleTr: 'Günlük Kaşif',
    titleEn: 'Daily Explorer',
    descTr: '3 farklı Günlük Bulmacayı başarıyla tamamla.',
    descEn: 'Complete 3 Daily Challenge puzzles.',
    rewardGold: 140,
    icon: 'calendar',
    target: 3,
    statKey: 'dailyCompleted',
  },
  {
    id: 'subgrid_master',
    titleTr: '3×3 Bölge Ustası',
    titleEn: 'Subgrid Master',
    descTr: '9×9 modda toplam 10 adet 3×3 bölge temizle.',
    descEn: 'Clear a total of 10 3×3 subgrids in 9×9 mode.',
    rewardGold: 160,
    icon: 'layout-grid',
    target: 10,
    statKey: 'subgridClears',
  },
  {
    id: 'blitz_striker',
    titleTr: 'Hızlı Yıldırım',
    titleEn: 'Blitz Striker',
    descTr: 'Hızlı Modda 3.000 veya üzeri skora ulaş.',
    descEn: 'Reach a score of 3,000 or more in Blitz Rush mode.',
    rewardGold: 180,
    icon: 'timer',
    target: 3000,
    statKey: 'blitzBestScore',
  },
  {
    id: 'fever_sovereign',
    titleTr: 'Altın Tempo Ustası',
    titleEn: 'Golden Rush Master',
    descTr: 'Toplam 5 kez Altın Tempo modunu etkinleştir.',
    descEn: 'Activate Golden Rush mode a total of 5 times.',
    rewardGold: 150,
    icon: 'zap',
    target: 5,
    statKey: 'feverActivations',
  },
  {
    id: 'clutch_hero',
    titleTr: 'Son An Kahramanı',
    titleEn: 'Clutch Hero',
    descTr: 'Kritik yoğunlukta 3 kez son an kurtarışı gerçekleştir.',
    descEn: 'Perform 3 clutch saves under critical board tension.',
    rewardGold: 170,
    icon: 'shield',
    target: 3,
    statKey: 'clutchSaves',
  },
  {
    id: 'vault_collector',
    titleTr: 'Hazine Koleksiyoneri',
    titleEn: 'Vault Collector',
    descTr: '3 farklı diyarın bölüm hazine sandığını aç.',
    descEn: 'Claim 3 chapter mastery vault chests.',
    rewardGold: 220,
    icon: 'gift',
    target: 3,
    statKey: 'chapterChestsClaimed',
  },
];

export const BOOSTER_PRICES: Record<BoosterType, number> = {
  hammer: 100,
  shuffle: 85,
  bomb: 160,
  undo: 70,
  rotate: 60,
};

export const ROYAL_BUNDLE_PRICE = 390;

export const ROYAL_BUNDLE_CONTENTS: Record<BoosterType, number> = {
  hammer: 2,
  shuffle: 2,
  bomb: 1,
  undo: 3,
  rotate: 3,
};

export interface DailyRewardTier {
  day: number;
  gold: number;
  booster?: BoosterType;
  boosterCount?: number;
}

export const DAILY_REWARD_SCHEDULE: Array<{
  day: number;
  gold: number;
  booster?: BoosterType;
  boosterCount?: number;
}> = [
  { day: 1, gold: 60 },
  { day: 2, gold: 90 },
  { day: 3, gold: 120, booster: 'shuffle', boosterCount: 1 },
  { day: 4, gold: 150, booster: 'rotate', boosterCount: 2 },
  { day: 5, gold: 190, booster: 'hammer', boosterCount: 1 },
  { day: 6, gold: 240, booster: 'undo', boosterCount: 2 },
  { day: 7, gold: 350, booster: 'bomb', boosterCount: 2 },
];

export interface CrownRankDefinition {
  level: number;
  minXp: number;
  titleTr: string;
  titleEn: string;
  colorHex: string;
}

export interface CrownRankProgress {
  level: number;
  titleTr: string;
  titleEn: string;
  currentXp: number;
  nextLevelXp: number;
  progressRatio: number;
  colorHex: string;
}

export const CROWN_RANKS: CrownRankDefinition[] = [
  {
    level: 1,
    minXp: 0,
    titleTr: 'Acemi',
    titleEn: 'Apprentice',
    colorHex: '#94a3b8',
  },
  {
    level: 2,
    minXp: 250,
    titleTr: 'Hasat Çırağı',
    titleEn: 'Harvest Initiate',
    colorHex: '#38bdf8',
  },
  {
    level: 3,
    minXp: 700,
    titleTr: 'Taş Ustası',
    titleEn: 'Stone Artisan',
    colorHex: '#34d399',
  },
  {
    level: 4,
    minXp: 1400,
    titleTr: 'Zümrüt Muhafız',
    titleEn: 'Emerald Warden',
    colorHex: '#10b981',
  },
  {
    level: 5,
    minXp: 2500,
    titleTr: 'Yakut Öncü',
    titleEn: 'Ruby Vanguard',
    colorHex: '#f43f5e',
  },
  {
    level: 6,
    minXp: 4100,
    titleTr: 'Safir Bilge',
    titleEn: 'Sapphire Sage',
    colorHex: '#60a5fa',
  },
  {
    level: 7,
    minXp: 6300,
    titleTr: 'Ametist Üstat',
    titleEn: 'Amethyst Master',
    colorHex: '#a855f7',
  },
  {
    level: 8,
    minXp: 9200,
    titleTr: 'Altın Mimar',
    titleEn: 'Golden Architect',
    colorHex: '#f59e0b',
  },
  {
    level: 9,
    minXp: 13000,
    titleTr: 'Elmas Bilge',
    titleEn: 'Diamond Luminary',
    colorHex: '#67e8f9',
  },
  {
    level: 10,
    minXp: 18000,
    titleTr: 'Block Boom Baş Ustası',
    titleEn: 'Block Boom Grandmaster',
    colorHex: '#f2c96b',
  },
];

export function getCrownRank(xp: number): CrownRankProgress {
  const safeXp = Number.isFinite(xp) ? Math.max(0, Math.floor(xp)) : 0;

  let currentIndex = 0;
  for (let i = CROWN_RANKS.length - 1; i >= 0; i -= 1) {
    if (safeXp >= CROWN_RANKS[i].minXp) {
      currentIndex = i;
      break;
    }
  }

  const currentRank = CROWN_RANKS[currentIndex];
  const nextRank = CROWN_RANKS[currentIndex + 1];

  if (!nextRank) {
    return {
      level: currentRank.level,
      titleTr: currentRank.titleTr,
      titleEn: currentRank.titleEn,
      currentXp: safeXp,
      nextLevelXp: currentRank.minXp,
      progressRatio: 1,
      colorHex: currentRank.colorHex,
    };
  }

  const span = nextRank.minXp - currentRank.minXp;
  const progressRatio =
    span > 0 ? Math.min(1, Math.max(0, (safeXp - currentRank.minXp) / span)) : 1;

  return {
    level: currentRank.level,
    titleTr: currentRank.titleTr,
    titleEn: currentRank.titleEn,
    currentXp: safeXp,
    nextLevelXp: nextRank.minXp,
    progressRatio,
    colorHex: currentRank.colorHex,
  };
}
