import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  Gift,
  Lock,
  Sparkles,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { CHAPTERS, CHAPTER_CHEST_REWARDS } from '../data/chapters';
import { t } from '../data/i18n';
import { LEVELS, TOTAL_LEVELS } from '../data/levels';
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

type WorldId = 'house' | 'lighthouse' | 'castle' | 'chateau';

type BrickMaterial =
  | 'garden'
  | 'stone'
  | 'porch'
  | 'wall'
  | 'door'
  | 'window'
  | 'roof'
  | 'peak'
  | 'ocean'
  | 'cliff'
  | 'stripe_white'
  | 'stripe_red'
  | 'lighthouse_door'
  | 'beam'
  | 'lantern'
  | 'lighthouse_peak'
  | 'castle_stone'
  | 'parapet'
  | 'banner'
  | 'banner_gold'
  | 'marble'
  | 'chateau_door'
  | 'chateau_window'
  | 'chateau_roof'
  | 'chateau_dome'
  | 'chateau_peak';

interface MosaicBrickSpec {
  levelId: number;
  row: number;
  col: number;
  material: BrickMaterial;
}

interface AdventureWorldSpec {
  id: WorldId;
  titleTr: string;
  titleEn: string;
  captionTr: string;
  captionEn: string;
  cols: number;
  rows: number;
  startLevel: number;
  endLevel: number;
  bricks: MosaicBrickSpec[];
}

/**
 * 4 Handcrafted Architectural 30-Brick Mosaic Worlds (120 Levels Total):
 * - World 1 (1–30):   Cozy House (6×7)
 * - World 2 (31–60):  Lighthouse (6×8)
 * - World 3 (61–90):  Fortress Castle (7×6)
 * - World 4 (91–120): Royal Chateau (7×6)
 */
const ADVENTURE_WORLDS: AdventureWorldSpec[] = [
  {
    id: 'house',
    titleTr: 'Şirin Ev',
    titleEn: 'Cozy House',
    captionTr: 'Evi tamamla ve kupayı kazan',
    captionEn: 'Build the house and win the trophy',
    cols: 6,
    rows: 7,
    startLevel: 1,
    endLevel: 30,
    bricks: [
      // Row 0: Roof Crown Peak (2 bricks -> L29, L30)
      { levelId: 29, row: 0, col: 2, material: 'peak' },
      { levelId: 30, row: 0, col: 3, material: 'peak' },

      // Row 1: Upper Roof (4 bricks -> L25..L28)
      { levelId: 25, row: 1, col: 1, material: 'roof' },
      { levelId: 26, row: 1, col: 2, material: 'roof' },
      { levelId: 27, row: 1, col: 3, material: 'roof' },
      { levelId: 28, row: 1, col: 4, material: 'roof' },

      // Row 2: Wide Overhanging Roof Eaves (6 bricks -> L19..L24)
      { levelId: 19, row: 2, col: 0, material: 'roof' },
      { levelId: 20, row: 2, col: 1, material: 'roof' },
      { levelId: 21, row: 2, col: 2, material: 'roof' },
      { levelId: 22, row: 2, col: 3, material: 'roof' },
      { levelId: 23, row: 2, col: 4, material: 'roof' },
      { levelId: 24, row: 2, col: 5, material: 'roof' },

      // Row 3: Upper Wall & Sunlit Sky Windows (4 bricks -> L15..L18)
      { levelId: 15, row: 3, col: 1, material: 'wall' },
      { levelId: 16, row: 3, col: 2, material: 'window' },
      { levelId: 17, row: 3, col: 3, material: 'window' },
      { levelId: 18, row: 3, col: 4, material: 'wall' },

      // Row 4: Mid Wall & Cozy Door Arch (4 bricks -> L11..L14)
      { levelId: 11, row: 4, col: 1, material: 'wall' },
      { levelId: 12, row: 4, col: 2, material: 'door' },
      { levelId: 13, row: 4, col: 3, material: 'door' },
      { levelId: 14, row: 4, col: 4, material: 'wall' },

      // Row 5: Ground Wall & Cozy Front Door (4 bricks -> L7..L10)
      { levelId: 7, row: 5, col: 1, material: 'wall' },
      { levelId: 8, row: 5, col: 2, material: 'door' },
      { levelId: 9, row: 5, col: 3, material: 'door' },
      { levelId: 10, row: 5, col: 4, material: 'wall' },

      // Row 6: Lush Meadow Garden & Stone Porch Foundation (6 bricks -> L1..L6)
      { levelId: 1, row: 6, col: 0, material: 'garden' },
      { levelId: 2, row: 6, col: 1, material: 'stone' },
      { levelId: 3, row: 6, col: 2, material: 'porch' },
      { levelId: 4, row: 6, col: 3, material: 'porch' },
      { levelId: 5, row: 6, col: 4, material: 'stone' },
      { levelId: 6, row: 6, col: 5, material: 'garden' },
    ],
  },
  {
    id: 'lighthouse',
    titleTr: 'Deniz Feneri',
    titleEn: 'Lighthouse',
    captionTr: 'Deniz fenerini tamamla ve kupayı kazan',
    captionEn: 'Build the lighthouse and win the trophy',
    cols: 6,
    rows: 8,
    startLevel: 31,
    endLevel: 60,
    bricks: [
      // Row 0: Crimson-Gold Lantern Dome (2 bricks -> L59, L60)
      { levelId: 59, row: 0, col: 2, material: 'lighthouse_peak' },
      { levelId: 60, row: 0, col: 3, material: 'lighthouse_peak' },

      // Row 1: Radiant Light Beams & Lantern Glass (4 bricks -> L55..L58)
      { levelId: 55, row: 1, col: 1, material: 'beam' },
      { levelId: 56, row: 1, col: 2, material: 'lantern' },
      { levelId: 57, row: 1, col: 3, material: 'lantern' },
      { levelId: 58, row: 1, col: 4, material: 'beam' },

      // Row 2: Upper Red Stripe (2 bricks -> L53, L54)
      { levelId: 53, row: 2, col: 2, material: 'stripe_red' },
      { levelId: 54, row: 2, col: 3, material: 'stripe_red' },

      // Row 3: Upper Ivory Stripe (2 bricks -> L51, L52)
      { levelId: 51, row: 3, col: 2, material: 'stripe_white' },
      { levelId: 52, row: 3, col: 3, material: 'stripe_white' },

      // Row 4: Mid Red Tower Band (4 bricks -> L47..L50)
      { levelId: 47, row: 4, col: 1, material: 'stripe_red' },
      { levelId: 48, row: 4, col: 2, material: 'stripe_red' },
      { levelId: 49, row: 4, col: 3, material: 'stripe_red' },
      { levelId: 50, row: 4, col: 4, material: 'stripe_red' },

      // Row 5: Ivory Base & Harbor Doors (4 bricks -> L43..L46)
      { levelId: 43, row: 5, col: 1, material: 'stripe_white' },
      { levelId: 44, row: 5, col: 2, material: 'lighthouse_door' },
      { levelId: 45, row: 5, col: 3, material: 'lighthouse_door' },
      { levelId: 46, row: 5, col: 4, material: 'stripe_white' },

      // Row 6: Coastal Cliff & Meadow Grass (6 bricks -> L37..L42)
      { levelId: 37, row: 6, col: 0, material: 'garden' },
      { levelId: 38, row: 6, col: 1, material: 'cliff' },
      { levelId: 39, row: 6, col: 2, material: 'cliff' },
      { levelId: 40, row: 6, col: 3, material: 'cliff' },
      { levelId: 41, row: 6, col: 4, material: 'cliff' },
      { levelId: 42, row: 6, col: 5, material: 'garden' },

      // Row 7: Deep Matte Ocean Waves (6 bricks -> L31..L36)
      { levelId: 31, row: 7, col: 0, material: 'ocean' },
      { levelId: 32, row: 7, col: 1, material: 'ocean' },
      { levelId: 33, row: 7, col: 2, material: 'ocean' },
      { levelId: 34, row: 7, col: 3, material: 'ocean' },
      { levelId: 35, row: 7, col: 4, material: 'ocean' },
      { levelId: 36, row: 7, col: 5, material: 'ocean' },
    ],
  },
  {
    id: 'castle',
    titleTr: 'Kale',
    titleEn: 'Fortress Castle',
    captionTr: 'Kaleyi tamamla ve kupayı kazan',
    captionEn: 'Build the castle and win the trophy',
    cols: 7,
    rows: 6,
    startLevel: 61,
    endLevel: 90,
    bricks: [
      // Row 0: Royal Crimson & Gold Turret Banners (3 bricks -> L88..L90)
      { levelId: 88, row: 0, col: 0, material: 'banner' },
      { levelId: 89, row: 0, col: 3, material: 'banner_gold' },
      { levelId: 90, row: 0, col: 6, material: 'banner' },

      // Row 1: Left Turret, Central Keep, Right Turret (5 bricks -> L83..L87)
      { levelId: 83, row: 1, col: 0, material: 'castle_stone' },
      { levelId: 84, row: 1, col: 1, material: 'castle_stone' },
      { levelId: 85, row: 1, col: 3, material: 'castle_stone' },
      { levelId: 86, row: 1, col: 5, material: 'castle_stone' },
      { levelId: 87, row: 1, col: 6, material: 'castle_stone' },

      // Row 2: Wide Sculpted Limestone Parapet (7 bricks -> L76..L82)
      { levelId: 76, row: 2, col: 0, material: 'parapet' },
      { levelId: 77, row: 2, col: 1, material: 'parapet' },
      { levelId: 78, row: 2, col: 2, material: 'parapet' },
      { levelId: 79, row: 2, col: 3, material: 'parapet' },
      { levelId: 80, row: 2, col: 4, material: 'parapet' },
      { levelId: 81, row: 2, col: 5, material: 'parapet' },
      { levelId: 82, row: 2, col: 6, material: 'parapet' },

      // Row 3: Upper Keep Wall & Glowing Window (5 bricks -> L71..L75)
      { levelId: 71, row: 3, col: 1, material: 'castle_stone' },
      { levelId: 72, row: 3, col: 2, material: 'castle_stone' },
      { levelId: 73, row: 3, col: 3, material: 'window' },
      { levelId: 74, row: 3, col: 4, material: 'castle_stone' },
      { levelId: 75, row: 3, col: 5, material: 'castle_stone' },

      // Row 4: Arched Iron-Oak Gate Top (5 bricks -> L66..L70)
      { levelId: 66, row: 4, col: 1, material: 'castle_stone' },
      { levelId: 67, row: 4, col: 2, material: 'castle_stone' },
      { levelId: 68, row: 4, col: 3, material: 'door' },
      { levelId: 69, row: 4, col: 4, material: 'castle_stone' },
      { levelId: 70, row: 4, col: 5, material: 'castle_stone' },

      // Row 5: Fortress Granite Base & Drawbridge Gate (5 bricks -> L61..L65)
      { levelId: 61, row: 5, col: 1, material: 'castle_stone' },
      { levelId: 62, row: 5, col: 2, material: 'castle_stone' },
      { levelId: 63, row: 5, col: 3, material: 'door' },
      { levelId: 64, row: 5, col: 4, material: 'castle_stone' },
      { levelId: 65, row: 5, col: 5, material: 'castle_stone' },
    ],
  },
  {
    id: 'chateau',
    titleTr: 'Kraliyet Şatosu',
    titleEn: 'Royal Chateau',
    captionTr: 'Şatoyu tamamla ve kupayı kazan',
    captionEn: 'Build the chateau and win the trophy',
    cols: 7,
    rows: 6,
    startLevel: 91,
    endLevel: 120,
    bricks: [
      // Row 0: Sovereign Golden Spire Crown (1 brick -> L120)
      { levelId: 120, row: 0, col: 3, material: 'chateau_peak' },

      // Row 1: Royal Azure-Indigo Palace Dome (3 bricks -> L117..L119)
      { levelId: 117, row: 1, col: 2, material: 'chateau_dome' },
      { levelId: 118, row: 1, col: 3, material: 'chateau_dome' },
      { levelId: 119, row: 1, col: 4, material: 'chateau_dome' },

      // Row 2: Fairy-Tale Plum-Sapphire Spires & Roofline (5 bricks -> L112..L116)
      { levelId: 112, row: 2, col: 0, material: 'chateau_roof' },
      { levelId: 113, row: 2, col: 2, material: 'chateau_roof' },
      { levelId: 114, row: 2, col: 3, material: 'chateau_roof' },
      { levelId: 115, row: 2, col: 4, material: 'chateau_roof' },
      { levelId: 116, row: 2, col: 6, material: 'chateau_roof' },

      // Row 3: Palace Marble & Sunlit Palace Windows (7 bricks -> L105..L111)
      { levelId: 105, row: 3, col: 0, material: 'marble' },
      { levelId: 106, row: 3, col: 1, material: 'chateau_window' },
      { levelId: 107, row: 3, col: 2, material: 'marble' },
      { levelId: 108, row: 3, col: 3, material: 'chateau_window' },
      { levelId: 109, row: 3, col: 4, material: 'marble' },
      { levelId: 110, row: 3, col: 5, material: 'chateau_window' },
      { levelId: 111, row: 3, col: 6, material: 'marble' },

      // Row 4: Palace Marble & Rose-Gold Grand Portal (7 bricks -> L98..L104)
      { levelId: 98, row: 4, col: 0, material: 'marble' },
      { levelId: 99, row: 4, col: 1, material: 'marble' },
      { levelId: 100, row: 4, col: 2, material: 'marble' },
      { levelId: 101, row: 4, col: 3, material: 'chateau_door' },
      { levelId: 102, row: 4, col: 4, material: 'marble' },
      { levelId: 103, row: 4, col: 5, material: 'marble' },
      { levelId: 104, row: 4, col: 6, material: 'marble' },

      // Row 5: Royal Hedges, Marble Terrace & Golden Steps (7 bricks -> L91..L97)
      { levelId: 91, row: 5, col: 0, material: 'garden' },
      { levelId: 92, row: 5, col: 1, material: 'marble' },
      { levelId: 93, row: 5, col: 2, material: 'marble' },
      { levelId: 94, row: 5, col: 3, material: 'porch' },
      { levelId: 95, row: 5, col: 4, material: 'marble' },
      { levelId: 96, row: 5, col: 5, material: 'marble' },
      { levelId: 97, row: 5, col: 6, material: 'garden' },
    ],
  },
];

function getWorldIndexForLevel(levelId: number): number {
  return Math.min(
    ADVENTURE_WORLDS.length - 1,
    Math.max(0, Math.floor((levelId - 1) / 30))
  );
}

const HOUSE_MAP_STYLES = `
@keyframes aureliaHouseBrickPulse {
  0%, 100% {
    transform: scale(1);
    box-shadow:
      0 0 0 2.5px #ffffff,
      0 0 0 5px rgba(28, 196, 128, 0.72),
      0 8px 18px rgba(20, 140, 92, 0.34);
  }
  50% {
    transform: scale(1.065);
    box-shadow:
      0 0 0 3px #ffffff,
      0 0 0 8px rgba(28, 196, 128, 0.22),
      0 12px 24px rgba(20, 140, 92, 0.44);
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
}

.house-map__world-arrow {
  width: 28px;
  height: 28px;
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
  min-width: 152px;
  padding: 4px 13px;
  border-radius: 999px;
  background: rgba(20, 16, 30, 0.34);
  border: 1px solid rgba(255, 255, 255, 0.22);
  font-family: var(--font-display);
  font-size: 0.84rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: #fffaf2;
  box-shadow: 0 4px 12px rgba(14, 10, 24, 0.2);
}

.house-map__caption {
  margin: 0;
  max-width: 300px;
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

/* 4 Crisp World Pagination Dots */
.house-map__dots {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 2px 6px;
}

.house-map__dot {
  width: 8px;
  height: 8px;
  padding: 0;
  border-radius: 999px;
  background: rgba(255, 250, 242, 0.32);
  border: 1px solid rgba(255, 255, 255, 0.16);
  transition: width 180ms ease, background-color 180ms ease, transform 140ms ease;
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
  color: rgba(255, 255, 255, 0.62);
  text-shadow: 0 1px 2px rgba(14, 16, 22, 0.32);
  font-size: 0.8rem;
}

.house-brick--uncompleted .house-brick__num--wide {
  font-size: 0.7rem;
}

/* Active Next-To-Play Frontier Brick (silver-grey until completed, with emerald-white beacon!) */
.house-brick--frontier {
  z-index: 4;
  background: linear-gradient(155deg, #a1a8b5 0%, #808794 100%);
  animation: aureliaHouseBrickPulse 1.75s ease-in-out infinite;
}

/* Completed Bricks — World 1: Cozy House */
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

/* Completed Bricks — World 2: Lighthouse */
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

/* Completed Bricks — World 3: Fortress Castle */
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

/* Completed Bricks — World 4: Royal Chateau */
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

.house-brick--built.house-brick--wall .house-brick__num,
.house-brick--built.house-brick--stripe_white .house-brick__num,
.house-brick--built.house-brick--marble .house-brick__num,
.house-brick--built.house-brick--lantern .house-brick__num,
.house-brick--built.house-brick--beam .house-brick__num {
  color: #4a2f0e;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.65);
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
  const brickRefs = useRef<Partial<Record<number, HTMLButtonElement | null>>>({});
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const maxCampaignLevels = Math.max(TOTAL_LEVELS, 120);
  const frontierLevelId = Math.min(
    maxCampaignLevels,
    Math.max(1, profile.highestUnlockedLevel)
  );

  const [activeWorldIdx, setActiveWorldIdx] = useState<number>(() =>
    getWorldIndexForLevel(mapReveal?.unlockedLevelId ?? frontierLevelId)
  );

  // Sync viewed world when a newly unlocked level arrives (including crossing 30→31, 60→61, 90→91)
  useEffect(() => {
    if (!mapReveal) return;
    const focusLevelId = mapReveal.unlockedLevelId ?? mapReveal.completedLevelId;
    setActiveWorldIdx(getWorldIndexForLevel(focusLevelId));
  }, [mapReveal]);

  const activeWorld = ADVENTURE_WORLDS[activeWorldIdx] ?? ADVENTURE_WORLDS[0];

  // Completed count per world (used for Trophy badge + completion dots)
  const worldCompletionCounts = useMemo(() => {
    return ADVENTURE_WORLDS.map((world) => {
      let count = 0;
      for (const brick of world.bricks) {
        if (profile.levels[brick.levelId]?.completed) count += 1;
      }
      return count;
    });
  }, [profile.levels]);

  const worldCompletedCount = worldCompletionCounts[activeWorldIdx] ?? 0;
  const isActiveWorldComplete = worldCompletedCount >= activeWorld.bricks.length;
  const isActiveWorldLocked = profile.highestUnlockedLevel < activeWorld.startLevel;

  const claimedChests = profile.claimedChapterChests ?? [];

  // Compute ready chapter chests quietly so a tiny gift icon appears only when rewards await
  const chestList = useMemo(() => {
    return CHAPTERS.flatMap((chapter) => {
      let stars = 0;
      for (const lvl of LEVELS) {
        if (lvl.chapterId === chapter.id) {
          stars += profile.levels[lvl.id]?.stars ?? 0;
        }
      }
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
      soundEngine.playUnlock();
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
    const clamped = Math.min(ADVENTURE_WORLDS.length - 1, Math.max(0, nextIdx));
    if (clamped === activeWorldIdx) return;
    soundEngine.playTabSwitch();
    setActiveWorldIdx(clamped);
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
      if (dx < 0 && activeWorldIdx < ADVENTURE_WORLDS.length - 1) {
        handleSelectWorld(activeWorldIdx + 1);
      } else if (dx > 0 && activeWorldIdx > 0) {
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

  // Bottom green CTA always stays 1-tap playable:
  // launches active world's frontier if unlocked, else launches the player's active global frontier!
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

  const activeWorldTitle = lang === 'tr' ? activeWorld.titleTr : activeWorld.titleEn;

  const captionText = useMemo(() => {
    if (mapReveal) {
      if (mapReveal.unlockedLevelId) {
        const crossedWorld =
          getWorldIndexForLevel(mapReveal.unlockedLevelId) !==
          getWorldIndexForLevel(mapReveal.completedLevelId);
        if (crossedWorld) {
          const unlockedWorld =
            ADVENTURE_WORLDS[getWorldIndexForLevel(mapReveal.unlockedLevelId)] ?? activeWorld;
          const worldName = lang === 'tr' ? unlockedWorld.titleTr : unlockedWorld.titleEn;
          return lang === 'tr'
            ? `Yeni Dünya: ${worldName}! Bölüm ${mapReveal.unlockedLevelId} tuğlasına dokun`
            : `New World: ${worldName}! Tap Brick ${mapReveal.unlockedLevelId}`;
        }
        return lang === 'tr'
          ? `Bölüm ${mapReveal.completedLevelId} tamam! Yeni Bölüm ${mapReveal.unlockedLevelId} tuğlasına dokun`
          : `Level ${mapReveal.completedLevelId} cleared! Tap Brick ${mapReveal.unlockedLevelId} to play`;
      }
      return lang === 'tr'
        ? 'Muhteşem! 4 dünyanın tüm 120 tuğlasını tamamladın!'
        : 'Legendary! You built all 120 bricks across 4 worlds!';
    }

    if (isActiveWorldLocked) {
      return lang === 'tr'
        ? `Bölüm ${activeWorld.startLevel}'de açılır`
        : `Unlocks at Level ${activeWorld.startLevel}`;
    }

    if (isActiveWorldComplete) {
      return lang === 'tr'
        ? `Harika! ${activeWorld.titleTr} tamamlandı!`
        : `Amazing! ${activeWorld.titleEn} completed!`;
    }

    return lang === 'tr' ? activeWorld.captionTr : activeWorld.captionEn;
  }, [
    activeWorld,
    isActiveWorldComplete,
    isActiveWorldLocked,
    lang,
    mapReveal,
  ]);

  const gridVariantClass = `house-mosaic--${activeWorld.cols}x${activeWorld.rows}`;

  return (
    <main
      className="house-map"
      data-testid="aurelia-house-map"
      data-world-id={activeWorld.id}
    >
      <style>{HOUSE_MAP_STYLES}</style>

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
          <ChevronLeft size={24} strokeWidth={2.5} />
        </button>

        <h1 className="house-map__title">
          {lang === 'tr' ? 'Macera' : 'Adventure'}
        </h1>

        {onClaimChapterChest && readyChestCount > 0 ? (
          <button
            type="button"
            className="house-map__nav-btn"
            onClick={() => {
              soundEngine.playModalOpen();
              setChestsModalOpen(true);
            }}
            aria-label={lang === 'tr' ? 'Ödül Sandıkları' : 'Reward Chests'}
          >
            <Gift size={20} color="#ffd772" strokeWidth={2.3} />
            <span className="house-map__nav-dot" aria-hidden="true" />
          </button>
        ) : (
          <span aria-hidden="true" />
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
            {worldCompletedCount}/30
          </span>
        </div>

        <div className="house-map__world-nav">
          <button
            type="button"
            className="house-map__world-arrow"
            disabled={activeWorldIdx === 0}
            onClick={() => handleSelectWorld(activeWorldIdx - 1)}
            aria-label={lang === 'tr' ? 'Önceki Dünya' : 'Previous World'}
          >
            <ChevronLeft size={16} strokeWidth={2.6} />
          </button>

          <span className="house-map__world-pill">
            {isActiveWorldLocked && <Lock size={12} strokeWidth={2.5} aria-hidden="true" />}
            {isActiveWorldComplete && <Crown size={13} color="#ffd772" strokeWidth={2.4} aria-hidden="true" />}
            <span>{activeWorldTitle}</span>
          </span>

          <button
            type="button"
            className="house-map__world-arrow"
            disabled={activeWorldIdx === ADVENTURE_WORLDS.length - 1}
            onClick={() => handleSelectWorld(activeWorldIdx + 1)}
            aria-label={lang === 'tr' ? 'Sonraki Dünya' : 'Next World'}
          >
            <ChevronRight size={16} strokeWidth={2.6} />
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
        <div key={activeWorld.id} className={`house-mosaic ${gridVariantClass}`}>
          {activeWorld.bricks.map((brick) => {
            const progress = profile.levels[brick.levelId];
            const isUnlocked = brick.levelId <= profile.highestUnlockedLevel;
            const isCompleted = Boolean(progress?.completed);
            const isJustUnlocked =
              mapReveal?.unlockedLevelId === brick.levelId && isUnlocked;
            const isFrontier =
              (brick.levelId === frontierLevelId && !isCompleted) ||
              isJustUnlocked;
            const earnedStars = progress?.stars ?? 0;
            const isWideNum = brick.levelId >= 100;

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
                }}
                className={[
                  'house-brick',
                  `house-brick--${brick.material}`,
                  isCompleted
                    ? 'house-brick--built'
                    : isFrontier
                      ? 'house-brick--frontier'
                      : 'house-brick--uncompleted',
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

                <span
                  className={`house-brick__num ${isWideNum ? 'house-brick__num--wide' : ''}`}
                >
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
        </div>

        {/* 4 Tiny World Dots */}
        <div
          className="house-map__dots"
          role="tablist"
          aria-label={lang === 'tr' ? 'Macera Dünyaları' : 'Adventure Worlds'}
        >
          {ADVENTURE_WORLDS.map((world, idx) => {
            const isActive = idx === activeWorldIdx;
            const isDone = (worldCompletionCounts[idx] ?? 0) >= world.bricks.length;
            return (
              <button
                key={world.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={lang === 'tr' ? world.titleTr : world.titleEn}
                className={[
                  'house-map__dot',
                  isActive ? 'house-map__dot--active' : '',
                  isDone ? 'house-map__dot--done' : '',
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
          <span>
            {lang === 'tr'
              ? `Bölüm ${targetPlayLevelId}`
              : `Level ${targetPlayLevelId}`}
          </span>
        </button>
      </footer>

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
                  {lang === 'tr' ? 'Ödül Sandıkları' : 'Reward Chests'}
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
                        {isClaimed ? <Check size={14} /> : <Gift size={14} color="var(--gold-primary)" />}
                        <span>
                          {chest.requiredStars}★{' '}
                          {lang === 'tr' ? chest.titleTr : chest.titleEn}
                        </span>
                      </span>
                      <span className="font-mono" style={{ fontWeight: 800 }}>
                        {isClaimed ? t(lang, 'claimed') : `+${chest.gold}`}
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
