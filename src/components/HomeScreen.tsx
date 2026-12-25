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
  const gx = (col: number) => 128 + col * 88;
  const gy = (row: number) => 128 + row * 88;

  const renderTile = (
    x: number,
    y: number,
    size: number,
    rx: number,
    id: string,
    lip: string,
    rimLight: string,
    inner?: React.ReactNode,
  ) => {
    const inset = Math.round(size * 0.11);
    const innerSize = size - inset * 2;
    const innerRx = Math.max(6, rx - 5);
    return (
      <g transform={`translate(${x}, ${y})`}>
        <rect x="0" y="6" width={size} height={size} rx={rx} fill="#141c33" fillOpacity="0.46" />
        <rect x="0" y="5" width={size} height={size} rx={rx} fill={lip} />
        <rect x="0" y="0" width={size} height={size} rx={rx} fill={`url(#${uid}-${id}-body)`} />
        <rect
          x="1.5"
          y="1.5"
          width={size - 3}
          height={size - 3}
          rx={rx - 1.5}
          fill="none"
          stroke={rimLight}
          strokeOpacity="0.58"
          strokeWidth="2.4"
        />
        <rect
          x={inset}
          y={inset}
          width={innerSize}
          height={innerSize}
          rx={innerRx}
          fill={`url(#${uid}-${id}-dome)`}
        />
        <path
          d={`M${inset + 8} ${inset + 6} Q${size * 0.42} ${inset + 2} ${size - inset - 12} ${inset + 7} Q${size * 0.42} ${inset + 12} ${inset + 8} ${inset + 11} Z`}
          fill="#ffffff"
          fillOpacity="0.34"
        />
        <circle cx={inset + 8} cy={inset + 8} r="3.4" fill="#ffffff" fillOpacity="0.45" />
        {inner}
      </g>
    );
  };

  return (
    <svg
      viewBox="38 38 436 436"
      fill="none"
      className="zen-home__crest-svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-tray-rim`} x1="10%" y1="6%" x2="90%" y2="94%">
          <stop offset="0%" stopColor="#fff4db" />
          <stop offset="35%" stopColor="#f0d4a4" />
          <stop offset="78%" stopColor="#d2a568" />
          <stop offset="100%" stopColor="#b58347" />
        </linearGradient>
        <linearGradient id={`${uid}-tray-well`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#273454" />
          <stop offset="100%" stopColor="#1d2742" />
        </linearGradient>

        <linearGradient id={`${uid}-coral-body`} x1="12%" y1="4%" x2="88%" y2="96%">
          <stop offset="0%" stopColor="#ff8a96" />
          <stop offset="52%" stopColor="#f05467" />
          <stop offset="100%" stopColor="#cf344a" />
        </linearGradient>
        <linearGradient id={`${uid}-coral-dome`} x1="18%" y1="10%" x2="84%" y2="92%">
          <stop offset="0%" stopColor="#ff9ca6" />
          <stop offset="100%" stopColor="#e34458" />
        </linearGradient>

        <linearGradient id={`${uid}-emerald-body`} x1="12%" y1="4%" x2="88%" y2="96%">
          <stop offset="0%" stopColor="#79eb9f" />
          <stop offset="52%" stopColor="#44c979" />
          <stop offset="100%" stopColor="#289e59" />
        </linearGradient>
        <linearGradient id={`${uid}-emerald-dome`} x1="18%" y1="10%" x2="84%" y2="92%">
          <stop offset="0%" stopColor="#8cf2af" />
          <stop offset="100%" stopColor="#34b568" />
        </linearGradient>

        <linearGradient id={`${uid}-sky-body`} x1="12%" y1="4%" x2="88%" y2="96%">
          <stop offset="0%" stopColor="#85c4ff" />
          <stop offset="52%" stopColor="#4d98f0" />
          <stop offset="100%" stopColor="#2e72cf" />
        </linearGradient>
        <linearGradient id={`${uid}-sky-dome`} x1="18%" y1="10%" x2="84%" y2="92%">
          <stop offset="0%" stopColor="#96cfff" />
          <stop offset="100%" stopColor="#3c85e0" />
        </linearGradient>

        <linearGradient id={`${uid}-plum-body`} x1="12%" y1="4%" x2="88%" y2="96%">
          <stop offset="0%" stopColor="#caa3ff" />
          <stop offset="52%" stopColor="#9b6ee3" />
          <stop offset="100%" stopColor="#7549bf" />
        </linearGradient>
        <linearGradient id={`${uid}-plum-dome`} x1="18%" y1="10%" x2="84%" y2="92%">
          <stop offset="0%" stopColor="#d7b8ff" />
          <stop offset="100%" stopColor="#895cd4" />
        </linearGradient>

        <linearGradient id={`${uid}-gold-body`} x1="12%" y1="4%" x2="88%" y2="96%">
          <stop offset="0%" stopColor="#ffea80" />
          <stop offset="52%" stopColor="#f9be38" />
          <stop offset="100%" stopColor="#df8e14" />
        </linearGradient>
        <linearGradient id={`${uid}-gold-dome`} x1="18%" y1="10%" x2="84%" y2="92%">
          <stop offset="0%" stopColor="#fff09e" />
          <stop offset="100%" stopColor="#f0a822" />
        </linearGradient>

        <radialGradient id={`${uid}-berry`} cx="36%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ff7888" />
          <stop offset="48%" stopColor="#ee344c" />
          <stop offset="100%" stopColor="#b81730" />
        </radialGradient>
        <radialGradient id={`${uid}-pear`} cx="35%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#e3ff85" />
          <stop offset="52%" stopColor="#7cd94c" />
          <stop offset="100%" stopColor="#3fa334" />
        </radialGradient>
        <radialGradient id={`${uid}-orange`} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#ffe070" />
          <stop offset="48%" stopColor="#ff9b29" />
          <stop offset="100%" stopColor="#db5f0d" />
        </radialGradient>
        <linearGradient id={`${uid}-leaf`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#87f58f" />
          <stop offset="100%" stopColor="#2ca34a" />
        </linearGradient>
        <linearGradient id={`${uid}-star`} x1="20%" y1="10%" x2="80%" y2="90%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#fff7d1" />
          <stop offset="100%" stopColor="#ffe184" />
        </linearGradient>
      </defs>

      <g transform="translate(250, 262) translate(-256, -256)">
        {/* Slightly tilted cozy ceramic puzzle board */}
        <g transform="rotate(-4.2 256 260)">
          <rect x="102" y="114" width="308" height="308" rx="54" fill="#8f6234" />
          <rect x="102" y="102" width="308" height="308" rx="54" fill={`url(#${uid}-tray-rim)`} />
          <rect
            x="105"
            y="105"
            width="302"
            height="302"
            rx="51"
            fill="none"
            stroke="#fffaf0"
            strokeOpacity="0.78"
            strokeWidth="3.5"
          />
          <rect x="118" y="118" width="276" height="276" rx="38" fill={`url(#${uid}-tray-well)`} />

          {/* Glowing golden snap target socket */}
          <rect
            x={gx(2)}
            y={gy(0)}
            width="80"
            height="80"
            rx="19"
            fill="#35466e"
            stroke="#ffd86b"
            strokeOpacity="0.78"
            strokeWidth="3.2"
            strokeDasharray="9 6"
          />
          <rect x={gx(2) + 8} y={gy(0) + 8} width="64" height="64" rx="13" fill="#ffd86b" fillOpacity="0.16" />

          {/* Row 0 */}
          {renderTile(
            gx(0),
            gy(0),
            80,
            19,
            'coral',
            '#a6263c',
            '#ffd9de',
            <g transform="translate(40, 42) scale(1.18)">
              <path
                d="M 0,-13 C 14,-13 21,-3 18,10 C 15,21 6,27 0,27 C -6,27 -15,21 -18,10 C -21,-3 -14,-13 0,-13 Z"
                fill={`url(#${uid}-berry)`}
                stroke="#9e1429"
                strokeWidth="1.5"
              />
              <ellipse cx="-7" cy="1" rx="4.5" ry="7.5" transform="rotate(-18 -7 1)" fill="#ff9eb0" fillOpacity="0.58" />
              <g fill="#ffeba3">
                <ellipse cx="-7" cy="2" rx="1.6" ry="2.5" />
                <ellipse cx="0" cy="4" rx="1.6" ry="2.5" />
                <ellipse cx="7" cy="2" rx="1.6" ry="2.5" />
                <ellipse cx="-4.5" cy="12" rx="1.5" ry="2.4" />
                <ellipse cx="4.5" cy="12" rx="1.5" ry="2.4" />
                <ellipse cx="0" cy="19" rx="1.4" ry="2.2" />
              </g>
              <path
                d="M -14,-11 C -9,-19 -3,-16 0,-12 C 3,-16 9,-19 14,-11 C 9,-9 5,-10 0,-7 C -5,-10 -9,-9 -14,-11 Z"
                fill={`url(#${uid}-leaf)`}
                stroke="#1e7538"
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
              <path d="M 0,-14 Q 1,-20 5,-22" stroke="#2f8f47" strokeWidth="2.9" strokeLinecap="round" fill="none" />
            </g>,
          )}
          {renderTile(gx(1), gy(0), 80, 19, 'coral', '#a6263c', '#ffd9de')}

          {/* Row 1 */}
          {renderTile(gx(0), gy(1), 80, 19, 'emerald', '#1c7843', '#d6ffe4')}
          {renderTile(gx(1), gy(1), 80, 19, 'sky', '#1f539e', '#d9eeff')}
          {renderTile(gx(2), gy(1), 80, 19, 'plum', '#543094', '#efe3ff')}

          {/* Row 2 */}
          {renderTile(
            gx(0),
            gy(2),
            80,
            19,
            'emerald',
            '#1c7843',
            '#d6ffe4',
            <g transform="translate(40, 42) scale(1.16)">
              <path
                d="M 0,-17 C 7,-17 10,-11 11,-5 C 12,1 19,6 18,15 C 17,23 9,27 0,27 C -9,27 -17,23 -18,15 C -19,6 -12,1 -11,-5 C -10,-11 -7,-17 0,-17 Z"
                fill={`url(#${uid}-pear)`}
                stroke="#2d7a2c"
                strokeWidth="1.5"
              />
              <ellipse cx="-6.5" cy="9" rx="4.2" ry="7.8" transform="rotate(-14 -6.5 9)" fill="#f0ffad" fillOpacity="0.64" />
              <ellipse cx="7.5" cy="13" rx="5.5" ry="5" fill="#ffb86c" fillOpacity="0.4" />
              <path d="M 0,-16 Q 1,-23 5,-25" stroke="#784c24" strokeWidth="3" strokeLinecap="round" fill="none" />
              <path
                d="M 2,-20 C 10,-25 18,-21 16,-14 C 11,-13 5,-15 2,-20 Z"
                fill={`url(#${uid}-leaf)`}
                stroke="#1e7538"
                strokeWidth="1.15"
              />
            </g>,
          )}
          {renderTile(gx(1), gy(2), 80, 19, 'emerald', '#1c7843', '#d6ffe4')}
          {renderTile(
            gx(2),
            gy(2),
            80,
            19,
            'plum',
            '#543094',
            '#efe3ff',
            <g transform="translate(40, 42) scale(1.16)">
              <circle cx="0" cy="4" r="19" fill={`url(#${uid}-orange)`} stroke="#b8530b" strokeWidth="1.5" />
              <ellipse cx="-7.5" cy="-2" rx="4.8" ry="8" transform="rotate(-30 -7.5 -2)" fill="#fff2b5" fillOpacity="0.6" />
              <path d="M 0,-14 Q 0,-20 -3,-23" stroke="#6e451e" strokeWidth="2.9" strokeLinecap="round" fill="none" />
              <path
                d="M 1,-15 C 9,-23 19,-20 17,-12 C 11,-10 5,-11 1,-15 Z"
                fill={`url(#${uid}-leaf)`}
                stroke="#1e7538"
                strokeWidth="1.15"
              />
            </g>,
          )}
        </g>

        {/* Floating Golden Star Block */}
        <g transform="translate(318, 92) rotate(9.5 42 42)">
          {renderTile(
            0,
            0,
            84,
            20,
            'gold',
            '#b06609',
            '#fff9d6',
            <g transform="translate(42, 42)">
              <path
                d="M 0,-23 C 3,-6.5 6.5,-3 23,0 C 6.5,3 3,6.5 0,23 C -3,6.5 -6.5,3 -23,0 C -6.5,-3 -3,-6.5 0,-23 Z"
                fill={`url(#${uid}-star)`}
                stroke="#c77708"
                strokeOpacity="0.36"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <circle cx="0" cy="0" r="5" fill="#ffffff" fillOpacity="0.78" />
            </g>,
          )}
        </g>

        {/* Warm Starlight Sparkles */}
        <path d="M 418,64 L 422,78 L 436,82 L 422,86 L 418,100 L 414,86 L 400,82 L 414,78 Z" fill="#fff9db" />
        <path d="M 288,62 L 290.8,71.5 L 300,74.3 L 290.8,77.1 L 288,86.6 L 285.2,77.1 L 276,74.3 L 285.2,71.5 Z" fill="#ffe48f" />
        <path d="M 432,178 L 434.4,186 L 442.4,188.4 L 434.4,190.8 L 432,198.8 L 429.6,190.8 L 421.6,188.4 L 429.6,186 Z" fill="#fff5cc" />
        <circle cx="72" cy="142" r="5.5" fill="#fff3c4" fillOpacity="0.88" />
        <circle cx="430" cy="226" r="4.5" fill="#ffe082" fillOpacity="0.86" />
      </g>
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
