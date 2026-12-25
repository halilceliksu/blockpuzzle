import React, { useId, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Coins,
  Crown,
  Gamepad2,
  Gift,
  Grid3X3,
  Infinity as InfinityIcon,
  MapPin,
  Medal,
  Play,
  RotateCcw,
  ScrollText,
  Settings,
  ShoppingBag,
  Sparkles,
  Star,
  Timer,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  ACHIEVEMENTS,
  DAILY_REWARD_SCHEDULE,
  type CrownRankProgress,
} from '../data/achievements';
import { formatNumber, t } from '../data/i18n';
import {
  getDailyThemeInfo,
  TOTAL_LEVELS,
} from '../data/levels';
import {
  getTodayDateKey,
  type ProfileHeadlineStats,
  type WinStreakBonus,
} from '../store/storage';
import type {
  BoosterType,
  DailyQuest,
  GameMode,
  PlayerProfile,
} from '../types/game';
import { vfxEngine } from '../vfx/vfxEngine';
import { GemIcon } from './GemIcon';

export interface DailyClaimOutcome {
  claimed: boolean;
  rewardGold: number;
  booster?: BoosterType;
  boosterCount?: number;
}

export interface HomeScreenProps {
  profile: PlayerProfile;
  crownRank: CrownRankProgress;
  headlineStats: ProfileHeadlineStats;
  storageAvailable: boolean;
  winStreakBonus: WinStreakBonus;
  dailyQuests: DailyQuest[];
  onContinueLevel: (levelId: number) => void;
  onResumeSavedSession: () => void;
  onDiscardSavedSession: () => void;
  onOpenMap: () => void;
  onPlayDaily: (dateKey: string) => void;
  onOpenDailyCalendar: () => void;
  onPlaySubgrid: () => void;
  onPlayBlitz: () => void;
  onPlayEndless: () => void;
  onClaimDaily: () => DailyClaimOutcome;
  onClaimDailyQuest: (questId: string) => { rewardGold: number; xpEarned?: number };
  onRerollDailyQuest: (questId: string) => { rerolled: boolean };
  onOpenShop: () => void;
  onOpenHallOfFame: () => void;
  onOpenAchievements: () => void;
  onOpenHowToPlay: () => void;
  onOpenSettings: () => void;
  onToggleLanguage: () => void;
  onToggleSound: () => void;
}

const ZEN_HOME_STYLES = `
.zen-home {
  position: relative;
  width: 100%;
  max-width: 440px;
  min-height: 100dvh;
  margin: 0 auto;
  padding: calc(16px + env(safe-area-inset-top, 0px)) 24px calc(22px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.zen-home__gear {
  position: absolute;
  top: calc(16px + env(safe-area-inset-top, 0px));
  right: 18px;
  width: 44px;
  height: 44px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-primary, #fffaf2);
  opacity: 0.92;
  background: transparent;
  border: none;
  transition: transform 150ms ease, opacity 150ms ease, color 150ms ease;
}

[data-surface='matte'] .zen-home__gear {
  color: #fffaf2;
  filter: drop-shadow(0 2px 5px rgba(16, 10, 24, 0.34));
}

.zen-home__gear:hover {
  opacity: 1;
  color: var(--gold-bright);
  transform: rotate(22deg) scale(1.06);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-home__gear:hover {
  color: var(--gold-deep, #9a640c);
}

.zen-home__gear:active {
  transform: scale(0.92);
}

/* Original AURELIA Brand Hero */
.zen-home__hero {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-top: 26px;
  gap: 6px;
}

.zen-home__wordmark {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(2.65rem, 11.5vw, 3.45rem);
  font-weight: 800;
  letter-spacing: 0.1em;
  line-height: 1.02;
  background: linear-gradient(
    180deg,
    #fff4c4 0%,
    #f4c24d 54%,
    #cf8a1a 100%
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 5px 12px rgba(18, 12, 26, 0.44));
}

[data-surface='matte'] .zen-home__wordmark {
  background: linear-gradient(
    180deg,
    #fff4c4 0%,
    #f4c24d 54%,
    #cf8a1a 100%
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 5px 12px rgba(18, 12, 26, 0.44));
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-home__wordmark {
  background: linear-gradient(180deg, #f5b938 0%, #c87b0c 62%, #e8a422 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 3px 8px rgba(154, 92, 12, 0.24));
}

.zen-home__kicker {
  margin: 0;
  font-family: var(--font-sans);
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: var(--accent-secondary);
  opacity: 0.92;
}

[data-surface='matte'] .zen-home__kicker {
  color: rgba(255, 246, 224, 0.9);
  text-shadow: 0 1px 4px rgba(16, 10, 24, 0.34);
}

.zen-home__crest {
  position: relative;
  width: 122px;
  height: 122px;
  margin-top: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.zen-home__crest-glow {
  position: absolute;
  inset: 8px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(242, 201, 107, 0.34) 0%,
    rgba(93, 226, 231, 0.16) 46%,
    transparent 74%
  );
  pointer-events: none;
}

.zen-home__crest-svg {
  position: relative;
  z-index: 1;
  width: 118px;
  height: 118px;
  animation: aureliaFloat 4.4s ease-in-out infinite;
  filter: drop-shadow(0 12px 22px rgba(0, 0, 0, 0.48));
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-home__crest-svg {
  filter: drop-shadow(0 10px 18px rgba(48, 32, 64, 0.24));
}

/* Single crisp stat line matching reference text density */
.zen-home__stat-line {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 2px;
  font-family: var(--font-sans);
  font-size: 1.02rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: #fffaf2;
  text-shadow: 0 2px 6px rgba(16, 10, 24, 0.42);
}

.zen-home__stat-num {
  font-family: var(--font-mono);
  font-size: 1.12rem;
  color: #ffe28a;
}

[data-surface='matte'] .zen-home__stat-line {
  color: #fffaf2;
  text-shadow: 0 2px 6px rgba(16, 10, 24, 0.42);
}

[data-surface='matte'] .zen-home__stat-num {
  color: #ffe28a;
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-home__stat-line {
  color: #6e4507;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.72);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-home__stat-num {
  color: #0b6f8c;
}

/* 3 Large Crisp Tactile Action Pills (exact reference proportion & clarity) */
.zen-home__buttons {
  width: 100%;
  max-width: 292px;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.zen-home__btn {
  position: relative;
  width: 100%;
  height: 58px;
  padding: 0 22px;
  border-radius: 16px;
  display: grid;
  grid-template-columns: 32px 1fr 32px;
  align-items: center;
  font-family: var(--font-sans);
  font-size: 1.24rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: #ffffff;
  text-shadow: 0 2px 3px rgba(0, 0, 0, 0.25);
  transition: transform 140ms ease, filter 150ms ease;
}

.zen-home__btn:hover {
  filter: brightness(1.07);
  transform: translateY(-2px);
}

.zen-home__btn:active {
  transform: translateY(2px) scale(0.985);
}

.zen-home__btn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.zen-home__btn-label {
  text-align: center;
  white-space: nowrap;
}

.zen-home__btn--amber {
  background: linear-gradient(180deg, #ffbe3b 0%, #e58e09 100%);
  box-shadow:
    0 5px 0 #9f5a00,
    0 12px 24px rgba(229, 142, 9, 0.34),
    inset 0 1.5px 0 rgba(255, 250, 224, 0.6);
}

.zen-home__btn--emerald {
  background: linear-gradient(180deg, #27dca0 0%, #0ea877 100%);
  box-shadow:
    0 5px 0 #086e4d,
    0 12px 24px rgba(14, 168, 119, 0.32),
    inset 0 1.5px 0 rgba(214, 255, 240, 0.55);
}

.zen-home__btn--sapphire {
  background: linear-gradient(180deg, #35c3f8 0%, #118ad8 100%);
  box-shadow:
    0 5px 0 #09568f,
    0 12px 24px rgba(17, 138, 216, 0.34),
    inset 0 1.5px 0 rgba(218, 244, 255, 0.58);
}

.zen-home__dot {
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: 999px;
  background: linear-gradient(180deg, #ff5f6d, #e0233a);
  color: #ffffff;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--bg-deep);
  box-shadow: 0 3px 10px rgba(224, 35, 58, 0.55);
}

.zen-home__dot--plain {
  min-width: 16px;
  width: 16px;
  height: 16px;
  padding: 0;
}

/* Bottom 2 Circular Jewel Medallions (exact visual proportion) */
.zen-home__medallions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 38px;
  margin-top: 6px;
  margin-bottom: 4px;
}

.zen-medallion {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: none;
  padding: 0;
  transition: transform 150ms ease;
}

.zen-medallion:hover {
  transform: translateY(-2px) scale(1.04);
}

.zen-medallion:active {
  transform: scale(0.94);
}

.zen-medallion__orb {
  position: relative;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2.5px solid rgba(255, 255, 255, 0.92);
  box-shadow:
    0 8px 20px rgba(48, 32, 64, 0.24),
    inset 0 2px 4px rgba(255, 255, 255, 0.45);
}

.zen-medallion__orb--map {
  background: radial-gradient(circle at 32% 28%, #6582cf 0%, #4e69b5 62%, #3b5399 100%);
}

.zen-medallion__orb--vault {
  background: radial-gradient(circle at 32% 28%, #dc9434 0%, #bd7722 62%, #9b5814 100%);
}

.zen-medallion__pill {
  padding: 3px 12px;
  border-radius: 999px;
  background: rgba(20, 16, 30, 0.52);
  border: 1px solid rgba(255, 255, 255, 0.24);
  color: #fffaf2;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.03em;
  white-space: nowrap;
  box-shadow: 0 4px 10px rgba(16, 10, 24, 0.32);
}

[data-surface='matte'] .zen-modes-row {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.14);
}

[data-surface='matte'] .zen-modes-chip {
  background: rgba(255, 255, 255, 0.07);
  border-color: rgba(255, 255, 255, 0.14);
  color: #fffaf2;
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-medallion__pill {
  background: rgba(255, 254, 252, 0.94);
  color: #2b2138;
  border-color: rgba(184, 130, 32, 0.38);
  box-shadow: 0 4px 12px rgba(48, 32, 64, 0.14);
}

/* Compact More Modes Sheet */
.zen-modes-sheet {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.zen-modes-row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 15px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  text-align: left;
  transition: border-color 150ms ease, background-color 150ms ease, transform 140ms ease;
}

.zen-modes-row:hover {
  border-color: var(--border-gold);
  background: rgba(242, 201, 107, 0.09);
  transform: translateY(-1px);
}

.zen-modes-row__left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.zen-modes-row__title {
  font-size: 0.94rem;
  font-weight: 800;
  color: var(--text-primary);
}

.zen-modes-row__sub {
  font-size: 0.74rem;
  color: var(--text-secondary);
}

.zen-modes-footer {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-top: 4px;
}

.zen-modes-chip {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 10px 6px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border-subtle);
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--text-secondary);
}

.zen-modes-chip:hover {
  border-color: var(--border-gold);
  color: var(--gold-bright);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-modes-row {
  background: rgba(44, 33, 58, 0.05);
  border-color: rgba(44, 33, 58, 0.12);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-modes-row:hover {
  background: rgba(197, 143, 36, 0.12);
  border-color: rgba(184, 130, 32, 0.48);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-modes-chip {
  background: rgba(44, 33, 58, 0.05);
  border-color: rgba(44, 33, 58, 0.12);
  color: var(--text-primary);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-modes-chip:hover {
  background: rgba(197, 143, 36, 0.12);
  border-color: rgba(184, 130, 32, 0.48);
  color: var(--gold-deep, #8b5e10);
}

@media (max-height: 700px) {
  .zen-home {
    gap: 8px;
    padding-top: calc(10px + env(safe-area-inset-top, 0px));
    padding-bottom: calc(14px + env(safe-area-inset-bottom, 0px));
  }
  .zen-home__hero {
    margin-top: 14px;
  }
  .zen-home__crest {
    width: 96px;
    height: 96px;
  }
  .zen-home__crest-svg {
    width: 92px;
    height: 92px;
  }
  .zen-home__btn {
    height: 52px;
    font-size: 1.12rem;
  }
  .zen-home__buttons {
    gap: 11px;
  }
  .zen-medallion__orb {
    width: 56px;
    height: 56px;
  }
}
`;

const OriginalAureliaJewelCrest: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 140 140"
      fill="none"
      className="zen-home__crest-svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-gold`} x1="20" y1="16" x2="120" y2="124" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff8d6" />
          <stop offset="40%" stopColor="#f5cb5c" />
          <stop offset="78%" stopColor="#c9891d" />
          <stop offset="100%" stopColor="#ffe599" />
        </linearGradient>
        <linearGradient id={`${uid}-dia-top`} x1="42" y1="22" x2="98" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="52%" stopColor="#c4fbff" />
          <stop offset="100%" stopColor="#48d6f5" />
        </linearGradient>
        <linearGradient id={`${uid}-dia-bot`} x1="36" y1="54" x2="104" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#72ecff" />
          <stop offset="55%" stopColor="#269be0" />
          <stop offset="100%" stopColor="#0f418a" />
        </linearGradient>
        <linearGradient id={`${uid}-emerald`} x1="16" y1="78" x2="48" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7effc2" />
          <stop offset="100%" stopColor="#0f915b" />
        </linearGradient>
        <linearGradient id={`${uid}-ruby`} x1="92" y1="78" x2="124" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff9ab3" />
          <stop offset="100%" stopColor="#be173e" />
        </linearGradient>
      </defs>

      {/* Ornate Octagonal Aurelia Halo Ring */}
      <polygon
        points="70,8 114,26 132,70 114,114 70,132 26,114 8,70 26,26"
        fill="rgba(74, 58, 128, 0.84)"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="2.8"
      />
      <polygon
        points="70,16 108,32 124,70 108,108 70,124 32,108 16,70 32,32"
        fill="none"
        stroke="#ffe9a6"
        strokeOpacity="0.32"
        strokeWidth="1.2"
      />

      {/* Sculpted Jewel-Block Pedestal (Original AURELIA Motif) */}
      <rect x="26" y="84" width="26" height="26" rx="7" fill={`url(#${uid}-emerald)`} stroke="#c8ffea" strokeWidth="1.5" />
      <rect x="57" y="84" width="26" height="26" rx="7" fill={`url(#${uid}-gold)`} stroke="#fff6cc" strokeWidth="1.5" />
      <rect x="88" y="84" width="26" height="26" rx="7" fill={`url(#${uid}-ruby)`} stroke="#ffd1dc" strokeWidth="1.5" />

      {/* Center Brilliant-Cut Aurelia Sovereign Diamond */}
      <polygon points="50,30 90,30 108,54 70,96 32,54" fill={`url(#${uid}-dia-bot)`} />
      <polygon points="50,30 90,30 108,54 32,54" fill={`url(#${uid}-dia-top)`} />
      <polygon points="56,36 84,36 90,54 50,54" fill="#ffffff" fillOpacity="0.62" />
      <polygon points="50,54 70,54 70,96" fill="#ffffff" fillOpacity="0.22" />
      <path
        d="M50 30 H90 L108 54 L70 96 L32 54 Z"
        stroke="#eefdff"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M32 54 H108 M50 54 L70 96 L90 54 M50 30 L56 54 M90 30 L84 54"
        stroke="#ffffff"
        strokeOpacity="0.55"
        strokeWidth="1.1"
      />

      {/* Sovereign Gold Crown perched atop the Diamond */}
      <path
        d="M52 29 L48 16 L60 23 L70 11 L80 23 L92 16 L88 29 Z"
        fill={`url(#${uid}-gold)`}
        stroke="#fff7d1"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />

      {/* Starlight Glints */}
      <path d="M27 38 L29 44 L35 46 L29 48 L27 54 L25 48 L19 46 L25 44 Z" fill="#fff7d1" />
      <path d="M113 38 L114.6 42.6 L119 44 L114.6 45.4 L113 50 L111.4 45.4 L107 44 L111.4 42.6 Z" fill="#a8f5ff" />
    </svg>
  );
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  profile,
  headlineStats,
  dailyQuests,
  onContinueLevel,
  onResumeSavedSession,
  onDiscardSavedSession,
  onOpenMap,
  onPlayDaily,
  onOpenDailyCalendar,
  onPlaySubgrid,
  onPlayBlitz,
  onPlayEndless,
  onClaimDaily,
  onClaimDailyQuest,
  onOpenShop,
  onOpenHallOfFame,
  onOpenAchievements,
  onOpenSettings,
}) => {
  const [moreModesOpen, setMoreModesOpen] = useState(false);
  const [dailyModalOpen, setDailyModalOpen] = useState(false);
  const [recentDailyOutcome, setRecentDailyOutcome] =
    useState<DailyClaimOutcome | null>(null);

  const lang = profile.settings.language;
  const todayKey = useMemo(() => getTodayDateKey(), []);
  const todayVault = useMemo(() => getDailyThemeInfo(todayKey), [todayKey]);

  const currentLevelId = Math.min(
    TOTAL_LEVELS,
    Math.max(1, profile.highestUnlockedLevel),
  );
  const isDailyCompletedToday = (profile.completedDailyDates ?? []).includes(todayKey);
  const canClaimDaily = headlineStats.unclaimedDailyChest;
  const unclaimedQuestsCount = headlineStats.unclaimedQuests;
  const unclaimedAchievementsCount = headlineStats.unclaimedAchievements;
  const moreBadgeCount =
    (isDailyCompletedToday ? 0 : 1) + unclaimedQuestsCount + unclaimedAchievementsCount;
  const savedSession = profile.savedSession ?? null;

  const totalVictories =
    profile.stats.levelsCompleted + (profile.stats.dailyCompleted ?? 0);

  const clickWrap = (cb: () => void) => {
    soundEngine.playUiClick();
    cb();
  };

  const handleOpenVault = () => {
    soundEngine.playModalOpen();
    if (canClaimDaily) {
      setRecentDailyOutcome(null);
      setDailyModalOpen(true);
    } else {
      onOpenShop();
    }
  };

  const handleClaimDailyClick = () => {
    const outcome = onClaimDaily();
    if (outcome.claimed) {
      setRecentDailyOutcome(outcome);
      soundEngine.playUnlock();
      vfxEngine.emitMilestoneBurst();
    }
  };

  const nextClaimDay = (profile.dailyStreak % DAILY_REWARD_SCHEDULE.length) + 1;
  const activeDayNumber = canClaimDaily
    ? nextClaimDay
    : ((Math.max(1, profile.dailyStreak) - 1) % DAILY_REWARD_SCHEDULE.length) + 1;

  const getBoosterName = (booster: BoosterType): string => {
    if (booster === 'hammer') return t(lang, 'boosterHammer');
    if (booster === 'shuffle') return t(lang, 'boosterShuffle');
    if (booster === 'bomb') return t(lang, 'boosterBomb');
    if (booster === 'undo') return t(lang, 'boosterUndo');
    return t(lang, 'boosterRotate');
  };

  const getSavedSessionLabel = (mode: GameMode, lvlId: number | null): string => {
    if (mode === 'level' && lvlId !== null) {
      return t(lang, 'levelNumber', { level: lvlId });
    }
    if (mode === 'daily') return t(lang, 'dailyChallenge');
    if (mode === 'subgrid') return t(lang, 'subgridMode');
    if (mode === 'blitz') return t(lang, 'blitzMode');
    return t(lang, 'endlessMode');
  };

  return (
    <main className="zen-home">
      <style>{ZEN_HOME_STYLES}</style>

      {/* Single Clean Top-Right Settings Gear */}
      <button
        type="button"
        className="zen-home__gear"
        onClick={onOpenSettings}
        aria-label={t(lang, 'settings')}
        title={t(lang, 'settings')}
      >
        <Settings size={26} strokeWidth={2.1} />
      </button>

      {/* Original AURELIA Centerpiece Wordmark & Jewel-Crown Emblem */}
      <section className="zen-home__hero" aria-label={t(lang, 'appTitle')}>
        <h1 className="zen-home__wordmark">{t(lang, 'appTitle')}</h1>
        <p className="zen-home__kicker">
          {lang === 'tr' ? 'MEYVE BULMACA' : 'FRUIT HARVEST'}
        </p>

        <div className="zen-home__crest">
          <span className="zen-home__crest-glow" aria-hidden="true" />
          <OriginalAureliaJewelCrest />
        </div>

        {/* Single Concise Metric Line */}
        <div className="zen-home__stat-line">
          {totalVictories > 0 ? (
            <>
              <span>{lang === 'tr' ? 'Zaferler' : 'Victories'}</span>
              <span className="zen-home__stat-num">×{totalVictories}</span>
            </>
          ) : (
            <>
              <Star size={16} fill="var(--gold-primary)" color="var(--gold-primary)" />
              <span>{lang === 'tr' ? 'Yıldızlar' : 'Stars'}</span>
              <span className="zen-home__stat-num">
                {headlineStats.totalStars}/{headlineStats.maxStars}
              </span>
            </>
          )}
        </div>
      </section>

      {/* 3 Big Clean Tactile Buttons (Exact Text Density & Scale) */}
      <section className="zen-home__buttons" aria-label={t(lang, 'playNow')}>
        <button
          type="button"
          className="zen-home__btn zen-home__btn--amber"
          onClick={() => clickWrap(() => onContinueLevel(currentLevelId))}
        >
          <span className="zen-home__btn-icon" aria-hidden="true">
            <MapPin size={24} strokeWidth={2.5} />
          </span>
          <span className="zen-home__btn-label">
            {lang === 'tr' ? `Seviye ${currentLevelId}` : `Level ${currentLevelId}`}
          </span>
          <span aria-hidden="true" />
        </button>

        <button
          type="button"
          className="zen-home__btn zen-home__btn--emerald"
          onClick={() => clickWrap(onPlayEndless)}
        >
          {savedSession && (
            <span
              className="zen-home__dot zen-home__dot--plain"
              aria-label={t(lang, 'resumeGame')}
            />
          )}
          <span className="zen-home__btn-icon" aria-hidden="true">
            <InfinityIcon size={26} strokeWidth={2.6} />
          </span>
          <span className="zen-home__btn-label">
            {lang === 'tr' ? 'Klasik' : 'Classic'}
          </span>
          <span aria-hidden="true" />
        </button>

        <button
          type="button"
          className="zen-home__btn zen-home__btn--sapphire"
          onClick={() => {
            soundEngine.playModalOpen();
            setMoreModesOpen(true);
          }}
        >
          {moreBadgeCount > 0 && (
            <span className="zen-home__dot">{moreBadgeCount}</span>
          )}
          <span className="zen-home__btn-icon" aria-hidden="true">
            <Gamepad2 size={25} strokeWidth={2.3} />
          </span>
          <span className="zen-home__btn-label">
            {lang === 'tr' ? 'Diğer Modlar' : 'More Modes'}
          </span>
          <span aria-hidden="true" />
        </button>
      </section>

      {/* Bottom 2 Clean Circular Jewel Medallions */}
      <footer className="zen-home__medallions">
        <button
          type="button"
          className="zen-medallion"
          onClick={() => clickWrap(onOpenMap)}
        >
          <span className="zen-medallion__orb zen-medallion__orb--map" aria-hidden="true">
            <GemIcon gem="ruby" size={36} glow />
          </span>
          <span className="zen-medallion__pill">
            {lang === 'tr' ? 'Harita' : 'Map'}
          </span>
        </button>

        <button
          type="button"
          className="zen-medallion"
          onClick={handleOpenVault}
        >
          <span className="zen-medallion__orb zen-medallion__orb--vault" aria-hidden="true">
            {canClaimDaily && (
              <span className="zen-home__dot zen-home__dot--plain" aria-hidden="true" />
            )}
            <GemIcon gem="emerald" size={36} glow />
          </span>
          <span className="zen-medallion__pill">
            {lang === 'tr' ? 'Hazine' : 'Vault'}
          </span>
        </button>
      </footer>

      {/* Compact "More Modes" Modal Sheet (keeps all modes & meta 1 tap away) */}
      {moreModesOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="aurelia-more-modes-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              soundEngine.playModalClose();
              setMoreModesOpen(false);
            }
          }}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="aurelia-modal-header" style={{ marginBottom: 12 }}>
              <div className="aurelia-modal-title-group">
                <span className="aurelia-modal-title-icon" aria-hidden="true">
                  <Gamepad2 size={18} />
                </span>
                <h2 id="aurelia-more-modes-title" className="aurelia-modal-title gold-text">
                  {lang === 'tr' ? 'MODLAR & ETKİNLİK' : 'MODES & EVENTS'}
                </h2>
              </div>
              <button
                type="button"
                className="aurelia-icon-btn"
                onClick={() => {
                  soundEngine.playModalClose();
                  setMoreModesOpen(false);
                }}
                aria-label={t(lang, 'close')}
              >
                <X size={18} />
              </button>
            </div>

            <div className="zen-modes-sheet">
              {savedSession && (
                <div className="zen-modes-row" style={{ borderColor: 'var(--border-gold)' }}>
                  <div className="zen-modes-row__left">
                    <RotateCcw size={20} color="var(--gold-primary)" />
                    <div>
                      <div className="zen-modes-row__title">
                        {t(lang, 'resumeGame')} · {getSavedSessionLabel(savedSession.mode, savedSession.levelId)}
                      </div>
                      <div className="zen-modes-row__sub">
                        {formatNumber(lang, savedSession.state.score)}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="gold-btn"
                      style={{ padding: '7px 12px', fontSize: '0.78rem' }}
                      onClick={() => {
                        setMoreModesOpen(false);
                        clickWrap(onResumeSavedSession);
                      }}
                    >
                      <Play size={13} fill="currentColor" />
                    </button>
                    <button
                      type="button"
                      className="aurelia-icon-btn"
                      onClick={() => clickWrap(onDiscardSavedSession)}
                      aria-label={t(lang, 'discardSession')}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                className="zen-modes-row"
                onClick={() => {
                  setMoreModesOpen(false);
                  clickWrap(() => onPlayDaily(todayKey));
                }}
              >
                <div className="zen-modes-row__left">
                  <GemIcon gem={todayVault.emblemGem} size={24} glow />
                  <div>
                    <div className="zen-modes-row__title">{t(lang, 'dailyChallenge')}</div>
                    <div className="zen-modes-row__sub">
                      {lang === 'tr' ? todayVault.titleTr : todayVault.titleEn}
                    </div>
                  </div>
                </div>
                <span
                  role="button"
                  tabIndex={0}
                  className="ghost-btn"
                  style={{ padding: '6px 10px', fontSize: '0.74rem' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setMoreModesOpen(false);
                    onOpenDailyCalendar();
                  }}
                >
                  <Calendar size={14} />
                </span>
              </button>

              <button
                type="button"
                className="zen-modes-row"
                onClick={() => {
                  setMoreModesOpen(false);
                  clickWrap(onPlaySubgrid);
                }}
              >
                <div className="zen-modes-row__left">
                  <Grid3X3 size={22} color="#c084fc" />
                  <div>
                    <div className="zen-modes-row__title">{t(lang, 'subgridMode')}</div>
                    <div className="zen-modes-row__sub">
                      {(profile.stats.subgridBestScore ?? 0) > 0
                        ? formatNumber(lang, profile.stats.subgridBestScore ?? 0)
                        : '9×9'}
                    </div>
                  </div>
                </div>
                <Play size={16} color="var(--text-secondary)" />
              </button>

              <button
                type="button"
                className="zen-modes-row"
                onClick={() => {
                  setMoreModesOpen(false);
                  clickWrap(onPlayBlitz);
                }}
              >
                <div className="zen-modes-row__left">
                  <Timer size={22} color="#ff7a8f" />
                  <div>
                    <div className="zen-modes-row__title">{t(lang, 'blitzMode')}</div>
                    <div className="zen-modes-row__sub">
                      {(profile.stats.blitzBestScore ?? 0) > 0
                        ? formatNumber(lang, profile.stats.blitzBestScore ?? 0)
                        : '2:00'}
                    </div>
                  </div>
                </div>
                <Play size={16} color="var(--text-secondary)" />
              </button>

              {dailyQuests.some((q) => !q.claimed && q.current >= q.target) && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {dailyQuests
                    .filter((q) => !q.claimed && q.current >= q.target)
                    .map((quest) => (
                      <button
                        key={quest.id}
                        type="button"
                        className="gold-btn"
                        style={{ padding: '9px 12px', fontSize: '0.82rem', justifyContent: 'space-between' }}
                        onClick={() => {
                          const res = onClaimDailyQuest(quest.id);
                          if (res.rewardGold > 0) {
                            soundEngine.playQuestClaim();
                            vfxEngine.emitMilestoneBurst();
                          }
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <ScrollText size={14} />
                          <span>{lang === 'tr' ? quest.titleTr : quest.titleEn}</span>
                        </span>
                        <span>+{quest.rewardGold}</span>
                      </button>
                    ))}
                </div>
              )}

              <div className="zen-modes-footer">
                <button
                  type="button"
                  className="zen-modes-chip"
                  onClick={() => {
                    setMoreModesOpen(false);
                    onOpenShop();
                  }}
                >
                  <ShoppingBag size={18} color="var(--gold-primary)" />
                  <span>{t(lang, 'shop')}</span>
                </button>
                <button
                  type="button"
                  className="zen-modes-chip"
                  onClick={() => {
                    setMoreModesOpen(false);
                    onOpenHallOfFame();
                  }}
                >
                  <Medal size={18} color="var(--gold-primary)" />
                  <span>{lang === 'tr' ? 'Rekorlar' : 'Records'}</span>
                </button>
                <button
                  type="button"
                  className="zen-modes-chip"
                  onClick={() => {
                    setMoreModesOpen(false);
                    onOpenAchievements();
                  }}
                >
                  {unclaimedAchievementsCount > 0 && (
                    <span className="zen-home__dot" style={{ top: -4, right: -4 }}>
                      {unclaimedAchievementsCount}
                    </span>
                  )}
                  <Trophy size={18} color="var(--gold-primary)" />
                  <span>
                    {Object.keys(profile.unlockedAchievements).length}/{ACHIEVEMENTS.length}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive 7-Day Daily Treasure Chest Modal */}
      {dailyModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="aurelia-daily-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              soundEngine.playModalClose();
              setDailyModalOpen(false);
            }
          }}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="aurelia-modal-header" style={{ marginBottom: 8 }}>
              <div className="aurelia-modal-title-group">
                <span className="aurelia-modal-title-icon" aria-hidden="true">
                  <Gift size={18} />
                </span>
                <h2 id="aurelia-daily-title" className="aurelia-modal-title gold-text">
                  {t(lang, 'dailyChestTitle')}
                </h2>
              </div>
              <button
                type="button"
                className="aurelia-icon-btn"
                onClick={() => {
                  soundEngine.playModalClose();
                  setDailyModalOpen(false);
                }}
                aria-label={t(lang, 'close')}
              >
                <X size={18} />
              </button>
            </div>

            <div className="daily-track-grid">
              {DAILY_REWARD_SCHEDULE.map((entry) => {
                const isToday = entry.day === activeDayNumber;
                const isPast =
                  (!canClaimDaily && entry.day <= activeDayNumber) ||
                  (canClaimDaily && entry.day < activeDayNumber);
                return (
                  <div
                    key={entry.day}
                    className={`daily-day-card ${
                      isToday && canClaimDaily
                        ? 'daily-day-card--active'
                        : isPast
                          ? 'daily-day-card--claimed'
                          : ''
                    }`}
                  >
                    <span className="daily-day-card__day">
                      {lang === 'tr' ? `Gün ${entry.day}` : `Day ${entry.day}`}
                    </span>
                    <div className="daily-day-card__reward">
                      <Coins size={15} color="var(--gold-primary)" strokeWidth={2.3} />
                      <span>+{entry.gold}</span>
                    </div>
                    {entry.booster && (
                      <span className="daily-day-card__bonus">
                        +{entry.boosterCount ?? 1} {getBoosterName(entry.booster)}
                      </span>
                    )}
                    {isPast && (
                      <span className="daily-day-card__check" aria-hidden="true">
                        <Check size={12} />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {recentDailyOutcome?.claimed && (
              <div className="daily-claim-banner" role="status">
                <Sparkles size={16} />
                <span>
                  {t(lang, 'dailyRewardReceived', {
                    gold: recentDailyOutcome.rewardGold,
                  })}
                </span>
              </div>
            )}

            <div className="aurelia-modal-footer">
              {canClaimDaily ? (
                <button
                  type="button"
                  className="gold-btn"
                  style={{ width: '100%' }}
                  onClick={handleClaimDailyClick}
                >
                  <Crown size={17} />
                  <span>{t(lang, 'claimDaily')}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="ghost-btn"
                  style={{ width: '100%' }}
                  onClick={() => {
                    setDailyModalOpen(false);
                    onOpenShop();
                  }}
                >
                  <ShoppingBag size={16} />
                  <span>{t(lang, 'shop')}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default HomeScreen;
