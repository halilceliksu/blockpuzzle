import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { haptics } from '../audio/haptics';
import { playSoundPackPreview, soundEngine } from '../audio/soundEngine';
import {
  ACHIEVEMENTS,
  BOOSTER_PRICES,
  CROWN_RANKS,
  DAILY_REWARD_SCHEDULE,
  getCrownRank,
  ROYAL_BUNDLE_CONTENTS,
  ROYAL_BUNDLE_PRICE,
} from '../data/achievements';
import { CHAPTER_CHEST_REWARDS } from '../data/chapters';
import {
  detectDeviceLanguage,
  formatNumber,
  formatShareCard,
  t,
  TRANSLATIONS,
} from '../data/i18n';
import {
  getAtmosphereForGame,
  isWoodCeramicLevel,
  LEVEL_ATMOSPHERES,
  MODE_ATMOSPHERES,
  WOOD_CERAMIC_ATMOSPHERES,
} from '../data/levelAtmospheres';
import { TOTAL_LEVELS } from '../data/levels';
import { THEMES, THEMES_BY_ID } from '../data/themes';
import { createInitialGameState } from '../engine/boardEngine';
import { PIECE_BY_ID } from '../engine/pieceLibrary';
import { createTrayPieceFromTemplate } from '../engine/pieceSpawner';
import {
  advanceDailyQuests,
  canClaimDailyReward,
  claimAchievementReward,
  claimChapterChest,
  claimDailyChest,
  claimDailyQuest,
  clearActiveSession,
  computeMasterySummary,
  consumeBooster,
  createDefaultProfile,
  CURRENT_SCHEMA_VERSION,
  ensureDailyQuests,
  exportProfileBackup,
  generateDailyQuests,
  getHallOfFame,
  getLowStockBoosters,
  getMonthlyDailyProgress,
  getProfileHeadlineStats,
  getTodayDateKey,
  getWinStreakBonus,
  importProfileBackup,
  isStorageAvailable,
  loadProfile,
  needsDailyRefresh,
  purchaseBooster,
  purchaseOrEquipTheme,
  purchaseRoyalBundle,
  recordDailyPuzzleVictory,
  recordLevelVictory,
  recordRunEnded,
  rerollDailyQuest,
  resetStoredProfile,
  saveActiveSession,
  saveProfile,
  STORAGE_KEY,
} from '../store/storage';
import type {
  GameMode,
  GemType,
  LevelProgress,
  SavedGameSession,
  SoundPackId,
  ThemeId,
} from '../types/game';

class MemoryStorage implements Storage {
  private readonly map = new Map<string, string>();

  get length(): number {
    return this.map.size;
  }

  clear(): void {
    this.map.clear();
  }

  getItem(key: string): string | null {
    return this.map.has(key) ? (this.map.get(key) ?? null) : null;
  }

  key(index: number): string | null {
    return Array.from(this.map.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }

  setItem(key: string, value: string): void {
    this.map.set(key, String(value));
  }
}

function emptyGems(overrides: Partial<Record<GemType, number>> = {}): Record<GemType, number> {
  return {
    diamond: 0,
    gold: 0,
    ruby: 0,
    emerald: 0,
    sapphire: 0,
    ...overrides,
  };
}

describe('Player Profile Store — Schema v2 Defaults, Migration & Persistence Roundtrip', () => {
  const originalLocalStorageDescriptor = Object.getOwnPropertyDescriptor(
    globalThis,
    'localStorage',
  );

  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: new MemoryStorage(),
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    if (originalLocalStorageDescriptor === undefined) {
      delete (globalThis as { localStorage?: Storage }).localStorage;
    } else {
      Object.defineProperty(
        globalThis,
        'localStorage',
        originalLocalStorageDescriptor,
      );
    }
  });

  it('creates a valid Schema v2 default profile (TR, obsidian_gold, 5 boosters, level 1 unlocked, Phase II fields)', () => {
    const profile = createDefaultProfile();

    expect(CURRENT_SCHEMA_VERSION).toBe(2);
    expect(profile.schemaVersion).toBe(2);
    expect(profile.settings.language).toBe(detectDeviceLanguage());
    expect(profile.settings.activeTheme).toBe('obsidian_gold');
    expect(profile.settings.soundPack).toBe('crystal_harp');
    expect(profile.settings.showKeyboardHints).toBe(true);
    expect(profile.settings.highContrast).toBe(false);
    expect(profile.unlockedThemes).toEqual(['obsidian_gold']);
    expect(profile.gold).toBe(180);
    expect(profile.boosters).toEqual({
      hammer: 2,
      shuffle: 2,
      bomb: 1,
      undo: 3,
      rotate: 3,
    });
    expect(profile.highestUnlockedLevel).toBe(1);
    expect(profile.levels).toEqual({});
    expect(profile.hasSeenOnboarding).toBe(false);
    expect(profile.lastDailyClaimDate).toBeNull();
    expect(profile.dailyStreak).toBe(0);
    expect(profile.gemsBank).toEqual(emptyGems());
    expect(profile.stats.gamesPlayed).toBe(0);
    expect(profile.stats.levelsCompleted).toBe(0);
    expect(profile.stats.dailyCompleted).toBe(0);
    expect(profile.stats.subgridClears).toBe(0);
    expect(profile.stats.subgridBestScore).toBe(0);
    expect(profile.stats.blitzBestScore).toBe(0);
    expect(profile.stats.feverActivations).toBe(0);
    expect(profile.stats.clutchSaves).toBe(0);
    expect(profile.stats.chapterChestsClaimed).toBe(0);
    expect(profile.xp).toBe(0);
    expect(profile.levelWinStreak).toBe(0);
    expect(profile.completedDailyDates).toEqual([]);
    expect(profile.dailyQuests).toEqual([]);
    expect(profile.claimedChapterChests).toEqual([]);
    expect(profile.hallOfFame).toEqual({});
    expect(profile.savedSession).toBeNull();
  });

  it('migrates legacy Schema v1 profiles seamlessly to Schema v2 while preserving progress and granting starter undo/rotate', () => {
    const legacyV1Profile = {
      schemaVersion: 1,
      gold: 740,
      gemsBank: { diamond: 12, gold: 25, ruby: 4, emerald: 8, sapphire: 3 },
      highestUnlockedLevel: 9,
      levels: {
        1: { completed: true, stars: 3, bestScore: 2150, attempts: 2 },
        8: { completed: true, stars: 2, bestScore: 3400, attempts: 4 },
      },
      boosters: { hammer: 5, shuffle: 1, bomb: 4 },
      unlockedThemes: ['obsidian_gold', 'emerald_palace'],
      unlockedAchievements: {
        first_spark: { unlockedAt: '2026-01-10T10:00:00.000Z', claimed: true },
      },
      stats: {
        gamesPlayed: 14,
        levelsCompleted: 8,
        totalLinesCleared: 95,
        totalBlocksPlaced: 180,
        totalDiamonds: 12,
        totalGoldGems: 25,
        totalRubies: 4,
        totalEmeralds: 8,
        totalSapphires: 3,
        totalGems: 52,
        maxStreak: 6,
        maxMultiClear: 3,
        totalStars: 20,
        endlessBestScore: 4200,
      },
      lastDailyClaimDate: '2026-01-12',
      dailyStreak: 4,
      hasSeenOnboarding: true,
      settings: {
        language: 'en',
        sfxEnabled: true,
        musicEnabled: true,
        sfxVolume: 0.8,
        musicVolume: 0.4,
        hapticsEnabled: false,
        reducedMotion: false,
        colorblindMode: true,
        showPlacementHints: true,
        activeTheme: 'emerald_palace',
      },
    };

    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(legacyV1Profile));
    const migrated = loadProfile();

    expect(migrated.schemaVersion).toBe(2);
    expect(migrated.gold).toBe(740);
    expect(migrated.highestUnlockedLevel).toBe(9);
    expect(migrated.levels[1]).toEqual({ completed: true, stars: 3, bestScore: 2150, attempts: 2 });
    expect(migrated.unlockedThemes).toEqual(['obsidian_gold', 'emerald_palace']);
    expect(migrated.settings.activeTheme).toBe('emerald_palace');
    expect(migrated.settings.language).toBe('en');
    expect(migrated.settings.soundPack).toBe('crystal_harp');
    expect(migrated.settings.showKeyboardHints).toBe(true);
    expect(migrated.settings.highContrast).toBe(false);

    expect(migrated.boosters).toEqual({
      hammer: 5,
      shuffle: 1,
      bomb: 4,
      undo: 3,
      rotate: 3,
    });

    expect(migrated.xp).toBe(0);
    expect(migrated.levelWinStreak).toBe(0);
    expect(migrated.completedDailyDates).toEqual([]);
    expect(migrated.dailyQuests).toEqual([]);
    expect(migrated.claimedChapterChests).toEqual([]);
    expect(migrated.hallOfFame).toEqual({});
    expect(migrated.savedSession).toBeNull();
    expect(migrated.stats.dailyCompleted).toBe(0);
    expect(migrated.stats.subgridClears).toBe(0);
    expect(migrated.stats.blitzBestScore).toBe(0);
    expect(migrated.stats.feverActivations).toBe(0);
    expect(migrated.stats.clutchSaves).toBe(0);
    expect(migrated.stats.chapterChestsClaimed).toBe(0);
  });

  it('roundtrips saveProfile -> loadProfile, saveActiveSession / clearActiveSession, backup import/export, and corrupt recovery', () => {
    const base = createDefaultProfile();
    const { nextProfile: won } = recordLevelVictory(base, {
      levelId: 1,
      score: 1450,
      stars: 2,
      goldEarned: 150,
      collectedGems: emptyGems({ diamond: 2, gold: 4 }),
      linesCleared: 5,
      blocksPlaced: 9,
      maxStreak: 3,
      maxMultiClear: 2,
      moves: 11,
    });
    const modified = {
      ...won,
      hasSeenOnboarding: true,
      settings: {
        ...won.settings,
        language: 'en' as const,
        sfxVolume: 0.6,
        soundPack: 'artisan_wood' as const,
      },
    };

    saveProfile(modified);
    expect(loadProfile()).toEqual(modified);

    const activeState = createInitialGameState({
      mode: 'subgrid',
      level: null,
      boardSize: 9,
      enableSubgridClear: true,
      initialTray: [
        createTrayPieceFromTemplate(PIECE_BY_ID.DOT1, 's0'),
        createTrayPieceFromTemplate(PIECE_BY_ID.O4, 's1'),
        createTrayPieceFromTemplate(PIECE_BY_ID.T4_U, 's2'),
      ],
    });
    const session: SavedGameSession = {
      savedAt: '2026-12-24T09:00:00.000Z',
      state: activeState,
      levelId: null,
      mode: 'subgrid',
    };
    const withSession = saveActiveSession(modified, session);
    expect(withSession.savedSession).toEqual(session);
    expect(loadProfile().savedSession?.mode).toBe('subgrid');
    expect(loadProfile().savedSession?.state.boardSize).toBe(9);

    const exportedJson = exportProfileBackup(withSession);
    const imported = importProfileBackup(exportedJson);
    expect(imported.ok).toBe(true);
    expect(imported.profile?.savedSession).toBeNull();
    expect(imported.profile?.gold).toBe(withSession.gold);
    expect(importProfileBackup('not-json').ok).toBe(false);
    expect(importProfileBackup('{"unknown": true}').ok).toBe(false);

    const cleared = clearActiveSession(withSession);
    expect(cleared.savedSession).toBeNull();
    expect(loadProfile().savedSession).toBeNull();

    globalThis.localStorage.setItem(STORAGE_KEY, '{invalid-json!!!');
    expect(loadProfile()).toEqual(createDefaultProfile());

    globalThis.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        gold: -50,
        highestUnlockedLevel: 0,
        settings: {
          language: 'xx',
          activeTheme: 'emerald_palace',
          soundPack: 'invalid_pack',
          sfxVolume: 99,
        },
      }),
    );
    const hydrated = loadProfile();
    expect(hydrated.gold).toBe(0);
    expect(hydrated.highestUnlockedLevel).toBe(1);
    expect(hydrated.settings.language).toBe(detectDeviceLanguage());
    expect(hydrated.settings.activeTheme).toBe('obsidian_gold');
    expect(hydrated.settings.soundPack).toBe('crystal_harp');
    expect(hydrated.settings.sfxVolume).toBe(1);

    saveProfile(modified);
    const reset = resetStoredProfile();
    expect(reset).toEqual(createDefaultProfile());
    expect(globalThis.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});

describe('Player Profile Store — Progression, Economy, Hall of Fame, Mastery %, Quests & Daily Calendar', () => {
  it('recordLevelVictory unlocks next level (capped at 30), keeps highest stars/bestScore/bestMoves, updates stats/gems/gold/XP, and evaluates achievements', () => {
    const initial = createDefaultProfile();

    const run1 = recordLevelVictory(initial, {
      levelId: 1,
      score: 1200,
      stars: 2,
      goldEarned: 165,
      collectedGems: emptyGems({ diamond: 3, gold: 5, ruby: 1 }),
      linesCleared: 8,
      blocksPlaced: 12,
      maxStreak: 5,
      maxMultiClear: 3,
      moves: 14,
      feverActivations: 1,
      clutchSaves: 1,
    });

    expect(run1.nextProfile.highestUnlockedLevel).toBe(2);
    expect(run1.nextProfile.gold).toBe(180 + 165);
    expect(run1.nextProfile.xp).toBeGreaterThan(0);
    expect(run1.nextProfile.levelWinStreak).toBe(1);
    expect(run1.nextProfile.levels[1]).toEqual({
      completed: true,
      stars: 2,
      bestScore: 1200,
      attempts: 1,
      bestMoves: 14,
    });
    expect(run1.nextProfile.gemsBank).toEqual(emptyGems({ diamond: 3, gold: 5, ruby: 1 }));
    expect(run1.nextProfile.stats.levelsCompleted).toBe(1);
    expect(run1.nextProfile.stats.totalStars).toBe(2);
    expect(run1.nextProfile.stats.totalLinesCleared).toBe(8);
    expect(run1.nextProfile.stats.totalGems).toBe(9);
    expect(run1.nextProfile.stats.maxStreak).toBe(5);
    expect(run1.nextProfile.stats.maxMultiClear).toBe(3);
    expect(run1.nextProfile.stats.feverActivations).toBe(1);
    expect(run1.nextProfile.stats.clutchSaves).toBe(1);

    expect(run1.newlyUnlockedAchievements).toContain('first_spark');
    expect(run1.newlyUnlockedAchievements).toContain('streak_blazer');
    expect(run1.newlyUnlockedAchievements).toContain('triple_virtuoso');

    const replayLower = recordLevelVictory(run1.nextProfile, {
      levelId: 1,
      score: 900,
      stars: 1,
      goldEarned: 100,
      collectedGems: emptyGems({ diamond: 1 }),
      linesCleared: 4,
      blocksPlaced: 7,
      maxStreak: 2,
      maxMultiClear: 1,
      moves: 18,
    });

    expect(replayLower.nextProfile.levels[1]).toEqual({
      completed: true,
      stars: 2,
      bestScore: 1200,
      attempts: 2,
      bestMoves: 14,
    });
    expect(replayLower.nextProfile.stats.levelsCompleted).toBe(1);
    expect(replayLower.nextProfile.stats.totalStars).toBe(2);

    const replayHigher = recordLevelVictory(replayLower.nextProfile, {
      levelId: 1,
      score: 1900,
      stars: 3,
      goldEarned: 200,
      collectedGems: emptyGems(),
      linesCleared: 6,
      blocksPlaced: 10,
      maxStreak: 4,
      maxMultiClear: 2,
      moves: 10,
    });
    expect(replayHigher.nextProfile.levels[1].stars).toBe(3);
    expect(replayHigher.nextProfile.levels[1].bestScore).toBe(1900);
    expect(replayHigher.nextProfile.levels[1].bestMoves).toBe(10);
    expect(replayHigher.nextProfile.stats.totalStars).toBe(3);

    // Winning Level 30 unlocks World 2 Level 31; winning final Level 120 caps cleanly at 120
    const world2Unlock = recordLevelVictory(replayHigher.nextProfile, {
      levelId: 30,
      score: 14000,
      stars: 3,
      goldEarned: 600,
      collectedGems: emptyGems(),
      linesCleared: 14,
      blocksPlaced: 25,
      maxStreak: 4,
      maxMultiClear: 3,
    });
    expect(world2Unlock.nextProfile.highestUnlockedLevel).toBe(31);

    const capCheck = recordLevelVictory(world2Unlock.nextProfile, {
      levelId: TOTAL_LEVELS,
      score: 24000,
      stars: 3,
      goldEarned: 450,
      collectedGems: emptyGems(),
      linesCleared: 18,
      blocksPlaced: 32,
      maxStreak: 5,
      maxMultiClear: 3,
    });
    expect(capCheck.nextProfile.highestUnlockedLevel).toBe(TOTAL_LEVELS);
  });

  it('getHallOfFame returns strictly top-5 descending scores across endless, subgrid, and blitz modes', () => {
    let profile = createDefaultProfile();
    expect(getHallOfFame(profile, 'endless')).toEqual([]);
    expect(getHallOfFame(profile, 'subgrid')).toEqual([]);
    expect(getHallOfFame(profile, 'blitz')).toEqual([]);

    const endlessScores = [1200, 5400, 3100, 8900, 4200, 6700, 950];
    for (const score of endlessScores) {
      profile = recordRunEnded(profile, {
        mode: 'endless',
        levelId: null,
        score,
        collectedGems: emptyGems({ diamond: 1 }),
        linesCleared: Math.floor(score / 250),
        blocksPlaced: 20,
        maxStreak: 3,
        maxMultiClear: 2,
      }).nextProfile;
    }

    const subgridScores = [2100, 4800, 3900, 6200, 1500, 5300];
    for (const score of subgridScores) {
      profile = recordRunEnded(profile, {
        mode: 'subgrid',
        levelId: null,
        score,
        collectedGems: emptyGems(),
        linesCleared: 12,
        blocksPlaced: 20,
        maxStreak: 2,
        maxMultiClear: 2,
        subgridClears: 2,
      }).nextProfile;
    }

    const blitzScores = [1800, 3600, 2900, 5100, 4400, 2200, 6000];
    for (const score of blitzScores) {
      profile = recordRunEnded(profile, {
        mode: 'blitz',
        levelId: null,
        score,
        collectedGems: emptyGems({ gold: 2 }),
        linesCleared: 10,
        blocksPlaced: 18,
        maxStreak: 4,
        maxMultiClear: 2,
        feverActivations: 1,
        clutchSaves: 1,
      }).nextProfile;
    }

    expect(getHallOfFame(profile, 'endless').map((e) => e.score)).toEqual([
      8900, 6700, 5400, 4200, 3100,
    ]);
    expect(getHallOfFame(profile, 'subgrid').map((e) => e.score)).toEqual([
      6200, 5300, 4800, 3900, 2100,
    ]);
    expect(getHallOfFame(profile, 'blitz').map((e) => e.score)).toEqual([
      6000, 5100, 4400, 3600, 2900,
    ]);

    expect(profile.stats.endlessBestScore).toBe(8900);
    expect(profile.stats.subgridBestScore).toBe(6200);
    expect(profile.stats.blitzBestScore).toBe(6000);
  });

  it('claimChapterChest credits BOTH gold AND bonus boosters from CHAPTER_CHEST_REWARDS with double-claim protection', () => {
    let profile = createDefaultProfile();
    const chest1 = CHAPTER_CHEST_REWARDS.golden_courtyard[0]; // 180g + { hammer: 1, rotate: 2 }
    const chest2 = CHAPTER_CHEST_REWARDS.golden_courtyard[1]; // 350g + { bomb: 1, undo: 2, shuffle: 1 }
    const chest3 = CHAPTER_CHEST_REWARDS.emerald_sanctum[0]; // 240g + { hammer: 2, undo: 1 }

    const res1 = claimChapterChest(profile, chest1.id, chest1.gold, chest1.boosters);
    expect(res1.claimed).toBe(true);
    expect(res1.rewardGold).toBe(180);
    expect(res1.bonusBoosters).toEqual({ hammer: 1, rotate: 2 });
    expect(res1.nextProfile.gold).toBe(profile.gold + 180);
    expect(res1.nextProfile.xp).toBe(120);
    expect(res1.nextProfile.boosters.hammer).toBe(profile.boosters.hammer + 1);
    expect(res1.nextProfile.boosters.rotate).toBe(profile.boosters.rotate + 2);

    // Double-claim prevention: no extra gold, no extra boosters!
    const dup = claimChapterChest(res1.nextProfile, chest1.id, chest1.gold, chest1.boosters);
    expect(dup.claimed).toBe(false);
    expect(dup.rewardGold).toBe(0);
    expect(dup.bonusBoosters).toEqual({});
    expect(dup.nextProfile).toBe(res1.nextProfile);

    // Claim chests 2 & 3 -> unlocks vault_collector achievement & credits multi-boosters
    const res2 = claimChapterChest(res1.nextProfile, chest2.id, chest2.gold, chest2.boosters);
    expect(res2.nextProfile.boosters.bomb).toBe(res1.nextProfile.boosters.bomb + 1);
    expect(res2.nextProfile.boosters.undo).toBe(res1.nextProfile.boosters.undo + 2);
    expect(res2.nextProfile.boosters.shuffle).toBe(res1.nextProfile.boosters.shuffle + 1);

    const res3 = claimChapterChest(res2.nextProfile, chest3.id, chest3.gold, chest3.boosters);
    expect(res3.claimed).toBe(true);
    expect(res3.newlyUnlockedAchievements).toContain('vault_collector');

    // Single-booster overload also works cleanly
    const singleBoosterChest = claimChapterChest(res3.nextProfile, 'custom_bonus', 100, 'bomb', 2);
    expect(singleBoosterChest.claimed).toBe(true);
    expect(singleBoosterChest.bonusBoosters).toEqual({ bomb: 2 });
    expect(singleBoosterChest.nextProfile.boosters.bomb).toBe(res3.nextProfile.boosters.bomb + 2);
  });

  it('computes Mastery Summary (0% -> 100%) and Win-Streak Bonus (1.0× -> 1.3×) accurately', () => {
    // 1. Win-streak bonus scaling
    expect(getWinStreakBonus(0)).toEqual({ active: false, multiplier: 1.0, bonusPercent: 0 });
    expect(getWinStreakBonus(1)).toEqual({ active: false, multiplier: 1.0, bonusPercent: 0 });
    expect(getWinStreakBonus(2)).toEqual({ active: true, multiplier: 1.1, bonusPercent: 10 });
    expect(getWinStreakBonus(3)).toEqual({ active: true, multiplier: 1.15, bonusPercent: 15 });
    expect(getWinStreakBonus(4)).toEqual({ active: true, multiplier: 1.2, bonusPercent: 20 });
    expect(getWinStreakBonus(5)).toEqual({ active: true, multiplier: 1.3, bonusPercent: 30 });
    expect(getWinStreakBonus(12)).toEqual({ active: true, multiplier: 1.3, bonusPercent: 30 });

    // 2. Mastery summary on fresh profile = 0%
    const fresh = createDefaultProfile();
    const freshMastery = computeMasterySummary(fresh);
    expect(freshMastery).toEqual({
      overallPercent: 0,
      levelsCompleted: 0,
      totalLevels: TOTAL_LEVELS,
      starsEarned: 0,
      maxStars: TOTAL_LEVELS * 3,
      achievementsUnlocked: 0,
      totalAchievements: 18,
      themesUnlocked: 1,
      totalThemes: 6,
      dailyCompleted: 0,
      chapterChestsClaimed: 0,
      maxChapterChests: 10,
    });

    // 3. Mastery summary on 100% maxed profile (all 120 levels × 3 stars = 360 stars) = 100%
    const allLevels: Record<number, LevelProgress> = {};
    for (let id = 1; id <= TOTAL_LEVELS; id++) {
      allLevels[id] = { completed: true, stars: 3, bestScore: 15000, attempts: 1 };
    }
    const allAchievements: Record<string, { unlockedAt: string; claimed: boolean }> = {};
    for (const ach of ACHIEVEMENTS) {
      allAchievements[ach.id] = { unlockedAt: '2026-12-24T00:00:00.000Z', claimed: true };
    }
    const maxedProfile = {
      ...fresh,
      levels: allLevels,
      unlockedAchievements: allAchievements,
      unlockedThemes: THEMES.map((th) => th.id),
      claimedChapterChests: Array.from({ length: 10 }, (_, idx) => `chest_${idx}`),
      completedDailyDates: ['2026-12-20', '2026-12-21', '2026-12-22'],
      stats: {
        ...fresh.stats,
        levelsCompleted: TOTAL_LEVELS,
        totalStars: TOTAL_LEVELS * 3,
        chapterChestsClaimed: 10,
        dailyCompleted: 3,
      },
    };
    const maxedMastery = computeMasterySummary(maxedProfile);
    expect(maxedMastery.overallPercent).toBe(100);
    expect(maxedMastery.levelsCompleted).toBe(TOTAL_LEVELS);
    expect(maxedMastery.starsEarned).toBe(TOTAL_LEVELS * 3);
    expect(maxedMastery.achievementsUnlocked).toBe(18);
    expect(maxedMastery.themesUnlocked).toBe(6);
    expect(maxedMastery.chapterChestsClaimed).toBe(10);
    expect(maxedMastery.dailyCompleted).toBe(3);
  });

  it('handles 5-booster purchases, purchaseRoyalBundle, themes, and achievement rewards cleanly', () => {
    let profile = createDefaultProfile();

    const buyUndo = purchaseBooster(profile, 'undo');
    expect(buyUndo.ok).toBe(true);
    expect(buyUndo.nextProfile.gold).toBe(180 - BOOSTER_PRICES.undo);
    expect(buyUndo.nextProfile.boosters.undo).toBe(4);
    profile = buyUndo.nextProfile;

    const buyRotate = purchaseBooster(profile, 'rotate');
    expect(buyRotate.ok).toBe(true);
    expect(buyRotate.nextProfile.gold).toBe(180 - BOOSTER_PRICES.undo - BOOSTER_PRICES.rotate);
    expect(buyRotate.nextProfile.boosters.rotate).toBe(4);
    profile = buyRotate.nextProfile;

    expect(purchaseBooster(profile, 'bomb').ok).toBe(false);
    expect(purchaseRoyalBundle(profile).ok).toBe(false);

    const rich = { ...profile, gold: 1000 };
    const bundle = purchaseRoyalBundle(rich);
    expect(bundle.ok).toBe(true);
    expect(bundle.nextProfile.gold).toBe(1000 - ROYAL_BUNDLE_PRICE);
    expect(bundle.nextProfile.boosters).toEqual({
      hammer: rich.boosters.hammer + ROYAL_BUNDLE_CONTENTS.hammer,
      shuffle: rich.boosters.shuffle + ROYAL_BUNDLE_CONTENTS.shuffle,
      bomb: rich.boosters.bomb + ROYAL_BUNDLE_CONTENTS.bomb,
      undo: rich.boosters.undo + ROYAL_BUNDLE_CONTENTS.undo,
      rotate: rich.boosters.rotate + ROYAL_BUNDLE_CONTENTS.rotate,
    });
    profile = bundle.nextProfile;

    const b1 = consumeBooster(profile, 'bomb');
    expect(b1.ok).toBe(true);
    const b2 = consumeBooster(b1.nextProfile, 'bomb');
    expect(b2.ok).toBe(true);
    expect(b2.nextProfile.boosters.bomb).toBe(0);
    expect(consumeBooster(b2.nextProfile, 'bomb').ok).toBe(false);

    const amethyst = THEMES_BY_ID.royal_amethyst;
    const buyTheme = purchaseOrEquipTheme(profile, 'royal_amethyst', amethyst.priceGold);
    expect(buyTheme.ok).toBe(true);
    expect(buyTheme.purchased).toBe(true);
    expect(buyTheme.nextProfile.unlockedThemes).toContain('royal_amethyst');
    expect(buyTheme.nextProfile.settings.activeTheme).toBe('royal_amethyst');

    const equipOwned = purchaseOrEquipTheme(buyTheme.nextProfile, 'obsidian_gold', 0);
    expect(equipOwned.ok).toBe(true);
    expect(equipOwned.purchased).toBe(false);
    expect(equipOwned.nextProfile.settings.activeTheme).toBe('obsidian_gold');

    const { nextProfile: withAch } = recordLevelVictory(equipOwned.nextProfile, {
      levelId: 1,
      score: 900,
      stars: 1,
      goldEarned: 100,
      collectedGems: emptyGems(),
      linesCleared: 2,
      blocksPlaced: 6,
      maxStreak: 1,
      maxMultiClear: 1,
    });
    const firstSpark = ACHIEVEMENTS.find((a) => a.id === 'first_spark')!;
    const claimed = claimAchievementReward(withAch, 'first_spark');
    expect(claimed.rewardGold).toBe(firstSpark.rewardGold);
    expect(claimed.nextProfile.unlockedAchievements.first_spark.claimed).toBe(true);
    expect(claimAchievementReward(claimed.nextProfile, 'first_spark').rewardGold).toBe(0);
    expect(claimAchievementReward(claimed.nextProfile, 'crown_sovereign').rewardGold).toBe(0);
  });

  it('supports Daily Quests lifecycle: generateDailyQuests, advanceDailyQuests, claimDailyQuest & rerollDailyQuest', () => {
    const dateKey = '2026-12-24';
    const now = new Date(2026, 11, 24, 12, 0, 0);

    const qA = generateDailyQuests(dateKey);
    const qB = generateDailyQuests(dateKey);
    expect(qA).toEqual(qB);
    expect(qA).toHaveLength(3);
    expect(new Set(qA.map((q) => q.type)).size).toBe(3);
    expect(qA.every((q) => q.current === 0 && !q.claimed && q.target > 0 && q.rewardGold > 0)).toBe(true);

    let profile = ensureDailyQuests(createDefaultProfile(), now);
    expect(profile.dailyQuests).toEqual(qA);

    const orig0 = profile.dailyQuests![0];
    const reroll1 = rerollDailyQuest(profile, orig0.id, now);
    expect(reroll1.rerolled).toBe(true);
    expect(reroll1.nextProfile.dailyQuests![0].id).not.toBe(orig0.id);
    expect(reroll1.nextProfile.dailyQuests![0].type).not.toBe(orig0.type);
    expect(new Set(reroll1.nextProfile.dailyQuests!.map((q) => q.type)).size).toBe(3);
    expect(reroll1.nextProfile.dailyQuestRerolledDate).toBe(dateKey);

    const reroll2 = rerollDailyQuest(
      reroll1.nextProfile,
      reroll1.nextProfile.dailyQuests![1].id,
      now,
    );
    expect(reroll2.rerolled).toBe(false);
    profile = reroll1.nextProfile;

    const earlyClaim = claimDailyQuest(profile, profile.dailyQuests![0].id);
    expect(earlyClaim.rewardGold).toBe(0);
    expect(earlyClaim.xpEarned).toBe(0);

    const advanced = advanceDailyQuests(
      profile,
      {
        linesCleared: 50,
        gemsCollected: 50,
        diamondsCollected: 20,
        maxStreak: 8,
        gamesPlayed: 10,
        score: 9000,
      },
      now,
    );
    expect(advanced.dailyQuests!.every((q) => q.current === q.target)).toBe(true);

    const targetQuest = advanced.dailyQuests![0];
    const claim1 = claimDailyQuest(advanced, targetQuest.id);
    expect(claim1.rewardGold).toBe(targetQuest.rewardGold);
    expect(claim1.xpEarned).toBe(45);
    expect(claim1.nextProfile.gold).toBe(advanced.gold + targetQuest.rewardGold);
    expect(claim1.nextProfile.xp).toBe((advanced.xp ?? 0) + 45);
    expect(claim1.nextProfile.dailyQuests![0].claimed).toBe(true);

    const claimDup = claimDailyQuest(claim1.nextProfile, targetQuest.id);
    expect(claimDup.rewardGold).toBe(0);
  });

  it('computes Crown Ranks across all 10 tiers accurately', () => {
    expect(CROWN_RANKS).toHaveLength(10);
    for (let i = 1; i < CROWN_RANKS.length; i++) {
      expect(CROWN_RANKS[i].minXp).toBeGreaterThan(CROWN_RANKS[i - 1].minXp);
      expect(CROWN_RANKS[i].level).toBe(i + 1);
    }

    expect(getCrownRank(0).level).toBe(1);
    expect(getCrownRank(125).progressRatio).toBeCloseTo(0.5, 5);
    expect(getCrownRank(250).level).toBe(2);
    expect(getCrownRank(18000).level).toBe(10);
    expect(getCrownRank(99999).progressRatio).toBe(1);
    expect(getCrownRank(-100).level).toBe(1);
    expect(getCrownRank(Number.NaN).level).toBe(1);
  });

  it('records Daily Puzzle Calendar completions, awards daily_explorer, and computes monthly badge tiers accurately', () => {
    const profile = createDefaultProfile();

    const d1 = recordDailyPuzzleVictory(profile, {
      dateKey: '2026-12-01',
      score: 3200,
      linesCleared: 6,
      collectedGems: { diamond: 4, gold: 5 },
      maxStreak: 3,
    });
    expect(d1.alreadyCompleted).toBe(false);
    expect(d1.xpEarned).toBeGreaterThan(0);
    expect(d1.nextProfile.completedDailyDates).toEqual(['2026-12-01']);
    expect(d1.nextProfile.stats.dailyCompleted).toBe(1);

    const d1Replay = recordDailyPuzzleVictory(d1.nextProfile, {
      dateKey: '2026-12-01',
      score: 4000,
    });
    expect(d1Replay.alreadyCompleted).toBe(true);
    expect(d1Replay.nextProfile.completedDailyDates).toEqual(['2026-12-01']);
    expect(d1Replay.nextProfile.stats.dailyCompleted).toBe(1);

    const d2 = recordDailyPuzzleVictory(d1Replay.nextProfile, {
      dateKey: '2026-12-02',
      score: 2800,
    });
    const d3 = recordDailyPuzzleVictory(d2.nextProfile, {
      dateKey: '2026-12-03',
      score: 3500,
    });
    expect(d3.nextProfile.stats.dailyCompleted).toBe(3);
    expect(d3.newlyUnlockedAchievements).toContain('daily_explorer');

    const mkDates = (count: number) =>
      Array.from({ length: count }, (_, idx) => `2026-12-${String(idx + 1).padStart(2, '0')}`);

    expect(getMonthlyDailyProgress([...mkDates(4), '2026-11-30'], '2026-12')).toEqual({
      count: 4,
      tier: 'none',
      nextTarget: 5,
    });
    expect(getMonthlyDailyProgress([...mkDates(5), '2026-12-01'], '2026-12')).toEqual({
      count: 5,
      tier: 'bronze',
      nextTarget: 12,
    });
    expect(getMonthlyDailyProgress(mkDates(12), '2026-12')).toEqual({
      count: 12,
      tier: 'silver',
      nextTarget: 22,
    });
    expect(getMonthlyDailyProgress(mkDates(22), '2026-12')).toEqual({
      count: 22,
      tier: 'gold',
      nextTarget: 22,
    });
  });

  it('handles claimDailyChest with same-day duplicate prevention, consecutive streak escalation, booster tiers, and missed-day reset', () => {
    const base = createDefaultProfile();
    const day1 = new Date(2026, 4, 10, 10, 0, 0);
    const day1Later = new Date(2026, 4, 10, 22, 30, 0);
    const day2 = new Date(2026, 4, 11, 9, 0, 0);
    const day3 = new Date(2026, 4, 12, 9, 0, 0);
    const day4 = new Date(2026, 4, 13, 9, 0, 0);
    const day6Skipped = new Date(2026, 4, 15, 9, 0, 0);

    expect(canClaimDailyReward(base, day1)).toBe(true);
    const c1 = claimDailyChest(base, day1);
    expect(c1.claimed).toBe(true);
    expect(c1.rewardGold).toBe(DAILY_REWARD_SCHEDULE[0].gold);
    expect(c1.nextProfile.dailyStreak).toBe(1);
    expect(c1.nextProfile.lastDailyClaimDate).toBe(getTodayDateKey(day1));

    expect(canClaimDailyReward(c1.nextProfile, day1Later)).toBe(false);
    const c1Dup = claimDailyChest(c1.nextProfile, day1Later);
    expect(c1Dup.claimed).toBe(false);
    expect(c1Dup.rewardGold).toBe(0);

    const c2 = claimDailyChest(c1.nextProfile, day2);
    expect(c2.nextProfile.dailyStreak).toBe(2);

    const c3 = claimDailyChest(c2.nextProfile, day3);
    expect(c3.booster).toBe('shuffle');
    expect(c3.boosterCount).toBe(1);
    expect(c3.nextProfile.boosters.shuffle).toBe(c2.nextProfile.boosters.shuffle + 1);

    const c4 = claimDailyChest(c3.nextProfile, day4);
    expect(c4.booster).toBe('rotate');
    expect(c4.boosterCount).toBe(2);
    expect(c4.nextProfile.boosters.rotate).toBe(c3.nextProfile.boosters.rotate + 2);

    const cReset = claimDailyChest(c4.nextProfile, day6Skipped);
    expect(cReset.claimed).toBe(true);
    expect(cReset.nextProfile.dailyStreak).toBe(1);
  });
});

describe('Catalogs (6 Themes, 18 Achievements), 290+ i18n Parity, Share Cards & Node-Safe Audio/Haptics', () => {
  it('defines all 6 luxury THEMES and all 18 ACHIEVEMENTS with valid metadata & stat keys', () => {
    expect(THEMES).toHaveLength(6);
    const expectedThemeIds: ThemeId[] = [
      'obsidian_gold',
      'emerald_palace',
      'midnight_sapphire',
      'ivory_marble',
      'royal_amethyst',
      'warm_walnut',
    ];
    expect(THEMES.map((th) => th.id)).toEqual(expectedThemeIds);

    for (const id of expectedThemeIds) {
      const theme = THEMES_BY_ID[id];
      expect(theme).toBeDefined();
      expect(theme.nameTr.trim().length).toBeGreaterThan(0);
      expect(theme.nameEn.trim().length).toBeGreaterThan(0);
      expect(theme.previewSwatches).toHaveLength(4);
      expect(theme.cssVars['--bg-deep']).toBeTruthy();
      expect(theme.cssVars['--bg-canvas']).toContain('linear-gradient');
      expect(theme.cssVars['--subgrid-divider']).toBeTruthy();
      expect(theme.cssVars['--cell-box-alt']).toBeTruthy();
    }

    // Verify all 30 handcrafted per-level soft pastel atmospheres are unique and complete
    expect(LEVEL_ATMOSPHERES).toHaveLength(30);
    const seenMoodIds = new Set<string>();
    for (let idx = 0; idx < LEVEL_ATMOSPHERES.length; idx++) {
      const mood = LEVEL_ATMOSPHERES[idx];
      expect(seenMoodIds.has(mood.id)).toBe(false);
      seenMoodIds.add(mood.id);
      expect(mood.nameTr.trim().length).toBeGreaterThan(0);
      expect(mood.nameEn.trim().length).toBeGreaterThan(0);
      expect(mood.bgCanvas).toContain('linear-gradient');
      expect(mood.boardWell).toBeTruthy();
      expect(mood.textPrimary).toBeTruthy();
      if (idx > 0) {
        expect(mood.bgBase).not.toBe(LEVEL_ATMOSPHERES[idx - 1].bgBase);
      }
      const resolved = getAtmosphereForGame('level', idx + 1);
      if (isWoodCeramicLevel(idx + 1)) {
        expect(WOOD_CERAMIC_ATMOSPHERES.some((a) => a.id === resolved.id)).toBe(true);
      } else {
        expect(resolved.id).toBe(mood.id);
      }
    }

    expect(getAtmosphereForGame('endless', null).id).toBe(MODE_ATMOSPHERES.endless.id);
    expect(getAtmosphereForGame('subgrid', null).id).toBe(MODE_ATMOSPHERES.subgrid.id);
    expect(getAtmosphereForGame('blitz', null).id).toBe(MODE_ATMOSPHERES.blitz.id);
    const dailyA = getAtmosphereForGame('daily', null, '2026-12-24');
    const dailyB = getAtmosphereForGame('daily', null, '2026-12-24');
    expect(dailyA.id).toBe(dailyB.id);

    expect(ACHIEVEMENTS).toHaveLength(18);
    const defaultStats = createDefaultProfile().stats;
    const seenAchIds = new Set<string>();
    for (const ach of ACHIEVEMENTS) {
      expect(seenAchIds.has(ach.id)).toBe(false);
      seenAchIds.add(ach.id);
      expect(ach.target).toBeGreaterThan(0);
      expect(ach.rewardGold).toBeGreaterThan(0);
      expect(ach.titleTr.trim().length).toBeGreaterThan(0);
      expect(ach.titleEn.trim().length).toBeGreaterThan(0);
      expect(ach.descTr.trim().length).toBeGreaterThan(0);
      expect(ach.descEn.trim().length).toBeGreaterThan(0);
      expect(ach.statKey in defaultStats).toBe(true);
    }
  });

  it('maintains 100% identical key sets (290+ keys including color_* labels), non-empty strings, and matching interpolation tokens between TR and EN', () => {
    const trKeys = Object.keys(TRANSLATIONS.tr).sort();
    const enKeys = Object.keys(TRANSLATIONS.en).sort();

    const missingInEn = trKeys.filter((k) => !(k in TRANSLATIONS.en));
    const missingInTr = enKeys.filter((k) => !(k in TRANSLATIONS.tr));

    expect(missingInEn).toEqual([]);
    expect(missingInTr).toEqual([]);
    expect(trKeys).toEqual(enKeys);
    expect(trKeys.length).toBeGreaterThanOrEqual(290);

    // Verify all 8 BlockColor localization keys exist in both TR and EN
    const colorKeys = [
      'color_amber',
      'color_crimson',
      'color_emerald',
      'color_sapphire',
      'color_amethyst',
      'color_cyan',
      'color_rose',
      'color_obsidian',
    ];
    for (const colorKey of colorKeys) {
      expect(TRANSLATIONS.tr[colorKey]?.trim().length, `Missing TR ${colorKey}`).toBeGreaterThan(0);
      expect(TRANSLATIONS.en[colorKey]?.trim().length, `Missing EN ${colorKey}`).toBeGreaterThan(0);
    }

    // Verify {sec} / {seconds} alias interpolation works in both TR and EN
    expect(t('en', 'blitzTimeBonus', { sec: 8 })).toBe('+8s');
    expect(t('en', 'blitzTimeBonus', { seconds: 8 })).toBe('+8s');
    expect(t('tr', 'blitzTimeBonus', { sec: 8 })).toBe('+8sn');
    expect(t('tr', 'blitzTimeBonus', { seconds: 8 })).toBe('+8sn');
    expect(t('en', 'blitzTimeLeft', { seconds: 45 })).toBe('45s');
    expect(t('en', 'blitzTimeLeft', { sec: 45 })).toBe('45s');
    expect(t('tr', 'blitzTimeLeft', { seconds: 45 })).toBe('45 sn');
    expect(t('tr', 'blitzTimeLeft', { sec: 45 })).toBe('45 sn');

    const extractTokens = (str: string): string[] =>
      Array.from(str.matchAll(/\{(\w+)\}/g), (m) => m[1]).sort();

    for (const key of trKeys) {
      const trVal = TRANSLATIONS.tr[key];
      const enVal = TRANSLATIONS.en[key];
      expect(trVal.trim().length, `Empty TR translation for "${key}"`).toBeGreaterThan(0);
      expect(enVal.trim().length, `Empty EN translation for "${key}"`).toBeGreaterThan(0);
      expect(
        extractTokens(trVal),
        `Interpolation token mismatch for key "${key}"`,
      ).toEqual(extractTokens(enVal));
    }
  });

  it('formatNumber and formatShareCard render clean localized output across all 5 game modes', () => {
    expect(formatNumber('en', 12450)).toBe('12,450');
    expect(formatNumber('tr', 12450)).toBe('12.450');
    expect(formatNumber('en', Number.NaN)).toBe('0');

    expect(t('tr', 'levelNumber', { level: 12 })).toBe('Bölüm 12');
    expect(t('en', 'levelNumber', { level: 12 })).toBe('Level 12');
    expect(t('tr', 'non_existent_key_xyz')).toBe('non_existent_key_xyz');

    const modes: GameMode[] = ['level', 'daily', 'subgrid', 'blitz', 'endless'];
    for (const mode of modes) {
      for (const lang of ['tr', 'en'] as const) {
        const card = formatShareCard({
          lang,
          mode,
          levelId: mode === 'level' ? 30 : null,
          levelName: mode === 'level' ? (lang === 'tr' ? 'Elmas Taç' : 'Imperial Crown') : undefined,
          dailyDateKey: mode === 'daily' ? '2026-12-24' : null,
          score: 12450,
          stars: mode === 'level' || mode === 'daily' ? 3 : undefined,
          grade: 'S',
          linesCleared: 18,
          maxStreak: 6,
          diamonds: 9,
          goldGems: 12,
        });

        expect(card).toContain('Block Boom');
        expect(card).toContain(formatNumber(lang, 12450));
        expect(card).toContain('S');
        expect(card).toContain('🍍 9');
        expect(card).toContain('🍊 12');
        if (mode === 'level') {
          expect(card).toContain('⭐⭐⭐');
          expect(card).toContain('30');
        }
        if (mode === 'daily') {
          expect(card).toContain('2026-12-24');
        }
      }
    }
  });

  it('invokes all 3 soundPack previews and ALL Sprint 17 soundEngine & haptics methods safely in Node without throwing', () => {
    const packs: SoundPackId[] = ['crystal_harp', 'artisan_wood', 'celestial_synth'];

    expect(() => {
      soundEngine.configure({
        sfxEnabled: true,
        musicEnabled: true,
        sfxVolume: 0.8,
        musicVolume: 0.4,
        soundPack: 'crystal_harp',
      });
      soundEngine.unlock();
      soundEngine.setSfxEnabled(true);
      soundEngine.setMusicEnabled(false);
      soundEngine.setSfxVolume(0.7);
      soundEngine.setMusicVolume(0.3);

      for (const pack of packs) {
        soundEngine.setSoundPack(pack);
        expect(soundEngine.getSoundPack()).toBe(pack);
        soundEngine.playSoundPackPreview(pack);
        playSoundPackPreview(pack);
        soundEngine.playPickup();
        soundEngine.playPlace();
        soundEngine.playLineClear(2, 3);
      }

      soundEngine.setFeverActive(true);
      expect(soundEngine.isFeverActive()).toBe(true);
      soundEngine.playFeverStart();
      soundEngine.playSubgridClear();
      soundEngine.playUndo();
      soundEngine.playRotate();
      soundEngine.playHoldSwap();
      soundEngine.playHint();
      soundEngine.playTickWarning(false);
      soundEngine.playTickWarning(true);
      soundEngine.playLaserBlast();
      soundEngine.playPrismShatter();
      soundEngine.playStarStamp(1);
      soundEngine.playStarStamp(2);
      soundEngine.playStarStamp(3);
      // Sprint 17 new signature audio cues
      soundEngine.playGemCascade(['diamond', 'gold', 'ruby', 'emerald', 'sapphire']);
      soundEngine.playLevelStart();
      soundEngine.playClutchSave();
      soundEngine.playHarmonyBonus();
      soundEngine.playTensionCue();
      soundEngine.playCoinTick();
      soundEngine.playModalOpen();
      soundEngine.playModalClose();
      soundEngine.playTabSwitch();
      soundEngine.playQuestClaim();
      soundEngine.playInvalid();
      soundEngine.playSoftDeny();
      soundEngine.playTimeBonus();
      soundEngine.playGemCollect('diamond');
      soundEngine.playGemCollect('gold');
      soundEngine.playGemCollect('ruby');
      soundEngine.playGemCollect('emerald');
      soundEngine.playGemCollect('sapphire');
      soundEngine.playBooster('hammer');
      soundEngine.playBooster('shuffle');
      soundEngine.playBooster('bomb');
      soundEngine.playBooster('undo');
      soundEngine.playBooster('rotate');
      soundEngine.playVictory();
      soundEngine.playDefeat();
      soundEngine.playUiClick();
      soundEngine.playClick();
      soundEngine.playUnlock();
      soundEngine.setFeverActive(false);
      expect(soundEngine.isFeverActive()).toBe(false);
      soundEngine.dispose();
    }).not.toThrow();

    expect(() => {
      haptics.setEnabled(true);
      expect(haptics.isEnabled()).toBe(true);
      haptics.isSupported();
      haptics.pickup();
      haptics.place();
      haptics.invalid();
      haptics.lineClear(1);
      haptics.lineClear(2);
      haptics.lineClear(3);
      haptics.lineClear(4);
      haptics.combo(2);
      haptics.combo(5);
      haptics.gemCollect();
      haptics.booster();
      haptics.undo();
      haptics.rotate();
      haptics.holdSwap();
      haptics.hint();
      haptics.subgridClear();
      haptics.feverStart();
      haptics.tickWarning(false);
      haptics.tickWarning(true);
      // Sprint 17 new haptics methods
      haptics.clutchSave();
      haptics.harmonyBonus();
      haptics.questClaim();
      haptics.starStamp(1);
      haptics.starStamp(2);
      haptics.starStamp(3);
      haptics.softDeny();
      haptics.timeBonus();
      haptics.victory();
      haptics.defeat();
      haptics.setEnabled(false);
      expect(haptics.isEnabled()).toBe(false);
      haptics.place();
    }).not.toThrow();
  });
});

describe('Sprint 24 & 27 Economy Resilience, Headline Stats & PWA Release Assets', () => {
  const originalLocalStorageDescriptor = Object.getOwnPropertyDescriptor(
    globalThis,
    'localStorage',
  );

  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: new MemoryStorage(),
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    if (originalLocalStorageDescriptor === undefined) {
      delete (globalThis as { localStorage?: Storage }).localStorage;
    } else {
      Object.defineProperty(
        globalThis,
        'localStorage',
        originalLocalStorageDescriptor,
      );
    }
  });

  it('getLowStockBoosters reports depleted boosters in canonical order', () => {
    const fresh = createDefaultProfile();
    expect(getLowStockBoosters(fresh)).toEqual([]);

    const low = {
      ...fresh,
      boosters: {
        ...fresh.boosters,
        bomb: 0,
        hammer: 0,
        rotate: 0,
      },
    };
    expect(getLowStockBoosters(low)).toEqual(['hammer', 'bomb', 'rotate']);
  });

  it('isStorageAvailable detects healthy storage, missing storage, and throwing private-mode storage with in-memory fallback', () => {
    // 1. Healthy MemoryStorage
    expect(isStorageAvailable()).toBe(true);

    // 2. Missing localStorage
    Object.defineProperty(globalThis, 'localStorage', {
      value: undefined,
      configurable: true,
      writable: true,
    });
    expect(isStorageAvailable()).toBe(false);

    // Save/load still succeeds cleanly via in-memory fallback when storage is absent
    const memProfile = { ...createDefaultProfile(), gold: 777 };
    saveProfile(memProfile);
    expect(loadProfile().gold).toBe(777);

    // 3. Throwing Storage (e.g. Safari private mode / SecurityError)
    const throwingStorage: Storage = {
      length: 0,
      clear: () => {
        throw new Error('SecurityError');
      },
      getItem: () => {
        throw new Error('SecurityError');
      },
      key: () => null,
      removeItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    Object.defineProperty(globalThis, 'localStorage', {
      value: throwingStorage,
      configurable: true,
      writable: true,
    });
    expect(isStorageAvailable()).toBe(false);
    expect(() => saveProfile({ ...memProfile, gold: 888 })).not.toThrow();
    expect(loadProfile().gold).toBe(888);
  });

  it('needsDailyRefresh accurately identifies stale, empty, partial, and up-to-date daily quest rolls', () => {
    const today = new Date(2026, 11, 24, 10, 0, 0);
    const tomorrow = new Date(2026, 11, 25, 10, 0, 0);

    const fresh = createDefaultProfile();
    expect(needsDailyRefresh(fresh, today)).toBe(true);

    const refreshed = ensureDailyQuests(fresh, today);
    expect(needsDailyRefresh(refreshed, today)).toBe(false);
    expect(needsDailyRefresh(refreshed, tomorrow)).toBe(true);

    // Partial quest list (< 3) also triggers refresh
    const partial = { ...refreshed, dailyQuests: refreshed.dailyQuests!.slice(0, 2) };
    expect(needsDailyRefresh(partial, today)).toBe(true);
  });

  it('getProfileHeadlineStats aggregates stars, mastery, win streak, and unclaimed rewards accurately', () => {
    const today = new Date(2026, 11, 24, 12, 0, 0);
    let profile = ensureDailyQuests(createDefaultProfile(), today);

    // Fresh profile has 1 unclaimed daily chest
    const initialStats = getProfileHeadlineStats(profile, today);
    expect(initialStats).toEqual({
      totalStars: 0,
      maxStars: TOTAL_LEVELS * 3,
      masteryPercent: 0,
      winStreak: 0,
      unclaimedDailyChest: true,
      unclaimedAchievements: 0,
      unclaimedQuests: 0,
      totalUnclaimedRewards: 1,
    });

    // Win a level to unlock 'first_victory' achievement + 3 stars + winStreak = 1
    const win = recordLevelVictory(profile, {
      levelId: 1,
      score: 4200,
      stars: 3,
      goldEarned: 150,
      collectedGems: emptyGems({ diamond: 4, gold: 4 }),
      linesCleared: 10,
      blocksPlaced: 14,
      maxStreak: 3,
      maxMultiClear: 2,
    });
    profile = win.nextProfile;
    // Complete all 3 daily quests by pushing large deltas
    profile = advanceDailyQuests(
      profile,
      {
        linesCleared: 100,
        gemsCollected: 100,
        diamondsCollected: 100,
        maxStreak: 10,
        gamesPlayed: 10,
        score: 20000,
      },
      today,
    );

    const activeStats = getProfileHeadlineStats(profile, today);
    expect(activeStats.totalStars).toBe(3);
    expect(activeStats.maxStars).toBe(TOTAL_LEVELS * 3);
    expect(activeStats.winStreak).toBe(1);
    expect(activeStats.unclaimedDailyChest).toBe(true);
    expect(activeStats.unclaimedAchievements).toBeGreaterThanOrEqual(1);
    expect(activeStats.unclaimedQuests).toBe(3);
    expect(activeStats.totalUnclaimedRewards).toBe(
      1 + activeStats.unclaimedAchievements + 3,
    );

    // Claim daily chest + 1 quest -> totalUnclaimedRewards drops by 2
    profile = claimDailyChest(profile, today).nextProfile;
    profile = claimDailyQuest(profile, profile.dailyQuests![0].id).nextProfile;
    const afterClaims = getProfileHeadlineStats(profile, today);
    expect(afterClaims.unclaimedDailyChest).toBe(false);
    expect(afterClaims.unclaimedQuests).toBe(2);
    expect(afterClaims.totalUnclaimedRewards).toBe(activeStats.totalUnclaimedRewards - 2);
  });

  it('verifies PWA release assets (public/sw.js, public/manifest.webmanifest, public/icon.svg) exist, are non-empty, and valid', async () => {
    type NodeFsLite = {
      existsSync: (path: URL) => boolean;
      readFileSync: (path: URL, encoding: 'utf8') => string;
    };
    const fsModuleId = 'node:fs';
    const fs = (await import(/* @vite-ignore */ fsModuleId)) as NodeFsLite;

    const swUrl = new URL('../../public/sw.js', import.meta.url);
    const manifestUrl = new URL('../../public/manifest.webmanifest', import.meta.url);
    const iconUrl = new URL('../../public/icon.svg', import.meta.url);

    expect(fs.existsSync(swUrl), 'public/sw.js missing').toBe(true);
    expect(fs.existsSync(manifestUrl), 'public/manifest.webmanifest missing').toBe(true);
    expect(fs.existsSync(iconUrl), 'public/icon.svg missing').toBe(true);

    const swContent = fs.readFileSync(swUrl, 'utf8');
    expect(swContent.trim().length).toBeGreaterThan(100);
    expect(swContent).toContain('install');
    expect(swContent).toContain('activate');
    expect(swContent).toContain('fetch');

    const manifestRaw = fs.readFileSync(manifestUrl, 'utf8');
    expect(manifestRaw.trim().length).toBeGreaterThan(50);
    const manifest = JSON.parse(manifestRaw) as {
      name?: string;
      short_name?: string;
      display?: string;
      icons?: Array<{ src?: string }>;
    };
    expect(manifest.name).toContain('Block Boom');
    expect(manifest.short_name).toBeTruthy();
    expect(manifest.display).toBe('standalone');
    expect(Array.isArray(manifest.icons) && manifest.icons.length > 0).toBe(true);
    expect(manifest.icons!.some((icon) => icon.src?.includes('icon.svg'))).toBe(true);

    const iconContent = fs.readFileSync(iconUrl, 'utf8');
    expect(iconContent.trim().length).toBeGreaterThan(100);
    expect(iconContent).toContain('<svg');
  });
});
