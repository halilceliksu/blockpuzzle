import type { BoosterType, ChapterConfig, ChapterId } from '../types/game';

export interface ChapterChestReward {
  id: string;
  chapterId: ChapterId;
  requiredStars: 12 | 18;
  titleTr: string;
  titleEn: string;
  gold: number;
  boosters: Partial<Record<BoosterType, number>>;
}

export const CHAPTERS: ChapterConfig[] = [
  {
    id: 'golden_courtyard',
    index: 1,
    titleTr: 'Portakal Bahçesi',
    titleEn: 'Citrus Courtyard',
    subtitleTr: 'Güneşli bahçelerde ilk taze meyvelerini hasat et',
    subtitleEn: 'Harvest your first fresh fruits beneath sun-lit arches',
    loreTr:
      'Block Boom’un güneşle yıkanan ilk meyve bahçesi; çilek, armut ve portakalların olgunlaştığı ferah başlangıç avlusu.',
    loreEn:
      'The sun-drenched outer orchard of Block Boom, where ripe strawberries, pears, and oranges welcome your first harvest.',
    accentColor: '#ff9a1f',
    secondaryColor: '#d96b00',
    levelRange: [1, 6],
    emblemGem: 'gold',
  },
  {
    id: 'emerald_sanctum',
    index: 2,
    titleTr: 'Armut Korusu',
    titleEn: 'Orchard Grove',
    subtitleTr: 'Kırağılı dallar arasından sulu armut ve meyveleri topla',
    subtitleEn: 'Gather crisp pears and orchard fruits veiled beneath frost',
    loreTr:
      'Sabah kırağısıyla örtülü yeşil koruda sulu armutlar ince bir buz tabakasının altında parlar; her temiz çizgi baharı geri çağırır.',
    loreEn:
      'Veiled in silver morning frost, the hanging orchards conceal juicy pears beneath delicate rime—each clean line awakens the harvest.',
    accentColor: '#8ae844',
    secondaryColor: '#3f9612',
    levelRange: [7, 12],
    emblemGem: 'emerald',
  },
  {
    id: 'ruby_vault',
    index: 3,
    titleTr: 'Çilek Vadisi',
    titleEn: 'Berry Valley',
    subtitleTr: 'Altın kilitleri kır ve bereketli çilek hasadına ulaş',
    subtitleEn: 'Unlock golden clasps and gather the crimson berry harvest',
    loreTr:
      'Vadinin bereketli teraslarında iri çilekler ve olgun armutlar altın kafeslerle korunur; keskin satır temizlikleri kilitleri açar.',
    loreEn:
      'Across the lush valley terraces, plump strawberries and ripe pears sit behind gilded clasps—decisive line clears unlock the bounty.',
    accentColor: '#ff3b5c',
    secondaryColor: '#b51434',
    levelRange: [13, 18],
    emblemGem: 'ruby',
  },
  {
    id: 'sapphire_spire',
    index: 4,
    titleTr: 'Üzüm Bağları',
    titleEn: 'Grapevine Peaks',
    subtitleTr: 'Buzlu zirvelerde tatlı üzüm salkımlarını kurtar',
    subtitleEn: 'Melt twin-layered crystal frost across the grapevine peaks',
    loreTr:
      'Bulutların üstündeki yüksek bağlarda mor üzüm salkımları çift katmanlı buzlarla kaplıdır; zirvede yalnızca sabırlı hasatçılar parlar.',
    loreEn:
      'High above the clouds, royal purple grape clusters shimmer beneath twin-layered glacier ice for masters of puzzle tempo.',
    accentColor: '#a260ff',
    secondaryColor: '#5c24b8',
    levelRange: [19, 24],
    emblemGem: 'sapphire',
  },
  {
    id: 'diamond_crown',
    index: 5,
    titleTr: 'Tropik Zirve',
    titleEn: 'Tropical Crown',
    subtitleTr: 'Beş meyve diyarının büyük final hasadını tamamla',
    subtitleEn: 'Complete the grand harvest across all five fruit realms',
    loreTr:
      'Beş meyve bahçesinin birleştiği görkemli final; ananas, çilek, armut, portakal ve üzümlerin efsanevi hasat sınavı.',
    loreEn:
      'The grand summit where all five orchards converge—pineapple, strawberry, pear, orange, and grape unite in the ultimate harvest trial.',
    accentColor: '#ffd93d',
    secondaryColor: '#cc8800',
    levelRange: [25, 30],
    emblemGem: 'diamond',
  },
];

export const CHAPTER_CHEST_REWARDS: Record<ChapterId, [ChapterChestReward, ChapterChestReward]> = {
  golden_courtyard: [
    {
      id: 'golden_courtyard_12',
      chapterId: 'golden_courtyard',
      requiredStars: 12,
      titleTr: 'Avlu Gümüş Sandığı',
      titleEn: 'Courtyard Silver Chest',
      gold: 180,
      boosters: { hammer: 1, rotate: 2 },
    },
    {
      id: 'golden_courtyard_18',
      chapterId: 'golden_courtyard',
      requiredStars: 18,
      titleTr: 'Altın Avlu Kraliyet Sandığı',
      titleEn: 'Golden Courtyard Royal Chest',
      gold: 350,
      boosters: { bomb: 1, undo: 2, shuffle: 1 },
    },
  ],
  emerald_sanctum: [
    {
      id: 'emerald_sanctum_12',
      chapterId: 'emerald_sanctum',
      requiredStars: 12,
      titleTr: 'Bahçe Kırağı Sandığı',
      titleEn: 'Grove Frost Chest',
      gold: 240,
      boosters: { hammer: 2, undo: 1 },
    },
    {
      id: 'emerald_sanctum_18',
      chapterId: 'emerald_sanctum',
      requiredStars: 18,
      titleTr: 'Zümrüt Bahçe Kraliyet Sandığı',
      titleEn: 'Emerald Grove Royal Chest',
      gold: 450,
      boosters: { bomb: 2, rotate: 2, shuffle: 1 },
    },
  ],
  ruby_vault: [
    {
      id: 'ruby_vault_12',
      chapterId: 'ruby_vault',
      requiredStars: 12,
      titleTr: 'Hazine Mühür Sandığı',
      titleEn: 'Vault Seal Chest',
      gold: 300,
      boosters: { bomb: 1, hammer: 2, rotate: 1 },
    },
    {
      id: 'ruby_vault_18',
      chapterId: 'ruby_vault',
      requiredStars: 18,
      titleTr: 'Yakut Hazine Kraliyet Sandığı',
      titleEn: 'Ruby Vault Royal Chest',
      gold: 550,
      boosters: { bomb: 2, hammer: 2, undo: 2 },
    },
  ],
  sapphire_spire: [
    {
      id: 'sapphire_spire_12',
      chapterId: 'sapphire_spire',
      requiredStars: 12,
      titleTr: 'Gök Kristal Sandığı',
      titleEn: 'Spire Crystal Chest',
      gold: 360,
      boosters: { shuffle: 2, hammer: 2, rotate: 2 },
    },
    {
      id: 'sapphire_spire_18',
      chapterId: 'sapphire_spire',
      requiredStars: 18,
      titleTr: 'Safir Gökler Kraliyet Sandığı',
      titleEn: 'Sapphire Spire Royal Chest',
      gold: 680,
      boosters: { bomb: 2, hammer: 2, undo: 2, rotate: 2 },
    },
  ],
  diamond_crown: [
    {
      id: 'diamond_crown_12',
      chapterId: 'diamond_crown',
      requiredStars: 12,
      titleTr: 'Taç Muhafız Sandığı',
      titleEn: 'Crown Guardian Chest',
      gold: 450,
      boosters: { bomb: 2, hammer: 2, shuffle: 2 },
    },
    {
      id: 'diamond_crown_18',
      chapterId: 'diamond_crown',
      requiredStars: 18,
      titleTr: 'Block Boom İmparatorluk Sandığı',
      titleEn: 'Block Boom Imperial Chest',
      gold: 900,
      boosters: { bomb: 3, hammer: 3, shuffle: 2, undo: 3, rotate: 3 },
    },
  ],
};

export const ALL_CHAPTER_CHESTS: ChapterChestReward[] = CHAPTERS.flatMap(
  (chapter) => CHAPTER_CHEST_REWARDS[chapter.id],
);

export function getChapterChests(chapterId: ChapterId): [ChapterChestReward, ChapterChestReward] {
  return CHAPTER_CHEST_REWARDS[chapterId];
}

export function getChapterById(id: ChapterId): ChapterConfig {
  const found = CHAPTERS.find((chapter) => chapter.id === id);
  return found ?? CHAPTERS[0];
}

export function getChapterForLevel(levelId: number): ChapterConfig {
  if (levelId <= CHAPTERS[0].levelRange[0]) {
    return CHAPTERS[0];
  }
  const found = CHAPTERS.find(
    (chapter) => levelId >= chapter.levelRange[0] && levelId <= chapter.levelRange[1],
  );
  if (found) {
    return found;
  }
  return CHAPTERS[CHAPTERS.length - 1];
}

// =========================================================================
// ENDLESS MILESTONE TIERS (Bronze -> Aurelia Sovereign)
// =========================================================================
export type EndlessMilestoneId =
  | 'bronze'
  | 'silver'
  | 'gold'
  | 'emerald'
  | 'ruby'
  | 'aurelia_sovereign';

export interface EndlessMilestone {
  id: EndlessMilestoneId;
  tierIndex: number;
  minScore: number;
  titleTr: string;
  titleEn: string;
  accentColor: string;
  bonusGold: number;
}

export interface EndlessMilestoneProgress {
  current: EndlessMilestone;
  next: EndlessMilestone | null;
  progress: number;
}

export const ENDLESS_MILESTONES: EndlessMilestone[] = [
  {
    id: 'bronze',
    tierIndex: 1,
    minScore: 0,
    titleTr: 'Bronz',
    titleEn: 'Bronze',
    accentColor: '#cd7f32',
    bonusGold: 0,
  },
  {
    id: 'silver',
    tierIndex: 2,
    minScore: 1000,
    titleTr: 'Gümüş',
    titleEn: 'Silver',
    accentColor: '#c8d6e5',
    bonusGold: 50,
  },
  {
    id: 'gold',
    tierIndex: 3,
    minScore: 2500,
    titleTr: 'Altın',
    titleEn: 'Gold',
    accentColor: '#f2c96b',
    bonusGold: 120,
  },
  {
    id: 'emerald',
    tierIndex: 4,
    minScore: 5000,
    titleTr: 'Zümrüt',
    titleEn: 'Emerald',
    accentColor: '#2be695',
    bonusGold: 220,
  },
  {
    id: 'ruby',
    tierIndex: 5,
    minScore: 8500,
    titleTr: 'Yakut',
    titleEn: 'Ruby',
    accentColor: '#ff476f',
    bonusGold: 360,
  },
  {
    id: 'aurelia_sovereign',
    tierIndex: 6,
    minScore: 13000,
    titleTr: 'Block Boom Baş Ustası',
    titleEn: 'Block Boom Grandmaster',
    accentColor: '#7ef9ff',
    bonusGold: 600,
  },
];

export function getEndlessMilestone(score: number): EndlessMilestone {
  const safeScore = Number.isFinite(score) ? Math.max(0, score) : 0;
  let achieved = ENDLESS_MILESTONES[0];
  for (const milestone of ENDLESS_MILESTONES) {
    if (safeScore >= milestone.minScore) {
      achieved = milestone;
    } else {
      break;
    }
  }
  return achieved;
}

export function getEndlessMilestoneProgress(score: number): EndlessMilestoneProgress {
  const safeScore = Number.isFinite(score) ? Math.max(0, score) : 0;
  const current = getEndlessMilestone(safeScore);
  const nextIndex = ENDLESS_MILESTONES.findIndex((m) => m.id === current.id) + 1;
  const next = nextIndex < ENDLESS_MILESTONES.length ? ENDLESS_MILESTONES[nextIndex] : null;

  if (!next) {
    return { current, next: null, progress: 1 };
  }

  const span = Math.max(1, next.minScore - current.minScore);
  const progress = Math.min(1, Math.max(0, (safeScore - current.minScore) / span));
  return { current, next, progress };
}

// =========================================================================
// 9x9 SUBGRID MASTERY STAGES (Courtyard -> Pavilion -> Palace -> Grand Court)
// =========================================================================
export type SubgridStageId = 'courtyard' | 'temple' | 'palace' | 'imperial';

export interface SubgridStage {
  id: SubgridStageId;
  stageIndex: number;
  minScore: number;
  titleTr: string;
  titleEn: string;
  subtitleTr: string;
  subtitleEn: string;
  accentColor: string;
}

export interface SubgridStageProgress {
  current: SubgridStage;
  next: SubgridStage | null;
  progress: number;
}

export const SUBGRID_STAGES: SubgridStage[] = [
  {
    id: 'courtyard',
    stageIndex: 1,
    minScore: 0,
    titleTr: 'Avlu',
    titleEn: 'Courtyard',
    subtitleTr: '9×9 ızgarada ilk 3×3 kutu temizliklerini ustalaştır',
    subtitleEn: 'Master your first 3×3 box clears across the 9×9 court',
    accentColor: '#f2c96b',
  },
  {
    id: 'temple',
    stageIndex: 2,
    minScore: 2000,
    titleTr: 'Köşk',
    titleEn: 'Pavilion',
    subtitleTr: 'Satır, sütun ve 3×3 kutuları aynı hamlede birleştir',
    subtitleEn: 'Weave rows, columns, and 3×3 boxes into twin clears',
    accentColor: '#2be695',
  },
  {
    id: 'palace',
    stageIndex: 3,
    minScore: 5000,
    titleTr: 'Saray',
    titleEn: 'Palace',
    subtitleTr: 'Seri kombolarla kraliyet kutu zincirlerini sürdür',
    subtitleEn: 'Sustain royal subgrid chains with high-tempo streaks',
    accentColor: '#4da3ff',
  },
  {
    id: 'imperial',
    stageIndex: 4,
    minScore: 9000,
    titleTr: 'İmparatorluk',
    titleEn: 'Imperial',
    subtitleTr: '9×9 Block Boom tahtının tartışmasız geometri ustası',
    subtitleEn: 'Undisputed grandmaster of the 9×9 Block Boom royal board',
    accentColor: '#7ef9ff',
  },
];

export function getSubgridStage(score: number): SubgridStage {
  const safeScore = Number.isFinite(score) ? Math.max(0, score) : 0;
  let achieved = SUBGRID_STAGES[0];
  for (const stage of SUBGRID_STAGES) {
    if (safeScore >= stage.minScore) {
      achieved = stage;
    } else {
      break;
    }
  }
  return achieved;
}

export function getSubgridStageProgress(score: number): SubgridStageProgress {
  const safeScore = Number.isFinite(score) ? Math.max(0, score) : 0;
  const current = getSubgridStage(safeScore);
  const nextIndex = SUBGRID_STAGES.findIndex((s) => s.id === current.id) + 1;
  const next = nextIndex < SUBGRID_STAGES.length ? SUBGRID_STAGES[nextIndex] : null;

  if (!next) {
    return { current, next: null, progress: 1 };
  }

  const span = Math.max(1, next.minScore - current.minScore);
  const progress = Math.min(1, Math.max(0, (safeScore - current.minScore) / span));
  return { current, next, progress };
}
