import {
  ACHIEVEMENTS,
  BOOSTER_PRICES,
  DAILY_REWARD_SCHEDULE,
  ROYAL_BUNDLE_CONTENTS,
  ROYAL_BUNDLE_PRICE,
} from '../data/achievements';
import { detectDeviceLanguage, SUPPORTED_LANGUAGES } from '../data/i18n';
import { TOTAL_LEVELS } from '../data/worldCatalog';
import type {
  BoosterType,
  DailyQuest,
  GameMode,
  GemType,
  HallOfFameEntry,
  Language,
  LevelProgress,
  PlayerProfile,
  PlayerStats,
  SavedGameSession,
  SoundPackId,
  ThemeId,
  UserSettings,
} from '../types/game';

export const STORAGE_KEY = 'aurelia_block_puzzle_profile_v1';
export const CURRENT_SCHEMA_VERSION = 2;

const DEFAULT_TOTAL_LEVELS = TOTAL_LEVELS;
const MAX_CHAPTER_CHESTS = 10;
const HALL_OF_FAME_MAX_ENTRIES = 5;
const STORAGE_PROBE_KEY = '__aurelia_storage_probe__';

const BOOSTER_ORDER: readonly BoosterType[] = [
  'hammer',
  'shuffle',
  'bomb',
  'undo',
  'rotate',
];

const VALID_BOOSTERS: ReadonlySet<BoosterType> = new Set<BoosterType>(
  BOOSTER_ORDER
);

let memoryFallbackSerialized: string | null = null;

const VALID_THEMES: ReadonlySet<ThemeId> = new Set<ThemeId>([
  'obsidian_gold',
  'emerald_palace',
  'midnight_sapphire',
  'ivory_marble',
  'royal_amethyst',
  'warm_walnut',
]);

const VALID_LANGUAGES: ReadonlySet<Language> = new Set<Language>(
  SUPPORTED_LANGUAGES
);

const VALID_SOUND_PACKS: ReadonlySet<SoundPackId> = new Set<SoundPackId>([
  'crystal_harp',
  'artisan_wood',
  'celestial_synth',
  'glazed_ceramic',
]);

const VALID_GAME_MODES: ReadonlySet<GameMode> = new Set<GameMode>([
  'level',
  'endless',
  'daily',
  'subgrid',
  'blitz',
]);

const VALID_QUEST_TYPES: ReadonlySet<DailyQuest['type']> = new Set<
  DailyQuest['type']
>(['lines', 'gems', 'diamonds', 'streak', 'games', 'score']);

interface DailyQuestTemplate {
  type: DailyQuest['type'];
  titleTr: string;
  titleEn: string;
  target: number;
  rewardGold: number;
}

const DAILY_QUEST_TEMPLATES: DailyQuestTemplate[] = [
  {
    type: 'lines',
    titleTr: '12 satır veya sütun temizle',
    titleEn: 'Clear 12 rows or columns',
    target: 12,
    rewardGold: 70,
  },
  {
    type: 'lines',
    titleTr: '25 satır veya sütun temizle',
    titleEn: 'Clear 25 rows or columns',
    target: 25,
    rewardGold: 105,
  },
  {
    type: 'gems',
    titleTr: '15 meyve topla',
    titleEn: 'Collect 15 fruits',
    target: 15,
    rewardGold: 75,
  },
  {
    type: 'gems',
    titleTr: '30 meyve topla',
    titleEn: 'Collect 30 fruits',
    target: 30,
    rewardGold: 110,
  },
  {
    type: 'diamonds',
    titleTr: '6 ananas topla',
    titleEn: 'Collect 6 pineapples',
    target: 6,
    rewardGold: 85,
  },
  {
    type: 'diamonds',
    titleTr: '12 ananas topla',
    titleEn: 'Collect 12 pineapples',
    target: 12,
    rewardGold: 120,
  },
  {
    type: 'streak',
    titleTr: 'Tek oyunda 3’lü seri yap',
    titleEn: 'Reach a 3x streak in a single run',
    target: 3,
    rewardGold: 80,
  },
  {
    type: 'streak',
    titleTr: 'Tek oyunda 5’li seri yap',
    titleEn: 'Reach a 5x streak in a single run',
    target: 5,
    rewardGold: 115,
  },
  {
    type: 'games',
    titleTr: '2 oyun tamamla',
    titleEn: 'Complete 2 games',
    target: 2,
    rewardGold: 65,
  },
  {
    type: 'games',
    titleTr: '4 oyun tamamla',
    titleEn: 'Complete 4 games',
    target: 4,
    rewardGold: 95,
  },
  {
    type: 'score',
    titleTr: 'Tek oyunda 2.500 skora ulaş',
    titleEn: 'Score 2,500 points in a single run',
    target: 2500,
    rewardGold: 80,
  },
  {
    type: 'score',
    titleTr: 'Tek oyunda 6.000 skora ulaş',
    titleEn: 'Score 6,000 points in a single run',
    target: 6000,
    rewardGold: 120,
  },
];

export interface LevelVictoryParams {
  levelId: number;
  score: number;
  stars: number;
  goldEarned: number;
  collectedGems: Record<GemType, number>;
  linesCleared: number;
  blocksPlaced: number;
  maxStreak: number;
  maxMultiClear: number;
  totalLevels?: number;
  moves?: number;
  subgridClears?: number;
  feverActivations?: number;
  clutchSaves?: number;
}

export interface RunEndedParams {
  mode: GameMode;
  levelId: number | null;
  score: number;
  collectedGems: Record<GemType, number>;
  linesCleared: number;
  blocksPlaced: number;
  maxStreak: number;
  maxMultiClear: number;
  subgridClears?: number;
  feverActivations?: number;
  clutchSaves?: number;
}

export interface DailyPuzzleVictoryParams {
  dateKey: string;
  score: number;
  stars?: number;
  goldEarned?: number;
  collectedGems?: Partial<Record<GemType, number>>;
  linesCleared?: number;
  blocksPlaced?: number;
  maxStreak?: number;
  maxMultiClear?: number;
  subgridClears?: number;
  feverActivations?: number;
  clutchSaves?: number;
}

export interface DailyQuestProgressDelta {
  linesCleared?: number;
  gemsCollected?: number;
  diamondsCollected?: number;
  maxStreak?: number;
  gamesPlayed?: number;
  score?: number;
}

export interface MonthlyDailyProgress {
  count: number;
  tier: 'none' | 'bronze' | 'silver' | 'gold';
  nextTarget: number;
}

export type HallOfFameMode = 'endless' | 'subgrid' | 'blitz';

export interface MasterySummary {
  overallPercent: number;
  levelsCompleted: number;
  totalLevels: number;
  starsEarned: number;
  maxStars: number;
  achievementsUnlocked: number;
  totalAchievements: number;
  themesUnlocked: number;
  totalThemes: number;
  dailyCompleted: number;
  chapterChestsClaimed: number;
  maxChapterChests: number;
}

export interface WinStreakBonus {
  active: boolean;
  multiplier: number;
  bonusPercent: number;
}

export interface ProfileHeadlineStats {
  totalStars: number;
  maxStars: number;
  masteryPercent: number;
  winStreak: number;
  unclaimedDailyChest: boolean;
  unclaimedAchievements: number;
  unclaimedQuests: number;
  totalUnclaimedRewards: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toNonNegInt(value: unknown, fallback = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.max(0, Math.floor(value));
}

function clamp(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, value));
}

function toBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createSeededRandom(seed: number): () => number {
  let state = seed || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

function isValidStorage(candidate: unknown): candidate is Storage {
  return (
    typeof candidate === 'object' &&
    candidate !== null &&
    typeof (candidate as Storage).getItem === 'function' &&
    typeof (candidate as Storage).setItem === 'function' &&
    typeof (candidate as Storage).removeItem === 'function'
  );
}

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && isValidStorage(window.localStorage)) {
      return window.localStorage;
    }

    if (typeof globalThis !== 'undefined') {
      const candidate = (globalThis as { localStorage?: unknown }).localStorage;
      if (isValidStorage(candidate)) {
        return candidate;
      }
    }

    return null;
  } catch {
    return null;
  }
}

export function isStorageAvailable(): boolean {
  const storage = getStorage();
  if (!storage) {
    return false;
  }

  try {
    const probeValue = '1';
    storage.setItem(STORAGE_PROBE_KEY, probeValue);
    const readBack = storage.getItem(STORAGE_PROBE_KEY);
    storage.removeItem(STORAGE_PROBE_KEY);
    return readBack === probeValue;
  } catch {
    return false;
  }
}

export function createDefaultProfile(): PlayerProfile {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    gold: 180,
    gemsBank: {
      diamond: 0,
      gold: 0,
      ruby: 0,
      emerald: 0,
      sapphire: 0,
    },
    highestUnlockedLevel: 1,
    levels: {},
    boosters: {
      hammer: 2,
      shuffle: 2,
      bomb: 1,
      undo: 3,
      rotate: 3,
    },
    unlockedThemes: ['obsidian_gold'],
    unlockedAchievements: {},
    stats: {
      gamesPlayed: 0,
      levelsCompleted: 0,
      totalLinesCleared: 0,
      totalBlocksPlaced: 0,
      totalDiamonds: 0,
      totalGoldGems: 0,
      totalRubies: 0,
      totalEmeralds: 0,
      totalSapphires: 0,
      totalGems: 0,
      maxStreak: 0,
      maxMultiClear: 0,
      totalStars: 0,
      endlessBestScore: 0,
      dailyCompleted: 0,
      subgridClears: 0,
      subgridBestScore: 0,
      blitzBestScore: 0,
      feverActivations: 0,
      clutchSaves: 0,
      chapterChestsClaimed: 0,
    },
    lastDailyClaimDate: null,
    dailyStreak: 0,
    hasSeenOnboarding: false,
    settings: {
      language: detectDeviceLanguage(),
      sfxEnabled: true,
      musicEnabled: true,
      sfxVolume: 0.75,
      musicVolume: 0.45,
      hapticsEnabled: true,
      reducedMotion: false,
      colorblindMode: false,
      showPlacementHints: true,
      activeTheme: 'obsidian_gold',
      soundPack: 'crystal_harp',
      showKeyboardHints: true,
      highContrast: false,
    },
    xp: 0,
    levelWinStreak: 0,
    completedDailyDates: [],
    dailyQuests: [],
    dailyQuestRerolledDate: null,
    claimedChapterChests: [],
    hallOfFame: {},
    savedSession: null,
  };
}

export function getTodayDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function canClaimDailyReward(
  profile: PlayerProfile,
  now: Date = new Date()
): boolean {
  return profile.lastDailyClaimDate !== getTodayDateKey(now);
}

function hydrateDailyQuests(rawQuests: unknown): DailyQuest[] {
  if (!Array.isArray(rawQuests)) {
    return [];
  }
  const result: DailyQuest[] = [];
  for (const item of rawQuests) {
    if (
      isRecord(item) &&
      typeof item.id === 'string' &&
      typeof item.dateKey === 'string' &&
      typeof item.type === 'string' &&
      VALID_QUEST_TYPES.has(item.type as DailyQuest['type']) &&
      typeof item.titleTr === 'string' &&
      typeof item.titleEn === 'string'
    ) {
      const target = Math.max(1, toNonNegInt(item.target, 1));
      result.push({
        id: item.id,
        dateKey: item.dateKey,
        type: item.type as DailyQuest['type'],
        titleTr: item.titleTr,
        titleEn: item.titleEn,
        target,
        current: Math.min(target, toNonNegInt(item.current, 0)),
        rewardGold: toNonNegInt(item.rewardGold, 65),
        claimed: toBoolean(item.claimed, false),
      });
    }
  }
  return result;
}

function hydrateHallOfFame(
  rawHof: unknown
): Partial<Record<'endless' | 'subgrid' | 'blitz', HallOfFameEntry[]>> {
  if (!isRecord(rawHof)) {
    return {};
  }
  const modes: Array<'endless' | 'subgrid' | 'blitz'> = [
    'endless',
    'subgrid',
    'blitz',
  ];
  const result: Partial<Record<'endless' | 'subgrid' | 'blitz', HallOfFameEntry[]>> =
    {};

  for (const mode of modes) {
    const rawList = rawHof[mode];
    if (!Array.isArray(rawList)) {
      continue;
    }
    const entries: HallOfFameEntry[] = [];
    for (const item of rawList) {
      if (isRecord(item) && typeof item.date === 'string') {
        entries.push({
          score: toNonNegInt(item.score, 0),
          date: item.date,
          linesCleared: toNonNegInt(item.linesCleared, 0),
          maxStreak: toNonNegInt(item.maxStreak, 0),
        });
      }
    }
    entries.sort(compareHallOfFameEntries);
    result[mode] = entries.slice(0, HALL_OF_FAME_MAX_ENTRIES);
  }

  return result;
}

function hydrateSavedSession(rawSession: unknown): SavedGameSession | null {
  if (!isRecord(rawSession)) {
    return null;
  }
  if (
    typeof rawSession.savedAt !== 'string' ||
    typeof rawSession.mode !== 'string' ||
    !VALID_GAME_MODES.has(rawSession.mode as GameMode) ||
    !isRecord(rawSession.state) ||
    !Array.isArray(rawSession.state.grid) ||
    !Array.isArray(rawSession.state.tray)
  ) {
    return null;
  }

  const levelId =
    rawSession.levelId === null
      ? null
      : typeof rawSession.levelId === 'number' &&
          Number.isInteger(rawSession.levelId) &&
          rawSession.levelId >= 1
        ? rawSession.levelId
        : null;

  return {
    savedAt: rawSession.savedAt,
    state: rawSession.state as unknown as SavedGameSession['state'],
    levelId,
    mode: rawSession.mode as GameMode,
  };
}

function hydrateProfile(raw: unknown): PlayerProfile {
  const defaults = createDefaultProfile();
  if (!isRecord(raw)) {
    return defaults;
  }

  const rawGems = isRecord(raw.gemsBank) ? raw.gemsBank : {};
  const gemsBank: Record<GemType, number> = {
    diamond: toNonNegInt(rawGems.diamond, defaults.gemsBank.diamond),
    gold: toNonNegInt(rawGems.gold, defaults.gemsBank.gold),
    ruby: toNonNegInt(rawGems.ruby, defaults.gemsBank.ruby),
    emerald: toNonNegInt(rawGems.emerald, defaults.gemsBank.emerald),
    sapphire: toNonNegInt(rawGems.sapphire, defaults.gemsBank.sapphire),
  };

  const rawBoosters = isRecord(raw.boosters) ? raw.boosters : {};
  const boosters: Record<BoosterType, number> = {
    hammer: toNonNegInt(rawBoosters.hammer, defaults.boosters.hammer),
    shuffle: toNonNegInt(rawBoosters.shuffle, defaults.boosters.shuffle),
    bomb: toNonNegInt(rawBoosters.bomb, defaults.boosters.bomb),
    undo:
      rawBoosters.undo !== undefined
        ? toNonNegInt(rawBoosters.undo, defaults.boosters.undo)
        : defaults.boosters.undo,
    rotate:
      rawBoosters.rotate !== undefined
        ? toNonNegInt(rawBoosters.rotate, defaults.boosters.rotate)
        : defaults.boosters.rotate,
  };

  const levels: Record<number, LevelProgress> = {};
  if (isRecord(raw.levels)) {
    for (const [key, entry] of Object.entries(raw.levels)) {
      const levelId = Number(key);
      if (Number.isInteger(levelId) && levelId >= 1 && isRecord(entry)) {
        const hydratedLevel: LevelProgress = {
          completed: toBoolean(entry.completed, false),
          stars: Math.floor(clamp(entry.stars, 0, 3, 0)),
          bestScore: toNonNegInt(entry.bestScore, 0),
          attempts: toNonNegInt(entry.attempts, 0),
        };
        if (typeof entry.bestMoves === 'number' && Number.isFinite(entry.bestMoves)) {
          hydratedLevel.bestMoves = toNonNegInt(entry.bestMoves, 0);
        }
        if (
          typeof entry.consecutiveFails === 'number' &&
          Number.isFinite(entry.consecutiveFails) &&
          entry.consecutiveFails > 0
        ) {
          hydratedLevel.consecutiveFails = toNonNegInt(entry.consecutiveFails, 0);
        }
        levels[levelId] = hydratedLevel;
      }
    }
  }

  const unlockedThemesSet = new Set<ThemeId>(['obsidian_gold']);
  if (Array.isArray(raw.unlockedThemes)) {
    for (const item of raw.unlockedThemes) {
      if (typeof item === 'string' && VALID_THEMES.has(item as ThemeId)) {
        unlockedThemesSet.add(item as ThemeId);
      }
    }
  }
  const unlockedThemes = Array.from(unlockedThemesSet);

  const unlockedAchievements: Record<
    string,
    { unlockedAt: string; claimed: boolean }
  > = {};
  if (isRecord(raw.unlockedAchievements)) {
    for (const [id, entry] of Object.entries(raw.unlockedAchievements)) {
      if (isRecord(entry) && typeof entry.unlockedAt === 'string') {
        unlockedAchievements[id] = {
          unlockedAt: entry.unlockedAt,
          claimed: toBoolean(entry.claimed, false),
        };
      }
    }
  }

  const rawStats = isRecord(raw.stats) ? raw.stats : {};
  const stats: PlayerStats = {
    gamesPlayed: toNonNegInt(rawStats.gamesPlayed, defaults.stats.gamesPlayed),
    levelsCompleted: toNonNegInt(
      rawStats.levelsCompleted,
      defaults.stats.levelsCompleted
    ),
    totalLinesCleared: toNonNegInt(
      rawStats.totalLinesCleared,
      defaults.stats.totalLinesCleared
    ),
    totalBlocksPlaced: toNonNegInt(
      rawStats.totalBlocksPlaced,
      defaults.stats.totalBlocksPlaced
    ),
    totalDiamonds: toNonNegInt(
      rawStats.totalDiamonds,
      defaults.stats.totalDiamonds
    ),
    totalGoldGems: toNonNegInt(
      rawStats.totalGoldGems,
      defaults.stats.totalGoldGems
    ),
    totalRubies: toNonNegInt(rawStats.totalRubies, defaults.stats.totalRubies),
    totalEmeralds: toNonNegInt(
      rawStats.totalEmeralds,
      defaults.stats.totalEmeralds
    ),
    totalSapphires: toNonNegInt(
      rawStats.totalSapphires,
      defaults.stats.totalSapphires
    ),
    totalGems: toNonNegInt(rawStats.totalGems, defaults.stats.totalGems),
    maxStreak: toNonNegInt(rawStats.maxStreak, defaults.stats.maxStreak),
    maxMultiClear: toNonNegInt(
      rawStats.maxMultiClear,
      defaults.stats.maxMultiClear
    ),
    totalStars: toNonNegInt(rawStats.totalStars, defaults.stats.totalStars),
    endlessBestScore: toNonNegInt(
      rawStats.endlessBestScore,
      defaults.stats.endlessBestScore
    ),
    dailyCompleted: toNonNegInt(rawStats.dailyCompleted, 0),
    subgridClears: toNonNegInt(rawStats.subgridClears, 0),
    subgridBestScore: toNonNegInt(rawStats.subgridBestScore, 0),
    blitzBestScore: toNonNegInt(rawStats.blitzBestScore, 0),
    feverActivations: toNonNegInt(rawStats.feverActivations, 0),
    clutchSaves: toNonNegInt(rawStats.clutchSaves, 0),
    chapterChestsClaimed: toNonNegInt(rawStats.chapterChestsClaimed, 0),
  };

  const rawSettings = isRecord(raw.settings) ? raw.settings : {};
  const rawLang = rawSettings.language;
  const language: Language =
    typeof rawLang === 'string' && VALID_LANGUAGES.has(rawLang as Language)
      ? (rawLang as Language)
      : defaults.settings.language;

  const rawTheme = rawSettings.activeTheme;
  const activeTheme: ThemeId =
    typeof rawTheme === 'string' &&
    VALID_THEMES.has(rawTheme as ThemeId) &&
    unlockedThemesSet.has(rawTheme as ThemeId)
      ? (rawTheme as ThemeId)
      : defaults.settings.activeTheme;

  const rawSoundPack = rawSettings.soundPack;
  const soundPack: SoundPackId =
    typeof rawSoundPack === 'string' &&
    VALID_SOUND_PACKS.has(rawSoundPack as SoundPackId)
      ? (rawSoundPack as SoundPackId)
      : 'crystal_harp';

  const settings: UserSettings = {
    language,
    sfxEnabled: toBoolean(rawSettings.sfxEnabled, defaults.settings.sfxEnabled),
    musicEnabled: toBoolean(
      rawSettings.musicEnabled,
      defaults.settings.musicEnabled
    ),
    sfxVolume: clamp(rawSettings.sfxVolume, 0, 1, defaults.settings.sfxVolume),
    musicVolume: clamp(
      rawSettings.musicVolume,
      0,
      1,
      defaults.settings.musicVolume
    ),
    hapticsEnabled: toBoolean(
      rawSettings.hapticsEnabled,
      defaults.settings.hapticsEnabled
    ),
    reducedMotion: toBoolean(
      rawSettings.reducedMotion,
      defaults.settings.reducedMotion
    ),
    colorblindMode: toBoolean(
      rawSettings.colorblindMode,
      defaults.settings.colorblindMode
    ),
    showPlacementHints: toBoolean(
      rawSettings.showPlacementHints,
      defaults.settings.showPlacementHints
    ),
    activeTheme,
    soundPack,
    showKeyboardHints: toBoolean(rawSettings.showKeyboardHints, true),
    highContrast: toBoolean(rawSettings.highContrast, false),
  };

  const highestUnlockedLevel = Math.max(
    1,
    toNonNegInt(raw.highestUnlockedLevel, defaults.highestUnlockedLevel)
  );

  const lastDailyClaimDate =
    typeof raw.lastDailyClaimDate === 'string' && raw.lastDailyClaimDate.length > 0
      ? raw.lastDailyClaimDate
      : null;

  const completedDailyDatesSet = new Set<string>();
  if (Array.isArray(raw.completedDailyDates)) {
    for (const dateStr of raw.completedDailyDates) {
      if (typeof dateStr === 'string' && dateStr.length >= 8) {
        completedDailyDatesSet.add(dateStr);
      }
    }
  }
  const completedDailyDates = Array.from(completedDailyDatesSet).sort();

  const claimedChapterChestsSet = new Set<string>();
  if (Array.isArray(raw.claimedChapterChests)) {
    for (const chapterId of raw.claimedChapterChests) {
      if (typeof chapterId === 'string' && chapterId.length > 0) {
        claimedChapterChestsSet.add(chapterId);
      }
    }
  }
  const claimedChapterChests = Array.from(claimedChapterChestsSet);

  const dailyQuestRerolledDate =
    typeof raw.dailyQuestRerolledDate === 'string' &&
    raw.dailyQuestRerolledDate.length > 0
      ? raw.dailyQuestRerolledDate
      : null;

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    gold: toNonNegInt(raw.gold, defaults.gold),
    gemsBank,
    highestUnlockedLevel,
    levels,
    boosters,
    unlockedThemes,
    unlockedAchievements,
    stats,
    lastDailyClaimDate,
    dailyStreak: toNonNegInt(raw.dailyStreak, defaults.dailyStreak),
    hasSeenOnboarding: toBoolean(
      raw.hasSeenOnboarding,
      defaults.hasSeenOnboarding
    ),
    settings,
    xp: toNonNegInt(raw.xp, 0),
    levelWinStreak: toNonNegInt(raw.levelWinStreak, 0),
    completedDailyDates,
    dailyQuests: hydrateDailyQuests(raw.dailyQuests),
    dailyQuestRerolledDate,
    claimedChapterChests,
    hallOfFame: hydrateHallOfFame(raw.hallOfFame),
    savedSession: hydrateSavedSession(raw.savedSession),
  };
}

export function loadProfile(): PlayerProfile {
  const storage = getStorage();
  let serialized: string | null = null;
  let usedRealStorage = false;

  if (storage) {
    try {
      serialized = storage.getItem(STORAGE_KEY);
      usedRealStorage = true;
    } catch {
      usedRealStorage = false;
    }
  }

  if (!usedRealStorage) {
    serialized = memoryFallbackSerialized;
  }

  if (!serialized) {
    return createDefaultProfile();
  }

  try {
    const parsed: unknown = JSON.parse(serialized);
    return hydrateProfile(parsed);
  } catch {
    return createDefaultProfile();
  }
}

export function saveProfile(profile: PlayerProfile): void {
  const payload = JSON.stringify(profile);
  const storage = getStorage();
  if (!storage) {
    memoryFallbackSerialized = payload;
    return;
  }

  try {
    storage.setItem(STORAGE_KEY, payload);
    memoryFallbackSerialized = null;
  } catch {
    // Graceful QuotaExceeded recovery: strip undoStack, then savedSession so core progress is never lost
    if (profile.savedSession) {
      try {
        const slimSession: SavedGameSession = {
          ...profile.savedSession,
          state: {
            ...profile.savedSession.state,
            undoStack: [],
          },
        };
        storage.setItem(
          STORAGE_KEY,
          JSON.stringify({ ...profile, savedSession: slimSession })
        );
        memoryFallbackSerialized = null;
        return;
      } catch {
        try {
          storage.setItem(
            STORAGE_KEY,
            JSON.stringify({ ...profile, savedSession: null })
          );
          memoryFallbackSerialized = null;
          return;
        } catch {
          memoryFallbackSerialized = payload;
        }
      }
    } else {
      memoryFallbackSerialized = payload;
    }
  }
}

export function resetStoredProfile(): PlayerProfile {
  memoryFallbackSerialized = null;
  const storage = getStorage();
  if (storage) {
    try {
      storage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors gracefully
    }
  }
  return createDefaultProfile();
}

export function saveActiveSession(
  profile: PlayerProfile,
  session: SavedGameSession | null
): PlayerProfile {
  const nextProfile: PlayerProfile = {
    ...profile,
    savedSession: session,
  };
  saveProfile(nextProfile);
  return nextProfile;
}

export function clearActiveSession(profile: PlayerProfile): PlayerProfile {
  if (!profile.savedSession) {
    return profile;
  }
  const nextProfile: PlayerProfile = {
    ...profile,
    savedSession: null,
  };
  saveProfile(nextProfile);
  return nextProfile;
}

export function exportProfileBackup(profile: PlayerProfile): string {
  const exportable: PlayerProfile = {
    ...profile,
    savedSession: null,
  };
  return JSON.stringify(exportable, null, 2);
}

export function importProfileBackup(json: string): {
  profile: PlayerProfile | null;
  ok: boolean;
} {
  try {
    const parsed: unknown = JSON.parse(json);
    if (!isRecord(parsed)) {
      return { profile: null, ok: false };
    }
    const hasKnownKey =
      'gold' in parsed ||
      'levels' in parsed ||
      'stats' in parsed ||
      'settings' in parsed ||
      'schemaVersion' in parsed;
    if (!hasKnownKey) {
      return { profile: null, ok: false };
    }
    const hydrated = hydrateProfile(parsed);
    return { profile: hydrated, ok: true };
  } catch {
    return { profile: null, ok: false };
  }
}

export function evaluateAchievements(profile: PlayerProfile): {
  nextProfile: PlayerProfile;
  newlyUnlocked: string[];
} {
  const newlyUnlocked: string[] = [];
  let nextUnlocked: Record<string, { unlockedAt: string; claimed: boolean }> | null =
    null;

  for (const achievement of ACHIEVEMENTS) {
    if (profile.unlockedAchievements[achievement.id]) {
      continue;
    }

    const currentValue = profile.stats[achievement.statKey] ?? 0;
    if (currentValue >= achievement.target) {
      if (!nextUnlocked) {
        nextUnlocked = { ...profile.unlockedAchievements };
      }
      nextUnlocked[achievement.id] = {
        unlockedAt: new Date().toISOString(),
        claimed: false,
      };
      newlyUnlocked.push(achievement.id);
    }
  }

  if (!nextUnlocked) {
    return { nextProfile: profile, newlyUnlocked: [] };
  }

  return {
    nextProfile: {
      ...profile,
      unlockedAchievements: nextUnlocked,
    },
    newlyUnlocked,
  };
}

export function generateDailyQuests(dateKey: string): DailyQuest[] {
  const rand = createSeededRandom(hashSeed(`aurelia_quests_${dateKey}`));
  const byType = new Map<DailyQuest['type'], DailyQuestTemplate[]>();

  for (const template of DAILY_QUEST_TEMPLATES) {
    const bucket = byType.get(template.type) ?? [];
    bucket.push(template);
    byType.set(template.type, bucket);
  }

  const allTypes = Array.from(byType.keys());
  // Deterministic Fisher-Yates shuffle of quest categories so all 3 daily missions have distinct types
  for (let i = allTypes.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = allTypes[i];
    allTypes[i] = allTypes[j];
    allTypes[j] = tmp;
  }

  const selectedTypes = allTypes.slice(0, 3);
  return selectedTypes.map((type) => {
    const candidates = byType.get(type)!;
    const chosen = candidates[Math.floor(rand() * candidates.length)];
    return {
      id: `${dateKey}_${chosen.type}_${chosen.target}`,
      dateKey,
      type: chosen.type,
      titleTr: chosen.titleTr,
      titleEn: chosen.titleEn,
      target: chosen.target,
      current: 0,
      rewardGold: chosen.rewardGold,
      claimed: false,
    };
  });
}

export function needsDailyRefresh(
  profile: PlayerProfile,
  now: Date = new Date()
): boolean {
  const todayKey = getTodayDateKey(now);
  const existing = profile.dailyQuests;
  return (
    !Array.isArray(existing) ||
    existing.length !== 3 ||
    existing.some((quest) => quest.dateKey !== todayKey)
  );
}

export function ensureDailyQuests(
  profile: PlayerProfile,
  now: Date = new Date()
): PlayerProfile {
  if (!needsDailyRefresh(profile, now)) {
    return profile;
  }

  return {
    ...profile,
    dailyQuests: generateDailyQuests(getTodayDateKey(now)),
  };
}

export function advanceDailyQuests(
  profile: PlayerProfile,
  delta: DailyQuestProgressDelta,
  now?: Date
): PlayerProfile {
  const hasExisting =
    Array.isArray(profile.dailyQuests) && profile.dailyQuests.length > 0;
  const baseProfile =
    !hasExisting || now !== undefined
      ? ensureDailyQuests(profile, now ?? new Date())
      : profile;

  const quests = baseProfile.dailyQuests ?? [];
  if (quests.length === 0) {
    return baseProfile;
  }

  const linesAdded = toNonNegInt(delta.linesCleared, 0);
  const gemsAdded = toNonNegInt(delta.gemsCollected, 0);
  const diamondsAdded = toNonNegInt(delta.diamondsCollected, 0);
  const peakStreak = toNonNegInt(delta.maxStreak, 0);
  const gamesAdded = toNonNegInt(delta.gamesPlayed, 0);
  const peakScore = toNonNegInt(delta.score, 0);

  let changed = baseProfile !== profile;
  const nextQuests = quests.map((quest) => {
    if (quest.claimed || quest.current >= quest.target) {
      return quest;
    }

    let nextCurrent = quest.current;
    switch (quest.type) {
      case 'lines':
        nextCurrent = Math.min(quest.target, quest.current + linesAdded);
        break;
      case 'gems':
        nextCurrent = Math.min(quest.target, quest.current + gemsAdded);
        break;
      case 'diamonds':
        nextCurrent = Math.min(quest.target, quest.current + diamondsAdded);
        break;
      case 'games':
        nextCurrent = Math.min(quest.target, quest.current + gamesAdded);
        break;
      case 'streak':
        nextCurrent = Math.min(quest.target, Math.max(quest.current, peakStreak));
        break;
      case 'score':
        nextCurrent = Math.min(quest.target, Math.max(quest.current, peakScore));
        break;
    }

    if (nextCurrent !== quest.current) {
      changed = true;
      return { ...quest, current: nextCurrent };
    }
    return quest;
  });

  if (!changed) {
    return profile;
  }

  return {
    ...baseProfile,
    dailyQuests: nextQuests,
  };
}

export function claimDailyQuest(
  profile: PlayerProfile,
  questId: string
): { nextProfile: PlayerProfile; rewardGold: number; xpEarned: number } {
  const quests = profile.dailyQuests ?? [];
  const index = quests.findIndex((quest) => quest.id === questId);
  if (index === -1) {
    return { nextProfile: profile, rewardGold: 0, xpEarned: 0 };
  }

  const quest = quests[index];
  if (quest.claimed || quest.current < quest.target) {
    return { nextProfile: profile, rewardGold: 0, xpEarned: 0 };
  }

  const nextQuests = quests.map((item, idx) =>
    idx === index ? { ...item, claimed: true } : item
  );
  const xpEarned = 45;

  return {
    nextProfile: {
      ...profile,
      gold: profile.gold + quest.rewardGold,
      xp: (profile.xp ?? 0) + xpEarned,
      dailyQuests: nextQuests,
    },
    rewardGold: quest.rewardGold,
    xpEarned,
  };
}

export function rerollDailyQuest(
  profile: PlayerProfile,
  questId: string,
  now?: Date
): { nextProfile: PlayerProfile; rerolled: boolean } {
  const hasExisting =
    Array.isArray(profile.dailyQuests) && profile.dailyQuests.length > 0;
  const baseProfile =
    !hasExisting || now !== undefined
      ? ensureDailyQuests(profile, now ?? new Date())
      : profile;

  const quests = baseProfile.dailyQuests ?? [];
  const targetIndex = quests.findIndex((quest) => quest.id === questId);
  if (targetIndex === -1) {
    return { nextProfile: profile, rerolled: false };
  }

  const targetQuest = quests[targetIndex];
  const activeDateKey = targetQuest.dateKey;

  if (
    targetQuest.claimed ||
    baseProfile.dailyQuestRerolledDate === activeDateKey
  ) {
    return { nextProfile: profile, rerolled: false };
  }

  const otherTypes = new Set<DailyQuest['type']>(
    quests.filter((_, idx) => idx !== targetIndex).map((q) => q.type)
  );

  // Prefer a fresh quest category not present in the current 3 quests
  let pool = DAILY_QUEST_TEMPLATES.filter(
    (tpl) => !otherTypes.has(tpl.type) && tpl.type !== targetQuest.type
  );
  if (pool.length === 0) {
    pool = DAILY_QUEST_TEMPLATES.filter(
      (tpl) =>
        !otherTypes.has(tpl.type) &&
        !(tpl.type === targetQuest.type && tpl.target === targetQuest.target)
    );
  }
  if (pool.length === 0) {
    return { nextProfile: profile, rerolled: false };
  }

  const rand = createSeededRandom(
    hashSeed(`aurelia_reroll_${activeDateKey}_${questId}`)
  );
  const replacementTpl = pool[Math.floor(rand() * pool.length)];

  const replacementQuest: DailyQuest = {
    id: `${activeDateKey}_${replacementTpl.type}_${replacementTpl.target}_r`,
    dateKey: activeDateKey,
    type: replacementTpl.type,
    titleTr: replacementTpl.titleTr,
    titleEn: replacementTpl.titleEn,
    target: replacementTpl.target,
    current: 0,
    rewardGold: replacementTpl.rewardGold,
    claimed: false,
  };

  const nextQuests = quests.map((item, idx) =>
    idx === targetIndex ? replacementQuest : item
  );

  return {
    nextProfile: {
      ...baseProfile,
      dailyQuests: nextQuests,
      dailyQuestRerolledDate: activeDateKey,
    },
    rerolled: true,
  };
}

export function getMonthlyDailyProgress(
  completedDates: string[],
  yearMonthPrefix: string
): MonthlyDailyProgress {
  const normalizedPrefix = yearMonthPrefix.trim();
  const uniqueMatching = new Set<string>();

  for (const dateStr of completedDates) {
    if (
      typeof dateStr === 'string' &&
      normalizedPrefix.length > 0 &&
      dateStr.startsWith(normalizedPrefix)
    ) {
      uniqueMatching.add(dateStr);
    }
  }

  const count = uniqueMatching.size;
  if (count >= 22) {
    return { count, tier: 'gold', nextTarget: 22 };
  }
  if (count >= 12) {
    return { count, tier: 'silver', nextTarget: 22 };
  }
  if (count >= 5) {
    return { count, tier: 'bronze', nextTarget: 12 };
  }
  return { count, tier: 'none', nextTarget: 5 };
}

function addCollectedGems(
  gemsBank: Record<GemType, number>,
  collected?: Partial<Record<GemType, number>>
): {
  nextGemsBank: Record<GemType, number>;
  diamond: number;
  gold: number;
  ruby: number;
  emerald: number;
  sapphire: number;
  totalAdded: number;
} {
  const diamond = toNonNegInt(collected?.diamond, 0);
  const gold = toNonNegInt(collected?.gold, 0);
  const ruby = toNonNegInt(collected?.ruby, 0);
  const emerald = toNonNegInt(collected?.emerald, 0);
  const sapphire = toNonNegInt(collected?.sapphire, 0);

  return {
    nextGemsBank: {
      diamond: gemsBank.diamond + diamond,
      gold: gemsBank.gold + gold,
      ruby: gemsBank.ruby + ruby,
      emerald: gemsBank.emerald + emerald,
      sapphire: gemsBank.sapphire + sapphire,
    },
    diamond,
    gold,
    ruby,
    emerald,
    sapphire,
    totalAdded: diamond + gold + ruby + emerald + sapphire,
  };
}

function compareHallOfFameEntries(
  a: HallOfFameEntry,
  b: HallOfFameEntry
): number {
  return (
    b.score - a.score ||
    b.linesCleared - a.linesCleared ||
    b.maxStreak - a.maxStreak
  );
}

function appendHallOfFame(
  hallOfFame: PlayerProfile['hallOfFame'],
  mode: HallOfFameMode,
  entry: HallOfFameEntry
): Partial<Record<HallOfFameMode, HallOfFameEntry[]>> {
  const prevList = hallOfFame?.[mode] ?? [];
  const nextList = [...prevList, entry]
    .sort(compareHallOfFameEntries)
    .slice(0, HALL_OF_FAME_MAX_ENTRIES);

  return {
    ...(hallOfFame ?? {}),
    [mode]: nextList,
  };
}

export function getHallOfFame(
  profile: PlayerProfile,
  mode: HallOfFameMode
): HallOfFameEntry[] {
  const entries = profile.hallOfFame?.[mode];
  if (!Array.isArray(entries) || entries.length === 0) {
    return [];
  }
  return [...entries]
    .sort(compareHallOfFameEntries)
    .slice(0, HALL_OF_FAME_MAX_ENTRIES);
}

export function getWinStreakBonus(winStreak: number): WinStreakBonus {
  const streak = toNonNegInt(winStreak, 0);
  if (streak >= 5) {
    return { active: true, multiplier: 1.3, bonusPercent: 30 };
  }
  if (streak === 4) {
    return { active: true, multiplier: 1.2, bonusPercent: 20 };
  }
  if (streak === 3) {
    return { active: true, multiplier: 1.15, bonusPercent: 15 };
  }
  if (streak === 2) {
    return { active: true, multiplier: 1.1, bonusPercent: 10 };
  }
  return { active: false, multiplier: 1.0, bonusPercent: 0 };
}

export function computeMasterySummary(profile: PlayerProfile): MasterySummary {
  const totalLevels = DEFAULT_TOTAL_LEVELS;
  const maxStars = totalLevels * 3;
  const totalAchievements = ACHIEVEMENTS.length;
  const totalThemes = VALID_THEMES.size;
  const maxChapterChests = MAX_CHAPTER_CHESTS;

  const levelEntries = Object.values(profile.levels);
  const levelsFromMap = levelEntries.filter((entry) => entry.completed).length;
  const levelsCompleted = Math.min(
    totalLevels,
    Math.max(levelsFromMap, toNonNegInt(profile.stats.levelsCompleted, 0))
  );

  const starsFromMap = levelEntries.reduce(
    (sum, entry) => sum + Math.min(3, Math.max(0, toNonNegInt(entry.stars, 0))),
    0
  );
  const starsEarned = Math.min(
    maxStars,
    Math.max(starsFromMap, toNonNegInt(profile.stats.totalStars, 0))
  );

  const validAchievementIds = new Set(ACHIEVEMENTS.map((item) => item.id));
  const achievementsUnlocked = Math.min(
    totalAchievements,
    Object.keys(profile.unlockedAchievements).filter((id) =>
      validAchievementIds.has(id)
    ).length
  );

  const themesUnlocked = Math.min(
    totalThemes,
    new Set(
      profile.unlockedThemes.filter((themeId) => VALID_THEMES.has(themeId))
    ).size
  );

  const dailyFromDates = new Set(profile.completedDailyDates ?? []).size;
  const dailyCompleted = Math.max(
    dailyFromDates,
    toNonNegInt(profile.stats.dailyCompleted, 0)
  );

  const chestsFromList = new Set(profile.claimedChapterChests ?? []).size;
  const chapterChestsClaimed = Math.min(
    maxChapterChests,
    Math.max(chestsFromList, toNonNegInt(profile.stats.chapterChestsClaimed, 0))
  );

  const unlockableThemes = Math.max(1, totalThemes - 1);
  const extraThemesUnlocked = Math.max(0, themesUnlocked - 1);

  const weighted =
    (levelsCompleted / totalLevels) * 0.3 +
    (starsEarned / maxStars) * 0.25 +
    (achievementsUnlocked / Math.max(1, totalAchievements)) * 0.2 +
    (chapterChestsClaimed / maxChapterChests) * 0.15 +
    (extraThemesUnlocked / unlockableThemes) * 0.1;

  const overallPercent = Math.min(
    100,
    Math.max(0, Math.round(weighted * 100))
  );

  return {
    overallPercent,
    levelsCompleted,
    totalLevels,
    starsEarned,
    maxStars,
    achievementsUnlocked,
    totalAchievements,
    themesUnlocked,
    totalThemes,
    dailyCompleted,
    chapterChestsClaimed,
    maxChapterChests,
  };
}

export function getLowStockBoosters(profile: PlayerProfile): BoosterType[] {
  return BOOSTER_ORDER.filter((booster) => (profile.boosters[booster] ?? 0) <= 0);
}

export function getProfileHeadlineStats(
  profile: PlayerProfile,
  now: Date = new Date()
): ProfileHeadlineStats {
  const mastery = computeMasterySummary(profile);
  const unclaimedDailyChest = canClaimDailyReward(profile, now);
  const unclaimedAchievements = Object.values(
    profile.unlockedAchievements
  ).filter((entry) => !entry.claimed).length;
  const unclaimedQuests = (profile.dailyQuests ?? []).filter(
    (quest) => !quest.claimed && quest.current >= quest.target
  ).length;

  return {
    totalStars: mastery.starsEarned,
    maxStars: mastery.maxStars,
    masteryPercent: mastery.overallPercent,
    winStreak: toNonNegInt(profile.levelWinStreak, 0),
    unclaimedDailyChest,
    unclaimedAchievements,
    unclaimedQuests,
    totalUnclaimedRewards:
      (unclaimedDailyChest ? 1 : 0) + unclaimedAchievements + unclaimedQuests,
  };
}

export function recordLevelVictory(
  profile: PlayerProfile,
  params: LevelVictoryParams
): { nextProfile: PlayerProfile; newlyUnlockedAchievements: string[] } {
  const totalLevels = Math.max(
    1,
    toNonNegInt(params.totalLevels, DEFAULT_TOTAL_LEVELS)
  );
  const safeScore = toNonNegInt(params.score, 0);
  const clampedStars = Math.floor(clamp(params.stars, 0, 3, 0));
  const safeGoldEarned = toNonNegInt(params.goldEarned, 0);
  const safeLines = toNonNegInt(params.linesCleared, 0);
  const safeBlocks = toNonNegInt(params.blocksPlaced, 0);
  const safeStreak = toNonNegInt(params.maxStreak, 0);
  const safeMultiClear = toNonNegInt(params.maxMultiClear, 0);
  const safeSubgridClears = toNonNegInt(params.subgridClears, 0);
  const safeFeverActivations = toNonNegInt(params.feverActivations, 0);
  const safeClutchSaves = toNonNegInt(params.clutchSaves, 0);

  const prevLevel = profile.levels[params.levelId];
  const prevStars = prevLevel?.stars ?? 0;
  const wasCompleted = Boolean(prevLevel?.completed);

  const updatedLevel: LevelProgress = {
    completed: true,
    stars: Math.max(prevStars, clampedStars),
    bestScore: Math.max(prevLevel?.bestScore ?? 0, safeScore),
    attempts: (prevLevel?.attempts ?? 0) + 1,
  };

  if (params.moves !== undefined) {
    const safeMoves = toNonNegInt(params.moves, 0);
    updatedLevel.bestMoves =
      prevLevel?.bestMoves !== undefined
        ? Math.min(prevLevel.bestMoves, safeMoves)
        : safeMoves;
  } else if (prevLevel?.bestMoves !== undefined) {
    updatedLevel.bestMoves = prevLevel.bestMoves;
  }

  const nextLevels: Record<number, LevelProgress> = {
    ...profile.levels,
    [params.levelId]: updatedLevel,
  };

  const levelEntries = Object.values(nextLevels);
  const computedCompleted = levelEntries.filter((entry) => entry.completed).length;
  const computedStars = levelEntries.reduce((sum, entry) => sum + entry.stars, 0);
  const starDelta = Math.max(0, clampedStars - prevStars);

  const gemsDelta = addCollectedGems(profile.gemsBank, params.collectedGems);

  const nextHighestUnlocked = Math.min(
    totalLevels,
    Math.max(profile.highestUnlockedLevel, params.levelId + 1)
  );

  const xpEarned =
    60 +
    clampedStars * 35 +
    safeLines * 8 +
    safeStreak * 10 +
    Math.floor(safeScore / 150);

  const nextStats: PlayerStats = {
    ...profile.stats,
    gamesPlayed: profile.stats.gamesPlayed + 1,
    levelsCompleted: Math.max(
      computedCompleted,
      profile.stats.levelsCompleted + (wasCompleted ? 0 : 1)
    ),
    totalLinesCleared: profile.stats.totalLinesCleared + safeLines,
    totalBlocksPlaced: profile.stats.totalBlocksPlaced + safeBlocks,
    totalDiamonds: profile.stats.totalDiamonds + gemsDelta.diamond,
    totalGoldGems: profile.stats.totalGoldGems + gemsDelta.gold,
    totalRubies: profile.stats.totalRubies + gemsDelta.ruby,
    totalEmeralds: profile.stats.totalEmeralds + gemsDelta.emerald,
    totalSapphires: profile.stats.totalSapphires + gemsDelta.sapphire,
    totalGems: profile.stats.totalGems + gemsDelta.totalAdded,
    maxStreak: Math.max(profile.stats.maxStreak, safeStreak),
    maxMultiClear: Math.max(profile.stats.maxMultiClear, safeMultiClear),
    totalStars: Math.max(computedStars, profile.stats.totalStars + starDelta),
    subgridClears: (profile.stats.subgridClears ?? 0) + safeSubgridClears,
    feverActivations:
      (profile.stats.feverActivations ?? 0) + safeFeverActivations,
    clutchSaves: (profile.stats.clutchSaves ?? 0) + safeClutchSaves,
  };

  const nextWinStreak = (profile.levelWinStreak ?? 0) + 1;
  const winStreakBonus = getWinStreakBonus(nextWinStreak);
  const creditedGold = winStreakBonus.active
    ? Math.round(safeGoldEarned * winStreakBonus.multiplier)
    : safeGoldEarned;

  const updatedProfile: PlayerProfile = {
    ...profile,
    gold: profile.gold + creditedGold,
    gemsBank: gemsDelta.nextGemsBank,
    highestUnlockedLevel: nextHighestUnlocked,
    levels: nextLevels,
    stats: nextStats,
    xp: (profile.xp ?? 0) + xpEarned,
    levelWinStreak: nextWinStreak,
  };

  const withQuests =
    profile.dailyQuests && profile.dailyQuests.length > 0
      ? advanceDailyQuests(updatedProfile, {
          linesCleared: safeLines,
          gemsCollected: gemsDelta.totalAdded,
          diamondsCollected: gemsDelta.diamond,
          maxStreak: safeStreak,
          gamesPlayed: 1,
          score: safeScore,
        })
      : updatedProfile;

  const { nextProfile, newlyUnlocked } = evaluateAchievements(withQuests);
  return {
    nextProfile,
    newlyUnlockedAchievements: newlyUnlocked,
  };
}

export function recordRunEnded(
  profile: PlayerProfile,
  params: RunEndedParams
): { nextProfile: PlayerProfile; newlyUnlockedAchievements: string[] } {
  const safeScore = toNonNegInt(params.score, 0);
  const safeLines = toNonNegInt(params.linesCleared, 0);
  const safeBlocks = toNonNegInt(params.blocksPlaced, 0);
  const safeStreak = toNonNegInt(params.maxStreak, 0);
  const safeMultiClear = toNonNegInt(params.maxMultiClear, 0);
  const safeSubgridClears = toNonNegInt(params.subgridClears, 0);
  const safeFeverActivations = toNonNegInt(params.feverActivations, 0);
  const safeClutchSaves = toNonNegInt(params.clutchSaves, 0);

  let nextLevels = profile.levels;
  if (params.mode === 'level' && params.levelId !== null) {
    const prevLevel = profile.levels[params.levelId];
    const nextLevelEntry: LevelProgress = {
      completed: prevLevel?.completed ?? false,
      stars: prevLevel?.stars ?? 0,
      bestScore: Math.max(prevLevel?.bestScore ?? 0, safeScore),
      attempts: (prevLevel?.attempts ?? 0) + 1,
      consecutiveFails: (prevLevel?.consecutiveFails ?? 0) + 1,
    };
    if (prevLevel?.bestMoves !== undefined) {
      nextLevelEntry.bestMoves = prevLevel.bestMoves;
    }
    nextLevels = {
      ...profile.levels,
      [params.levelId]: nextLevelEntry,
    };
  }

  const gemsDelta = addCollectedGems(profile.gemsBank, params.collectedGems);

  let nextHallOfFame = profile.hallOfFame;
  if (
    (params.mode === 'endless' ||
      params.mode === 'subgrid' ||
      params.mode === 'blitz') &&
    safeScore > 0
  ) {
    nextHallOfFame = appendHallOfFame(profile.hallOfFame, params.mode, {
      score: safeScore,
      date: getTodayDateKey(),
      linesCleared: safeLines,
      maxStreak: safeStreak,
    });
  }

  const xpEarned = Math.max(
    15,
    25 + safeLines * 6 + safeStreak * 8 + Math.floor(safeScore / 180)
  );

  const nextStats: PlayerStats = {
    ...profile.stats,
    gamesPlayed: profile.stats.gamesPlayed + 1,
    totalLinesCleared: profile.stats.totalLinesCleared + safeLines,
    totalBlocksPlaced: profile.stats.totalBlocksPlaced + safeBlocks,
    totalDiamonds: profile.stats.totalDiamonds + gemsDelta.diamond,
    totalGoldGems: profile.stats.totalGoldGems + gemsDelta.gold,
    totalRubies: profile.stats.totalRubies + gemsDelta.ruby,
    totalEmeralds: profile.stats.totalEmeralds + gemsDelta.emerald,
    totalSapphires: profile.stats.totalSapphires + gemsDelta.sapphire,
    totalGems: profile.stats.totalGems + gemsDelta.totalAdded,
    maxStreak: Math.max(profile.stats.maxStreak, safeStreak),
    maxMultiClear: Math.max(profile.stats.maxMultiClear, safeMultiClear),
    endlessBestScore:
      params.mode === 'endless'
        ? Math.max(profile.stats.endlessBestScore, safeScore)
        : profile.stats.endlessBestScore,
    subgridClears: (profile.stats.subgridClears ?? 0) + safeSubgridClears,
    subgridBestScore:
      params.mode === 'subgrid'
        ? Math.max(profile.stats.subgridBestScore ?? 0, safeScore)
        : (profile.stats.subgridBestScore ?? 0),
    blitzBestScore:
      params.mode === 'blitz'
        ? Math.max(profile.stats.blitzBestScore ?? 0, safeScore)
        : (profile.stats.blitzBestScore ?? 0),
    feverActivations:
      (profile.stats.feverActivations ?? 0) + safeFeverActivations,
    clutchSaves: (profile.stats.clutchSaves ?? 0) + safeClutchSaves,
  };

  const updatedProfile: PlayerProfile = {
    ...profile,
    gemsBank: gemsDelta.nextGemsBank,
    levels: nextLevels,
    stats: nextStats,
    xp: (profile.xp ?? 0) + xpEarned,
    levelWinStreak: params.mode === 'level' ? 0 : (profile.levelWinStreak ?? 0),
    hallOfFame: nextHallOfFame,
  };

  const withQuests =
    profile.dailyQuests && profile.dailyQuests.length > 0
      ? advanceDailyQuests(updatedProfile, {
          linesCleared: safeLines,
          gemsCollected: gemsDelta.totalAdded,
          diamondsCollected: gemsDelta.diamond,
          maxStreak: safeStreak,
          gamesPlayed: 1,
          score: safeScore,
        })
      : updatedProfile;

  const { nextProfile, newlyUnlocked } = evaluateAchievements(withQuests);
  return {
    nextProfile,
    newlyUnlockedAchievements: newlyUnlocked,
  };
}

export function recordDailyPuzzleVictory(
  profile: PlayerProfile,
  params: DailyPuzzleVictoryParams
): {
  nextProfile: PlayerProfile;
  newlyUnlockedAchievements: string[];
  xpEarned: number;
  alreadyCompleted: boolean;
} {
  const safeScore = toNonNegInt(params.score, 0);
  const safeLines = toNonNegInt(params.linesCleared, 0);
  const safeBlocks = toNonNegInt(params.blocksPlaced, 0);
  const safeStreak = toNonNegInt(params.maxStreak, 0);
  const safeMultiClear = toNonNegInt(params.maxMultiClear, 0);
  const safeSubgridClears = toNonNegInt(params.subgridClears, 0);
  const safeFeverActivations = toNonNegInt(params.feverActivations, 0);
  const safeClutchSaves = toNonNegInt(params.clutchSaves, 0);

  const prevDates = profile.completedDailyDates ?? [];
  const alreadyCompleted = prevDates.includes(params.dateKey);
  const nextCompletedDates = alreadyCompleted
    ? prevDates
    : [...prevDates, params.dateKey].sort();

  const goldAward =
    params.goldEarned !== undefined
      ? toNonNegInt(params.goldEarned, 0)
      : alreadyCompleted
        ? 40
        : 140;

  const xpEarned =
    (alreadyCompleted ? 50 : 140) +
    safeLines * 8 +
    safeStreak * 10 +
    Math.floor(safeScore / 150);

  const gemsDelta = addCollectedGems(profile.gemsBank, params.collectedGems);

  const nextStats: PlayerStats = {
    ...profile.stats,
    gamesPlayed: profile.stats.gamesPlayed + 1,
    totalLinesCleared: profile.stats.totalLinesCleared + safeLines,
    totalBlocksPlaced: profile.stats.totalBlocksPlaced + safeBlocks,
    totalDiamonds: profile.stats.totalDiamonds + gemsDelta.diamond,
    totalGoldGems: profile.stats.totalGoldGems + gemsDelta.gold,
    totalRubies: profile.stats.totalRubies + gemsDelta.ruby,
    totalEmeralds: profile.stats.totalEmeralds + gemsDelta.emerald,
    totalSapphires: profile.stats.totalSapphires + gemsDelta.sapphire,
    totalGems: profile.stats.totalGems + gemsDelta.totalAdded,
    maxStreak: Math.max(profile.stats.maxStreak, safeStreak),
    maxMultiClear: Math.max(profile.stats.maxMultiClear, safeMultiClear),
    dailyCompleted:
      (profile.stats.dailyCompleted ?? 0) + (alreadyCompleted ? 0 : 1),
    subgridClears: (profile.stats.subgridClears ?? 0) + safeSubgridClears,
    feverActivations:
      (profile.stats.feverActivations ?? 0) + safeFeverActivations,
    clutchSaves: (profile.stats.clutchSaves ?? 0) + safeClutchSaves,
  };

  const updatedProfile: PlayerProfile = {
    ...profile,
    gold: profile.gold + goldAward,
    gemsBank: gemsDelta.nextGemsBank,
    stats: nextStats,
    xp: (profile.xp ?? 0) + xpEarned,
    completedDailyDates: nextCompletedDates,
  };

  const withQuests = advanceDailyQuests(updatedProfile, {
    linesCleared: safeLines,
    gemsCollected: gemsDelta.totalAdded,
    diamondsCollected: gemsDelta.diamond,
    maxStreak: safeStreak,
    gamesPlayed: 1,
    score: safeScore,
  });

  const { nextProfile, newlyUnlocked } = evaluateAchievements(withQuests);

  return {
    nextProfile,
    newlyUnlockedAchievements: newlyUnlocked,
    xpEarned,
    alreadyCompleted,
  };
}

export function purchaseBooster(
  profile: PlayerProfile,
  booster: BoosterType
): { nextProfile: PlayerProfile; ok: boolean } {
  const price = BOOSTER_PRICES[booster];
  if (typeof price !== 'number' || profile.gold < price) {
    return { nextProfile: profile, ok: false };
  }

  return {
    nextProfile: {
      ...profile,
      gold: profile.gold - price,
      boosters: {
        ...profile.boosters,
        [booster]: (profile.boosters[booster] ?? 0) + 1,
      },
    },
    ok: true,
  };
}

export function purchaseRoyalBundle(
  profile: PlayerProfile
): { nextProfile: PlayerProfile; ok: boolean } {
  if (profile.gold < ROYAL_BUNDLE_PRICE) {
    return { nextProfile: profile, ok: false };
  }

  return {
    nextProfile: {
      ...profile,
      gold: profile.gold - ROYAL_BUNDLE_PRICE,
      boosters: {
        hammer: (profile.boosters.hammer ?? 0) + ROYAL_BUNDLE_CONTENTS.hammer,
        shuffle:
          (profile.boosters.shuffle ?? 0) + ROYAL_BUNDLE_CONTENTS.shuffle,
        bomb: (profile.boosters.bomb ?? 0) + ROYAL_BUNDLE_CONTENTS.bomb,
        undo: (profile.boosters.undo ?? 0) + ROYAL_BUNDLE_CONTENTS.undo,
        rotate: (profile.boosters.rotate ?? 0) + ROYAL_BUNDLE_CONTENTS.rotate,
      },
    },
    ok: true,
  };
}

export function consumeBooster(
  profile: PlayerProfile,
  booster: BoosterType
): { nextProfile: PlayerProfile; ok: boolean } {
  const count = profile.boosters[booster] ?? 0;
  if (count <= 0) {
    return { nextProfile: profile, ok: false };
  }

  return {
    nextProfile: {
      ...profile,
      boosters: {
        ...profile.boosters,
        [booster]: count - 1,
      },
    },
    ok: true,
  };
}

export function purchaseOrEquipTheme(
  profile: PlayerProfile,
  themeId: ThemeId,
  priceGold: number
): { nextProfile: PlayerProfile; ok: boolean; purchased: boolean } {
  if (profile.unlockedThemes.includes(themeId)) {
    if (profile.settings.activeTheme === themeId) {
      return { nextProfile: profile, ok: true, purchased: false };
    }
    return {
      nextProfile: {
        ...profile,
        settings: {
          ...profile.settings,
          activeTheme: themeId,
        },
      },
      ok: true,
      purchased: false,
    };
  }

  const cost = toNonNegInt(priceGold, 0);
  if (profile.gold < cost) {
    return { nextProfile: profile, ok: false, purchased: false };
  }

  return {
    nextProfile: {
      ...profile,
      gold: profile.gold - cost,
      unlockedThemes: [...profile.unlockedThemes, themeId],
      settings: {
        ...profile.settings,
        activeTheme: themeId,
      },
    },
    ok: true,
    purchased: true,
  };
}

export function claimAchievementReward(
  profile: PlayerProfile,
  achievementId: string
): { nextProfile: PlayerProfile; rewardGold: number } {
  const achievement = ACHIEVEMENTS.find((item) => item.id === achievementId);
  const progress = profile.unlockedAchievements[achievementId];

  if (!achievement || !progress || progress.claimed) {
    return { nextProfile: profile, rewardGold: 0 };
  }

  return {
    nextProfile: {
      ...profile,
      gold: profile.gold + achievement.rewardGold,
      unlockedAchievements: {
        ...profile.unlockedAchievements,
        [achievementId]: {
          ...progress,
          claimed: true,
        },
      },
    },
    rewardGold: achievement.rewardGold,
  };
}

export function claimChapterChest(
  profile: PlayerProfile,
  chapterId: string,
  rewardGold = 250,
  bonusBooster?: BoosterType | Partial<Record<BoosterType, number>>,
  bonusCount = 1
): {
  nextProfile: PlayerProfile;
  claimed: boolean;
  rewardGold: number;
  bonusBoosters: Partial<Record<BoosterType, number>>;
  newlyUnlockedAchievements: string[];
} {
  const existing = profile.claimedChapterChests ?? [];
  if (!chapterId || existing.includes(chapterId)) {
    return {
      nextProfile: profile,
      claimed: false,
      rewardGold: 0,
      bonusBoosters: {},
      newlyUnlockedAchievements: [],
    };
  }

  const safeGold = toNonNegInt(rewardGold, 250);
  const nextClaimed = [...existing, chapterId];

  const bonusBoosters: Partial<Record<BoosterType, number>> = {};
  let nextBoosters = profile.boosters;

  if (typeof bonusBooster === 'string' && VALID_BOOSTERS.has(bonusBooster)) {
    const safeCount = toNonNegInt(bonusCount, 1);
    if (safeCount > 0) {
      bonusBoosters[bonusBooster] = safeCount;
      nextBoosters = {
        ...profile.boosters,
        [bonusBooster]: (profile.boosters[bonusBooster] ?? 0) + safeCount,
      };
    }
  } else if (isRecord(bonusBooster)) {
    const updatedBoosters: Record<BoosterType, number> = { ...profile.boosters };
    let grantedAny = false;
    for (const [key, rawCount] of Object.entries(bonusBooster)) {
      if (VALID_BOOSTERS.has(key as BoosterType)) {
        const count = toNonNegInt(rawCount, 0);
        if (count > 0) {
          const boosterKey = key as BoosterType;
          bonusBoosters[boosterKey] = count;
          updatedBoosters[boosterKey] = (updatedBoosters[boosterKey] ?? 0) + count;
          grantedAny = true;
        }
      }
    }
    if (grantedAny) {
      nextBoosters = updatedBoosters;
    }
  }

  const updatedProfile: PlayerProfile = {
    ...profile,
    gold: profile.gold + safeGold,
    boosters: nextBoosters,
    xp: (profile.xp ?? 0) + 120,
    claimedChapterChests: nextClaimed,
    stats: {
      ...profile.stats,
      chapterChestsClaimed: Math.max(
        nextClaimed.length,
        (profile.stats.chapterChestsClaimed ?? 0) + 1
      ),
    },
  };

  const { nextProfile, newlyUnlocked } = evaluateAchievements(updatedProfile);
  return {
    nextProfile,
    claimed: true,
    rewardGold: safeGold,
    bonusBoosters,
    newlyUnlockedAchievements: newlyUnlocked,
  };
}

export function claimDailyChest(
  profile: PlayerProfile,
  now: Date = new Date()
): {
  nextProfile: PlayerProfile;
  claimed: boolean;
  rewardGold: number;
  booster?: BoosterType;
  boosterCount?: number;
} {
  if (!canClaimDailyReward(profile, now)) {
    return { nextProfile: profile, claimed: false, rewardGold: 0 };
  }

  const todayKey = getTodayDateKey(now);
  const yesterday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - 1
  );
  const yesterdayKey = getTodayDateKey(yesterday);

  const nextDailyStreak =
    profile.lastDailyClaimDate === yesterdayKey ? profile.dailyStreak + 1 : 1;
  const tierIndex = (nextDailyStreak - 1) % DAILY_REWARD_SCHEDULE.length;
  const tier = DAILY_REWARD_SCHEDULE[tierIndex];

  const boosterCount = tier.booster ? tier.boosterCount ?? 1 : undefined;
  const nextBoosters = tier.booster
    ? {
        ...profile.boosters,
        [tier.booster]:
          (profile.boosters[tier.booster] ?? 0) + (boosterCount ?? 1),
      }
    : profile.boosters;

  const nextProfile: PlayerProfile = {
    ...profile,
    gold: profile.gold + tier.gold,
    boosters: nextBoosters,
    lastDailyClaimDate: todayKey,
    dailyStreak: nextDailyStreak,
  };

  if (tier.booster) {
    return {
      nextProfile,
      claimed: true,
      rewardGold: tier.gold,
      booster: tier.booster,
      boosterCount,
    };
  }

  return {
    nextProfile,
    claimed: true,
    rewardGold: tier.gold,
  };
}
