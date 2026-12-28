import type {
  BlockColor,
  BoardGrid,
  GameMode,
  GemType,
  LevelConfig,
  LevelGoal,
  PieceCategory,
  PieceCellOffset,
  PieceShapeId,
  PieceTemplate,
  SpecialTileType,
  StarterPieceSpec,
  TrayPiece,
} from '../types/game';
import {
  ALL_GEMS,
  ALL_SPECIAL_TILES,
  GEM_CATALOG,
  pickContrastingBlockColor,
} from './gemCatalog';
import {
  EXPERT_TEMPLATES,
  GRAND_TEMPLATES,
  MINI_TEMPLATES,
  PIECE_BY_ID,
  TETROMINO_TEMPLATES,
  getPieceTemplate,
} from './pieceLibrary';

export type FlowDdaMode = 'rescue' | 'combo' | 'neutral';

export interface SpawnOptions {
  dealIndex: number;
  goals?: LevelGoal[];
  gemSpawnWeights?: Partial<Record<GemType, number>>;
  colorSpawnWeights?: Partial<Record<BlockColor, number>>; // target block colors for color & hybrid levels
  boardPurgeColor?: BlockColor; // when set, tray pieces strictly exclude this relic color & spawn in contrasting bright tones
  gemSpawnChance?: number; // default 0.72 so players regularly see diamonds & gold on bottom blocks
  tetrominoWeight?: number; // default 0.72 so Tetris blocks dominate
  allowGrandPieces?: boolean;
  allowExpertPieces?: boolean; // default false; unlocks U5, Z5, T5, L5, DIAG2
  specialSpawnChance?: number; // default 0; e.g. 0.08–0.14 in Endless/Blitz/Subgrid/higher chapters
  allowCuteBombSpecial?: boolean; // default true; disabled in campaign levels so every level strictly has 1 board bomb
  streak?: number; // hot streaks (>= 3) boost gem spawn chance & Diamond/Gold treasure weights
  previousShapeIds?: PieceShapeId[]; // shapes from immediately preceding deal (0.35x weight penalty)
  maxDealDifficulty?: number; // optional custom fairness cap (default 10; 6–9 on early levels for breezy play)
  openingFairDeals?: number; // optional number of opening deals guaranteeing >= 2 fitting pieces (default 2)
  friendlyAssist?: boolean; // World 1 (Şirin Ev) zero-lockout guarantee: all-3 fit, sequential solvability & line-clear assist
  /** Feature #7 — Invisible DDA Flow Engine inputs (zero UI clutter) */
  consecutiveFails?: number; // >= 2 triggers silent precision-fit rescue assist
  movesWithoutClear?: number; // mid-run dry spell tracker for soft rescue pacing
  enableSilentFlowDda?: boolean; // enables combo-catalyst & rescue flow balancing (disabled on seeded Daily)
  rng?: () => number; // optional seeded RNG for deterministic tests / Daily Challenge
}

export interface SpawnDealResult {
  pieces: TrayPiece[];
  isRescueDeal: boolean;
  dealDifficulty: number;
  flowDdaMode?: FlowDdaMode;
}

export interface ModeSpawnParams {
  mode: GameMode;
  dealIndex: number;
  score?: number;
  streak?: number;
  level?: LevelConfig | null;
  goals?: LevelGoal[];
  dailyDateKey?: string | null;
  previousShapeIds?: PieceShapeId[];
  consecutiveFails?: number;
  movesWithoutClear?: number;
}

const DEFAULT_GEM_SPAWN_CHANCE = 0.72;
const DEFAULT_TETROMINO_WEIGHT = 0.72;
const UNMET_GOAL_GEM_BOOST = 2.5;
const HOT_STREAK_THRESHOLD = 3;
const HOT_STREAK_GEM_CHANCE_BOOST = 0.15;
const HOT_STREAK_GEM_CHANCE_CAP = 0.95;
const HOT_STREAK_TREASURE_WEIGHT_BOOST = 1.35;
const CRAMPED_BOARD_EMPTY_THRESHOLD = 12;
const MIN_SCULPTED_CRAMPED_THRESHOLD = 5;
const TIGHT_SCULPTED_PLAYABLE_LIMIT = 36;
const TIGHT_SCULPTED_TETROMINO_REDUCTION = 0.12;
const TENSE_BOARD_OCCUPANCY_THRESHOLD = 0.65;
const TENSE_MINI_RESCUE_BOOST = 0.18;
const MAX_NORMAL_DEAL_DIFFICULTY = 10;
const MAX_TENSE_DEAL_DIFFICULTY = 9;
const OPENING_FAIR_DEAL_MAX_INDEX = 2;
const SAME_DEAL_REPEAT_WEIGHT_FACTOR = 0.35;
const PREVIOUS_DEAL_REPEAT_WEIGHT_FACTOR = 0.35;
const MEDIUM_HARVEST_REMAINING_THRESHOLD = 10;
const HIGH_HARVEST_REMAINING_THRESHOLD = 25;
const FULL_DOMINO_HARVEST_THRESHOLD = 35;
const HYBRID_TARGET_COLOR_SPAWN_RATE = 0.9;
const SAME_TRAY_COLOR_REPEAT_DAMPING = 0.55;
const TRAY_SIZE = 3;

const ALL_BLOCK_COLORS: ReadonlyArray<BlockColor> = [
  'amber',
  'crimson',
  'emerald',
  'sapphire',
  'amethyst',
  'cyan',
  'rose',
  'obsidian',
];

const SPECIAL_TILE_WEIGHTS: Record<SpecialTileType, number> = {
  multiplier2x: 0.3,
  row_blast: 0.22,
  col_blast: 0.22,
  prism: 0.12,
  cute_bomb: 0.14,
};

/**
 * Deterministic 32-bit unsigned FNV-1a + fmix32 string hash for calendar/daily seeds.
 */
export function hashSeedString(seed: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;
  return hash >>> 0;
}

/**
 * Deterministic Mulberry32 PRNG seeded by a string (e.g. '2026-12-24'),
 * returning uniform floats in [0, 1) so Daily Challenge deals are identical worldwide.
 */
export function createSeededRng(seed: string): () => number {
  let state = hashSeedString(seed);
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

function nextUnit(rng: () => number): number {
  const raw = rng();
  if (!Number.isFinite(raw)) return 0;
  if (raw <= 0) return 0;
  if (raw >= 1) return 0.999999999;
  return raw;
}

function weightedPick<T>(
  items: ReadonlyArray<T>,
  getWeight: (item: T) => number,
  rng: () => number
): T {
  let totalWeight = 0;
  let lastPositiveIndex = -1;
  const weights: number[] = new Array(items.length);

  for (let i = 0; i < items.length; i++) {
    const w = Math.max(0, getWeight(items[i]));
    weights[i] = w;
    totalWeight += w;
    if (w > 0) {
      lastPositiveIndex = i;
    }
  }

  if (totalWeight <= 0 || lastPositiveIndex === -1) {
    const fallbackIndex = Math.floor(nextUnit(rng) * items.length);
    return items[fallbackIndex];
  }

  let threshold = nextUnit(rng) * totalWeight;
  for (let i = 0; i < items.length; i++) {
    if (weights[i] <= 0) continue;
    threshold -= weights[i];
    if (threshold < 0) {
      return items[i];
    }
  }

  return items[lastPositiveIndex];
}

export interface PlayableBoardStats {
  totalPlayable: number;
  emptyCells: number;
  filledCells: number;
  blockedCells: number;
  occupancyRatio: number;
  crampedThreshold: number;
}

/**
 * Counts wall-aware board metrics, excluding architectural `blocked` cells from
 * playable totals and scaling `crampedThreshold` proportionally for sculpted rooms
 * (preserving exact `12` on standard 8×8 and 9×9 boards).
 */
export function countPlayableBoardStats(grid: BoardGrid): PlayableBoardStats {
  let totalPlayable = 0;
  let emptyCells = 0;
  let filledCells = 0;
  let blockedCells = 0;

  for (let r = 0; r < grid.length; r++) {
    const row = grid[r];
    for (let c = 0; c < row.length; c++) {
      const cell = row[c];
      if (cell.blocked) {
        blockedCells++;
        continue;
      }
      totalPlayable++;
      if (cell.filled) {
        filledCells++;
      } else {
        emptyCells++;
      }
    }
  }

  const occupancyRatio = totalPlayable > 0 ? filledCells / totalPlayable : 0;
  const crampedThreshold =
    totalPlayable > 0
      ? Math.min(
          CRAMPED_BOARD_EMPTY_THRESHOLD,
          Math.max(
            MIN_SCULPTED_CRAMPED_THRESHOLD,
            Math.floor(totalPlayable * 0.28)
          )
        )
      : CRAMPED_BOARD_EMPTY_THRESHOLD;

  return {
    totalPlayable,
    emptyCells,
    filledCells,
    blockedCells,
    occupancyRatio,
    crampedThreshold,
  };
}

function getTemplateDifficulty(template: PieceTemplate): number {
  return template.difficultyRating ?? 3;
}

/**
 * Computes the total difficulty rating sum of a dealt set of tray pieces.
 */
export function computeDealDifficulty(
  pieces: ReadonlyArray<Pick<TrayPiece, 'shapeId'>>
): number {
  let total = 0;
  for (const piece of pieces) {
    const template = PIECE_BY_ID[piece.shapeId];
    total += template?.difficultyRating ?? 3;
  }
  return total;
}

/**
 * Returns tuned `SpawnOptions` for each game mode (Campaign Level, Endless,
 * Daily Challenge, 9×9 Subgrid, and High-Tempo Blitz).
 */
export function getSpawnOptionsForMode(params: ModeSpawnParams): SpawnOptions {
  const {
    mode,
    dealIndex,
    goals,
    streak,
    level,
    dailyDateKey,
    previousShapeIds,
    consecutiveFails,
    movesWithoutClear,
  } = params;
  const score = params.score ?? 0;

  switch (mode) {
    case 'level': {
      const levelId = level?.id ?? 0;
      const isWorld1CozyHouse = levelId >= 1 && levelId <= 30;
      const isWorld2Lighthouse = levelId >= 31 && levelId <= 60;
      const isWorld3Castle = levelId >= 61 && levelId <= 90;
      const isWorld4Chateau = levelId >= 91 && levelId <= 120;
      const isExpandedWorld = levelId > 120;
      const expandedArcTier = isExpandedWorld
        ? (Math.floor((levelId - 1) / 30) - 4) % 5
        : -1;
      const isFriendlyWorld = isWorld1CozyHouse;
      const isBoardPurgeLevel = Boolean(level?.boardPurgeColor);
      const maxDealDifficulty = isWorld1CozyHouse
        ? levelId <= 18
          ? 6
          : 7
        : isWorld2Lighthouse
          ? isBoardPurgeLevel
            ? 7
            : 8
          : isWorld3Castle
            ? 8
            : isWorld4Chateau
              ? 9
              : isExpandedWorld
                ? expandedArcTier <= 1
                  ? 8
                  : 9
                : MAX_NORMAL_DEAL_DIFFICULTY;
      const openingFairDeals = isWorld1CozyHouse
        ? 12
        : isWorld2Lighthouse
          ? isBoardPurgeLevel
            ? 8
            : 6
          : isWorld3Castle
            ? isBoardPurgeLevel
              ? 7
              : 5
            : isWorld4Chateau
              ? isBoardPurgeLevel
                ? 6
                : 4
              : isExpandedWorld
                ? expandedArcTier <= 1
                  ? 6
                  : 5
                : OPENING_FAIR_DEAL_MAX_INDEX;
      const baseTetrominoWeight =
        level?.tetrominoWeight ?? DEFAULT_TETROMINO_WEIGHT;
      const tunedTetrominoWeight = isWorld1CozyHouse
        ? Math.min(baseTetrominoWeight, levelId <= 15 ? 0.46 : 0.52)
        : isWorld2Lighthouse
          ? Math.min(baseTetrominoWeight, isBoardPurgeLevel ? 0.54 : 0.58)
          : isWorld3Castle
            ? Math.min(baseTetrominoWeight, 0.62)
            : isWorld4Chateau
              ? Math.min(baseTetrominoWeight, 0.66)
              : isExpandedWorld
                ? Math.min(baseTetrominoWeight, expandedArcTier <= 1 ? 0.62 : 0.66)
                : baseTetrominoWeight;
      return {
        dealIndex,
        goals,
        streak,
        previousShapeIds,
        gemSpawnWeights: level?.gemSpawnWeights,
        colorSpawnWeights: level?.colorSpawnWeights,
        boardPurgeColor: level?.boardPurgeColor,
        gemSpawnChance: level?.gemSpawnChance ?? DEFAULT_GEM_SPAWN_CHANCE,
        tetrominoWeight: tunedTetrominoWeight,
        allowGrandPieces: isFriendlyWorld
          ? false
          : (level?.allowGrandPieces ?? false),
        allowExpertPieces:
          levelId >= 100 && (!isExpandedWorld || expandedArcTier >= 2),
        specialSpawnChance: levelId >= 13 ? 0.09 : 0,
        allowCuteBombSpecial: false,
        maxDealDifficulty,
        openingFairDeals,
        friendlyAssist: isFriendlyWorld,
        consecutiveFails,
        movesWithoutClear,
        enableSilentFlowDda: true,
      };
    }

    case 'endless':
      return {
        dealIndex,
        goals,
        streak,
        previousShapeIds,
        gemSpawnChance: 0.74,
        tetrominoWeight: DEFAULT_TETROMINO_WEIGHT,
        allowGrandPieces: score >= 800,
        allowExpertPieces: score >= 2200,
        specialSpawnChance: 0.11,
        movesWithoutClear,
        enableSilentFlowDda: true,
      };

    case 'daily': {
      const resolvedDateKey =
        dailyDateKey && dailyDateKey.trim().length > 0
          ? dailyDateKey.trim()
          : new Date().toISOString().slice(0, 10);
      return {
        dealIndex,
        goals,
        streak,
        previousShapeIds,
        gemSpawnChance: 0.75,
        tetrominoWeight: DEFAULT_TETROMINO_WEIGHT,
        allowGrandPieces: true,
        allowExpertPieces: dealIndex >= 5,
        specialSpawnChance: 0.08,
        enableSilentFlowDda: false,
        rng: createSeededRng(`${resolvedDateKey}-${dealIndex}`),
      };
    }

    case 'subgrid':
      return {
        dealIndex,
        goals,
        streak,
        previousShapeIds,
        gemSpawnChance: 0.74,
        tetrominoWeight: 0.78,
        allowGrandPieces: true,
        allowExpertPieces: score >= 1500,
        specialSpawnChance: 0.1,
        movesWithoutClear,
        enableSilentFlowDda: true,
      };

    case 'blitz':
      return {
        dealIndex,
        goals,
        streak,
        previousShapeIds,
        gemSpawnChance: 0.84,
        tetrominoWeight: 0.76,
        allowGrandPieces: false,
        allowExpertPieces: false,
        specialSpawnChance: 0.14,
        movesWithoutClear,
        enableSilentFlowDda: true,
      };
  }
}

/**
 * Pure local placement feasibility check (zero dependency on boardEngine.ts).
 * Returns true if the template can be placed at any (row, col) anchor on `grid`.
 */
export function canTemplateFitOnGrid(
  grid: BoardGrid,
  template: PieceTemplate
): boolean {
  const rows = grid.length;
  if (rows === 0) return false;
  const cols = grid[0].length;
  if (cols === 0) return false;

  if (template.height > rows || template.width > cols) {
    return false;
  }

  const maxRow = rows - template.height;
  const maxCol = cols - template.width;
  const cells = template.cells;

  for (let row = 0; row <= maxRow; row++) {
    for (let col = 0; col <= maxCol; col++) {
      let fits = true;
      for (let i = 0; i < cells.length; i++) {
        const targetRow = grid[row + cells[i].dr];
        const targetCell = targetRow?.[col + cells[i].dc];
        if (!targetCell || targetCell.filled || targetCell.blocked) {
          fits = false;
          break;
        }
      }
      if (fits) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Checks whether a template has at least one placement on `grid` that immediately
 * completes one or more playable rows or columns.
 * Uses precomputed empty counts to short-circuit in O(1) when no row/col is close to full.
 */
function canTemplateClearLineOnGrid(
  grid: BoardGrid,
  template: PieceTemplate,
  precomputed?: { rowEmpty: Int16Array; colEmpty: Int16Array; minEmpty: number }
): boolean {
  const rows = grid.length;
  if (rows === 0) return false;
  const cols = grid[0].length;
  if (cols === 0 || template.height > rows || template.width > cols) {
    return false;
  }

  let rowEmpty: Int16Array;
  let colEmpty: Int16Array;
  let minEmpty: number;

  if (precomputed) {
    rowEmpty = precomputed.rowEmpty;
    colEmpty = precomputed.colEmpty;
    minEmpty = precomputed.minEmpty;
  } else {
    rowEmpty = new Int16Array(rows);
    colEmpty = new Int16Array(cols);
    minEmpty = 999;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = grid[r][c];
        if (!cell.blocked && !cell.filled) {
          rowEmpty[r]++;
          colEmpty[c]++;
        }
      }
    }
    for (let r = 0; r < rows; r++) {
      if (rowEmpty[r] > 0 && rowEmpty[r] < minEmpty) minEmpty = rowEmpty[r];
    }
    for (let c = 0; c < cols; c++) {
      if (colEmpty[c] > 0 && colEmpty[c] < minEmpty) minEmpty = colEmpty[c];
    }
  }

  // O(1) fast-path reject: if no row or col can possibly be completed by this piece's span
  const maxLineContribution = Math.max(template.width, template.height);
  if (minEmpty > maxLineContribution) {
    return false;
  }

  const cells = template.cells;
  const maxRow = rows - template.height;
  const maxCol = cols - template.width;

  for (let r0 = 0; r0 <= maxRow; r0++) {
    // Quick row-band check: does any touched row or column even have <= maxLineContribution empties?
    let bandCanClear = false;
    for (let dr = 0; dr < template.height; dr++) {
      if (rowEmpty[r0 + dr] > 0 && rowEmpty[r0 + dr] <= template.width) {
        bandCanClear = true;
        break;
      }
    }

    for (let c0 = 0; c0 <= maxCol; c0++) {
      if (!bandCanClear) {
        let colCanClear = false;
        for (let dc = 0; dc < template.width; dc++) {
          if (colEmpty[c0 + dc] > 0 && colEmpty[c0 + dc] <= template.height) {
            colCanClear = true;
            break;
          }
        }
        if (!colCanClear) continue;
      }

      let fits = true;
      for (let i = 0; i < cells.length; i++) {
        const target = grid[r0 + cells[i].dr]?.[c0 + cells[i].dc];
        if (!target || target.filled || target.blocked) {
          fits = false;
          break;
        }
      }
      if (!fits) continue;

      for (let i = 0; i < cells.length; i++) {
        const rr = r0 + cells[i].dr;
        const cc = c0 + cells[i].dc;
        const needR = rowEmpty[rr];
        const needC = colEmpty[cc];
        if (needR > 0 && needR <= template.width) {
          let inRow = 0;
          for (let j = 0; j < cells.length; j++) {
            if (r0 + cells[j].dr === rr) inRow++;
          }
          if (inRow >= needR) return true;
        }
        if (needC > 0 && needC <= template.height) {
          let inCol = 0;
          for (let j = 0; j < cells.length; j++) {
            if (c0 + cells[j].dc === cc) inCol++;
          }
          if (inCol >= needC) return true;
        }
      }
    }
  }

  return false;
}

/**
 * Feature #7 — Combo-catalyst geometries (L, J, T, 2×2 square) that excel at
 * unlocking satisfying multi-line / cross-clear chains when a player is cruising.
 */
const COMBO_CATALYST_SHAPE_IDS: ReadonlySet<PieceShapeId> = new Set<PieceShapeId>([
  'L4_U',
  'L4_D',
  'L4_L',
  'L4_R',
  'J4_U',
  'J4_D',
  'J4_L',
  'J4_R',
  'T4_U',
  'T4_D',
  'T4_L',
  'T4_R',
  'O4',
]);

/**
 * Resolves the invisible Dynamic Difficulty Adjustment (Flow DDA) mode for the
 * current deal without ever surfacing intrusive UI text:
 *  - `'rescue'` : >= 2 consecutive level failures, OR tightening board (>=56% full) with >=2 dry moves
 *  - `'combo'`  : player is cruising smoothly (0 consecutive fails, <=52% full, active flow/streak)
 *  - `'neutral'`: standard balanced dealing (and seeded Daily Challenge)
 */
export function resolveFlowDdaMode(params: {
  consecutiveFails?: number;
  movesWithoutClear?: number;
  occupancyRatio: number;
  streak: number;
  dealIndex: number;
  enabled?: boolean;
}): FlowDdaMode {
  if (params.enabled === false) {
    return 'neutral';
  }
  const fails = Math.max(0, Math.floor(params.consecutiveFails ?? 0));
  const dryMoves = Math.max(0, Math.floor(params.movesWithoutClear ?? 0));

  if (fails >= 2) {
    return 'rescue';
  }
  if (params.occupancyRatio >= 0.56 && dryMoves >= 2) {
    return 'rescue';
  }
  if (
    params.enabled === true &&
    fails === 0 &&
    params.occupancyRatio <= 0.52 &&
    (params.streak >= 1 || params.dealIndex >= 1)
  ) {
    return 'combo';
  }
  return 'neutral';
}

/**
 * Computes the maximum simultaneous rows + columns that placing `template` at
 * any valid anchor on `grid` can clear in a single move.
 */
function maxSimultaneousClearsForTemplate(
  grid: BoardGrid,
  template: PieceTemplate,
  lineStats: { rowEmpty: Int16Array; colEmpty: Int16Array; minEmpty: number }
): number {
  if (lineStats.minEmpty > template.cells.length) return 0;

  const rows = grid.length;
  if (rows === 0) return 0;
  const cols = grid[0].length;
  const maxR = rows - template.height;
  const maxC = cols - template.width;
  const cells = template.cells;
  let best = 0;

  for (let r0 = 0; r0 <= maxR; r0++) {
    for (let c0 = 0; c0 <= maxC; c0++) {
      let fits = true;
      for (let i = 0; i < cells.length; i++) {
        const target = grid[r0 + cells[i].dr]?.[c0 + cells[i].dc];
        if (!target || target.filled || target.blocked) {
          fits = false;
          break;
        }
      }
      if (!fits) continue;

      let clearedHere = 0;
      const checkedRows = new Set<number>();
      const checkedCols = new Set<number>();

      for (let i = 0; i < cells.length; i++) {
        const rr = r0 + cells[i].dr;
        if (!checkedRows.has(rr)) {
          checkedRows.add(rr);
          const needR = lineStats.rowEmpty[rr];
          if (needR > 0 && needR <= template.width) {
            let inRow = 0;
            for (let j = 0; j < cells.length; j++) {
              if (r0 + cells[j].dr === rr) inRow++;
            }
            if (inRow >= needR) clearedHere++;
          }
        }
        const cc = c0 + cells[i].dc;
        if (!checkedCols.has(cc)) {
          checkedCols.add(cc);
          const needC = lineStats.colEmpty[cc];
          if (needC > 0 && needC <= template.height) {
            let inCol = 0;
            for (let j = 0; j < cells.length; j++) {
              if (c0 + cells[j].dc === cc) inCol++;
            }
            if (inCol >= needC) clearedHere++;
          }
        }
      }

      if (clearedHere > best) {
        best = clearedHere;
        if (best >= 3) return best;
      }
    }
  }

  return best;
}

function buildLineEmptyStats(grid: BoardGrid): {
  rowEmpty: Int16Array;
  colEmpty: Int16Array;
  minEmpty: number;
} {
  const gRows = grid.length;
  const gCols = gRows > 0 ? grid[0].length : 0;
  const rowEmpty = new Int16Array(gRows);
  const colEmpty = new Int16Array(gCols);
  let minEmpty = 999;
  for (let r = 0; r < gRows; r++) {
    for (let c = 0; c < gCols; c++) {
      if (!grid[r][c].blocked && !grid[r][c].filled) {
        rowEmpty[r]++;
        colEmpty[c]++;
      }
    }
  }
  for (let r = 0; r < gRows; r++) {
    if (rowEmpty[r] > 0 && rowEmpty[r] < minEmpty) minEmpty = rowEmpty[r];
  }
  for (let c = 0; c < gCols; c++) {
    if (colEmpty[c] > 0 && colEmpty[c] < minEmpty) minEmpty = colEmpty[c];
  }
  return { rowEmpty, colEmpty, minEmpty };
}

/**
 * Fast sequential solvability check for a 3-piece tray on `grid`:
 * 1) O(1)-cost greedy non-overlapping placement pass (resolves 99%+ of spacious boards instantly).
 * 2) Bounded line-clearing DFS fallback (max 24 states) for tighter boards.
 */
function canPlaceTemplatesSequentially(
  grid: BoardGrid,
  templates: ReadonlyArray<PieceTemplate>
): boolean {
  const rows = grid.length;
  if (rows === 0) return false;
  const cols = grid[0].length;
  if (cols === 0) return false;

  const blocked: boolean[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => Boolean(grid[r][c].blocked))
  );
  const initialFilled: boolean[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => Boolean(grid[r][c].filled))
  );

  // Fast-path greedy check (largest pieces first, no array cloning unless needed)
  const greedyOrder = [...templates].sort(
    (a, b) => b.cells.length - a.cells.length
  );
  const greedyGrid = initialFilled.map((row) => [...row]);
  let greedyOk = true;
  for (const tpl of greedyOrder) {
    let placed = false;
    const maxR = rows - tpl.height;
    const maxC = cols - tpl.width;
    for (let r0 = 0; r0 <= maxR && !placed; r0++) {
      for (let c0 = 0; c0 <= maxC; c0++) {
        let fits = true;
        for (let i = 0; i < tpl.cells.length; i++) {
          const rr = r0 + tpl.cells[i].dr;
          const cc = c0 + tpl.cells[i].dc;
          if (blocked[rr][cc] || greedyGrid[rr][cc]) {
            fits = false;
            break;
          }
        }
        if (fits) {
          for (let i = 0; i < tpl.cells.length; i++) {
            greedyGrid[r0 + tpl.cells[i].dr][c0 + tpl.cells[i].dc] = true;
          }
          placed = true;
          break;
        }
      }
    }
    if (!placed) {
      greedyOk = false;
      break;
    }
  }
  if (greedyOk) return true;

  // Bounded line-clearing DFS fallback for tighter boards
  let statesVisited = 0;
  const MAX_STATES = 24;

  const findPlacements = (
    filled: boolean[][],
    tpl: PieceTemplate,
    limit: number
  ): Array<{ r: number; c: number; clearsLine: boolean }> => {
    const out: Array<{ r: number; c: number; clearsLine: boolean }> = [];
    const maxR = rows - tpl.height;
    const maxC = cols - tpl.width;
    for (let r0 = 0; r0 <= maxR; r0++) {
      for (let c0 = 0; c0 <= maxC; c0++) {
        let fits = true;
        for (let i = 0; i < tpl.cells.length; i++) {
          const rr = r0 + tpl.cells[i].dr;
          const cc = c0 + tpl.cells[i].dc;
          if (blocked[rr][cc] || filled[rr][cc]) {
            fits = false;
            break;
          }
        }
        if (!fits) continue;

        let clearsLine = false;
        for (let i = 0; i < tpl.cells.length && !clearsLine; i++) {
          const rr = r0 + tpl.cells[i].dr;
          const cc = c0 + tpl.cells[i].dc;
          let rowFull = true;
          for (let c = 0; c < cols; c++) {
            if (blocked[rr][c] || filled[rr][c]) continue;
            let covered = false;
            for (let k = 0; k < tpl.cells.length; k++) {
              if (r0 + tpl.cells[k].dr === rr && c0 + tpl.cells[k].dc === c) {
                covered = true;
                break;
              }
            }
            if (!covered) {
              rowFull = false;
              break;
            }
          }
          if (rowFull) {
            clearsLine = true;
            break;
          }
          let colFull = true;
          for (let r = 0; r < rows; r++) {
            if (blocked[r][cc] || filled[r][cc]) continue;
            let covered = false;
            for (let k = 0; k < tpl.cells.length; k++) {
              if (r0 + tpl.cells[k].dr === r && c0 + tpl.cells[k].dc === cc) {
                covered = true;
                break;
              }
            }
            if (!covered) {
              colFull = false;
              break;
            }
          }
          if (colFull) clearsLine = true;
        }

        out.push({ r: r0, c: c0, clearsLine });
        if (out.length >= limit * 2) break;
      }
      if (out.length >= limit * 2) break;
    }
    out.sort((a, b) => Number(b.clearsLine) - Number(a.clearsLine));
    return out.slice(0, limit);
  };

  const dfs = (filled: boolean[][], remaining: ReadonlyArray<PieceTemplate>): boolean => {
    if (remaining.length === 0) return true;
    if (statesVisited >= MAX_STATES) return false;

    const order = remaining
      .map((tpl, idx) => ({ tpl, idx }))
      .sort((a, b) => b.tpl.cells.length - a.tpl.cells.length);

    for (const { tpl, idx } of order) {
      const placements = findPlacements(filled, tpl, remaining.length === 1 ? 1 : 3);
      if (placements.length === 0) {
        return false;
      }
      const nextRem = remaining.filter((_, i) => i !== idx);
      for (const pos of placements) {
        statesVisited++;
        if (statesVisited > MAX_STATES) return false;

        const nextFilled = filled.map((row) => [...row]);
        for (const off of tpl.cells) {
          nextFilled[pos.r + off.dr][pos.c + off.dc] = true;
        }
        const fullRows: number[] = [];
        const fullCols: number[] = [];
        for (let r = 0; r < rows; r++) {
          let playable = 0;
          let count = 0;
          for (let c = 0; c < cols; c++) {
            if (!blocked[r][c]) {
              playable++;
              if (nextFilled[r][c]) count++;
            }
          }
          if (playable > 0 && count === playable) fullRows.push(r);
        }
        for (let c = 0; c < cols; c++) {
          let playable = 0;
          let count = 0;
          for (let r = 0; r < rows; r++) {
            if (!blocked[r][c]) {
              playable++;
              if (nextFilled[r][c]) count++;
            }
          }
          if (playable > 0 && count === playable) fullCols.push(c);
        }
        for (const r of fullRows) {
          for (let c = 0; c < cols; c++) {
            if (!blocked[r][c]) nextFilled[r][c] = false;
          }
        }
        for (const c of fullCols) {
          for (let r = 0; r < rows; r++) {
            if (!blocked[r][c]) nextFilled[r][c] = false;
          }
        }

        if (dfs(nextFilled, nextRem)) {
          return true;
        }
      }
    }
    return false;
  };

  return dfs(initialFilled, templates);
}

/**
 * Selects a gem type to embed onto a spawned block cell.
 * - Boosts unmet gem level goals by 2.5x.
 * - On hot streaks (`streak >= 3`), boosts Diamond & Gold weights by 1.35x.
 * - Honors configured weights and falls back to balanced catalog weights.
 */
export function pickGemForBlock(
  goals: LevelGoal[] | undefined,
  weights: Partial<Record<GemType, number>> | undefined,
  rng: () => number,
  streak?: number
): GemType {
  let hasCustomPositiveWeights = false;
  let positiveSum = 0;
  let positiveCount = 0;

  if (weights) {
    for (const gem of ALL_GEMS) {
      const w = weights[gem];
      if (typeof w === 'number' && w > 0) {
        hasCustomPositiveWeights = true;
        positiveSum += w;
        positiveCount++;
      }
    }
  }

  const effectiveWeights: Record<GemType, number> = {
    diamond: 0,
    gold: 0,
    ruby: 0,
    emerald: 0,
    sapphire: 0,
  };

  for (const gem of ALL_GEMS) {
    effectiveWeights[gem] = hasCustomPositiveWeights
      ? Math.max(0, weights?.[gem] ?? 0)
      : GEM_CATALOG[gem].rarityWeight;
  }

  const unmetGoalGems = new Set<GemType>();
  if (goals) {
    for (const goal of goals) {
      if (goal.type === 'gem' && goal.gem && goal.current < goal.target) {
        unmetGoalGems.add(goal.gem);
      }
    }
  }

  if (unmetGoalGems.size > 0) {
    const referenceWeight =
      positiveCount > 0 ? positiveSum / positiveCount : 0.2;

    for (const gem of unmetGoalGems) {
      if (effectiveWeights[gem] > 0) {
        effectiveWeights[gem] *= UNMET_GOAL_GEM_BOOST;
      } else {
        effectiveWeights[gem] = referenceWeight * UNMET_GOAL_GEM_BOOST;
      }
    }
  }

  // Hot streak reward: boost Diamond & Gold weights by 1.35x (only when already positive)
  if ((streak ?? 0) >= HOT_STREAK_THRESHOLD) {
    if (effectiveWeights.diamond > 0) {
      effectiveWeights.diamond *= HOT_STREAK_TREASURE_WEIGHT_BOOST;
    }
    if (effectiveWeights.gold > 0) {
      effectiveWeights.gold *= HOT_STREAK_TREASURE_WEIGHT_BOOST;
    }
  }

  // Strict Target-Fruit Focus: never leak unrelated zero-weight fruits
  const allowedGems = ALL_GEMS.filter((gem) => effectiveWeights[gem] > 0);
  const candidateGems = allowedGems.length > 0 ? allowedGems : ALL_GEMS;

  return weightedPick(candidateGems, (gem) => effectiveWeights[gem], rng);
}

/**
 * Selects a rare special power-cell type with balanced weights:
 * `multiplier2x` (35%), `row_blast` (25%), `col_blast` (25%), `prism` (15%).
 */
export function pickSpecialTile(
  rng: () => number,
  allowCuteBomb = true
): SpecialTileType {
  const pool = allowCuteBomb
    ? ALL_SPECIAL_TILES
    : ALL_SPECIAL_TILES.filter((special) => special !== 'cute_bomb');
  return weightedPick(pool, (special) => SPECIAL_TILE_WEIGHTS[special], rng);
}

/**
 * Builds an unplaced `TrayPiece` instance from a template with optional color,
 * embedded gems, special power-cells per cell index, and computed `canFit` state.
 */
export function createTrayPieceFromTemplate(
  template: PieceTemplate,
  uid: string,
  options?: {
    color?: BlockColor;
    gemsByCellIndex?: Record<number, GemType>;
    specialsByCellIndex?: Record<number, SpecialTileType>;
    canFit?: boolean;
  }
): TrayPiece {
  const gemsByCellIndex = options?.gemsByCellIndex;
  const specialsByCellIndex = options?.specialsByCellIndex;
  const cells: PieceCellOffset[] = template.cells.map((cell, index) => {
    const offset: PieceCellOffset = {
      dr: cell.dr,
      dc: cell.dc,
      gem: gemsByCellIndex?.[index] ?? null,
    };
    const special = specialsByCellIndex?.[index];
    if (special) {
      offset.special = special;
    }
    return offset;
  });

  return {
    uid,
    shapeId: template.shapeId,
    name: template.name,
    category: template.category,
    color: options?.color ?? template.defaultColor,
    cells,
    width: template.width,
    height: template.height,
    placed: false,
    canFit: options?.canFit ?? true,
  };
}

function pickTemplateFromPool(
  pool: ReadonlyArray<PieceTemplate>,
  tetrominoWeight: number,
  isTenseBoard: boolean,
  isTightSculptedRoom: boolean,
  existingPicks: ReadonlyArray<PieceTemplate>,
  previousIds: ReadonlySet<PieceShapeId>,
  rng: () => number
): PieceTemplate {
  let candidates = pool;

  // Limit grand/pentomino pieces to at most 1 per 3-piece deal when alternatives exist
  const hasGrandAlready = existingPicks.some((p) => p.category === 'grand');
  if (hasGrandAlready) {
    const withoutGrand = candidates.filter((t) => t.category !== 'grand');
    if (withoutGrand.length > 0) {
      candidates = withoutGrand;
    }
  }

  // Strictly avoid 3 identical shapes in the same deal when alternatives exist
  if (
    existingPicks.length >= 2 &&
    existingPicks[0].shapeId === existingPicks[1].shapeId
  ) {
    const blockedId = existingPicks[0].shapeId;
    const withoutTriple = candidates.filter((t) => t.shapeId !== blockedId);
    if (withoutTriple.length > 0) {
      candidates = withoutTriple;
    }
  }

  const byCategory: Record<PieceCategory, PieceTemplate[]> = {
    tetromino: [],
    mini: [],
    grand: [],
  };

  for (const template of candidates) {
    byCategory[template.category].push(template);
  }

  const availableCategories = (
    ['tetromino', 'mini', 'grand'] as const
  ).filter((cat) => byCategory[cat].length > 0);

  const nonTetrominoWeight = 1 - tetrominoWeight;
  const grandActive = byCategory.grand.length > 0;

  let tetWeight = byCategory.tetromino.length > 0 ? tetrominoWeight : 0;
  let miniWeight =
    byCategory.mini.length > 0
      ? grandActive
        ? nonTetrominoWeight * 0.65
        : nonTetrominoWeight
      : 0;
  let grandWeight = grandActive ? nonTetrominoWeight * 0.35 : 0;

  // Adaptive Rescue / Mercy boost on tense boards (occupancy >= 65% & empty >= crampedThreshold)
  if (isTenseBoard && byCategory.mini.length > 0) {
    miniWeight = Math.min(0.85, miniWeight + TENSE_MINI_RESCUE_BOOST);
    if (grandActive) {
      grandWeight *= 0.5;
    }
    if (byCategory.tetromino.length > 0) {
      tetWeight = Math.max(0.1, 1 - miniWeight - grandWeight);
    }
  } else if (isTightSculptedRoom && grandActive) {
    // Gently de-emphasize bulky grand pieces in tight sculpted chambers
    const trimmedGrand = grandWeight * 0.55;
    const freed = grandWeight - trimmedGrand;
    grandWeight = trimmedGrand;
    if (byCategory.mini.length > 0) {
      miniWeight += freed;
    } else if (byCategory.tetromino.length > 0) {
      tetWeight += freed;
    }
  }

  const rawCategoryWeights: Record<PieceCategory, number> = {
    tetromino: tetWeight,
    mini: miniWeight,
    grand: grandWeight,
  };

  const chosenCategory = weightedPick(
    availableCategories,
    (cat) => rawCategoryWeights[cat],
    rng
  );

  const categoryPool = byCategory[chosenCategory];
  const existingIds = new Set(existingPicks.map((p) => p.shapeId));

  return weightedPick(
    categoryPool,
    (template) => {
      let weight = template.weight;
      if (isTightSculptedRoom && template.cells.length >= 6) {
        weight *= 0.5;
      }
      if (existingIds.has(template.shapeId)) {
        weight *= SAME_DEAL_REPEAT_WEIGHT_FACTOR;
      }
      if (previousIds.has(template.shapeId)) {
        weight *= PREVIOUS_DEAL_REPEAT_WEIGHT_FACTOR;
      }
      return weight;
    },
    rng
  );
}

/**
 * Collects distinct unmet gem level goal types with their remaining target deficits.
 */
function getUnmetGemGoals(
  goals: LevelGoal[] | undefined
): Array<{ gem: GemType; deficit: number }> {
  if (!goals || goals.length === 0) return [];
  const deficits = new Map<GemType, number>();
  for (const goal of goals) {
    if (goal.type === 'gem' && goal.gem && goal.current < goal.target) {
      const rem = goal.target - goal.current;
      deficits.set(goal.gem, (deficits.get(goal.gem) ?? 0) + rem);
    }
  }
  return Array.from(deficits.entries()).map(([gem, deficit]) => ({
    gem,
    deficit,
  }));
}

/**
 * Collects distinct unmet color level goal types with their remaining target deficits.
 */
function getUnmetColorGoals(
  goals: LevelGoal[] | undefined
): Array<{ color: BlockColor; deficit: number }> {
  if (!goals || goals.length === 0) return [];
  const deficits = new Map<BlockColor, number>();
  for (const goal of goals) {
    if (goal.type === 'color' && goal.color && goal.current < goal.target) {
      const rem = goal.target - goal.current;
      deficits.set(goal.color, (deficits.get(goal.color) ?? 0) + rem);
    }
  }
  return Array.from(deficits.entries()).map(([color, deficit]) => ({
    color,
    deficit,
  }));
}

function hasPositiveGemWeights(
  weights: Partial<Record<GemType, number>> | undefined
): boolean {
  if (!weights) return false;
  for (const gem of ALL_GEMS) {
    const w = weights[gem];
    if (typeof w === 'number' && w > 0) return true;
  }
  return false;
}

function getPositiveColorWeightEntries(
  weights: Partial<Record<BlockColor, number>> | undefined
): Array<{ color: BlockColor; weight: number }> {
  if (!weights) return [];
  const entries: Array<{ color: BlockColor; weight: number }> = [];
  for (const color of ALL_BLOCK_COLORS) {
    const w = weights[color];
    if (typeof w === 'number' && w > 0) {
      entries.push({ color, weight: w });
    }
  }
  return entries;
}

/**
 * Picks a deficit-weighted target block color while encouraging variety across
 * the 3 tray slots whenever 2+ balanced unmet colors exist (unless one color has
 * >3× the remaining deficit of the next largest unmet color).
 */
function pickDeficitWeightedTargetColor(
  unmetColorGoals: ReadonlyArray<{ color: BlockColor; deficit: number }>,
  colorSpawnWeights: Partial<Record<BlockColor, number>> | undefined,
  alreadyPickedTargetColors: ReadonlyArray<BlockColor>,
  rng: () => number
): BlockColor {
  if (unmetColorGoals.length === 1) {
    return unmetColorGoals[0].color;
  }

  let avgCustomWeight = 0;
  let customCount = 0;
  if (colorSpawnWeights) {
    for (const entry of unmetColorGoals) {
      const cw = colorSpawnWeights[entry.color];
      if (typeof cw === 'number' && cw > 0) {
        avgCustomWeight += cw;
        customCount++;
      }
    }
    if (customCount > 0) {
      avgCustomWeight /= customCount;
    }
  }

  // Check if a single color dominates (>3x remaining deficit of the 2nd largest)
  const sortedDeficits = unmetColorGoals
    .map((e) => e.deficit)
    .sort((a, b) => b - a);
  const isDominantSingleColor =
    sortedDeficits.length >= 2 && sortedDeficits[0] > sortedDeficits[1] * 3;

  let candidates = unmetColorGoals;
  if (
    !isDominantSingleColor &&
    alreadyPickedTargetColors.length >= 2 &&
    alreadyPickedTargetColors[0] === alreadyPickedTargetColors[1]
  ) {
    const blockedColor = alreadyPickedTargetColors[0];
    const varied = unmetColorGoals.filter((e) => e.color !== blockedColor);
    if (varied.length > 0) {
      candidates = varied;
    }
  }

  const pickedSet = new Set(alreadyPickedTargetColors);
  return weightedPick(
    candidates,
    (entry) => {
      const cw = colorSpawnWeights?.[entry.color];
      const blendFactor =
        avgCustomWeight > 0 && typeof cw === 'number' && cw > 0
          ? 0.8 + 0.2 * (cw / avgCustomWeight)
          : 1;
      let weight = Math.max(1, entry.deficit) * blendFactor;
      if (!isDominantSingleColor && pickedSet.has(entry.color)) {
        weight *= SAME_TRAY_COLOR_REPEAT_DAMPING;
      }
      return weight;
    },
    rng
  ).color;
}

/**
 * Picks two DISTINCT unmet gem goal types when spawning a dual-gem 4+ cell block,
 * weighted by remaining goal deficit, configured gem weights, and hot streak bonus.
 */
function pickTwoDistinctUnmetGoalGems(
  unmetGoals: ReadonlyArray<{ gem: GemType; deficit: number }>,
  weights: Partial<Record<GemType, number>> | undefined,
  streak: number,
  rng: () => number
): [GemType, GemType] {
  const isHotStreak = streak >= HOT_STREAK_THRESHOLD;
  const getEntryWeight = (entry: { gem: GemType; deficit: number }): number => {
    const customW = weights?.[entry.gem];
    const baseW =
      typeof customW === 'number' && customW > 0
        ? customW
        : GEM_CATALOG[entry.gem].rarityWeight;
    let w = baseW * Math.max(1, entry.deficit);
    if (isHotStreak && (entry.gem === 'diamond' || entry.gem === 'gold')) {
      w *= HOT_STREAK_TREASURE_WEIGHT_BOOST;
    }
    return w;
  };

  const first = weightedPick(unmetGoals, getEntryWeight, rng);
  const remaining = unmetGoals.filter((entry) => entry.gem !== first.gem);
  const second = weightedPick(remaining, getEntryWeight, rng);
  return [first.gem, second.gem];
}

/**
 * Picks a single cell index from `candidateIndices` biased toward the piece's
 * geometric centroid so icons look visually anchored and balanced.
 */
function pickCentroidWeightedCellIndex(
  cells: ReadonlyArray<{ dr: number; dc: number }>,
  candidateIndices: ReadonlyArray<number>,
  rng: () => number
): number {
  const n = cells.length;
  let sumR = 0;
  let sumC = 0;
  for (const cell of cells) {
    sumR += cell.dr;
    sumC += cell.dc;
  }
  const meanR = sumR / n;
  const meanC = sumC / n;

  return weightedPick(
    candidateIndices,
    (index) => {
      const dr = cells[index].dr - meanR;
      const dc = cells[index].dc - meanC;
      return 1 / (0.45 + dr * dr + dc * dc);
    },
    rng
  );
}

/**
 * Picks crisp, visually balanced cell indices on a piece for 1 or 2 embedded gems.
 * - 1 gem: prefers cells near the piece's geometric centroid for balanced framing.
 * - 2 gems: prefers well-separated non-adjacent pairs (Manhattan distance >= 2).
 */
function pickBalancedGemCellIndices(
  template: PieceTemplate,
  gemCount: 1 | 2,
  rng: () => number
): number[] {
  const cells = template.cells;
  const n = cells.length;
  if (n === 0) return [];

  if (gemCount === 1 || n === 1) {
    const indices = cells.map((_, index) => index);
    return [pickCentroidWeightedCellIndex(cells, indices, rng)];
  }

  const pairs: Array<{ a: number; b: number; dist: number }> = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const dist =
        Math.abs(cells[i].dr - cells[j].dr) +
        Math.abs(cells[i].dc - cells[j].dc);
      pairs.push({ a: i, b: j, dist });
    }
  }

  const separated = pairs.filter((pair) => pair.dist >= 2);
  const candidatePairs = separated.length > 0 ? separated : pairs;

  const pickedPair = weightedPick(
    candidatePairs,
    (pair) => {
      if (pair.dist === 2) return 1.3;
      if (pair.dist === 3) return 1.15;
      return 0.9;
    },
    rng
  );

  return [pickedPair.a, pickedPair.b];
}

/**
 * Picks `gemCount` cell indices on a block for multi-cell fruit harvest levels.
 * - 1 or 2 cells: delegates to `pickBalancedGemCellIndices` (preserving Manhattan >= 2 for dual gems).
 * - Full block (`gemCount >= n`): returns all cell indices.
 * - Intermediate (`2 < gemCount < n`): unbiased partial shuffle across the piece's cells.
 */
function pickHarvestGemCellIndices(
  template: PieceTemplate,
  gemCount: number,
  rng: () => number
): number[] {
  const n = template.cells.length;
  const k = clamp(Math.floor(gemCount), 0, n);
  if (k <= 0) return [];
  if (k === 1) return pickBalancedGemCellIndices(template, 1, rng);
  if (k === 2) return pickBalancedGemCellIndices(template, 2, rng);
  if (k >= n) return template.cells.map((_, index) => index);

  const indices = template.cells.map((_, index) => index);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(nextUnit(rng) * (i + 1));
    const tmp = indices[i];
    indices[i] = indices[j];
    indices[j] = tmp;
  }
  return indices.slice(0, k).sort((a, b) => a - b);
}

/**
 * Determines how many cells on a piece carry target fruits during medium (14..24)
 * and abundant (25+) fruit harvest levels.
 */
function pickHarvestGemCount(
  template: PieceTemplate,
  totalRemainingGemGoals: number,
  rng: () => number
): number {
  const cells = template.cells;
  const n = cells.length;
  if (n <= 1) return n;

  const isNonAdjacentDuo =
    n === 2 &&
    Math.abs(cells[0].dr - cells[1].dr) + Math.abs(cells[0].dc - cells[1].dc) >=
      2;

  // Abundant harvest (e.g. 40 Çilek + 55 Armut = 95): 75% to 100% of EVERY cell
  if (totalRemainingGemGoals >= FULL_DOMINO_HARVEST_THRESHOLD) {
    if (n === 2) return 2;
    if (n === 3) return nextUnit(rng) < 0.75 ? 3 : 2;
    if (n === 4) return nextUnit(rng) < 0.65 ? 4 : 3;
    if (n === 5) return nextUnit(rng) < 0.6 ? 5 : 4;
    if (n === 6) return nextUnit(rng) < 0.55 ? 6 : 5;
    const minK = Math.ceil(n * 0.75);
    return minK + Math.floor(nextUnit(rng) * (n - minK + 1));
  }

  // High harvest (25..34 remaining): ~75%–100% on larger blocks while preserving
  // crisp Manhattan >= 2 dual-gem spacing on 2-gem pieces
  if (totalRemainingGemGoals >= HIGH_HARVEST_REMAINING_THRESHOLD) {
    if (n === 2) return isNonAdjacentDuo ? 2 : 1;
    if (n === 3) return nextUnit(rng) < 0.7 ? 3 : 2;
    if (n === 4) {
      const roll = nextUnit(rng);
      if (roll < 0.45) return 4;
      if (roll < 0.8) return 3;
      return 2;
    }
    if (n === 5) return nextUnit(rng) < 0.55 ? 5 : 4;
    if (n === 6) return nextUnit(rng) < 0.5 ? 6 : 5;
    const minK = Math.ceil(n * 0.75);
    return minK + Math.floor(nextUnit(rng) * (n - minK + 1));
  }

  // Medium harvest (14..24 remaining): 50% to 75% of cells
  if (n === 2) return isNonAdjacentDuo && nextUnit(rng) < 0.5 ? 2 : 1;
  if (n === 3) return 2;
  if (n === 4) return nextUnit(rng) < 0.55 ? 2 : 3;
  const minK = Math.ceil(n * 0.5);
  const maxK = Math.max(minK, Math.round(n * 0.75));
  return minK + Math.floor(nextUnit(rng) * (maxK - minK + 1));
}

/**
 * Picks an unmet target fruit weighted strictly by each fruit's remaining goal
 * deficit (e.g. 55 Pear vs 40 Strawberry spawns Pear slightly more frequently
 * so both goals converge cleanly).
 */
function pickDeficitWeightedHarvestFruit(
  unmetGemGoals: ReadonlyArray<{ gem: GemType; deficit: number }>,
  rng: () => number
): GemType {
  return weightedPick(unmetGemGoals, (entry) => entry.deficit, rng).gem;
}

/**
 * Smart fair 3-piece tray spawner returning both pieces and deal telemetry
 * (`isRescueDeal`, `dealDifficulty`).
 * - Always returns exactly 3 unplaced `TrayPiece` objects.
 * - Enforces global fairness difficulty budget (<= 10 normal, <= 9 tense rescue).
 * - Rewards hot streaks (`streak >= 3`) with +0.15 gem chance (cap 0.95) & 1.35x Diamond/Gold.
 * - Guards special tiles to at most 1 per piece and at most 1 per 3-piece deal on non-gem cells.
 * - Applies high-contrast gem-to-tile color guard so embedded gems pop vividly.
 */
export function spawnTrayPiecesWithMeta(
  grid: BoardGrid,
  options: SpawnOptions
): SpawnDealResult {
  const rng = options.rng ?? Math.random;
  const tetrominoWeight = clamp(
    options.tetrominoWeight ?? DEFAULT_TETROMINO_WEIGHT,
    0,
    1
  );
  const baseGemSpawnChance = clamp(
    options.gemSpawnChance ?? DEFAULT_GEM_SPAWN_CHANCE,
    0,
    1
  );
  const streak = options.streak ?? 0;
  const isHotStreak = streak >= HOT_STREAK_THRESHOLD;
  const gemSpawnChance =
    baseGemSpawnChance > 0 && isHotStreak
      ? Math.min(
          HOT_STREAK_GEM_CHANCE_CAP,
          baseGemSpawnChance + HOT_STREAK_GEM_CHANCE_BOOST
        )
      : baseGemSpawnChance;

  const specialSpawnChance = clamp(options.specialSpawnChance ?? 0, 0, 1);
  const allowGrandPieces = options.allowGrandPieces ?? false;
  const allowExpertPieces = options.allowExpertPieces ?? false;
  const previousIds = new Set<PieceShapeId>(options.previousShapeIds ?? []);

  // Compute wall-aware board occupancy & Adaptive Rescue / Sculpted Room state
  const {
    totalPlayable,
    emptyCells,
    occupancyRatio,
    crampedThreshold,
  } = countPlayableBoardStats(grid);
  const isTightSculptedRoom =
    totalPlayable > 0 && totalPlayable <= TIGHT_SCULPTED_PLAYABLE_LIMIT;
  const effectiveTetrominoWeight = isTightSculptedRoom
    ? Math.max(0.45, tetrominoWeight - TIGHT_SCULPTED_TETROMINO_REDUCTION)
    : tetrominoWeight;

  const allowedPool: PieceTemplate[] = [
    ...TETROMINO_TEMPLATES,
    ...MINI_TEMPLATES,
  ];
  if (allowGrandPieces) {
    for (const template of GRAND_TEMPLATES) {
      const isBulkyGrand =
        template.shapeId === 'SQ3X3' ||
        template.shapeId === 'RECT2X3' ||
        template.shapeId === 'RECT3X2';
      // On tight sculpted rooms, suppress bulky grand bricks unless they actually fit
      if (
        isTightSculptedRoom &&
        isBulkyGrand &&
        !canTemplateFitOnGrid(grid, template)
      ) {
        continue;
      }
      allowedPool.push(template);
    }
  }
  if (allowExpertPieces) {
    allowedPool.push(...EXPERT_TEMPLATES);
  }

  const canFitById = new Map<PieceShapeId, boolean>();
  const fittingPool: PieceTemplate[] = [];

  for (const template of allowedPool) {
    const fits = canTemplateFitOnGrid(grid, template);
    canFitById.set(template.shapeId, fits);
    if (fits) {
      fittingPool.push(template);
    }
  }

  const isTenseBoard =
    occupancyRatio >= TENSE_BOARD_OCCUPANCY_THRESHOLD &&
    emptyCells >= crampedThreshold;

  const flowDdaMode: FlowDdaMode = resolveFlowDdaMode({
    consecutiveFails: options.consecutiveFails,
    movesWithoutClear: options.movesWithoutClear,
    occupancyRatio,
    streak,
    dealIndex: options.dealIndex,
    enabled:
      options.enableSilentFlowDda ??
      ((options.consecutiveFails ?? 0) >= 2 ||
        (options.movesWithoutClear ?? 0) >= 2),
  });
  const isSilentDdaRescue = flowDdaMode === 'rescue';

  // Step 1: Draw 3 shapes naturally from the weighted pool
  const selected: PieceTemplate[] = [];
  for (let slot = 0; slot < TRAY_SIZE; slot++) {
    const picked = pickTemplateFromPool(
      allowedPool,
      effectiveTetrominoWeight,
      isTenseBoard,
      isTightSculptedRoom,
      selected,
      previousIds,
      rng
    );
    selected.push(picked);
  }

  // Step 2: Apply Smart Fair Dealing guarantees (proportionally scaled for sculpted rooms)
  const friendlyAssist = options.friendlyAssist === true;
  const openingFairLimit = Math.max(
    OPENING_FAIR_DEAL_MAX_INDEX,
    Math.floor(options.openingFairDeals ?? OPENING_FAIR_DEAL_MAX_INDEX)
  );
  let minFittingRequired = 0;
  if (fittingPool.length > 0) {
    if (friendlyAssist) {
      minFittingRequired = TRAY_SIZE;
    } else if (isSilentDdaRescue) {
      minFittingRequired =
        (options.consecutiveFails ?? 0) >= 3 ? TRAY_SIZE : 2;
    } else if (options.dealIndex <= openingFairLimit) {
      minFittingRequired = 2;
    } else if (emptyCells >= crampedThreshold) {
      minFittingRequired = 1;
    }
  }

  let fittingCount = selected.filter(
    (t) => canFitById.get(t.shapeId) === true
  ).length;

  while (fittingCount < minFittingRequired) {
    const nonFittingIndices: number[] = [];
    const nonFittingGrandIndices: number[] = [];

    for (let i = 0; i < TRAY_SIZE; i++) {
      if (!canFitById.get(selected[i].shapeId)) {
        nonFittingIndices.push(i);
        if (selected[i].category === 'grand') {
          nonFittingGrandIndices.push(i);
        }
      }
    }

    if (nonFittingIndices.length === 0) {
      break;
    }

    const replaceCandidates =
      nonFittingGrandIndices.length > 0
        ? nonFittingGrandIndices
        : nonFittingIndices;
    const replaceIdx =
      replaceCandidates[Math.floor(nextUnit(rng) * replaceCandidates.length)];

    const otherTwo = selected.filter((_, idx) => idx !== replaceIdx);
    const replacement = pickTemplateFromPool(
      fittingPool,
      effectiveTetrominoWeight,
      isTenseBoard,
      isTightSculptedRoom,
      otherTwo,
      previousIds,
      rng
    );

    selected[replaceIdx] = replacement;
    fittingCount = selected.filter(
      (t) => canFitById.get(t.shapeId) === true
    ).length;
  }

  // Step 3: Global Fairness Budget (default <= 10 normal, <= 9 tense; tighter 7–9 on early levels)
  const baseNormalBudget = clamp(
    Math.floor(options.maxDealDifficulty ?? MAX_NORMAL_DEAL_DIFFICULTY),
    6,
    MAX_NORMAL_DEAL_DIFFICULTY
  );
  const ddaSoftenedBudget = isSilentDdaRescue
    ? Math.max(6, baseNormalBudget - 1)
    : baseNormalBudget;
  const maxDealDifficulty = isTenseBoard
    ? Math.min(MAX_TENSE_DEAL_DIFFICULTY, Math.max(6, ddaSoftenedBudget - 1))
    : ddaSoftenedBudget;

  for (let guard = 0; guard < 6; guard++) {
    const totalDifficulty =
      getTemplateDifficulty(selected[0]) +
      getTemplateDifficulty(selected[1]) +
      getTemplateDifficulty(selected[2]);

    if (totalDifficulty <= maxDealDifficulty) {
      break;
    }

    // Pick the hardest piece to tone down (tie-break: non-fitting first, then grand)
    let replaceIdx = 0;
    let highestScore = -Infinity;
    for (let i = 0; i < TRAY_SIZE; i++) {
      const diff = getTemplateDifficulty(selected[i]);
      const isNonFittingBonus = canFitById.get(selected[i].shapeId) ? 0 : 0.4;
      const isGrandBonus = selected[i].category === 'grand' ? 0.2 : 0;
      const score = diff + isNonFittingBonus + isGrandBonus;
      if (score > highestScore) {
        highestScore = score;
        replaceIdx = i;
      }
    }

    const currentDiff = getTemplateDifficulty(selected[replaceIdx]);
    const otherTwoDiff = totalDifficulty - currentDiff;
    const targetMaxDiff = Math.max(1, maxDealDifficulty - otherTwoDiff);
    const mustStayFitting =
      canFitById.get(selected[replaceIdx].shapeId) === true &&
      fittingCount <= minFittingRequired;

    const basePool = mustStayFitting ? fittingPool : allowedPool;
    let lighterPool = basePool.filter(
      (t) => getTemplateDifficulty(t) <= targetMaxDiff
    );
    if (lighterPool.length === 0) {
      lighterPool = basePool.filter(
        (t) => getTemplateDifficulty(t) < currentDiff
      );
    }
    if (lighterPool.length === 0) {
      break;
    }

    const otherTwo = selected.filter((_, idx) => idx !== replaceIdx);
    const replacement = pickTemplateFromPool(
      lighterPool,
      effectiveTetrominoWeight,
      isTenseBoard,
      isTightSculptedRoom,
      otherTwo,
      previousIds,
      rng
    );

    selected[replaceIdx] = replacement;
    fittingCount = selected.filter(
      (t) => canFitById.get(t.shapeId) === true
    ).length;
  }

  // Step 3b: Zero-Deadlock deterministic fallback audit for opening deals
  // Guarantees >= 2 fitting pieces across all modes (8x8, 9x9, Daily, Campaign)
  // whenever any classic tetromino or mini template can fit on the board.
  if (options.dealIndex <= openingFairLimit) {
    fittingCount = selected.filter((t) => canTemplateFitOnGrid(grid, t)).length;
    if (fittingCount < 2) {
      const deterministicFallbackCandidates = [
        ...TETROMINO_TEMPLATES,
        ...MINI_TEMPLATES,
      ].filter((t) => canTemplateFitOnGrid(grid, t));

      if (deterministicFallbackCandidates.length > 0) {
        for (let pass = 0; pass < TRAY_SIZE && fittingCount < 2; pass++) {
          let replaceIdx = -1;
          let worstScore = -Infinity;
          for (let i = 0; i < TRAY_SIZE; i++) {
            if (!canTemplateFitOnGrid(grid, selected[i])) {
              const score =
                getTemplateDifficulty(selected[i]) +
                (selected[i].category === 'grand' ? 0.5 : 0);
              if (score > worstScore) {
                worstScore = score;
                replaceIdx = i;
              }
            }
          }
          if (replaceIdx === -1) {
            break;
          }

          const otherTwo = selected.filter((_, idx) => idx !== replaceIdx);
          const otherTwoDiff =
            getTemplateDifficulty(otherTwo[0]) +
            getTemplateDifficulty(otherTwo[1]);
          const budgetLeft = maxDealDifficulty - otherTwoDiff;

          let pool = deterministicFallbackCandidates;
          if (otherTwo[0].shapeId === otherTwo[1].shapeId) {
            const noTriple = pool.filter(
              (t) => t.shapeId !== otherTwo[0].shapeId
            );
            if (noTriple.length > 0) pool = noTriple;
          }
          const withinBudget = pool.filter(
            (t) => getTemplateDifficulty(t) <= budgetLeft
          );
          if (withinBudget.length > 0) pool = withinBudget;

          const otherIds = new Set(otherTwo.map((t) => t.shapeId));
          const freshPool = pool.filter(
            (t) => !otherIds.has(t.shapeId) && !previousIds.has(t.shapeId)
          );
          const nonDupPool = pool.filter((t) => !otherIds.has(t.shapeId));
          const chosen =
            freshPool[0] ?? nonDupPool[0] ?? pool[0];

          selected[replaceIdx] = chosen;
          canFitById.set(chosen.shapeId, true);
          fittingCount = selected.filter((t) =>
            canTemplateFitOnGrid(grid, t)
          ).length;
        }
      }
    }
  }

  // Step 3c: World 1 (Şirin Ev) Friendly Zero-Lockout Assist + High-Occupancy Board-Purge Safety
  // - On World 1 (`friendlyAssist`): full zero-lockout & line-clear assist.
  // - On 2/3-filled Board-Purge levels (`options.boardPurgeColor`): while occupancy >= 45%,
  //   guarantee at least 1 nimble line-clearer + nimble fitting pieces so the dense 2/3-filled
  //   starting arena is immediately crackable with zero unfair Turn-1 lockouts.
  const enablePurgeDenseAssist =
    Boolean(options.boardPurgeColor) && occupancyRatio >= 0.45;
  if ((friendlyAssist || enablePurgeDenseAssist) && fittingPool.length > 0) {
    // Precompute row/col empty counts once for O(1) line-clear queries
    const gRows = grid.length;
    const gCols = gRows > 0 ? grid[0].length : 0;
    const rowEmpty = new Int16Array(gRows);
    const colEmpty = new Int16Array(gCols);
    let minEmpty = 999;
    for (let r = 0; r < gRows; r++) {
      for (let c = 0; c < gCols; c++) {
        if (!grid[r][c].blocked && !grid[r][c].filled) {
          rowEmpty[r]++;
          colEmpty[c]++;
        }
      }
    }
    for (let r = 0; r < gRows; r++) {
      if (rowEmpty[r] > 0 && rowEmpty[r] < minEmpty) minEmpty = rowEmpty[r];
    }
    for (let c = 0; c < gCols; c++) {
      if (colEmpty[c] > 0 && colEmpty[c] < minEmpty) minEmpty = colEmpty[c];
    }
    const lineStats = { rowEmpty, colEmpty, minEmpty };

    // 1. Line-clear helper: at >= 32% occupancy guarantee 1 line-clearer; at >= 50% guarantee up to 2 nimble clearers
    if (occupancyRatio >= 0.32 && minEmpty <= 4) {
      const targetClearers = occupancyRatio >= 0.5 ? 2 : 1;
      const lineClearers = fittingPool.filter((t) =>
        canTemplateClearLineOnGrid(grid, t, lineStats)
      );
      if (lineClearers.length > 0) {
        const nimbleClearers = lineClearers.filter((t) => t.cells.length <= 4);
        const clearerPool =
          nimbleClearers.length > 0 ? nimbleClearers : lineClearers;
        for (let cPass = 0; cPass < targetClearers; cPass++) {
          const currentClearers = selected.filter((t) =>
            canTemplateClearLineOnGrid(grid, t, lineStats)
          ).length;
          if (currentClearers >= targetClearers) break;
          const chosenClearer = pickTemplateFromPool(
            clearerPool,
            effectiveTetrominoWeight,
            true,
            isTightSculptedRoom,
            selected,
            previousIds,
            rng
          );
          let heavyIdx = -1;
          let worstWeight = -Infinity;
          for (let i = 0; i < TRAY_SIZE; i++) {
            if (canTemplateClearLineOnGrid(grid, selected[i], lineStats)) continue;
            const w = selected[i].cells.length * 4 + getTemplateDifficulty(selected[i]);
            if (w > worstWeight) {
              worstWeight = w;
              heavyIdx = i;
            }
          }
          if (heavyIdx === -1) break;
          selected[heavyIdx] = chosenClearer;
          canFitById.set(chosenClearer.shapeId, true);
        }
      }
    }

    // 1b. When board gets >= 46% full in friendly worlds (Şirin Ev & Deniz Feneri),
    // ensure >= 2 slots are ultra-nimble (<= 3 cells); at >= 56% full, make all 3 nimble
    // so mindless casual play without overthinking still wins smoothly!
    if (occupancyRatio >= 0.46) {
      const targetNimbles = occupancyRatio >= 0.56 ? TRAY_SIZE : 2;
      const tinyNimbles = fittingPool.filter((t) => t.cells.length <= 2);
      const nimblePool =
        tinyNimbles.length > 0
          ? tinyNimbles
          : fittingPool.filter((t) => t.cells.length <= 3);
      if (nimblePool.length > 0) {
        for (let nPass = 0; nPass < targetNimbles; nPass++) {
          const nimbleCount = selected.filter((t) => t.cells.length <= 3).length;
          if (nimbleCount >= targetNimbles) break;
          let bigIdx = -1;
          let maxLen = 0;
          for (let i = 0; i < TRAY_SIZE; i++) {
            if (selected[i].cells.length > maxLen) {
              maxLen = selected[i].cells.length;
              bigIdx = i;
            }
          }
          if (bigIdx === -1 || maxLen <= 3) break;
          const otherTwo = selected.filter((_, idx) => idx !== bigIdx);
          const picked = pickTemplateFromPool(
            nimblePool,
            0.2,
            true,
            isTightSculptedRoom,
            otherTwo,
            previousIds,
            rng
          );
          selected[bigIdx] = picked;
          canFitById.set(picked.shapeId, true);
        }
      }
    }

    const nimbleFitting = fittingPool
      .filter((t) => t.cells.length <= 3)
      .sort((a, b) => a.cells.length - b.cells.length);
    const tinyFallback = nimbleFitting.length > 0 ? nimbleFitting : fittingPool;

    for (let pass = 0; pass < 6; pass++) {
      const allFitNow = selected.every((t) => canTemplateFitOnGrid(grid, t));
      if (allFitNow && canPlaceTemplatesSequentially(grid, selected)) {
        break;
      }

      let swapIdx = 0;
      let worst = -Infinity;
      for (let i = 0; i < TRAY_SIZE; i++) {
        const fits = canTemplateFitOnGrid(grid, selected[i]);
        const score =
          (fits ? 0 : 100) +
          selected[i].cells.length * 4 +
          getTemplateDifficulty(selected[i]);
        if (score > worst) {
          worst = score;
          swapIdx = i;
        }
      }

      const currentSize = selected[swapIdx].cells.length;
      const lighterCandidates = tinyFallback.filter(
        (t) =>
          t.cells.length < currentSize ||
          (currentSize <= 1 && t.shapeId === 'DOT1')
      );
      const swapPool =
        lighterCandidates.length > 0 ? lighterCandidates : tinyFallback;
      const lineClearSwaps = swapPool.filter((t) =>
        canTemplateClearLineOnGrid(grid, t, lineStats)
      );
      const finalSwapPool =
        lineClearSwaps.length > 0 ? lineClearSwaps : swapPool;
      const otherTwo = selected.filter((_, idx) => idx !== swapIdx);
      const picked =
        pass >= 4
          ? finalSwapPool[0]
          : pickTemplateFromPool(
              finalSwapPool,
              0.3,
              true,
              isTightSculptedRoom,
              otherTwo,
              previousIds,
              rng
            );
      selected[swapIdx] = picked;
      canFitById.set(picked.shapeId, true);
    }
  }

  // Step 3d: Feature #7 — Invisible Flow DDA Balancing (Silent Precision-Fit Rescue & Combo Catalyst)
  if (flowDdaMode === 'rescue' && !friendlyAssist && fittingPool.length > 0) {
    const lineStats = buildLineEmptyStats(grid);
    const hasClearerAlready = selected.some(
      (t) =>
        canFitById.get(t.shapeId) === true &&
        canTemplateClearLineOnGrid(grid, t, lineStats)
    );

    if (!hasClearerAlready) {
      // Find a precision-fit savior that directly completes a line on the live board,
      // or falls back to a nimble 1–3 cell pocket-filler that keeps the tray sequentially playable.
      const lineClearers = fittingPool.filter(
        (t) =>
          t.cells.length <= 4 &&
          canTemplateClearLineOnGrid(grid, t, lineStats)
      );
      const nimbleSaviors = fittingPool.filter((t) => t.cells.length <= 3);
      const saviorCandidates =
        lineClearers.length > 0 ? lineClearers : nimbleSaviors;

      if (saviorCandidates.length > 0) {
        // Replace the heaviest / non-fitting slot while staying within maxDealDifficulty
        let replaceIdx = 0;
        let worstWeight = -Infinity;
        for (let i = 0; i < TRAY_SIZE; i++) {
          const fits = canFitById.get(selected[i].shapeId) === true;
          const w =
            (fits ? 0 : 100) +
            selected[i].cells.length * 4 +
            getTemplateDifficulty(selected[i]);
          if (w > worstWeight) {
            worstWeight = w;
            replaceIdx = i;
          }
        }
        const otherTwo = selected.filter((_, idx) => idx !== replaceIdx);
        const otherTwoDiff =
          getTemplateDifficulty(otherTwo[0]) +
          getTemplateDifficulty(otherTwo[1]);
        const budgetLeft = Math.max(1, maxDealDifficulty - otherTwoDiff);
        const withinBudget = saviorCandidates.filter(
          (t) => getTemplateDifficulty(t) <= budgetLeft
        );
        const finalPool =
          withinBudget.length > 0 ? withinBudget : saviorCandidates;
        const chosenSavior = pickTemplateFromPool(
          finalPool,
          0.35,
          true,
          isTightSculptedRoom,
          otherTwo,
          previousIds,
          rng
        );
        selected[replaceIdx] = chosenSavior;
        canFitById.set(chosenSavior.shapeId, true);
      }
    }

    // Ensure sequential 3-piece playability during deep rescue (>=2 fails) whenever possible
    if (!canPlaceTemplatesSequentially(grid, selected)) {
      const tinyFitting = fittingPool
        .filter((t) => t.cells.length <= 3)
        .sort((a, b) => a.cells.length - b.cells.length);
      if (tinyFitting.length > 0) {
        for (let pass = 0; pass < 2; pass++) {
          if (canPlaceTemplatesSequentially(grid, selected)) break;
          let bigIdx = -1;
          let maxLen = 0;
          for (let i = 0; i < TRAY_SIZE; i++) {
            if (selected[i].cells.length > maxLen) {
              maxLen = selected[i].cells.length;
              bigIdx = i;
            }
          }
          if (bigIdx === -1 || maxLen <= 2) break;
          const otherTwo = selected.filter((_, idx) => idx !== bigIdx);
          const swap = pickTemplateFromPool(
            tinyFitting,
            0.25,
            true,
            isTightSculptedRoom,
            otherTwo,
            previousIds,
            rng
          );
          selected[bigIdx] = swap;
          canFitById.set(swap.shapeId, true);
        }
      }
    }
  } else if (
    flowDdaMode === 'combo' &&
    !friendlyAssist &&
    fittingPool.length > 0
  ) {
    // Player is cruising smoothly: elevate an L / J / T / 2x2 combo-catalyst piece
    // prioritizing multi-line (2+) or crisp 1-line clear setups on the live grid.
    const lineStats = buildLineEmptyStats(grid);
    const catalystFitting = fittingPool.filter((t) =>
      COMBO_CATALYST_SHAPE_IDS.has(t.shapeId)
    );

    if (catalystFitting.length > 0) {
      const multiLineCatalysts: PieceTemplate[] = [];
      const singleLineCatalysts: PieceTemplate[] = [];
      for (const tpl of catalystFitting) {
        const clears = maxSimultaneousClearsForTemplate(grid, tpl, lineStats);
        if (clears >= 2) {
          multiLineCatalysts.push(tpl);
        } else if (clears === 1) {
          singleLineCatalysts.push(tpl);
        }
      }

      const hasCatalystAlready = selected.some((t) =>
        COMBO_CATALYST_SHAPE_IDS.has(t.shapeId)
      );
      const chosenPool =
        multiLineCatalysts.length > 0
          ? multiLineCatalysts
          : singleLineCatalysts.length > 0
            ? singleLineCatalysts
            : !hasCatalystAlready && nextUnit(rng) < 0.6
              ? catalystFitting
              : [];

      if (chosenPool.length > 0) {
        // Pick a non-catalyst slot to gently swap while preserving difficulty budget & fit count
        let swapIdx = -1;
        for (let i = 0; i < TRAY_SIZE; i++) {
          if (!COMBO_CATALYST_SHAPE_IDS.has(selected[i].shapeId)) {
            swapIdx = i;
            break;
          }
        }
        if (swapIdx === -1 && multiLineCatalysts.length > 0) {
          swapIdx = 0;
        }
        if (swapIdx !== -1) {
          const otherTwo = selected.filter((_, idx) => idx !== swapIdx);
          const otherTwoDiff =
            getTemplateDifficulty(otherTwo[0]) +
            getTemplateDifficulty(otherTwo[1]);
          const budgetLeft = maxDealDifficulty - otherTwoDiff;
          const withinBudget = chosenPool.filter(
            (t) => getTemplateDifficulty(t) <= budgetLeft
          );
          if (withinBudget.length > 0) {
            const catalyst = pickTemplateFromPool(
              withinBudget,
              0.92,
              false,
              isTightSculptedRoom,
              otherTwo,
              previousIds,
              rng
            );
            selected[swapIdx] = catalyst;
            canFitById.set(catalyst.shapeId, true);
          }
        }
      }
    }
  }

  // Step 4: Detect Color & Fruit goals, resolve color-mode block colors & fruit eligibility
  const unmetGemGoals = getUnmetGemGoals(options.goals);
  const unmetColorGoals = getUnmetColorGoals(options.goals);
  const unmetColorSet = new Set<BlockColor>(
    unmetColorGoals.map((entry) => entry.color)
  );
  const positiveColorWeightEntries = getPositiveColorWeightEntries(
    options.colorSpawnWeights
  );
  const hasAnyColorGoal =
    options.goals?.some((goal) => goal.type === 'color') ?? false;
  const hasColorMode =
    unmetColorGoals.length > 0 || positiveColorWeightEntries.length > 0;

  // On pure color levels (no unmet gem goals AND gemSpawnChance === 0 or empty gemSpawnWeights),
  // spawn 0 fruits so the board stays pure glossy colored tiles.
  const isPureColorLevel =
    (hasColorMode || hasAnyColorGoal) &&
    unmetGemGoals.length === 0 &&
    (baseGemSpawnChance === 0 || !hasPositiveGemWeights(options.gemSpawnWeights));

  const effectiveGemSpawnChance = isPureColorLevel ? 0 : gemSpawnChance;

  const totalRemainingGemGoals = unmetGemGoals.reduce(
    (sum, entry) => sum + entry.deficit,
    0
  );
  const isHighHarvest =
    totalRemainingGemGoals >= HIGH_HARVEST_REMAINING_THRESHOLD;
  const isMediumHarvest =
    totalRemainingGemGoals >= MEDIUM_HARVEST_REMAINING_THRESHOLD;

  // Pre-assign target block colors when color goals or colorSpawnWeights are active
  // (Leaving non-color levels/modes 100% untouched for exact backward compatibility.)
  const slotColors: Array<BlockColor | null> = [null, null, null];
  const isProtectedTargetColorSlot: boolean[] = [false, false, false];
  const unhostedUnmetFruits =
    unmetColorGoals.length > 0 && unmetGemGoals.length > 0
      ? unmetGemGoals.filter(
          (gg) =>
            !unmetColorGoals.some(
              (cg) => pickContrastingBlockColor(cg.color, gg.gem) === cg.color
            )
        )
      : [];
  let dedicatedUnhostedFruitSlot = -1;

  const boardPurgeColor = options.boardPurgeColor;
  const purgeContrastEntries = boardPurgeColor
    ? positiveColorWeightEntries.filter((entry) => entry.color !== boardPurgeColor)
    : [];
  const purgeFallbackColors: BlockColor[] = boardPurgeColor
    ? (['amber', 'cyan', 'emerald', 'rose', 'sapphire', 'crimson', 'amethyst'] as BlockColor[]).filter(
        (c) => c !== boardPurgeColor
      )
    : [];

  if (boardPurgeColor) {
    // Board-Purge ("Başlangıç Taşlarını Temizle") levels:
    // Player tray pieces MUST NEVER share the pre-filled board relic color!
    const pickedContrast: BlockColor[] = [];
    for (let slotIndex = 0; slotIndex < TRAY_SIZE; slotIndex++) {
      const pickedSet = new Set(pickedContrast);
      let chosenColor: BlockColor;
      if (purgeContrastEntries.length > 0) {
        chosenColor = weightedPick(
          purgeContrastEntries,
          (entry) =>
            purgeContrastEntries.length >= 2 && pickedSet.has(entry.color)
              ? entry.weight * SAME_TRAY_COLOR_REPEAT_DAMPING
              : entry.weight,
          rng
        ).color;
      } else {
        chosenColor =
          purgeFallbackColors[
            Math.floor(nextUnit(rng) * purgeFallbackColors.length)
          ] ?? 'amber';
      }
      slotColors[slotIndex] = chosenColor;
      isProtectedTargetColorSlot[slotIndex] = true;
      pickedContrast.push(chosenColor);
    }
  } else if (hasColorMode) {
    if (unmetColorGoals.length > 0) {
      // If any unmet target fruit clashes with EVERY unmet target color (e.g. Strawberry + Crimson-only),
      // reserve 1 fitting slot as a dedicated contrasting fruit-carrier so BOTH goals advance steadily.
      if (unhostedUnmetFruits.length > 0 && effectiveGemSpawnChance > 0) {
        const fittingSlots = [0, 1, 2].filter(
          (i) => canFitById.get(selected[i].shapeId) === true
        );
        const carrierBase = fittingSlots.length > 0 ? fittingSlots : [0, 1, 2];
        const largeCarriers = carrierBase.filter(
          (i) => selected[i].cells.length >= 4
        );
        const carrierPool =
          largeCarriers.length > 0 ? largeCarriers : carrierBase;
        dedicatedUnhostedFruitSlot =
          carrierPool[Math.floor(nextUnit(rng) * carrierPool.length)];
      }

      const pickedTargetColors: BlockColor[] = [];
      for (let slotIndex = 0; slotIndex < TRAY_SIZE; slotIndex++) {
        if (slotIndex === dedicatedUnhostedFruitSlot) {
          slotColors[slotIndex] = selected[slotIndex].defaultColor;
          isProtectedTargetColorSlot[slotIndex] = false;
          continue;
        }

        const useTargetColor =
          isPureColorLevel ||
          dedicatedUnhostedFruitSlot !== -1 ||
          nextUnit(rng) < HYBRID_TARGET_COLOR_SPAWN_RATE;

        if (useTargetColor) {
          const chosenColor = pickDeficitWeightedTargetColor(
            unmetColorGoals,
            options.colorSpawnWeights,
            pickedTargetColors,
            rng
          );
          slotColors[slotIndex] = chosenColor;
          isProtectedTargetColorSlot[slotIndex] = true;
          pickedTargetColors.push(chosenColor);
        } else if (positiveColorWeightEntries.length > 0) {
          const fallbackEntry = weightedPick(
            positiveColorWeightEntries,
            (entry) => entry.weight,
            rng
          );
          slotColors[slotIndex] = fallbackEntry.color;
          isProtectedTargetColorSlot[slotIndex] = unmetColorSet.has(
            fallbackEntry.color
          );
          if (isProtectedTargetColorSlot[slotIndex]) {
            pickedTargetColors.push(fallbackEntry.color);
          }
        } else {
          slotColors[slotIndex] = selected[slotIndex].defaultColor;
          isProtectedTargetColorSlot[slotIndex] = false;
        }
      }
    } else if (positiveColorWeightEntries.length > 0) {
      // All color goals met (or colorSpawnWeights-only config): draw strictly from configured positive weights
      const pickedConfigured: BlockColor[] = [];
      for (let slotIndex = 0; slotIndex < TRAY_SIZE; slotIndex++) {
        const pickedSet = new Set(pickedConfigured);
        const chosenColor = weightedPick(
          positiveColorWeightEntries,
          (entry) =>
            positiveColorWeightEntries.length >= 2 && pickedSet.has(entry.color)
              ? entry.weight * SAME_TRAY_COLOR_REPEAT_DAMPING
              : entry.weight,
          rng
        ).color;
        slotColors[slotIndex] = chosenColor;
        pickedConfigured.push(chosenColor);
      }
    }
  }

  // Decide which tray pieces carry embedded fruits/gems
  const carriesGem: boolean[] = [false, false, false];

  if (effectiveGemSpawnChance > 0) {
    if (isHighHarvest || (friendlyAssist && unmetGemGoals.length > 0)) {
      // Abundant harvest & World 1 Cozy House: EVERY spawned block carries target fruits!
      carriesGem[0] = true;
      carriesGem[1] = true;
      carriesGem[2] = true;
    } else {
      const effectiveBlockGemChance = isMediumHarvest
        ? Math.max(effectiveGemSpawnChance, 0.88)
        : effectiveGemSpawnChance;
      for (let i = 0; i < TRAY_SIZE; i++) {
        carriesGem[i] = nextUnit(rng) < effectiveBlockGemChance;
      }

      // Guarantee at least 1 block in every deal carries an embedded fruit/gem
      if (!carriesGem[0] && !carriesGem[1] && !carriesGem[2]) {
        const fittingIndices = [0, 1, 2].filter(
          (i) => canFitById.get(selected[i].shapeId) === true
        );
        const baseCandidates =
          fittingIndices.length > 0 ? fittingIndices : [0, 1, 2];
        const largeCandidates = baseCandidates.filter(
          (i) => selected[i].cells.length >= 4
        );
        const forcedPool =
          largeCandidates.length > 0 ? largeCandidates : baseCandidates;
        const forcedSlot =
          forcedPool[Math.floor(nextUnit(rng) * forcedPool.length)];
        carriesGem[forcedSlot] = true;
      }
    }

    if (dedicatedUnhostedFruitSlot !== -1) {
      carriesGem[dedicatedUnhostedFruitSlot] = true;
    }
  }

  // Step 5: Embed fruits/gems onto chosen piece cells (with hybrid target-color contrast rule)
  const doubleGemChance = Math.min(0.28, effectiveGemSpawnChance * 0.3);
  const gemsPerSlot: Array<Record<number, GemType>> = [{}, {}, {}];
  const nonGemCellIndicesPerSlot: number[][] = [[], [], []];

  const embedFruitsOnSlot = (
    slotIndex: number,
    fruitPool: ReadonlyArray<{ gem: GemType; deficit: number }> | null
  ): void => {
    const template = selected[slotIndex];
    const gemsByCellIndex = gemsPerSlot[slotIndex];

    if (fruitPool !== null) {
      // Hybrid contrast-filtered or unhosted unmet fruit pool
      if (fruitPool.length === 0) return;

      const cellIndices = isMediumHarvest
        ? pickHarvestGemCellIndices(
            template,
            pickHarvestGemCount(template, totalRemainingGemGoals, rng),
            rng
          )
        : pickBalancedGemCellIndices(
            template,
            template.cells.length >= 4 && nextUnit(rng) < doubleGemChance
              ? 2
              : 1,
            rng
          );

      if (cellIndices.length === 2 && fruitPool.length >= 2) {
        const [gemA, gemB] = pickTwoDistinctUnmetGoalGems(
          fruitPool,
          options.gemSpawnWeights,
          streak,
          rng
        );
        gemsByCellIndex[cellIndices[0]] = gemA;
        gemsByCellIndex[cellIndices[1]] = gemB;
      } else {
        for (const cellIndex of cellIndices) {
          gemsByCellIndex[cellIndex] = pickDeficitWeightedHarvestFruit(
            fruitPool,
            rng
          );
        }
      }
      return;
    }

    if (isMediumHarvest && unmetGemGoals.length > 0) {
      const harvestCount = pickHarvestGemCount(
        template,
        totalRemainingGemGoals,
        rng
      );
      const cellIndices = pickHarvestGemCellIndices(
        template,
        harvestCount,
        rng
      );
      if (cellIndices.length === 2 && unmetGemGoals.length >= 2) {
        const [gemA, gemB] = pickTwoDistinctUnmetGoalGems(
          unmetGemGoals,
          options.gemSpawnWeights,
          streak,
          rng
        );
        gemsByCellIndex[cellIndices[0]] = gemA;
        gemsByCellIndex[cellIndices[1]] = gemB;
      } else {
        for (const cellIndex of cellIndices) {
          gemsByCellIndex[cellIndex] = pickDeficitWeightedHarvestFruit(
            unmetGemGoals,
            rng
          );
        }
      }
    } else {
      const canCarryTwo = template.cells.length >= 4;
      const gemCount: 1 | 2 =
        canCarryTwo && nextUnit(rng) < doubleGemChance ? 2 : 1;

      const cellIndices = pickBalancedGemCellIndices(template, gemCount, rng);
      if (cellIndices.length === 2 && unmetGemGoals.length >= 2) {
        const [gemA, gemB] = pickTwoDistinctUnmetGoalGems(
          unmetGemGoals,
          options.gemSpawnWeights,
          streak,
          rng
        );
        gemsByCellIndex[cellIndices[0]] = gemA;
        gemsByCellIndex[cellIndices[1]] = gemB;
      } else {
        for (const cellIndex of cellIndices) {
          gemsByCellIndex[cellIndex] = pickGemForBlock(
            options.goals,
            options.gemSpawnWeights,
            rng,
            streak
          );
        }
      }
    }
  };

  for (let slotIndex = 0; slotIndex < TRAY_SIZE; slotIndex++) {
    const template = selected[slotIndex];

    if (carriesGem[slotIndex]) {
      if (slotIndex === dedicatedUnhostedFruitSlot && unhostedUnmetFruits.length > 0) {
        // Dedicated slot carries unmet fruit(s) that clash with all unmet target colors
        embedFruitsOnSlot(slotIndex, unhostedUnmetFruits);
      } else if (isProtectedTargetColorSlot[slotIndex] && slotColors[slotIndex]) {
        // CRITICAL Hybrid Contrast Rule: NEVER overwrite an unmet target block color.
        // Only place unmet target fruits that already contrast cleanly against this color;
        // if none contrast, leave this block fruit-free (pure glossy target color).
        const targetColor = slotColors[slotIndex]!;
        const compatibleUnmetFruits = unmetGemGoals.filter(
          (entry) => pickContrastingBlockColor(targetColor, entry.gem) === targetColor
        );
        if (compatibleUnmetFruits.length > 0) {
          embedFruitsOnSlot(slotIndex, compatibleUnmetFruits);
        } else if (unmetGemGoals.length === 0) {
          // All fruit goals finished, only color goal remains: place only contrasting configured fruits if any
          const contrastingConfigured = ALL_GEMS.filter(
            (gem) =>
              (options.gemSpawnWeights?.[gem] ?? 0) > 0 &&
              pickContrastingBlockColor(targetColor, gem) === targetColor
          ).map((gem) => ({
            gem,
            deficit: options.gemSpawnWeights?.[gem] ?? 1,
          }));
          if (contrastingConfigured.length > 0) {
            embedFruitsOnSlot(slotIndex, contrastingConfigured);
          }
        }
      } else {
        embedFruitsOnSlot(slotIndex, null);
      }
    }

    for (let idx = 0; idx < template.cells.length; idx++) {
      if (gemsPerSlot[slotIndex][idx] == null) {
        nonGemCellIndicesPerSlot[slotIndex].push(idx);
      }
    }
  }

  // Hybrid safety net: if unmet fruit goals exist and every slot ended up fruit-free
  // (e.g. a dominant single color >3× deficit clashed with all fruits on all 3 slots),
  // convert 1 slot into a contrasting fruit-carrier while keeping 2 pure target-color slots.
  if (
    effectiveGemSpawnChance > 0 &&
    unmetGemGoals.length > 0 &&
    gemsPerSlot.every((map) => Object.keys(map).length === 0)
  ) {
    const nonProtectedIdx = [0, 1, 2].findIndex(
      (i) => !isProtectedTargetColorSlot[i]
    );
    const rescueSlot = nonProtectedIdx !== -1 ? nonProtectedIdx : TRAY_SIZE - 1;
    isProtectedTargetColorSlot[rescueSlot] = false;
    slotColors[rescueSlot] = selected[rescueSlot].defaultColor;
    embedFruitsOnSlot(rescueSlot, unmetGemGoals);
    nonGemCellIndicesPerSlot[rescueSlot] = [];
    for (let idx = 0; idx < selected[rescueSlot].cells.length; idx++) {
      if (gemsPerSlot[rescueSlot][idx] == null) {
        nonGemCellIndicesPerSlot[rescueSlot].push(idx);
      }
    }
  }

  // Step 6: Special Power-Cell Priority Guard (<= 1 special per piece AND <= 1 per 3-piece deal)
  const specialsPerSlot: Array<Record<number, SpecialTileType>> = [{}, {}, {}];

  if (specialSpawnChance > 0) {
    const triggeredSlots: number[] = [];
    for (let slotIndex = 0; slotIndex < TRAY_SIZE; slotIndex++) {
      if (
        nonGemCellIndicesPerSlot[slotIndex].length > 0 &&
        nextUnit(rng) < specialSpawnChance
      ) {
        triggeredSlots.push(slotIndex);
      }
    }

    if (triggeredSlots.length > 0) {
      const fittingTriggered = triggeredSlots.filter(
        (idx) => canFitById.get(selected[idx].shapeId) === true
      );
      const priorityBase =
        fittingTriggered.length > 0 ? fittingTriggered : triggeredSlots;
      const largePriority = priorityBase.filter(
        (idx) => selected[idx].cells.length >= 4
      );
      const finalCandidates =
        largePriority.length > 0 ? largePriority : priorityBase;
      const chosenSlot =
        finalCandidates[Math.floor(nextUnit(rng) * finalCandidates.length)];

      const specialCellIdx = pickCentroidWeightedCellIndex(
        selected[chosenSlot].cells,
        nonGemCellIndicesPerSlot[chosenSlot],
        rng
      );
      specialsPerSlot[chosenSlot][specialCellIdx] = pickSpecialTile(
        rng,
        options.allowCuteBombSpecial !== false
      );
    }
  }

  // Step 7: Build final TrayPiece objects with High-Contrast Gem-to-Tile Color Guard
  // (Protected unmet target block colors are NEVER overwritten!)
  const pieces = selected.map((template, slotIndex) => {
    const gemsByCellIndex = gemsPerSlot[slotIndex];
    const specialsByCellIndex = specialsPerSlot[slotIndex];

    const embeddedGems = Object.values(gemsByCellIndex);
    let color: BlockColor = slotColors[slotIndex] ?? template.defaultColor;
    if (boardPurgeColor && color === boardPurgeColor) {
      color = purgeFallbackColors[slotIndex % purgeFallbackColors.length] ?? 'amber';
    }
    if (!isProtectedTargetColorSlot[slotIndex] && embeddedGems.length > 0) {
      for (const gem of embeddedGems) {
        color = pickContrastingBlockColor(color, gem);
      }
    }

    const suffix = Math.floor(nextUnit(rng) * 0x100000)
      .toString(36)
      .padStart(4, '0');
    const uid = `piece-${options.dealIndex}-${slotIndex}-${suffix}`;

    return createTrayPieceFromTemplate(template, uid, {
      color,
      gemsByCellIndex,
      specialsByCellIndex,
      canFit: canFitById.get(template.shapeId) ?? false,
    });
  });

  return {
    pieces,
    isRescueDeal: isTenseBoard || isSilentDdaRescue,
    dealDifficulty: computeDealDifficulty(pieces),
    flowDdaMode,
  };
}

/**
 * Smart fair 3-piece tray spawner. Returns exactly 3 unplaced `TrayPiece` objects.
 */
export function spawnTrayPieces(
  grid: BoardGrid,
  options: SpawnOptions
): TrayPiece[] {
  return spawnTrayPiecesWithMeta(grid, options).pieces;
}

/**
 * Builds a curated 3-piece opening tray from handcrafted `StarterPieceSpec[]`.
 * Applies explicit colors (or template defaults with gem high-contrast guard),
 * attaches embedded gems & special power-cells, computes accurate wall-aware
 * `canFit`, and cleanly fills any missing slots (< 3 specs) via `spawnTrayPieces`.
 */
export function createStarterTrayFromSpecs(
  grid: BoardGrid,
  specs: StarterPieceSpec[],
  dealIndex = 0
): TrayPiece[] {
  const curatedSpecs = specs.slice(0, TRAY_SIZE);

  const curatedPieces: TrayPiece[] = curatedSpecs.map((spec, slotIndex) => {
    const template = getPieceTemplate(spec.shapeId);
    let color: BlockColor = spec.color ?? template.defaultColor;
    if (!spec.color && spec.gems) {
      for (const gem of Object.values(spec.gems)) {
        color = pickContrastingBlockColor(color, gem);
      }
    }

    const uid = `starter-${dealIndex}-${slotIndex}-${spec.shapeId}`;
    return createTrayPieceFromTemplate(template, uid, {
      color,
      gemsByCellIndex: spec.gems,
      specialsByCellIndex: spec.specials,
      canFit: canTemplateFitOnGrid(grid, template),
    });
  });

  if (curatedPieces.length >= TRAY_SIZE) {
    return curatedPieces;
  }

  const needed = TRAY_SIZE - curatedPieces.length;
  const fallbackTray = spawnTrayPieces(grid, {
    dealIndex,
    previousShapeIds: curatedPieces.map((p) => p.shapeId),
  });

  // Prioritize fitting fallback pieces first so partial starter trays stay playable
  const prioritizedFallback = [
    ...fallbackTray.filter((p) => p.canFit),
    ...fallbackTray.filter((p) => !p.canFit),
  ];

  return [...curatedPieces, ...prioritizedFallback.slice(0, needed)];
}
