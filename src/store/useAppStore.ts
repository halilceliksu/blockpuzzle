import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getCrownRank, type CrownRankProgress } from '../data/achievements';
import type {
  BoosterType,
  DailyQuest,
  HallOfFameEntry,
  PlayerProfile,
  SavedGameSession,
  ThemeId,
  UserSettings,
} from '../types/game';
import {
  advanceDailyQuests as advanceDailyQuestsPure,
  canClaimDailyReward,
  claimAchievementReward as claimAchievementRewardPure,
  claimChapterChest as claimChapterChestPure,
  claimDailyChest as claimDailyChestPure,
  claimDailyQuest as claimDailyQuestPure,
  clearActiveSession as clearActiveSessionPure,
  computeMasterySummary,
  consumeBooster as consumeBoosterPure,
  ensureDailyQuests as ensureDailyQuestsPure,
  exportProfileBackup,
  getHallOfFame as getHallOfFamePure,
  getLowStockBoosters,
  getProfileHeadlineStats,
  getTodayDateKey,
  getWinStreakBonus,
  importProfileBackup,
  isStorageAvailable,
  loadProfile,
  needsDailyRefresh,
  purchaseBooster as purchaseBoosterPure,
  purchaseOrEquipTheme as purchaseOrEquipThemePure,
  purchaseRoyalBundle as purchaseRoyalBundlePure,
  recordDailyPuzzleVictory as recordDailyPuzzleVictoryPure,
  recordLevelVictory as recordLevelVictoryPure,
  recordRunEnded as recordRunEndedPure,
  rerollDailyQuest as rerollDailyQuestPure,
  resetStoredProfile,
  saveActiveSession as saveActiveSessionPure,
  saveProfile,
  type DailyPuzzleVictoryParams,
  type DailyQuestProgressDelta,
  type HallOfFameMode,
  type LevelVictoryParams,
  type MasterySummary,
  type ProfileHeadlineStats,
  type RunEndedParams,
  type WinStreakBonus,
} from './storage';

export interface AppStore {
  profile: PlayerProfile;
  canClaimDaily: boolean;
  unclaimedAchievementsCount: number;
  crownRank: CrownRankProgress;
  mastery: MasterySummary;
  headlineStats: ProfileHeadlineStats;
  lowStockBoosters: BoosterType[];
  storageAvailable: boolean;
  winStreakBonus: WinStreakBonus;
  dailyQuests: DailyQuest[];
  unclaimedQuestsCount: number;
  getHallOfFame: (mode: HallOfFameMode) => HallOfFameEntry[];
  recordLevelVictory: (params: LevelVictoryParams) => {
    nextProfile: PlayerProfile;
    newlyUnlockedAchievements: string[];
  };
  recordRunEnded: (params: RunEndedParams) => {
    nextProfile: PlayerProfile;
    newlyUnlockedAchievements: string[];
  };
  recordDailyPuzzleVictory: (params: DailyPuzzleVictoryParams) => {
    nextProfile: PlayerProfile;
    newlyUnlockedAchievements: string[];
    xpEarned: number;
    alreadyCompleted: boolean;
  };
  purchaseBooster: (booster: BoosterType) => {
    nextProfile: PlayerProfile;
    ok: boolean;
  };
  purchaseRoyalBundle: () => {
    nextProfile: PlayerProfile;
    ok: boolean;
  };
  consumeBooster: (booster: BoosterType) => {
    nextProfile: PlayerProfile;
    ok: boolean;
  };
  purchaseOrEquipTheme: (
    themeId: ThemeId,
    priceGold: number
  ) => {
    nextProfile: PlayerProfile;
    ok: boolean;
    purchased: boolean;
  };
  claimAchievementReward: (achievementId: string) => {
    nextProfile: PlayerProfile;
    rewardGold: number;
  };
  claimChapterChest: (
    chapterId: string,
    rewardGold?: number,
    bonusBooster?: BoosterType | Partial<Record<BoosterType, number>>,
    bonusCount?: number
  ) => {
    nextProfile: PlayerProfile;
    claimed: boolean;
    rewardGold: number;
    bonusBoosters: Partial<Record<BoosterType, number>>;
    newlyUnlockedAchievements: string[];
  };
  claimDailyChest: (now?: Date) => {
    nextProfile: PlayerProfile;
    claimed: boolean;
    rewardGold: number;
    booster?: BoosterType;
    boosterCount?: number;
  };
  ensureDailyQuests: (now?: Date) => PlayerProfile;
  advanceDailyQuests: (
    delta: DailyQuestProgressDelta,
    now?: Date
  ) => PlayerProfile;
  claimDailyQuest: (questId: string) => {
    nextProfile: PlayerProfile;
    rewardGold: number;
    xpEarned: number;
  };
  rerollDailyQuest: (
    questId: string,
    now?: Date
  ) => {
    nextProfile: PlayerProfile;
    rerolled: boolean;
  };
  saveActiveSession: (session: SavedGameSession | null) => PlayerProfile;
  clearActiveSession: () => PlayerProfile;
  exportBackup: () => string;
  importBackup: (json: string) => {
    ok: boolean;
    profile: PlayerProfile;
  };
  updateSettings: (partial: Partial<UserSettings>) => PlayerProfile;
  markOnboardingSeen: () => PlayerProfile;
  resetProfile: () => PlayerProfile;
}

function clampUnit(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function useAppStore(): AppStore {
  const [profile, setProfile] = useState<PlayerProfile>(() =>
    ensureDailyQuestsPure(loadProfile())
  );
  const [dayKey, setDayKey] = useState<string>(() => getTodayDateKey());
  const profileRef = useRef<PlayerProfile>(profile);
  profileRef.current = profile;

  const commitProfile = useCallback((next: PlayerProfile) => {
    profileRef.current = next;
    saveProfile(next);
    setProfile(next);
  }, []);

  // Automatically refresh Daily Quests and Daily Chest eligibility across midnight on tab focus/visibility
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const handleDailyRollover = () => {
      if (
        typeof document !== 'undefined' &&
        document.visibilityState === 'hidden'
      ) {
        return;
      }

      const now = new Date();
      const currentKey = getTodayDateKey(now);
      setDayKey((prev) => (prev === currentKey ? prev : currentKey));

      if (needsDailyRefresh(profileRef.current, now)) {
        const refreshed = ensureDailyQuestsPure(profileRef.current, now);
        if (refreshed !== profileRef.current) {
          commitProfile(refreshed);
        }
      }
    };

    window.addEventListener('focus', handleDailyRollover);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleDailyRollover);
    }

    return () => {
      window.removeEventListener('focus', handleDailyRollover);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleDailyRollover);
      }
    };
  }, [commitProfile]);

  const recordLevelVictory = useCallback(
    (params: LevelVictoryParams) => {
      const result = recordLevelVictoryPure(profileRef.current, params);
      commitProfile(result.nextProfile);
      return result;
    },
    [commitProfile]
  );

  const recordRunEnded = useCallback(
    (params: RunEndedParams) => {
      const result = recordRunEndedPure(profileRef.current, params);
      commitProfile(result.nextProfile);
      return result;
    },
    [commitProfile]
  );

  const recordDailyPuzzleVictory = useCallback(
    (params: DailyPuzzleVictoryParams) => {
      const result = recordDailyPuzzleVictoryPure(profileRef.current, params);
      commitProfile(result.nextProfile);
      return result;
    },
    [commitProfile]
  );

  const purchaseBooster = useCallback(
    (booster: BoosterType) => {
      const result = purchaseBoosterPure(profileRef.current, booster);
      if (result.ok) {
        commitProfile(result.nextProfile);
      }
      return result;
    },
    [commitProfile]
  );

  const purchaseRoyalBundle = useCallback(() => {
    const result = purchaseRoyalBundlePure(profileRef.current);
    if (result.ok) {
      commitProfile(result.nextProfile);
    }
    return result;
  }, [commitProfile]);

  const consumeBooster = useCallback(
    (booster: BoosterType) => {
      const result = consumeBoosterPure(profileRef.current, booster);
      if (result.ok) {
        commitProfile(result.nextProfile);
      }
      return result;
    },
    [commitProfile]
  );

  const purchaseOrEquipTheme = useCallback(
    (themeId: ThemeId, priceGold: number) => {
      const current = profileRef.current;
      const result = purchaseOrEquipThemePure(current, themeId, priceGold);
      if (result.ok && result.nextProfile !== current) {
        commitProfile(result.nextProfile);
      }
      return result;
    },
    [commitProfile]
  );

  const claimAchievementReward = useCallback(
    (achievementId: string) => {
      const result = claimAchievementRewardPure(
        profileRef.current,
        achievementId
      );
      if (result.rewardGold > 0) {
        commitProfile(result.nextProfile);
      }
      return result;
    },
    [commitProfile]
  );

  const claimChapterChest = useCallback(
    (
      chapterId: string,
      rewardGold?: number,
      bonusBooster?: BoosterType | Partial<Record<BoosterType, number>>,
      bonusCount?: number
    ) => {
      const result = claimChapterChestPure(
        profileRef.current,
        chapterId,
        rewardGold,
        bonusBooster,
        bonusCount
      );
      if (result.claimed) {
        commitProfile(result.nextProfile);
      }
      return result;
    },
    [commitProfile]
  );

  const claimDailyChest = useCallback(
    (now?: Date) => {
      const result = claimDailyChestPure(profileRef.current, now);
      if (result.claimed) {
        commitProfile(result.nextProfile);
      }
      return result;
    },
    [commitProfile]
  );

  const ensureDailyQuests = useCallback(
    (now?: Date) => {
      const current = profileRef.current;
      const next = ensureDailyQuestsPure(current, now);
      if (next !== current) {
        commitProfile(next);
      }
      return next;
    },
    [commitProfile]
  );

  const advanceDailyQuests = useCallback(
    (delta: DailyQuestProgressDelta, now?: Date) => {
      const current = profileRef.current;
      const next = advanceDailyQuestsPure(current, delta, now);
      if (next !== current) {
        commitProfile(next);
      }
      return next;
    },
    [commitProfile]
  );

  const claimDailyQuest = useCallback(
    (questId: string) => {
      const result = claimDailyQuestPure(profileRef.current, questId);
      if (result.rewardGold > 0) {
        commitProfile(result.nextProfile);
      }
      return result;
    },
    [commitProfile]
  );

  const rerollDailyQuest = useCallback(
    (questId: string, now?: Date) => {
      const result = rerollDailyQuestPure(profileRef.current, questId, now);
      if (result.rerolled) {
        commitProfile(result.nextProfile);
      }
      return result;
    },
    [commitProfile]
  );

  const saveActiveSession = useCallback((session: SavedGameSession | null) => {
    const next = saveActiveSessionPure(profileRef.current, session);
    profileRef.current = next;
    setProfile(next);
    return next;
  }, []);

  const clearActiveSession = useCallback(() => {
    const current = profileRef.current;
    const next = clearActiveSessionPure(current);
    if (next !== current) {
      profileRef.current = next;
      setProfile(next);
    }
    return next;
  }, []);

  const exportBackup = useCallback(
    () => exportProfileBackup(profileRef.current),
    []
  );

  const importBackup = useCallback(
    (json: string) => {
      const result = importProfileBackup(json);
      if (!result.ok || !result.profile) {
        return { ok: false, profile: profileRef.current };
      }
      const next = ensureDailyQuestsPure(result.profile);
      commitProfile(next);
      return { ok: true, profile: next };
    },
    [commitProfile]
  );

  const updateSettings = useCallback(
    (partial: Partial<UserSettings>) => {
      const current = profileRef.current;
      const nextSettings: UserSettings = {
        ...current.settings,
        ...partial,
        sfxVolume:
          partial.sfxVolume !== undefined
            ? clampUnit(partial.sfxVolume)
            : current.settings.sfxVolume,
        musicVolume:
          partial.musicVolume !== undefined
            ? clampUnit(partial.musicVolume)
            : current.settings.musicVolume,
      };
      const nextProfile: PlayerProfile = {
        ...current,
        settings: nextSettings,
      };
      commitProfile(nextProfile);
      return nextProfile;
    },
    [commitProfile]
  );

  const markOnboardingSeen = useCallback(() => {
    const current = profileRef.current;
    if (current.hasSeenOnboarding) {
      return current;
    }
    const nextProfile: PlayerProfile = {
      ...current,
      hasSeenOnboarding: true,
    };
    commitProfile(nextProfile);
    return nextProfile;
  }, [commitProfile]);

  const resetProfile = useCallback(() => {
    const fresh = ensureDailyQuestsPure(resetStoredProfile());
    profileRef.current = fresh;
    setProfile(fresh);
    return fresh;
  }, []);

  const canClaimDaily = useMemo(
    () => canClaimDailyReward(profile),
    [profile, dayKey]
  );

  const unclaimedAchievementsCount = useMemo(
    () =>
      Object.values(profile.unlockedAchievements).filter(
        (entry) => !entry.claimed
      ).length,
    [profile.unlockedAchievements]
  );

  const crownRank = useMemo(
    () => getCrownRank(profile.xp ?? 0),
    [profile.xp]
  );

  const mastery = useMemo(() => computeMasterySummary(profile), [profile]);

  const headlineStats = useMemo(
    () => getProfileHeadlineStats(profile),
    [profile, dayKey]
  );

  const lowStockBoosters = useMemo(
    () => getLowStockBoosters(profile),
    [profile]
  );

  const storageAvailable = useMemo(() => isStorageAvailable(), []);

  const winStreakBonus = useMemo(
    () => getWinStreakBonus(profile.levelWinStreak ?? 0),
    [profile.levelWinStreak]
  );

  const getHallOfFame = useCallback(
    (mode: HallOfFameMode) => getHallOfFamePure(profileRef.current, mode),
    []
  );

  const dailyQuests = useMemo(
    () => profile.dailyQuests ?? [],
    [profile.dailyQuests]
  );

  const unclaimedQuestsCount = useMemo(
    () =>
      dailyQuests.filter(
        (quest) => !quest.claimed && quest.current >= quest.target
      ).length,
    [dailyQuests]
  );

  return {
    profile,
    canClaimDaily,
    unclaimedAchievementsCount,
    crownRank,
    mastery,
    headlineStats,
    lowStockBoosters,
    storageAvailable,
    winStreakBonus,
    dailyQuests,
    unclaimedQuestsCount,
    getHallOfFame,
    recordLevelVictory,
    recordRunEnded,
    recordDailyPuzzleVictory,
    purchaseBooster,
    purchaseRoyalBundle,
    consumeBooster,
    purchaseOrEquipTheme,
    claimAchievementReward,
    claimChapterChest,
    claimDailyChest,
    ensureDailyQuests,
    advanceDailyQuests,
    claimDailyQuest,
    rerollDailyQuest,
    saveActiveSession,
    clearActiveSession,
    exportBackup,
    importBackup,
    updateSettings,
    markOnboardingSeen,
    resetProfile,
  };
}
