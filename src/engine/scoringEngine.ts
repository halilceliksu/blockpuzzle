import type {
  ClearedCellEvent,
  ClearedGemEvent,
  GemType,
  LevelGoal,
  MoveGrade,
} from '../types/game';

/**
 * Base point values awarded for collecting each jewel type.
 */
export const GEM_POINT_VALUES: Record<GemType, number> = {
  diamond: 120,
  gold: 80,
  ruby: 90,
  emerald: 90,
  sapphire: 95,
};

export interface MoveScoreParams {
  placedCellCount: number;
  linesCleared: number;
  streakCount: number;
  collectedGems: ClearedGemEvent[];
  iceMeltedCount: number;
  locksBrokenCount: number;
  allClearBonus: boolean;
  /** True while Aurelia Fever / Zone mode is active (applies 2× move points). */
  feverActive?: boolean;
  /** True if a cleared cell triggered a `multiplier2x` special tile (applies 2× move points). */
  hasMultiplier2x?: boolean;
  /** Optional cleared cells list; automatically detects any `special === 'multiplier2x'` cell. */
  clearedCells?: ClearedCellEvent[];
  /** Number of laser (`row_blast` / `col_blast`) or `prism` special tiles triggered (+85 pts each). */
  specialChainCount?: number;
  /** True when clearing lines from a critically full board (+150 Clutch Save bonus). */
  clutchSave?: boolean;
  /** True when clearing >= 5 cells of one color or >= 3 gems of one type (+120 Harmony bonus). */
  harmonyBonus?: boolean;
}

export interface MoveScoreResult {
  pointsEarned: number;
  comboMultiplier: number;
}

export interface MoveGradeParams {
  moves: number;
  parMoves?: number;
  stars: number;
  maxStreak: number;
  allClearCount?: number;
}

const PLACEMENT_POINTS_PER_CELL = 10;
const ICE_MELT_POINTS = 40;
const LOCK_BREAK_POINTS = 35;
const ALL_CLEAR_BONUS_POINTS = 600;
const SPECIAL_CHAIN_BONUS_POINTS = 85;
const CLUTCH_SAVE_BONUS_POINTS = 150;
const HARMONY_BONUS_POINTS = 120;

const GOLD_GEM_REWARD_BONUS = 15;
const DIAMOND_GEM_REWARD_BONUS = 25;

/**
 * Calculates base points awarded for clearing a given number of lines simultaneously.
 */
function getLineClearBasePoints(linesCleared: number): number {
  if (linesCleared <= 0) {
    return 0;
  }
  if (linesCleared === 1) {
    return 100;
  }
  if (linesCleared === 2) {
    return 260;
  }
  if (linesCleared === 3) {
    return 480;
  }
  return linesCleared * 200;
}

/**
 * Computes total points earned and combo multiplier for a single move or booster effect.
 * Includes special chain bonuses (+85/trigger), Clutch Save (+150), Harmony (+120),
 * and applies 2× multipliers for active Aurelia Fever mode and/or cleared `multiplier2x` tiles.
 */
export function calculateMoveScore(params: MoveScoreParams): MoveScoreResult {
  const {
    placedCellCount,
    linesCleared,
    streakCount,
    collectedGems,
    iceMeltedCount,
    locksBrokenCount,
    allClearBonus,
    feverActive = false,
    hasMultiplier2x = false,
    clearedCells,
    specialChainCount = 0,
    clutchSave = false,
    harmonyBonus = false,
  } = params;

  const placementPoints = Math.max(0, placedCellCount) * PLACEMENT_POINTS_PER_CELL;
  const lineClearBase = getLineClearBasePoints(linesCleared);

  const multiLineBonus = linesCleared > 1 ? (linesCleared - 1) * 0.5 : 0;
  const streakBonus = streakCount > 1 ? (streakCount - 1) * 0.25 : 0;
  const comboMultiplier = 1 + multiLineBonus + streakBonus;

  const lineClearPoints = Math.round(lineClearBase * comboMultiplier);

  const gemPoints = collectedGems.reduce(
    (sum, event) => sum + GEM_POINT_VALUES[event.gem],
    0,
  );
  const icePoints = Math.max(0, iceMeltedCount) * ICE_MELT_POINTS;
  const lockPoints = Math.max(0, locksBrokenCount) * LOCK_BREAK_POINTS;
  const boardClearPoints = allClearBonus ? ALL_CLEAR_BONUS_POINTS : 0;
  const specialChainPoints = Math.max(0, specialChainCount) * SPECIAL_CHAIN_BONUS_POINTS;
  const clutchSavePoints = clutchSave ? CLUTCH_SAVE_BONUS_POINTS : 0;
  const harmonyBonusPoints = harmonyBonus ? HARMONY_BONUS_POINTS : 0;

  const basePoints =
    placementPoints +
    lineClearPoints +
    gemPoints +
    icePoints +
    lockPoints +
    boardClearPoints +
    specialChainPoints +
    clutchSavePoints +
    harmonyBonusPoints;

  const specialMultiplierTriggered =
    hasMultiplier2x ||
    Boolean(clearedCells?.some((cell) => cell.special === 'multiplier2x'));

  let bonusMultiplier = 1;
  if (feverActive) {
    bonusMultiplier *= 2;
  }
  if (specialMultiplierTriggered) {
    bonusMultiplier *= 2;
  }

  const pointsEarned = Math.round(basePoints * bonusMultiplier);

  return {
    pointsEarned,
    comboMultiplier,
  };
}

/**
 * Calculates earned star rating (1–3 on victory, or 0 if not yet victorious).
 * Guarantees at least 1 star upon winning a level.
 */
export function calculateStars(
  score: number,
  thresholds: [number, number, number],
  isVictory = true,
): number {
  if (!isVictory) {
    return 0;
  }
  if (score >= thresholds[2]) {
    return 3;
  }
  if (score >= thresholds[1]) {
    return 2;
  }
  return 1;
}

/**
 * Calculates gold earned upon completing a level based on star rating and collected precious gems.
 */
export function calculateLevelGoldReward(
  baseRewardGold: number,
  stars: number,
  collectedGoldGems: number,
  collectedDiamonds: number,
): number {
  const safeBase = Math.max(0, baseRewardGold);
  const starMultiplier =
    stars >= 3 ? 1.5 : stars === 2 ? 1.25 : stars === 1 ? 1.0 : 0;

  const starReward = Math.round(safeBase * starMultiplier);
  const gemReward =
    Math.max(0, collectedGoldGems) * GOLD_GEM_REWARD_BONUS +
    Math.max(0, collectedDiamonds) * DIAMOND_GEM_REWARD_BONUS;

  return Math.max(0, starReward + gemReward);
}

/**
 * Computes Blitz mode time extension seconds earned for a move:
 * 0 for 0 lines, +4s for 1 line, +8s for 2 lines, +13s for 3+ lines,
 * plus an extra +15s when achieving an All-Clear.
 */
export function calculateBlitzTimeDelta(
  linesCleared: number,
  allClearBonus: boolean,
): number {
  if (linesCleared <= 0) {
    return 0;
  }
  const baseDelta = linesCleared === 1 ? 4 : linesCleared === 2 ? 8 : 13;
  return baseDelta + (allClearBonus ? 15 : 0);
}

/**
 * Evaluates a tactical efficiency grade ('S' | 'A' | 'B' | 'C') for a run
 * based on stars earned, move count vs parMoves, max streak, and all-clears.
 */
export function calculateMoveGrade(params: MoveGradeParams): MoveGrade {
  const { moves, parMoves, stars, maxStreak, allClearCount = 0 } = params;
  const safeMoves = Math.max(0, moves);
  const safeStreak = Math.max(0, maxStreak);
  const safeAllClears = Math.max(0, allClearCount);

  let gradePoints = 0;

  // 1. Star performance
  if (stars >= 3) {
    gradePoints += 50;
  } else if (stars === 2) {
    gradePoints += 32;
  } else if (stars === 1) {
    gradePoints += 18;
  }

  // 2. Move efficiency relative to parMoves (or baseline when no par is defined)
  if (parMoves !== undefined && parMoves > 0) {
    if (safeMoves <= parMoves) {
      gradePoints += 35;
    } else if (safeMoves <= Math.ceil(parMoves * 1.25)) {
      gradePoints += 20;
    } else if (safeMoves <= Math.ceil(parMoves * 1.6)) {
      gradePoints += 10;
    }
  } else if (stars > 0) {
    gradePoints += safeStreak >= 3 || safeAllClears >= 1 ? 18 : 10;
  }

  // 3. Streak mastery
  if (safeStreak >= 5) {
    gradePoints += 25;
  } else if (safeStreak >= 3) {
    gradePoints += 18;
  } else if (safeStreak >= 2) {
    gradePoints += 10;
  } else if (safeStreak >= 1) {
    gradePoints += 5;
  }

  // 4. All-clear mastery (capped at 2)
  gradePoints += Math.min(2, safeAllClears) * 15;

  if (gradePoints >= 85) {
    return 'S';
  }
  if (gradePoints >= 62) {
    return 'A';
  }
  if (gradePoints >= 38) {
    return 'B';
  }
  return 'C';
}

/**
 * Estimates average completion progress across all active level goals,
 * clamping each individual goal's contribution to `[0, 1]` before averaging
 * and returning a clamped `[0, 1]` ratio (`0` when `goals` is empty).
 */
export function estimateGoalCompletionRatio(
  goals: LevelGoal[],
  score: number,
): number {
  if (goals.length === 0) {
    return 0;
  }

  let sumRatios = 0;
  for (const goal of goals) {
    if (goal.target <= 0) {
      sumRatios += 1;
      continue;
    }
    const progressValue = goal.type === 'score' ? score : goal.current;
    const clampedRatio = Math.max(0, Math.min(1, progressValue / goal.target));
    sumRatios += clampedRatio;
  }

  return Math.max(0, Math.min(1, sumRatios / goals.length));
}
