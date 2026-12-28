import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crown,
  Gift,
  LayoutGrid,
  Lock,
  Sparkles,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { CHAPTERS, CHAPTER_CHEST_REWARDS } from '../data/chapters';
import { formatNumber, isRtlLanguage, t } from '../data/i18n';
import { getChapterIdForLevel } from '../data/levels';
import {
  ADVENTURE_WORLDS,
  ARCHITECTURAL_BLUEPRINTS,
  getWorldBricks,
  getWorldCategoryLabel,
  getWorldIndexForLevel,
  getWorldLocalizedCaption,
  getWorldLocalizedName,
  LEVELS_PER_WORLD,
  TOTAL_LEVELS,
  TOTAL_WORLDS,
  WORLD_CATEGORIES,
  type AdventureWorldMeta,
  type BrickMaterial,
  type WorldCategoryId,
} from '../data/worldCatalog';
import {
  computeDioramaAnchors,
  getWorldDioramaType,
  isDioramaLitWindowMaterial,
} from '../data/worldDiorama';
import type { BoosterType, PlayerProfile } from '../types/game';
import { vfxEngine } from '../vfx/vfxEngine';

export interface LevelMapReveal {
  completedLevelId: number;
  unlockedLevelId: number | null;
  wasNewlyUnlocked: boolean;
}

export interface LevelMapScreenProps {
  profile: PlayerProfile;
  mapReveal?: LevelMapReveal | null;
  onDismissMapReveal?: () => void;
  onSelectLevel: (levelId: number) => void;
  onBack: () => void;
  onOpenShop: () => void;
  onClaimChapterChest?: (
    chestId: string,
    rewardGold: number,
    boosters: Partial<Record<BoosterType, number>>
  ) => { claimed: boolean; rewardGold: number };
}

/** Preview tint for mini SVG silhouettes inside the 500 Structures Atlas */
const MINI_MATERIAL_HEX: Readonly<Record<BrickMaterial, string>> = {
  garden: '#2da65e',
  stone: '#7972a6',
  porch: '#e09a26',
  wall: '#e6ba78',
  door: '#bd632a',
  window: '#3191db',
  roof: '#d94a54',
  peak: '#f2be3d',
  ocean: '#2b78b8',
  cliff: '#857263',
  stripe_white: '#ebdfc8',
  stripe_red: '#d9464f',
  lighthouse_door: '#436285',
  beam: '#f2c44d',
  lantern: '#ffe68a',
  lighthouse_peak: '#d9464f',
  castle_stone: '#828799',
  parapet: '#9b9fb0',
  banner: '#d9424f',
  banner_gold: '#e0a426',
  marble: '#e8d8be',
  chateau_door: '#c75a6b',
  chateau_window: '#3b95de',
  chateau_roof: '#6a54b8',
  chateau_dome: '#3d76c9',
  chateau_peak: '#f2be3d',
  bridge_arch: '#cfa97a',
  bridge_deck: '#707b90',
  cable: '#d9574d',
  tower_steel: '#6182ab',
  balcony: '#d9884c',
  glass: '#4aa8cc',
  timber: '#b87242',
  sail: '#edd69c',
  chimney: '#c45648',
};

const ATLAS_PAGE_SIZE = 30;

const WorldMiniSilhouette: React.FC<{
  world: AdventureWorldMeta;
  completedCount: number;
  isUnlocked: boolean;
}> = React.memo(({ world, completedCount, isUnlocked }) => {
  const bp = ARCHITECTURAL_BLUEPRINTS[world.archetype];
  const cell = 6;
  const gap = 1.5;
  const pad = 2;
  const width = bp.cols * cell + (bp.cols - 1) * gap + pad * 2;
  const height = bp.rows * cell + (bp.rows - 1) * gap + pad * 2;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="atlas-card__svg"
      aria-hidden="true"
    >
      {bp.bricks.map((b) => {
        const isBuilt = completedCount >= b.localIndex + 1;
        const fill = isBuilt
          ? MINI_MATERIAL_HEX[b.material]
          : isUnlocked
            ? MINI_MATERIAL_HEX[b.material]
            : '#8d95a6';
        const opacity = isBuilt ? 1 : isUnlocked ? 0.58 : 0.42;
        return (
          <rect
            key={b.localIndex}
            x={pad + b.col * (cell + gap)}
            y={pad + b.row * (cell + gap)}
            width={cell}
            height={cell}
            rx={1.5}
            fill={fill}
            opacity={opacity}
          />
        );
      })}
    </svg>
  );
});

WorldMiniSilhouette.displayName = 'WorldMiniSilhouette';

const HOUSE_MAP_STYLES = `
@keyframes aureliaHouseBrickPulse {
  0%, 100% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(0, 0, 0) scale(1.065);
  }
}

@keyframes aureliaTrophyFloat {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-3px); }
}

@keyframes aureliaWorldFadeIn {
  0% { opacity: 0.35; transform: scale(0.97); }
  100% { opacity: 1; transform: scale(1); }
}

.house-map {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 440px;
  min-height: 100dvh;
  margin: 0 auto;
  padding: calc(10px + env(safe-area-inset-top, 0px)) 18px calc(18px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

/* Proposal #6 — Full-Bleed Vibrant Biome Sky Backdrops for all 500 Architectural Structures */
.house-map__sky {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  transition: background 460ms ease, opacity 360ms ease;
}

.house-map__sky::after {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 84% 48% at 50% 4%, rgba(255, 245, 206, 0.24) 0%, transparent 66%),
    radial-gradient(ellipse 70% 44% at 86% 88%, rgba(140, 232, 255, 0.16) 0%, transparent 64%),
    radial-gradient(ellipse 66% 42% at 14% 82%, rgba(255, 186, 224, 0.14) 0%, transparent 64%);
  pointer-events: none;
}

.house-map__sky[data-map-palette='classic'] {
  background: linear-gradient(162deg, #4b84d4 0%, #3665b0 52%, #244785 100%);
}
.house-map__sky[data-map-palette='aegean'] {
  background: linear-gradient(162deg, #2e99cc 0%, #1f76a8 52%, #155580 100%);
}
.house-map__sky[data-map-palette='alpine'] {
  background: linear-gradient(162deg, #4e90c9 0%, #3771a6 52%, #26527d 100%);
}
.house-map__sky[data-map-palette='autumn'] {
  background: linear-gradient(162deg, #d17043 0%, #b0542d 52%, #8a3d1e 100%);
}
.house-map__sky[data-map-palette='emerald'] {
  background: linear-gradient(162deg, #329e73 0%, #237f5b 52%, #175e42 100%);
}
.house-map__sky[data-map-palette='sandstone'] {
  background: linear-gradient(162deg, #cf8f3c 0%, #ad7026 52%, #875419 100%);
}
.house-map__sky[data-map-palette='twilight'] {
  background: linear-gradient(162deg, #6858c2 0%, #4e3f9e 52%, #372b78 100%);
}
.house-map__sky[data-map-palette='blossom'] {
  background: linear-gradient(162deg, #c25c99 0%, #9e437a 52%, #782e5b 100%);
}
.house-map__sky[data-map-palette='copper'] {
  background: linear-gradient(162deg, #b56847 0%, #944e32 52%, #703923 100%);
}
.house-map__sky[data-map-palette='imperial'] {
  background: linear-gradient(162deg, #7d4bc2 0%, #5c3499 52%, #402173 100%);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .house-map__sky {
  opacity: 0.22;
}

/* Clean Top Bar */
.house-map__header {
  width: 100%;
  display: grid;
  grid-template-columns: 44px 1fr 44px;
  align-items: center;
  min-height: 42px;
}

.house-map__nav-btn {
  position: relative;
  width: 42px;
  height: 42px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fffaf2;
  background: rgba(20, 16, 30, 0.28);
  border: 1px solid rgba(255, 255, 255, 0.22);
  box-shadow: 0 4px 12px rgba(14, 10, 24, 0.24);
  transition: transform 140ms ease, background-color 140ms ease;
}

.house-map__nav-btn:hover {
  background: rgba(20, 16, 30, 0.4);
}

.house-map__nav-btn:active {
  transform: scale(0.92);
}

.house-map__nav-dot {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: #f03551;
  border: 2px solid #fffaf2;
}

.house-map__title {
  margin: 0;
  text-align: center;
  font-family: var(--font-display);
  font-size: 1.34rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #fffaf2;
  text-shadow: 0 2px 8px rgba(16, 10, 24, 0.42);
}

/* Trophy, World Switcher & Single Crisp Caption */
.house-map__trophy-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  text-align: center;
  margin-top: -2px;
}

.house-map__trophy-badge {
  position: relative;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(20, 16, 30, 0.28);
  border: 1.5px solid rgba(255, 255, 255, 0.22);
  box-shadow: 0 8px 20px rgba(14, 10, 24, 0.28);
  color: rgba(255, 250, 242, 0.72);
  animation: aureliaTrophyFloat 3.6s ease-in-out infinite;
}

.house-map__trophy-badge--active {
  color: #ffd772;
  background: linear-gradient(145deg, rgba(232, 164, 39, 0.34), rgba(140, 86, 16, 0.46));
  border-color: rgba(255, 224, 138, 0.56);
  box-shadow: 0 10px 24px rgba(18, 12, 24, 0.32);
}

.house-map__trophy-badge--complete {
  color: #fff4b8;
  background: linear-gradient(145deg, #f2be3d 0%, #c98212 100%);
  border-color: #fff5c8;
  box-shadow:
    0 0 22px rgba(242, 190, 61, 0.52),
    0 10px 24px rgba(18, 12, 24, 0.32);
}

.house-map__trophy-crown {
  position: absolute;
  top: -5px;
  right: -3px;
  width: 19px;
  height: 19px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #22b866;
  border: 2px solid #fffaf2;
  color: #ffffff;
  box-shadow: 0 2px 6px rgba(14, 10, 24, 0.3);
}

.house-map__trophy-count {
  position: absolute;
  bottom: -6px;
  padding: 1px 7px;
  border-radius: 999px;
  background: rgba(20, 16, 30, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.26);
  font-family: var(--font-mono);
  font-size: 0.64rem;
  font-weight: 800;
  color: #fffaf2;
  box-shadow: 0 2px 6px rgba(14, 10, 24, 0.28);
}

/* Subtle World Switcher Bar beneath Trophy */
.house-map__world-nav {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 4px;
  max-width: 100%;
}

.house-map__world-arrow {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fffaf2;
  background: rgba(20, 16, 30, 0.28);
  border: 1px solid rgba(255, 255, 255, 0.22);
  transition: transform 130ms ease, background-color 140ms ease, opacity 140ms ease;
}

.house-map__world-arrow:hover:not(:disabled) {
  background: rgba(20, 16, 30, 0.46);
  transform: scale(1.06);
}

.house-map__world-arrow:active:not(:disabled) {
  transform: scale(0.92);
}

.house-map__world-arrow:disabled {
  opacity: 0.28;
  cursor: default;
}

.house-map__world-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 176px;
  max-width: 304px;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(20, 16, 30, 0.36);
  border: 1px solid rgba(255, 255, 255, 0.24);
  font-family: var(--font-display);
  font-size: 0.79rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: #fffaf2;
  box-shadow: 0 4px 12px rgba(14, 10, 24, 0.22);
  transition: transform 130ms ease, background-color 140ms ease, border-color 140ms ease;
}

.house-map__world-pill:hover {
  background: rgba(20, 16, 30, 0.5);
  border-color: rgba(255, 224, 138, 0.46);
  transform: translateY(-1px);
}

.house-map__world-pill:active {
  transform: scale(0.96);
}

.house-map__world-pill-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.house-map__world-pill-idx {
  flex-shrink: 0;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(255, 250, 242, 0.14);
  font-family: var(--font-mono);
  font-size: 0.65rem;
  font-weight: 800;
  color: #ffe399;
}

.house-map__caption {
  margin: 0;
  max-width: 320px;
  font-size: 0.82rem;
  font-weight: 700;
  line-height: 1.28;
  color: rgba(255, 250, 242, 0.88);
  text-shadow: 0 1px 5px rgba(16, 10, 24, 0.36);
}

.house-map__caption--celebrate {
  color: #8af5c2;
}

/* Light Stone Theme (Ivory Marble) Chrome Overrides */
:is([data-theme='ivory_marble'], [data-surface='light']) .house-map__nav-btn,
:is([data-theme='ivory_marble'], [data-surface='light']) .house-map__world-arrow {
  color: var(--text-primary);
  background: rgba(255, 253, 248, 0.82);
  border-color: rgba(45, 35, 25, 0.14);
  box-shadow: 0 4px 12px rgba(45, 35, 25, 0.1);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .house-map__nav-btn:hover,
:is([data-theme='ivory_marble'], [data-surface='light']) .house-map__world-arrow:hover:not(:disabled) {
  background: rgba(255, 253, 248, 0.96);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .house-map__world-pill {
  background: rgba(255, 253, 248, 0.86);
  border-color: rgba(45, 35, 25, 0.15);
  color: var(--text-primary);
  box-shadow: 0 4px 10px rgba(45, 35, 25, 0.08);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .house-map__world-pill-idx {
  background: rgba(45, 35, 25, 0.08);
  color: #9c620a;
}

:is([data-theme='ivory_marble'], [data-surface='light']) .house-map__title {
  color: var(--text-primary);
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.72);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .house-map__trophy-badge {
  background: rgba(255, 253, 248, 0.84);
  border-color: rgba(45, 35, 25, 0.14);
  color: rgba(45, 35, 25, 0.45);
  box-shadow: 0 8px 20px rgba(45, 35, 25, 0.1);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .house-map__trophy-badge--active {
  color: #b8730c;
  background: linear-gradient(145deg, rgba(255, 247, 218, 0.96), rgba(246, 224, 162, 0.88));
  border-color: rgba(196, 134, 24, 0.5);
  box-shadow: 0 10px 22px rgba(184, 115, 12, 0.18);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .house-map__trophy-badge--complete {
  color: #4f2f00;
  background: linear-gradient(145deg, #ffe68f 0%, #dda024 100%);
  border-color: rgba(184, 122, 16, 0.72);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .house-map__trophy-count {
  background: #fffdf8;
  border-color: rgba(45, 35, 25, 0.16);
  color: var(--text-primary);
  box-shadow: 0 2px 6px rgba(45, 35, 25, 0.12);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .house-map__caption {
  color: var(--text-secondary);
  text-shadow: none;
}

:is([data-theme='ivory_marble'], [data-surface='light']) .house-map__caption--celebrate {
  color: #0e734f;
}

/* 30-Brick Architectural Mosaic Stage (Swipeable) */
.house-map__stage {
  position: relative;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 2px 0;
  touch-action: pan-y;
}

.house-mosaic {
  display: grid;
  gap: 5px;
  position: relative;
  z-index: 1;
  animation: aureliaWorldFadeIn 200ms cubic-bezier(0.22, 1, 0.36, 1);
}

/* Feature #6 — Completed Structure Living Diorama Awakening (30/30 Built) */
@keyframes dioramaSmokeRise {
  0% {
    opacity: 0;
    transform: translate(-50%, 0px) scale(0.55);
  }
  20% {
    opacity: 0.72;
  }
  75% {
    opacity: 0.42;
  }
  100% {
    opacity: 0;
    transform: translate(calc(-50% + var(--smoke-drift, 14px)), -54px) scale(1.75);
  }
}

@keyframes dioramaBeaconSweep {
  0%, 100% {
    transform: translate(-50%, -50%) rotate(-38deg) scaleX(0.95);
    opacity: 0.52;
  }
  50% {
    transform: translate(-50%, -50%) rotate(38deg) scaleX(1.08);
    opacity: 0.85;
  }
}

@keyframes dioramaWaterFlow {
  0% {
    transform: translateX(-16px);
    opacity: 0.62;
  }
  50% {
    transform: translateX(16px);
    opacity: 0.88;
  }
  100% {
    transform: translateX(-16px);
    opacity: 0.62;
  }
}

@keyframes dioramaBannerWave {
  0%, 100% {
    transform: skewY(-5deg) scaleX(1);
  }
  50% {
    transform: skewY(7deg) scaleX(0.88);
  }
}

@keyframes dioramaMoteDrift {
  0% {
    opacity: 0;
    transform: translateY(8px) scale(0.6);
  }
  35% {
    opacity: 0.92;
  }
  100% {
    opacity: 0;
    transform: translateY(-28px) scale(1.15);
  }
}

@keyframes dioramaWindowWarmGlow {
  0%, 100% {
    box-shadow:
      inset 0 0 10px rgba(255, 240, 170, 0.55),
      0 0 8px rgba(255, 214, 92, 0.42);
  }
  50% {
    box-shadow:
      inset 0 0 15px rgba(255, 248, 198, 0.92),
      0 0 15px rgba(255, 214, 92, 0.78);
  }
}

.house-mosaic--awakened {
  filter: drop-shadow(0 0 18px rgba(255, 224, 128, 0.24));
}

.house-mosaic--awakened .house-brick--lit-window {
  animation: dioramaWindowWarmGlow 3.2s ease-in-out var(--lit-delay, 0s) infinite;
}

.house-diorama {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 4;
  overflow: visible;
}

/* 1. Hearth Home: Soft Chimney Smoke Wisps + Cozy Sunlit Roof Aura */
.house-diorama__smoke-puff {
  position: absolute;
  width: 14px;
  height: 14px;
  border-radius: 999px;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.88) 0%, rgba(235, 245, 255, 0.45) 58%, transparent 100%);
  animation: dioramaSmokeRise 3.8s ease-out infinite;
}

.house-diorama__smoke-puff--1 {
  --smoke-drift: 12px;
  animation-delay: 0s;
}

.house-diorama__smoke-puff--2 {
  --smoke-drift: 20px;
  width: 17px;
  height: 17px;
  animation-delay: 1.25s;
}

.house-diorama__smoke-puff--3 {
  --smoke-drift: 8px;
  width: 12px;
  height: 12px;
  animation-delay: 2.5s;
}

/* 2. Beacon Beam: Sweeping Golden-Ivory Lighthouse Cone + Lantern Core */
.house-diorama__beacon-wrap {
  position: absolute;
  width: 0;
  height: 0;
}

.house-diorama__beacon-cone {
  position: absolute;
  width: 240px;
  height: 54px;
  left: 0;
  top: 0;
  background: radial-gradient(ellipse 52% 48% at 50% 50%, rgba(255, 244, 184, 0.72) 0%, rgba(255, 226, 125, 0.28) 54%, transparent 100%);
  clip-path: polygon(50% 50%, 0% 8%, 0% 92%, 50% 50%, 100% 8%, 100% 92%);
  transform-origin: center center;
  animation: dioramaBeaconSweep 4.6s ease-in-out infinite;
}

.house-diorama__beacon-orb {
  position: absolute;
  width: 18px;
  height: 18px;
  left: 0;
  top: 0;
  transform: translate(-50%, -50%);
  border-radius: 999px;
  background: radial-gradient(circle, #ffffff 0%, #ffe682 48%, transparent 100%);
  box-shadow: 0 0 18px rgba(255, 232, 130, 0.9);
}

/* 3. Flowing Water: Shimmering Turquoise Ripples beneath Bridges & Mills */
.house-diorama__water-band {
  position: absolute;
  left: -8%;
  right: -8%;
  height: 22px;
  overflow: hidden;
  border-radius: 999px;
}

.house-diorama__water-wave {
  position: absolute;
  inset: 0;
  background:
    repeating-linear-gradient(
      90deg,
      rgba(128, 240, 255, 0.14) 0px,
      rgba(220, 252, 255, 0.56) 24px,
      rgba(72, 210, 245, 0.16) 48px
    );
  border-radius: 999px;
  animation: dioramaWaterFlow 4.2s ease-in-out infinite;
}

.house-diorama__water-wave--2 {
  top: 8px;
  opacity: 0.72;
  animation-duration: 5.4s;
  animation-direction: reverse;
}

/* 4. Royal Banners: Twin Festive Crimson-Gold Pennants on Castle/Palace Turrets */
.house-diorama__flag {
  position: absolute;
  width: 18px;
  height: 16px;
  transform: translate(-25%, -105%);
}

.house-diorama__flag-pole {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 2px;
  border-radius: 2px;
  background: linear-gradient(180deg, #fff4b8 0%, #c98c24 100%);
}

.house-diorama__flag-cloth {
  position: absolute;
  left: 2px;
  top: 1px;
  width: 15px;
  height: 9px;
  background: linear-gradient(135deg, #ff546e 0%, #ffd24c 100%);
  clip-path: polygon(0 0, 100% 24%, 82% 52%, 100% 80%, 0 100%);
  transform-origin: left center;
  animation: dioramaBannerWave 2.4s ease-in-out infinite;
}

.house-diorama__flag--right .house-diorama__flag-cloth {
  animation-delay: 0.75s;
}

/* 5. City Lanterns & Floating Golden Firefly Motes */
.house-diorama__mote {
  position: absolute;
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: radial-gradient(circle, #fffef0 0%, #ffd85c 62%, transparent 100%);
  box-shadow: 0 0 8px rgba(255, 224, 118, 0.85);
  animation: dioramaMoteDrift 3.6s ease-in-out infinite;
}

.reduced-motion .house-diorama *,
.reduced-motion .house-mosaic--awakened .house-brick--lit-window {
  animation: none !important;
}

@media (prefers-reduced-motion: reduce) {
  .house-diorama *,
  .house-mosaic--awakened .house-brick--lit-window {
    animation: none !important;
  }
}

.house-mosaic--6x6 {
  --brick-size: clamp(38px, min(12.6vw, 6.2dvh), 50px);
  grid-template-columns: repeat(6, var(--brick-size));
  grid-template-rows: repeat(6, var(--brick-size));
}

.house-mosaic--6x7 {
  --brick-size: clamp(36px, min(12.2vw, 5.7dvh), 49px);
  grid-template-columns: repeat(6, var(--brick-size));
  grid-template-rows: repeat(7, var(--brick-size));
}

.house-mosaic--6x8 {
  --brick-size: clamp(31px, min(10.6vw, 4.95dvh), 43px);
  grid-template-columns: repeat(6, var(--brick-size));
  grid-template-rows: repeat(8, var(--brick-size));
  gap: 4px;
}

.house-mosaic--7x6 {
  --brick-size: clamp(34px, min(11vw, 6.2dvh), 44px);
  grid-template-columns: repeat(7, var(--brick-size));
  grid-template-rows: repeat(6, var(--brick-size));
  gap: 4.5px;
}

.house-mosaic--7x7 {
  --brick-size: clamp(32px, min(10.6vw, 5.4dvh), 43px);
  grid-template-columns: repeat(7, var(--brick-size));
  grid-template-rows: repeat(7, var(--brick-size));
  gap: 4px;
}

/* Compact Windowed World Dots Row */
.house-map__dots {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 2px 6px;
}

.house-map__dot {
  width: 8px;
  height: 8px;
  padding: 0;
  border-radius: 999px;
  background: rgba(255, 250, 242, 0.32);
  border: 1px solid rgba(255, 255, 255, 0.16);
  transition: width 180ms ease, background-color 180ms ease, transform 140ms ease, opacity 140ms ease;
}

.house-map__dot--edge {
  width: 6px;
  height: 6px;
  opacity: 0.65;
}

.house-map__dot:hover {
  background: rgba(255, 250, 242, 0.62);
}

.house-map__dot--done {
  background: rgba(242, 194, 77, 0.72);
  border-color: rgba(255, 236, 174, 0.65);
}

.house-map__dot--active {
  width: 20px;
  opacity: 1;
  background: #fffaf2;
  border-color: #ffffff;
  box-shadow: 0 0 10px rgba(255, 250, 242, 0.45);
}

.house-map__dot--active.house-map__dot--done {
  background: #ffd772;
  border-color: #fff6cf;
}

:is([data-theme='ivory_marble'], [data-surface='light']) .house-map__dot {
  background: rgba(45, 35, 25, 0.2);
  border-color: rgba(45, 35, 25, 0.12);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .house-map__dot--active {
  background: #9c620a;
  border-color: #c9881b;
  box-shadow: 0 0 8px rgba(196, 134, 24, 0.32);
}

.house-brick {
  position: relative;
  width: var(--brick-size);
  height: var(--brick-size);
  border-radius: 9px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0;
  transition: transform 140ms ease, filter 150ms ease, box-shadow 180ms ease;
  border: none;
  overflow: hidden;
}

.house-brick:not(:disabled):hover {
  transform: translateY(-2px) scale(1.04);
  filter: brightness(1.06);
}

.house-brick:not(:disabled):active {
  transform: scale(0.93);
}

/* Sculpted 3D Velvety Matte Block Bevel */
.house-brick::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  border-top: 3px solid rgba(255, 250, 242, 0.28);
  border-left: 3px solid rgba(255, 250, 242, 0.18);
  border-right: 3px solid rgba(20, 12, 28, 0.28);
  border-bottom: 3.5px solid rgba(20, 12, 28, 0.36);
  pointer-events: none;
}

.house-brick::after {
  content: '';
  position: absolute;
  inset: 5px;
  border-radius: 4px;
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.12) 0%, transparent 62%);
  pointer-events: none;
}

/* Uncompleted Bricks — Soft Muted Matte Grey (completed bricks burst into rich world colors!) */
.house-brick--uncompleted {
  opacity: 1;
  background: linear-gradient(155deg, #8b919d 0%, #6f7582 100%);
  box-shadow: 0 4px 10px rgba(14, 10, 22, 0.24);
}

.house-brick--locked {
  cursor: not-allowed;
}

.house-brick--uncompleted::before {
  border-top-color: rgba(255, 255, 255, 0.24);
  border-left-color: rgba(255, 255, 255, 0.16);
  border-right-color: rgba(18, 20, 28, 0.26);
  border-bottom-color: rgba(18, 20, 28, 0.34);
}

.house-brick--uncompleted .house-brick__num {
  color: rgba(255, 255, 255, 0.64);
  text-shadow: 0 1px 2px rgba(14, 16, 22, 0.32);
}

/* Active Next-To-Play Frontier Brick */
.house-brick--frontier {
  z-index: 4;
  background: linear-gradient(155deg, #a1a8b5 0%, #808794 100%);
  box-shadow:
    0 0 0 2.5px #ffffff,
    0 0 0 5px rgba(28, 196, 128, 0.72),
    0 8px 18px rgba(20, 140, 92, 0.34);
  will-change: transform;
  animation: aureliaHouseBrickPulse 1.75s ease-in-out infinite;
}

/* =====================================================================
   Completed Bricks — Classic Base Materials (Worlds 1–4 Exact + New)
   ===================================================================== */
.house-brick--built.house-brick--garden {
  background: linear-gradient(155deg, #2da65e 0%, #207d45 100%);
  box-shadow: 0 5px 12px rgba(16, 48, 30, 0.3);
}

.house-brick--built.house-brick--stone {
  background: linear-gradient(155deg, #7972a6 0%, #585282 100%);
  box-shadow: 0 5px 12px rgba(24, 20, 44, 0.3);
}

.house-brick--built.house-brick--porch {
  background: linear-gradient(155deg, #e09a26 0%, #b87312 100%);
  box-shadow: 0 5px 12px rgba(46, 26, 8, 0.3);
}

.house-brick--built.house-brick--wall {
  background: linear-gradient(155deg, #e6ba78 0%, #c4924b 100%);
  box-shadow: 0 5px 12px rgba(46, 30, 12, 0.28);
}

.house-brick--built.house-brick--door {
  background: linear-gradient(155deg, #bd632a 0%, #8c4116 100%);
  box-shadow: 0 5px 12px rgba(42, 18, 8, 0.32);
}

.house-brick--built.house-brick--window {
  background: linear-gradient(155deg, #3191db 0%, #1d6ab0 100%);
  box-shadow: 0 5px 12px rgba(12, 32, 56, 0.32);
}

.house-brick--built.house-brick--roof {
  background: linear-gradient(155deg, #d94a54 0%, #ad2e3b 100%);
  box-shadow: 0 5px 12px rgba(48, 12, 18, 0.32);
}

.house-brick--built.house-brick--peak {
  background: linear-gradient(155deg, #e8a427 0%, #c27810 100%);
  box-shadow: 0 5px 14px rgba(48, 28, 6, 0.34);
}

.house-brick--built.house-brick--ocean {
  background: linear-gradient(155deg, #2b78b8 0%, #1d578c 100%);
  box-shadow: 0 5px 12px rgba(12, 32, 56, 0.34);
}

.house-brick--built.house-brick--cliff {
  background: linear-gradient(155deg, #857263 0%, #615044 100%);
  box-shadow: 0 5px 12px rgba(34, 24, 18, 0.32);
}

.house-brick--built.house-brick--stripe_white {
  background: linear-gradient(155deg, #ebdfc8 0%, #cbbca0 100%);
  box-shadow: 0 5px 12px rgba(38, 30, 18, 0.28);
}

.house-brick--built.house-brick--stripe_red {
  background: linear-gradient(155deg, #d9464f 0%, #a82c36 100%);
  box-shadow: 0 5px 12px rgba(48, 12, 18, 0.32);
}

.house-brick--built.house-brick--lighthouse_door {
  background: linear-gradient(155deg, #436285 0%, #2a425e 100%);
  box-shadow: 0 5px 12px rgba(14, 24, 38, 0.34);
}

.house-brick--built.house-brick--beam {
  background: linear-gradient(155deg, #f2c44d 0%, #cf951b 100%);
  box-shadow: 0 5px 14px rgba(235, 178, 42, 0.34);
}

.house-brick--built.house-brick--lantern {
  background: linear-gradient(155deg, #ffe68a 0%, #e0a826 100%);
  box-shadow: 0 5px 16px rgba(246, 200, 74, 0.42);
}

.house-brick--built.house-brick--lighthouse_peak {
  background: linear-gradient(155deg, #d9464f 0%, #b02e38 100%);
  box-shadow: 0 5px 14px rgba(48, 12, 18, 0.34);
}

.house-brick--built.house-brick--castle_stone {
  background: linear-gradient(155deg, #828799 0%, #5e6375 100%);
  box-shadow: 0 5px 12px rgba(20, 22, 34, 0.32);
}

.house-brick--built.house-brick--parapet {
  background: linear-gradient(155deg, #9b9fb0 0%, #74788a 100%);
  box-shadow: 0 5px 12px rgba(24, 26, 38, 0.3);
}

.house-brick--built.house-brick--banner {
  background: linear-gradient(155deg, #d9424f 0%, #a62432 100%);
  box-shadow: 0 5px 12px rgba(48, 10, 18, 0.34);
}

.house-brick--built.house-brick--banner_gold {
  background: linear-gradient(155deg, #e04d46 0%, #b32634 62%, #c98618 100%);
  box-shadow:
    0 0 0 1.5px rgba(255, 224, 130, 0.72),
    0 5px 14px rgba(48, 14, 18, 0.36);
}

.house-brick--built.house-brick--marble {
  background: linear-gradient(155deg, #e8d8be 0%, #c9b595 100%);
  box-shadow: 0 5px 12px rgba(42, 32, 18, 0.28);
}

.house-brick--built.house-brick--chateau_door {
  background: linear-gradient(155deg, #c75a6b 0%, #943747 100%);
  box-shadow: 0 5px 12px rgba(46, 14, 24, 0.34);
}

.house-brick--built.house-brick--chateau_window {
  background: linear-gradient(155deg, #3b95de 0%, #226ab0 100%);
  box-shadow: 0 5px 12px rgba(14, 34, 62, 0.34);
}

.house-brick--built.house-brick--chateau_roof {
  background: linear-gradient(155deg, #6a54b8 0%, #4b3891 100%);
  box-shadow: 0 5px 12px rgba(26, 16, 56, 0.34);
}

.house-brick--built.house-brick--chateau_dome {
  background: linear-gradient(155deg, #3d76c9 0%, #275399 100%);
  box-shadow: 0 5px 12px rgba(14, 28, 58, 0.34);
}

.house-brick--built.house-brick--chateau_peak {
  background: linear-gradient(155deg, #f2be3d 0%, #c98612 100%);
  box-shadow:
    0 0 14px rgba(242, 190, 61, 0.45),
    0 5px 14px rgba(48, 28, 6, 0.34);
}

/* New Architectural Materials (Bridges, Apartments, Skyscrapers, Windmills, Glasshouses) */
.house-brick--built.house-brick--bridge_arch {
  background: linear-gradient(155deg, #cfa97a 0%, #a37d50 100%);
  box-shadow: 0 5px 12px rgba(44, 30, 14, 0.3);
}

.house-brick--built.house-brick--bridge_deck {
  background: linear-gradient(155deg, #747e94 0%, #525c70 100%);
  box-shadow: 0 5px 12px rgba(18, 22, 34, 0.32);
}

.house-brick--built.house-brick--cable {
  background: linear-gradient(155deg, #df6252 0%, #b03f32 100%);
  box-shadow: 0 5px 12px rgba(46, 16, 12, 0.32);
}

.house-brick--built.house-brick--tower_steel {
  background: linear-gradient(155deg, #6384ad 0%, #426087 100%);
  box-shadow: 0 5px 12px rgba(14, 26, 44, 0.32);
}

.house-brick--built.house-brick--balcony {
  background: linear-gradient(155deg, #de8b4e 0%, #b0622b 100%);
  box-shadow: 0 5px 12px rgba(44, 22, 10, 0.3);
}

.house-brick--built.house-brick--glass {
  background: linear-gradient(155deg, #4db0d1 0%, #2c81a3 100%);
  box-shadow: 0 5px 12px rgba(12, 36, 52, 0.3);
}

.house-brick--built.house-brick--timber {
  background: linear-gradient(155deg, #b87344 0%, #8a4e26 100%);
  box-shadow: 0 5px 12px rgba(42, 20, 8, 0.32);
}

.house-brick--built.house-brick--sail {
  background: linear-gradient(155deg, #f0da9f 0%, #ccaf6b 100%);
  box-shadow: 0 5px 12px rgba(48, 34, 12, 0.28);
}

.house-brick--built.house-brick--chimney {
  background: linear-gradient(155deg, #c45849 0%, #94392e 100%);
  box-shadow: 0 5px 12px rgba(44, 16, 14, 0.32);
}

/* =====================================================================
   9 Harmonious Architectural Biome Palettes (Worlds 5–500 Variety!)
   (data-world-palette="classic" leaves base colors 100% untouched)
   ===================================================================== */
[data-world-palette='aegean'] .house-brick--built.house-brick--roof,
[data-world-palette='aegean'] .house-brick--built.house-brick--chateau_roof {
  background: linear-gradient(155deg, #2b82c9 0%, #1c5c99 100%);
}
[data-world-palette='aegean'] .house-brick--built.house-brick--wall,
[data-world-palette='aegean'] .house-brick--built.house-brick--marble {
  background: linear-gradient(155deg, #ede8dc 0%, #cfc8b8 100%);
}
[data-world-palette='aegean'] .house-brick--built.house-brick--ocean {
  background: linear-gradient(155deg, #2798b5 0%, #1a6d87 100%);
}

[data-world-palette='alpine'] .house-brick--built.house-brick--roof,
[data-world-palette='alpine'] .house-brick--built.house-brick--chateau_roof {
  background: linear-gradient(155deg, #4f789c 0%, #365775 100%);
}
[data-world-palette='alpine'] .house-brick--built.house-brick--garden {
  background: linear-gradient(155deg, #2e7d63 0%, #1e5c47 100%);
}
[data-world-palette='alpine'] .house-brick--built.house-brick--tower_steel {
  background: linear-gradient(155deg, #749cc2 0%, #50769c 100%);
}

[data-world-palette='autumn'] .house-brick--built.house-brick--roof,
[data-world-palette='autumn'] .house-brick--built.house-brick--chateau_roof {
  background: linear-gradient(155deg, #cc6235 0%, #9c421d 100%);
}
[data-world-palette='autumn'] .house-brick--built.house-brick--garden {
  background: linear-gradient(155deg, #c9862c 0%, #9e6116 100%);
}
[data-world-palette='autumn'] .house-brick--built.house-brick--wall {
  background: linear-gradient(155deg, #e8c492 0%, #c79a61 100%);
}

[data-world-palette='emerald'] .house-brick--built.house-brick--roof,
[data-world-palette='emerald'] .house-brick--built.house-brick--chateau_roof {
  background: linear-gradient(155deg, #2a946b 0%, #1b6b4c 100%);
}
[data-world-palette='emerald'] .house-brick--built.house-brick--chateau_dome {
  background: linear-gradient(155deg, #2b8f84 0%, #1b665d 100%);
}

[data-world-palette='sandstone'] .house-brick--built.house-brick--castle_stone,
[data-world-palette='sandstone'] .house-brick--built.house-brick--stone,
[data-world-palette='sandstone'] .house-brick--built.house-brick--parapet {
  background: linear-gradient(155deg, #cfa774 0%, #a67c49 100%);
}
[data-world-palette='sandstone'] .house-brick--built.house-brick--roof,
[data-world-palette='sandstone'] .house-brick--built.house-brick--chateau_roof {
  background: linear-gradient(155deg, #32949e 0%, #206b75 100%);
}

[data-world-palette='twilight'] .house-brick--built.house-brick--roof,
[data-world-palette='twilight'] .house-brick--built.house-brick--chateau_roof {
  background: linear-gradient(155deg, #5d56a8 0%, #3f3980 100%);
}
[data-world-palette='twilight'] .house-brick--built.house-brick--window,
[data-world-palette='twilight'] .house-brick--built.house-brick--chateau_window {
  background: linear-gradient(155deg, #f0be4a 0%, #c78d1c 100%);
}

[data-world-palette='blossom'] .house-brick--built.house-brick--roof,
[data-world-palette='blossom'] .house-brick--built.house-brick--chateau_roof {
  background: linear-gradient(155deg, #cf5d7d 0%, #9e3b58 100%);
}
[data-world-palette='blossom'] .house-brick--built.house-brick--garden {
  background: linear-gradient(155deg, #4db378 0%, #338a56 100%);
}

[data-world-palette='copper'] .house-brick--built.house-brick--roof,
[data-world-palette='copper'] .house-brick--built.house-brick--chateau_dome {
  background: linear-gradient(155deg, #499c8c 0%, #2f7366 100%);
}
[data-world-palette='copper'] .house-brick--built.house-brick--wall,
[data-world-palette='copper'] .house-brick--built.house-brick--bridge_arch {
  background: linear-gradient(155deg, #cc7852 0%, #9e5232 100%);
}

[data-world-palette='imperial'] .house-brick--built.house-brick--roof,
[data-world-palette='imperial'] .house-brick--built.house-brick--chateau_roof {
  background: linear-gradient(155deg, #804ea8 0%, #5b3180 100%);
}
[data-world-palette='imperial'] .house-brick--built.house-brick--banner,
[data-world-palette='imperial'] .house-brick--built.house-brick--cable {
  background: linear-gradient(155deg, #e0a026 0%, #b37410 100%);
}

.house-brick__num {
  position: relative;
  z-index: 2;
  font-family: var(--font-sans);
  font-size: 0.9rem;
  font-weight: 800;
  line-height: 1;
  color: #ffffff;
  text-shadow: 0 1.5px 3px rgba(26, 14, 34, 0.45);
}

.house-brick__num--wide {
  font-size: 0.78rem;
  letter-spacing: -0.03em;
}

.house-brick__num--wider {
  font-size: 0.67rem;
  letter-spacing: -0.04em;
}

.house-brick__num--widest {
  font-size: 0.57rem;
  letter-spacing: -0.05em;
}

.house-brick--built.house-brick--wall .house-brick__num,
.house-brick--built.house-brick--stripe_white .house-brick__num,
.house-brick--built.house-brick--marble .house-brick__num,
.house-brick--built.house-brick--lantern .house-brick__num,
.house-brick--built.house-brick--beam .house-brick__num,
.house-brick--built.house-brick--sail .house-brick__num {
  color: #4a2f0e;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.65);
}

[data-world-palette='copper'] .house-brick--built.house-brick--wall .house-brick__num {
  color: #ffffff;
  text-shadow: 0 1.5px 3px rgba(26, 14, 34, 0.45);
}

.house-brick__stars {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 1px;
  margin-top: 2px;
}

.house-brick__spark {
  position: absolute;
  top: 3px;
  right: 3px;
  z-index: 3;
  color: #ffffff;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35));
}

/* Single Joyful Bottom Play Button */
.house-map__footer {
  width: 100%;
  display: flex;
  justify-content: center;
  padding-top: 2px;
}

.house-map__play-btn {
  width: 100%;
  max-width: 276px;
  height: 54px;
  border-radius: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-family: var(--font-sans);
  font-size: 1.24rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: #ffffff;
  text-shadow: 0 2px 3px rgba(0, 0, 0, 0.24);
  background: linear-gradient(180deg, #42e04a 0%, #1db529 100%);
  box-shadow:
    0 5px 0 #127c1b,
    0 12px 24px rgba(29, 181, 41, 0.32),
    inset 0 2px 0 rgba(220, 255, 214, 0.65);
  transition: transform 140ms ease, filter 150ms ease;
}

.house-map__play-btn:hover {
  filter: brightness(1.06);
  transform: translateY(-2px);
}

.house-map__play-btn:active {
  transform: translateY(2px) scale(0.98);
}

/* =====================================================================
   500 Structures Atlas Modal (Clean, Fast, Paginated)
   ===================================================================== */
.atlas-modal {
  max-width: 440px;
  width: 94vw;
  max-height: 84dvh;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  overflow: hidden;
}

.atlas-modal > .aurelia-modal-header {
  flex-shrink: 0;
}

.atlas-cats {
  flex-shrink: 0;
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
  padding: 2px 0 4px;
  min-height: 34px;
  scrollbar-width: none;
}

.atlas-cats::-webkit-scrollbar {
  display: none;
}

.atlas-cat-chip {
  flex-shrink: 0;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 0.74rem;
  line-height: 1.1;
  font-weight: 700;
  white-space: nowrap;
  color: var(--text-secondary);
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
}

.atlas-cat-chip--active {
  color: #1f1608;
  background: linear-gradient(180deg, #ffe28a 0%, #e8b038 100%);
  border-color: #fff2c2;
}

.atlas-toolbar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.atlas-jump-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  color: #8ef5c4;
  background: rgba(34, 184, 102, 0.18);
  border: 1px solid rgba(114, 240, 175, 0.36);
}

.atlas-pager {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.atlas-page-btn {
  width: 26px;
  height: 26px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-primary);
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.16);
}

.atlas-page-btn:disabled {
  opacity: 0.3;
  cursor: default;
}

.atlas-page-label {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--text-secondary);
  min-width: 68px;
  text-align: center;
}

.atlas-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  overflow-y: auto;
  padding: 2px 2px 4px;
  flex: 1;
  min-height: 220px;
}

.atlas-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  padding: 8px 6px 7px;
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.13);
  color: var(--text-primary);
  text-align: center;
  transition: transform 130ms ease, border-color 140ms ease, background-color 140ms ease;
}

.atlas-card:hover {
  background: rgba(255, 255, 255, 0.12);
  transform: translateY(-1px);
}

.atlas-card:active {
  transform: scale(0.95);
}

.atlas-card--active {
  border-color: #ffd772;
  background: rgba(242, 193, 78, 0.16);
  box-shadow: 0 0 0 1px rgba(255, 215, 114, 0.45);
}

.atlas-card--frontier {
  border-color: rgba(88, 232, 162, 0.72);
}

.atlas-card--complete {
  border-color: rgba(242, 193, 78, 0.48);
}

.atlas-card__top {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 0.62rem;
  font-weight: 800;
  color: var(--text-muted);
}

.atlas-card__svg {
  width: 44px;
  height: 44px;
  object-fit: contain;
}

.atlas-card__name {
  font-size: 0.68rem;
  font-weight: 800;
  line-height: 1.15;
  color: var(--text-primary);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 1.56em;
}

.atlas-card__meta {
  font-family: var(--font-mono);
  font-size: 0.59rem;
  font-weight: 700;
  color: var(--text-secondary);
  opacity: 0.85;
}

@media (max-height: 750px) {
  .house-map {
    gap: 5px;
    padding-top: calc(8px + env(safe-area-inset-top, 0px));
    padding-bottom: calc(12px + env(safe-area-inset-bottom, 0px));
  }
  .house-map__header {
    min-height: 38px;
  }
  .house-map__nav-btn {
    width: 38px;
    height: 38px;
  }
  .house-map__trophy-badge {
    width: 46px;
    height: 46px;
  }
  .house-map__trophy-block {
    gap: 4px;
  }
  .house-map__stage {
    gap: 7px;
  }
  .house-mosaic--6x6 {
    --brick-size: clamp(35px, min(11.6vw, 5.8dvh), 45px);
    gap: 4px;
  }
  .house-mosaic--6x7 {
    --brick-size: clamp(34px, min(11.4vw, 5.4dvh), 44px);
    gap: 4px;
  }
  .house-mosaic--6x8 {
    --brick-size: clamp(29px, min(9.8vw, 4.7dvh), 38px);
    gap: 3.5px;
  }
  .house-mosaic--7x6 {
    --brick-size: clamp(32px, min(10.6vw, 5.8dvh), 40px);
    gap: 4px;
  }
  .house-mosaic--7x7 {
    --brick-size: clamp(30px, min(9.8vw, 5dvh), 38px);
    gap: 3.5px;
  }
  .house-map__play-btn {
    height: 50px;
    font-size: 1.15rem;
  }
}
`;

export const LevelMapScreen: React.FC<LevelMapScreenProps> = ({
  profile,
  mapReveal = null,
  onDismissMapReveal,
  onSelectLevel,
  onBack,
  onClaimChapterChest,
}) => {
  const lang = profile.settings.language;
  const [chestsModalOpen, setChestsModalOpen] = useState(false);
  const [atlasOpen, setAtlasOpen] = useState(false);
  const [atlasCategory, setAtlasCategory] = useState<WorldCategoryId>('all');
  const [atlasPage, setAtlasPage] = useState(0);
  const brickRefs = useRef<Partial<Record<number, HTMLButtonElement | null>>>({});
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const frontierLevelId = Math.min(
    TOTAL_LEVELS,
    Math.max(1, profile.highestUnlockedLevel)
  );
  const frontierWorldIdx = getWorldIndexForLevel(frontierLevelId);

  const [activeWorldIdx, setActiveWorldIdx] = useState<number>(() =>
    getWorldIndexForLevel(mapReveal?.unlockedLevelId ?? frontierLevelId)
  );

  // Sync viewed world when a newly unlocked level arrives (including across any world seam 30→31, 60→61, ..., 14970→14971)
  useEffect(() => {
    if (!mapReveal) return;
    const focusLevelId = mapReveal.unlockedLevelId ?? mapReveal.completedLevelId;
    setActiveWorldIdx(getWorldIndexForLevel(focusLevelId));
  }, [mapReveal]);

  const activeWorld = ADVENTURE_WORLDS[activeWorldIdx] ?? ADVENTURE_WORLDS[0];
  const activeBricks = useMemo(() => getWorldBricks(activeWorld), [activeWorld]);
  const activeDiorama = useMemo(() => {
    const bp = ARCHITECTURAL_BLUEPRINTS[activeWorld.archetype];
    return {
      type: getWorldDioramaType(activeWorld.archetype),
      anchors: computeDioramaAnchors(bp),
    };
  }, [activeWorld.archetype]);

  // O(completedLevels) Map of completed counts per world index (0..499) — zero lag for 500 worlds!
  const worldCompletionMap = useMemo(() => {
    const counts = new Map<number, number>();
    for (const [idStr, prog] of Object.entries(profile.levels)) {
      if (!prog?.completed) continue;
      const lvlId = Number(idStr);
      if (lvlId >= 1 && lvlId <= TOTAL_LEVELS) {
        const wIdx = Math.floor((lvlId - 1) / LEVELS_PER_WORLD);
        counts.set(wIdx, (counts.get(wIdx) ?? 0) + 1);
      }
    }
    return counts;
  }, [profile.levels]);

  const worldCompletedCount = worldCompletionMap.get(activeWorldIdx) ?? 0;
  const isActiveWorldComplete = worldCompletedCount >= LEVELS_PER_WORLD;
  const isActiveWorldLocked = profile.highestUnlockedLevel < activeWorld.startLevel;

  const claimedChests = profile.claimedChapterChests ?? [];

  // O(completedLevels) chapter star aggregation — avoids iterating all 15,000 levels!
  const chestList = useMemo(() => {
    const starsByChapter: Record<string, number> = {};
    for (const [idStr, prog] of Object.entries(profile.levels)) {
      const stars = prog?.stars ?? 0;
      if (stars <= 0) continue;
      const lvlId = Number(idStr);
      if (lvlId >= 1 && lvlId <= TOTAL_LEVELS) {
        const chId = getChapterIdForLevel(lvlId);
        starsByChapter[chId] = (starsByChapter[chId] ?? 0) + stars;
      }
    }

    return CHAPTERS.flatMap((chapter) => {
      const stars = starsByChapter[chapter.id] ?? 0;
      const rewards = CHAPTER_CHEST_REWARDS[chapter.id] ?? [];
      return rewards.map((chest) => {
        const isClaimed = claimedChests.includes(chest.id);
        const isReady = !isClaimed && stars >= chest.requiredStars;
        return { chest, chapter, stars, isClaimed, isReady };
      });
    });
  }, [claimedChests, profile.levels]);

  const readyChestCount = useMemo(
    () => chestList.filter((item) => item.isReady).length,
    [chestList]
  );

  // Celebratory chime & sparkle burst directly over the newly unlocked brick on the active World
  useEffect(() => {
    if (!mapReveal) return;
    const targetId = mapReveal.unlockedLevelId ?? mapReveal.completedLevelId;

    const timer = window.setTimeout(() => {
      const justFinishedWorld = mapReveal.completedLevelId % LEVELS_PER_WORLD === 0;
      if (justFinishedWorld) {
        soundEngine.playHarmonyBonus();
      } else {
        soundEngine.playUnlock();
      }
      const node = brickRefs.current[targetId];
      if (node) {
        const rect = node.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          vfxEngine.emitMilestoneBurst({
            x: rect.left + rect.width * 0.5,
            y: rect.top + rect.height * 0.5,
          });
        }
      }
    }, 240);

    return () => window.clearTimeout(timer);
  }, [mapReveal, activeWorldIdx]);

  const handleSelectWorld = (nextIdx: number) => {
    const clamped = Math.min(TOTAL_WORLDS - 1, Math.max(0, nextIdx));
    if (clamped === activeWorldIdx) return;
    soundEngine.playTabSwitch();
    setActiveWorldIdx(clamped);
  };

  const handleOpenAtlas = () => {
    soundEngine.playModalOpen();
    setAtlasCategory('all');
    setAtlasPage(Math.floor(activeWorldIdx / ATLAS_PAGE_SIZE));
    setAtlasOpen(true);
  };

  const handleStageTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleStageTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = e.changedTouches[0];
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      const forwardSwipe = isRtlLanguage(lang) ? dx > 0 : dx < 0;
      if (forwardSwipe && activeWorldIdx < TOTAL_WORLDS - 1) {
        handleSelectWorld(activeWorldIdx + 1);
      } else if (!forwardSwipe && activeWorldIdx > 0) {
        handleSelectWorld(activeWorldIdx - 1);
      }
    }
  };

  const handleBrickClick = (levelId: number, unlocked: boolean) => {
    if (!unlocked) {
      soundEngine.playInvalid();
      return;
    }
    soundEngine.playUiClick();
    onDismissMapReveal?.();
    onSelectLevel(levelId);
  };

  const handleClaimChest = (
    chestId: string,
    gold: number,
    boosters: Partial<Record<BoosterType, number>>,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (!onClaimChapterChest) return;
    const res = onClaimChapterChest(chestId, gold, boosters);
    if (res.claimed) {
      soundEngine.playQuestClaim();
      const rect = e.currentTarget.getBoundingClientRect();
      vfxEngine.emitMilestoneBurst({
        x: rect.left + rect.width * 0.5,
        y: rect.top + rect.height * 0.5,
      });
    } else {
      soundEngine.playInvalid();
    }
  };

  // Bottom green CTA always stays 1-tap playable
  const targetPlayLevelId = useMemo(() => {
    if (
      mapReveal?.unlockedLevelId &&
      mapReveal.unlockedLevelId >= activeWorld.startLevel &&
      mapReveal.unlockedLevelId <= activeWorld.endLevel
    ) {
      return mapReveal.unlockedLevelId;
    }

    if (!isActiveWorldLocked) {
      let worldFrontier: number | null = null;
      for (let id = activeWorld.startLevel; id <= activeWorld.endLevel; id += 1) {
        if (id <= profile.highestUnlockedLevel && !profile.levels[id]?.completed) {
          worldFrontier = id;
          break;
        }
      }
      if (worldFrontier !== null) {
        return worldFrontier;
      }
    }

    return frontierLevelId;
  }, [
    activeWorld.endLevel,
    activeWorld.startLevel,
    frontierLevelId,
    isActiveWorldLocked,
    mapReveal?.unlockedLevelId,
    profile.highestUnlockedLevel,
    profile.levels,
  ]);

  const activeWorldTitle = getWorldLocalizedName(activeWorld, lang);

  const captionText = useMemo(() => {
    if (mapReveal) {
      if (mapReveal.unlockedLevelId) {
        const crossedWorld =
          getWorldIndexForLevel(mapReveal.unlockedLevelId) !==
          getWorldIndexForLevel(mapReveal.completedLevelId);
        if (crossedWorld) {
          const unlockedWorld =
            ADVENTURE_WORLDS[getWorldIndexForLevel(mapReveal.unlockedLevelId)] ?? activeWorld;
          const worldName = getWorldLocalizedName(unlockedWorld, lang);
          return t(lang, 'mapNewStructureReveal', {
            world: worldName,
            level: mapReveal.unlockedLevelId,
          });
        }
        return t(lang, 'mapNextBrickReveal', {
          done: mapReveal.completedLevelId,
          next: mapReveal.unlockedLevelId,
        });
      }
      return t(lang, 'mapAllBricksComplete', {
        worlds: TOTAL_WORLDS,
        levels: formatNumber(lang, TOTAL_LEVELS),
      });
    }

    if (isActiveWorldLocked) {
      return t(lang, 'mapWorldLocked', { level: activeWorld.startLevel });
    }

    if (isActiveWorldComplete) {
      return t(lang, 'mapWorldComplete', { world: activeWorldTitle });
    }

    return getWorldLocalizedCaption(activeWorld, lang);
  }, [
    activeWorld,
    activeWorldTitle,
    isActiveWorldComplete,
    isActiveWorldLocked,
    lang,
    mapReveal,
  ]);

  // Sliding 5-dot window around activeWorldIdx so pagination stays crisp for all 500 worlds
  const visibleDotIndices = useMemo(() => {
    const windowSize = 5;
    let start = Math.max(0, activeWorldIdx - 2);
    if (start + windowSize > TOTAL_WORLDS) {
      start = Math.max(0, TOTAL_WORLDS - windowSize);
    }
    return Array.from({ length: Math.min(windowSize, TOTAL_WORLDS) }, (_, k) => start + k);
  }, [activeWorldIdx]);

  // Filtered & paginated worlds for the 500 Structures Atlas Modal
  const atlasFilteredWorlds = useMemo(() => {
    if (atlasCategory === 'all') return ADVENTURE_WORLDS;
    return ADVENTURE_WORLDS.filter((w) => w.category === atlasCategory);
  }, [atlasCategory]);

  const atlasTotalPages = Math.max(
    1,
    Math.ceil(atlasFilteredWorlds.length / ATLAS_PAGE_SIZE)
  );
  const safeAtlasPage = Math.min(atlasTotalPages - 1, Math.max(0, atlasPage));
  const atlasPageSlice = useMemo(() => {
    const start = safeAtlasPage * ATLAS_PAGE_SIZE;
    return atlasFilteredWorlds.slice(start, start + ATLAS_PAGE_SIZE);
  }, [atlasFilteredWorlds, safeAtlasPage]);

  const gridVariantClass = `house-mosaic--${activeWorld.cols}x${activeWorld.rows}`;

  return (
    <main
      className="house-map"
      data-testid="aurelia-house-map"
      data-world-id={activeWorld.key}
      data-world-index={activeWorld.id}
    >
      <style>{HOUSE_MAP_STYLES}</style>

      {/* Full-Bleed Biome Sky Layer synced to active structure palette */}
      <div
        className="house-map__sky"
        data-map-palette={activeWorld.palette}
        aria-hidden="true"
      />

      {/* Clean Minimal Top Bar */}
      <header className="house-map__header">
        <button
          type="button"
          className="house-map__nav-btn"
          onClick={() => {
            soundEngine.playUiClick();
            onBack();
          }}
          aria-label={t(lang, 'back')}
        >
          <ChevronLeft size={24} strokeWidth={2.5} className="rtl-flip-icon" />
        </button>

        <h1 className="house-map__title">
          {t(lang, 'adventureTitle')}
        </h1>

        {onClaimChapterChest && readyChestCount > 0 ? (
          <button
            type="button"
            className="house-map__nav-btn"
            onClick={() => {
              soundEngine.playModalOpen();
              setChestsModalOpen(true);
            }}
            aria-label={t(lang, 'rewardChests')}
          >
            <Gift size={20} color="#ffd772" strokeWidth={2.3} />
            <span className="house-map__nav-dot" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            className="house-map__nav-btn"
            onClick={handleOpenAtlas}
            aria-label={t(lang, 'structuresAtlas', { count: TOTAL_WORLDS })}
            data-testid="aurelia-atlas-btn"
          >
            <LayoutGrid size={19} strokeWidth={2.2} />
          </button>
        )}
      </header>

      {/* Centerpiece World Trophy, World Switcher & Single Crisp Caption */}
      <section className="house-map__trophy-block">
        <div
          className={[
            'house-map__trophy-badge',
            isActiveWorldComplete
              ? 'house-map__trophy-badge--complete'
              : worldCompletedCount > 0
                ? 'house-map__trophy-badge--active'
                : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-hidden="true"
        >
          <Trophy size={26} strokeWidth={2.1} />
          {isActiveWorldComplete && (
            <span className="house-map__trophy-crown">
              <Check size={11} strokeWidth={3.2} />
            </span>
          )}
          <span className="house-map__trophy-count">
            {worldCompletedCount}/{LEVELS_PER_WORLD}
          </span>
        </div>

        <div className="house-map__world-nav">
          <button
            type="button"
            className="house-map__world-arrow"
            disabled={activeWorldIdx === 0}
            onClick={() => handleSelectWorld(activeWorldIdx - 1)}
            aria-label={t(lang, 'previousStructure')}
          >
            <ChevronLeft size={16} strokeWidth={2.6} className="rtl-flip-icon" />
          </button>

          <button
            type="button"
            className="house-map__world-pill"
            onClick={handleOpenAtlas}
            aria-label={t(lang, 'browseStructuresAria', {
              name: activeWorldTitle,
              id: activeWorld.id,
              total: TOTAL_WORLDS,
            })}
            data-testid="aurelia-world-pill"
          >
            {isActiveWorldLocked && <Lock size={12} strokeWidth={2.5} aria-hidden="true" />}
            {isActiveWorldComplete && (
              <Crown size={13} color="#ffd772" strokeWidth={2.4} aria-hidden="true" />
            )}
            <span className="house-map__world-pill-name">{activeWorldTitle}</span>
            <span className="house-map__world-pill-idx" dir="ltr">
              {activeWorld.id}/{TOTAL_WORLDS}
            </span>
          </button>

          <button
            type="button"
            className="house-map__world-arrow"
            disabled={activeWorldIdx === TOTAL_WORLDS - 1}
            onClick={() => handleSelectWorld(activeWorldIdx + 1)}
            aria-label={t(lang, 'nextStructure')}
          >
            <ChevronRight size={16} strokeWidth={2.6} className="rtl-flip-icon" />
          </button>
        </div>

        <p
          className={`house-map__caption ${mapReveal || isActiveWorldComplete ? 'house-map__caption--celebrate' : ''}`}
          role={mapReveal ? 'status' : undefined}
          data-testid={mapReveal ? 'aurelia-map-unlock-banner' : undefined}
        >
          {captionText}
        </p>
      </section>

      {/* 30-Brick Architectural Mosaic — Tap Any Unlocked Brick Directly to Play! */}
      <section
        className="house-map__stage"
        aria-label={`${activeWorldTitle} (${activeWorld.startLevel}-${activeWorld.endLevel})`}
        onTouchStart={handleStageTouchStart}
        onTouchEnd={handleStageTouchEnd}
      >
        <div
          key={activeWorld.key}
          dir="ltr"
          className={[
            'house-mosaic',
            gridVariantClass,
            isActiveWorldComplete ? 'house-mosaic--awakened' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          data-world-palette={activeWorld.palette}
          data-diorama={isActiveWorldComplete ? activeDiorama.type : undefined}
        >
          {activeBricks.map((brick) => {
            const progress = profile.levels[brick.levelId];
            const isUnlocked = brick.levelId <= profile.highestUnlockedLevel;
            const isCompleted = Boolean(progress?.completed);
            const isJustUnlocked =
              mapReveal?.unlockedLevelId === brick.levelId && isUnlocked;
            const isFrontier =
              (brick.levelId === frontierLevelId && !isCompleted) ||
              isJustUnlocked;
            const earnedStars = progress?.stars ?? 0;
            const isLitWindow =
              isActiveWorldComplete &&
              isCompleted &&
              isDioramaLitWindowMaterial(brick.material);
            const numSizeClass =
              brick.levelId >= 10000
                ? 'house-brick__num--widest'
                : brick.levelId >= 1000
                  ? 'house-brick__num--wider'
                  : brick.levelId >= 100
                    ? 'house-brick__num--wide'
                    : '';

            return (
              <button
                key={brick.levelId}
                ref={(node) => {
                  brickRefs.current[brick.levelId] = node;
                }}
                type="button"
                disabled={!isUnlocked}
                data-level-id={brick.levelId}
                data-just-unlocked={isJustUnlocked ? 'true' : undefined}
                aria-label={t(lang, 'levelNumber', { level: brick.levelId })}
                style={{
                  gridRow: brick.row + 1,
                  gridColumn: brick.col + 1,
                  ...(isLitWindow
                    ? ({ '--lit-delay': `${((brick.row * 3 + brick.col * 5) % 7) * 0.35}s` } as React.CSSProperties)
                    : {}),
                }}
                className={[
                  'house-brick',
                  `house-brick--${brick.material}`,
                  isCompleted
                    ? 'house-brick--built'
                    : isFrontier
                      ? 'house-brick--frontier'
                      : 'house-brick--uncompleted',
                  isLitWindow ? 'house-brick--lit-window' : '',
                  !isUnlocked ? 'house-brick--locked' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => handleBrickClick(brick.levelId, isUnlocked)}
              >
                {isFrontier && (
                  <Sparkles
                    size={10}
                    className="house-brick__spark"
                    aria-hidden="true"
                  />
                )}

                <span className={`house-brick__num ${numSizeClass}`}>
                  {brick.levelId}
                </span>

                {isCompleted && earnedStars > 0 && (
                  <span className="house-brick__stars" aria-hidden="true">
                    {[1, 2, 3].map((idx) => (
                      <Star
                        key={idx}
                        size={7}
                        fill={earnedStars >= idx ? '#fff4b8' : 'rgba(255,255,255,0.28)'}
                        color={earnedStars >= idx ? '#b86e00' : 'transparent'}
                        strokeWidth={1.6}
                      />
                    ))}
                  </span>
                )}
              </button>
            );
          })}

          {/* Feature #6 — Living Diorama Awakening Overlay when all 30/30 bricks are built */}
          {isActiveWorldComplete && (
            <div
              className="house-diorama"
              data-diorama={activeDiorama.type}
              data-testid="aurelia-world-diorama"
              aria-hidden="true"
            >
              {activeDiorama.type === 'hearth_home' && (
                <>
                  <span
                    className="house-diorama__smoke-puff house-diorama__smoke-puff--1"
                    style={{
                      left: `${activeDiorama.anchors.topAnchorXPercent}%`,
                      top: `${activeDiorama.anchors.topAnchorYPercent}%`,
                    }}
                  />
                  <span
                    className="house-diorama__smoke-puff house-diorama__smoke-puff--2"
                    style={{
                      left: `${activeDiorama.anchors.topAnchorXPercent}%`,
                      top: `${activeDiorama.anchors.topAnchorYPercent}%`,
                    }}
                  />
                  <span
                    className="house-diorama__smoke-puff house-diorama__smoke-puff--3"
                    style={{
                      left: `${activeDiorama.anchors.topAnchorXPercent}%`,
                      top: `${activeDiorama.anchors.topAnchorYPercent}%`,
                    }}
                  />
                </>
              )}

              {activeDiorama.type === 'beacon_beam' && (
                <div
                  className="house-diorama__beacon-wrap"
                  style={{
                    left: `${activeDiorama.anchors.topAnchorXPercent}%`,
                    top: `${activeDiorama.anchors.topAnchorYPercent}%`,
                  }}
                >
                  <span className="house-diorama__beacon-cone" />
                  <span className="house-diorama__beacon-orb" />
                </div>
              )}

              {activeDiorama.type === 'flowing_water' && (
                <div
                  className="house-diorama__water-band"
                  style={{ top: `${activeDiorama.anchors.waterBaseYPercent}%` }}
                >
                  <span className="house-diorama__water-wave" />
                  <span className="house-diorama__water-wave house-diorama__water-wave--2" />
                </div>
              )}

              {activeDiorama.type === 'royal_banners' && (
                <>
                  <span
                    className="house-diorama__flag house-diorama__flag--left"
                    style={{
                      left: `${activeDiorama.anchors.topAnchorXPercent}%`,
                      top: `${activeDiorama.anchors.topAnchorYPercent}%`,
                    }}
                  >
                    <span className="house-diorama__flag-pole" />
                    <span className="house-diorama__flag-cloth" />
                  </span>
                  <span
                    className="house-diorama__flag house-diorama__flag--right"
                    style={{
                      left: `${activeDiorama.anchors.secondaryAnchorXPercent}%`,
                      top: `${activeDiorama.anchors.secondaryAnchorYPercent}%`,
                    }}
                  >
                    <span className="house-diorama__flag-pole" />
                    <span className="house-diorama__flag-cloth" />
                  </span>
                </>
              )}

              {activeDiorama.type === 'city_lanterns' && (
                <>
                  {[
                    { left: '16%', top: '34%', delay: '0s' },
                    { left: '84%', top: '28%', delay: '0.9s' },
                    { left: '28%', top: '14%', delay: '1.8s' },
                    { left: '72%', top: '18%', delay: '2.6s' },
                  ].map((mote, i) => (
                    <span
                      key={i}
                      className="house-diorama__mote"
                      style={{ left: mote.left, top: mote.top, animationDelay: mote.delay }}
                    />
                  ))}
                </>
              )}
            </div>
          )}
        </div>

        {/* Sleek 5-Dot Sliding Window Indicator */}
        <div
          className="house-map__dots"
          role="tablist"
          aria-label={t(lang, 'adventureStructures')}
        >
          {visibleDotIndices.map((idx, pos) => {
            const world = ADVENTURE_WORLDS[idx];
            const isActive = idx === activeWorldIdx;
            const isDone = (worldCompletionMap.get(idx) ?? 0) >= LEVELS_PER_WORLD;
            const isEdge =
              (pos === 0 && idx > 0) ||
              (pos === visibleDotIndices.length - 1 && idx < TOTAL_WORLDS - 1);
            return (
              <button
                key={world.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`${world.id}. ${getWorldLocalizedName(world, lang)}`}
                className={[
                  'house-map__dot',
                  isActive ? 'house-map__dot--active' : '',
                  isDone ? 'house-map__dot--done' : '',
                  isEdge && !isActive ? 'house-map__dot--edge' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => handleSelectWorld(idx)}
              />
            );
          })}
        </div>
      </section>

      {/* Single Big Tactile Play Button */}
      <footer className="house-map__footer">
        <button
          type="button"
          className="house-map__play-btn"
          onClick={() => handleBrickClick(targetPlayLevelId, true)}
          data-testid="aurelia-house-play-cta"
        >
          <span>{t(lang, 'levelNumber', { level: targetPlayLevelId })}</span>
        </button>
      </footer>

      {/* 500 Structures Atlas Modal (Browse by Houses, Bridges, Castles, Apartments & Towers, Landmarks) */}
      {atlasOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          data-testid="aurelia-structures-atlas"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              soundEngine.playModalClose();
              setAtlasOpen(false);
            }
          }}
        >
          <div className="modal-card atlas-modal" onClick={(e) => e.stopPropagation()}>
            <div className="aurelia-modal-header" style={{ marginBottom: 2 }}>
              <div className="aurelia-modal-title-group">
                <span className="aurelia-modal-title-icon" aria-hidden="true">
                  <LayoutGrid size={18} />
                </span>
                <h2 className="aurelia-modal-title gold-text">
                  {t(lang, 'structuresAtlas', { count: TOTAL_WORLDS })}
                </h2>
              </div>
              <button
                type="button"
                className="aurelia-icon-btn"
                onClick={() => {
                  soundEngine.playModalClose();
                  setAtlasOpen(false);
                }}
                aria-label={t(lang, 'close')}
              >
                <X size={18} />
              </button>
            </div>

            {/* Category Filter Chips */}
            <div className="atlas-cats" role="tablist">
              {WORLD_CATEGORIES.map((cat) => {
                const isSelected = atlasCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`atlas-cat-chip ${isSelected ? 'atlas-cat-chip--active' : ''}`}
                    onClick={() => {
                      soundEngine.playTabSwitch();
                      setAtlasCategory(cat.id);
                      setAtlasPage(0);
                    }}
                  >
                    {getWorldCategoryLabel(cat.id, lang)}
                  </button>
                );
              })}
            </div>

            {/* Jump-to-Current & Fast Page Switcher */}
            <div className="atlas-toolbar">
              <button
                type="button"
                className="atlas-jump-btn"
                onClick={() => {
                  soundEngine.playUiClick();
                  setActiveWorldIdx(frontierWorldIdx);
                  setAtlasOpen(false);
                }}
              >
                <Compass size={13} />
                <span>
                  {t(lang, 'atlasCurrent', { index: frontierWorldIdx + 1 })}
                </span>
              </button>

              <div className="atlas-pager">
                <button
                  type="button"
                  className="atlas-page-btn"
                  disabled={safeAtlasPage === 0}
                  onClick={() => {
                    soundEngine.playUiClick();
                    setAtlasPage((p) => Math.max(0, p - 1));
                  }}
                  aria-label={t(lang, 'previousPage')}
                >
                  <ChevronLeft size={14} className="rtl-flip-icon" />
                </button>
                <span className="atlas-page-label" dir="ltr">
                  {safeAtlasPage + 1} / {atlasTotalPages}
                </span>
                <button
                  type="button"
                  className="atlas-page-btn"
                  disabled={safeAtlasPage >= atlasTotalPages - 1}
                  onClick={() => {
                    soundEngine.playUiClick();
                    setAtlasPage((p) => Math.min(atlasTotalPages - 1, p + 1));
                  }}
                  aria-label={t(lang, 'nextPage')}
                >
                  <ChevronRight size={14} className="rtl-flip-icon" />
                </button>
              </div>
            </div>

            {/* Paginated 3-Column Mini-Silhouette Grid */}
            <div className="atlas-grid">
              {atlasPageSlice.map((world) => {
                const wIdx = world.id - 1;
                const completed = worldCompletionMap.get(wIdx) ?? 0;
                const isDone = completed >= LEVELS_PER_WORLD;
                const isUnlocked = profile.highestUnlockedLevel >= world.startLevel;
                const isActive = wIdx === activeWorldIdx;
                const isFrontier = wIdx === frontierWorldIdx;

                return (
                  <button
                    key={world.id}
                    type="button"
                    className={[
                      'atlas-card',
                      isActive ? 'atlas-card--active' : '',
                      isFrontier ? 'atlas-card--frontier' : '',
                      isDone ? 'atlas-card--complete' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => {
                      soundEngine.playTabSwitch();
                      setActiveWorldIdx(wIdx);
                      setAtlasOpen(false);
                    }}
                  >
                    <div className="atlas-card__top">
                      <span>#{world.id}</span>
                      {isDone ? (
                        <Check size={11} color="#42e04a" strokeWidth={3} />
                      ) : !isUnlocked ? (
                        <Lock size={10} />
                      ) : (
                        <Sparkles size={10} color="#ffd772" />
                      )}
                    </div>

                    <WorldMiniSilhouette
                      world={world}
                      completedCount={completed}
                      isUnlocked={isUnlocked}
                    />

                    <span className="atlas-card__name">
                      {getWorldLocalizedName(world, lang)}
                    </span>

                    <span className="atlas-card__meta" dir="ltr">
                      {completed}/{LEVELS_PER_WORLD}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Optional Compact Star Chests Modal (only opened from top-right gift when rewards await) */}
      {chestsModalOpen && onClaimChapterChest && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              soundEngine.playModalClose();
              setChestsModalOpen(false);
            }
          }}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="aurelia-modal-header" style={{ marginBottom: 12 }}>
              <div className="aurelia-modal-title-group">
                <span className="aurelia-modal-title-icon" aria-hidden="true">
                  <Gift size={18} />
                </span>
                <h2 className="aurelia-modal-title gold-text">
                  {t(lang, 'rewardChests')}
                </h2>
              </div>
              <button
                type="button"
                className="aurelia-icon-btn"
                onClick={() => {
                  soundEngine.playModalClose();
                  setChestsModalOpen(false);
                }}
                aria-label={t(lang, 'close')}
              >
                <X size={18} />
              </button>
            </div>

            <div className="map-chests-row" style={{ flexDirection: 'column', gap: 8 }}>
              {chestList
                .filter((item) => item.isReady || item.isClaimed)
                .map(({ chest, isClaimed, isReady }) => (
                  <button
                    key={chest.id}
                    type="button"
                    disabled={!isReady}
                    className={[
                      'map-chest-pill',
                      'map-chest-card',
                      isReady ? 'map-chest-pill--ready' : '',
                      isClaimed ? 'map-chest-pill--claimed' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={(e) =>
                      handleClaimChest(chest.id, chest.gold, chest.boosters, e)
                    }
                  >
                    <div
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        {isClaimed ? (
                          <Check size={14} />
                        ) : (
                          <Gift size={14} color="var(--gold-primary)" />
                        )}
                        <span>
                          {chest.requiredStars}★ {t(lang, `chest_${chest.id}`)}
                        </span>
                      </span>
                      <span style={{ color: 'var(--gold-bright)', fontWeight: 700 }} dir="ltr">
                        +{chest.gold}
                      </span>
                    </div>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default LevelMapScreen;
