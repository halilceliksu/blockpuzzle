import type {
  BlockColor,
  BoardGrid,
  BoosterType,
  ClearedCellEvent,
  ClearedGemEvent,
  GameState,
  GameStatus,
  GemType,
  TrayPiece,
} from '../types/game';
import { canPieceMeaningfullyRotate, rotateOffsetsCW } from './pieceLibrary';
import {
  canPieceFitAnywhere,
  checkGoalsCompleted,
  cloneGrid,
  createEmptyCell,
  createEmptyColorCounts,
  DEFAULT_BASE_REWARD_GOLD,
  DEFAULT_STAR_THRESHOLDS,
  hasAnyValidMove,
  rotateTrayPiece,
  undoLastMove,
  updateGoalsProgress,
  updateTrayFitStatus,
  type RefillTrayFn,
} from './boardEngine';
import {
  calculateLevelGoldReward,
  calculateMoveScore,
  calculateStars,
} from './scoringEngine';

/**
 * Shared post-clear state update helper for board-clearing boosters (Hammer & Bomb).
 */
function finalizeBoardClearBooster(
  state: GameState,
  nextGrid: GameState['grid'],
  clearedCells: ClearedCellEvent[],
  collectedGems: ClearedGemEvent[],
  iceMeltedCount: number,
  locksBrokenCount: number,
  starThresholds?: [number, number, number],
  baseRewardGold?: number,
): GameState {
  const { pointsEarned } = calculateMoveScore({
    placedCellCount: 0,
    linesCleared: 0,
    streakCount: 0,
    collectedGems,
    iceMeltedCount,
    locksBrokenCount,
    allClearBonus: false,
    clearedCells,
  });

  const nextScore = state.score + pointsEarned;
  const nextBestMovePoints = Math.max(state.bestMovePoints ?? 0, pointsEarned);

  const nextCollectedGems: Record<GemType, number> = { ...state.collectedGems };
  for (const gemEvent of collectedGems) {
    nextCollectedGems[gemEvent.gem] += 1;
  }

  const nextCollectedColors: Record<BlockColor, number> = state.collectedColors
    ? { ...state.collectedColors }
    : createEmptyColorCounts();
  for (const clearedCell of clearedCells) {
    nextCollectedColors[clearedCell.color] += 1;
  }

  const nextGoals = updateGoalsProgress(state.goals, {
    collectedGems,
    clearedCells,
    iceMeltedCount,
    linesCleared: 0,
    nextScore,
  });

  const nextTray = updateTrayFitStatus(nextGrid, state.tray);

  let nextStatus: GameStatus = hasAnyValidMove(nextGrid, nextTray)
    ? 'playing'
    : 'defeat';
  let nextStarsEarned = state.starsEarned;
  let nextGoldEarned = state.goldEarnedThisRun;

  if (
    (state.mode === 'level' || state.mode === 'daily') &&
    checkGoalsCompleted(nextGoals, nextScore)
  ) {
    nextStatus = 'victory';
    const thresholds = starThresholds ?? DEFAULT_STAR_THRESHOLDS;
    const baseGold = baseRewardGold ?? DEFAULT_BASE_REWARD_GOLD;
    nextStarsEarned = calculateStars(nextScore, thresholds, true);
    nextGoldEarned = calculateLevelGoldReward(
      baseGold,
      nextStarsEarned,
      nextCollectedGems.gold,
      nextCollectedGems.diamond,
    );
  }

  return {
    ...state,
    grid: nextGrid,
    tray: nextTray,
    score: nextScore,
    goals: nextGoals,
    collectedGems: nextCollectedGems,
    collectedColors: nextCollectedColors,
    status: nextStatus,
    activeBooster: null,
    goldEarnedThisRun: nextGoldEarned,
    starsEarned: nextStarsEarned,
    bestMovePoints: nextBestMovePoints,
  };
}

/**
 * Hammer Booster: smashes a single filled cell at (row, col), breaking any lock
 * and melting all ice layers on it, collecting any embedded gem, updating goals,
 * recomputing tray `canFit`, and checking for victory/revive.
 * Returns the unchanged state if the target cell is out of bounds or empty.
 */
export function applyHammerBooster(
  state: GameState,
  row: number,
  col: number,
  starThresholds?: [number, number, number],
  baseRewardGold?: number,
): {
  nextState: GameState;
  cleared: ClearedCellEvent | null;
  collectedGem: ClearedGemEvent | null;
} {
  if (state.status !== 'playing' && state.status !== 'defeat') {
    return { nextState: state, cleared: null, collectedGem: null };
  }

  if (
    !Number.isInteger(row) ||
    !Number.isInteger(col) ||
    row < 0 ||
    row >= state.grid.length ||
    col < 0 ||
    col >= state.grid[row].length
  ) {
    return { nextState: state, cleared: null, collectedGem: null };
  }

  const targetCell = state.grid[row][col];
  if (targetCell.blocked || !targetCell.filled) {
    return { nextState: state, cleared: null, collectedGem: null };
  }

  const nextGrid = cloneGrid(state.grid);
  const cellColor: BlockColor = targetCell.color ?? 'amber';
  const iceMeltedCount = Math.max(0, targetCell.iceLayers);
  const locksBrokenCount = targetCell.locked ? 1 : 0;

  const cleared: ClearedCellEvent = {
    row,
    col,
    color: cellColor,
    gem: targetCell.gem,
    hadIce: targetCell.iceLayers > 0,
    wasLocked: targetCell.locked,
  };
  if (targetCell.special != null) {
    cleared.special = targetCell.special;
  }

  const collectedGem: ClearedGemEvent | null =
    targetCell.gem !== null
      ? {
          row,
          col,
          gem: targetCell.gem,
          color: cellColor,
        }
      : null;

  nextGrid[row][col] = createEmptyCell();

  const nextState = finalizeBoardClearBooster(
    state,
    nextGrid,
    [cleared],
    collectedGem ? [collectedGem] : [],
    iceMeltedCount,
    locksBrokenCount,
    starThresholds,
    baseRewardGold,
  );

  return {
    nextState,
    cleared,
    collectedGem,
  };
}

/**
 * Bomb Booster: blasts a 3x3 area centered on (centerRow, centerCol), clearing
 * every filled cell inside (melting ice, breaking locks, collecting gems),
 * updating goals, recomputing tray `canFit`, and checking for victory/revive.
 * Returns unchanged state if center is out of bounds or no filled cells are in range.
 */
export function applyBombBooster(
  state: GameState,
  centerRow: number,
  centerCol: number,
  starThresholds?: [number, number, number],
  baseRewardGold?: number,
): {
  nextState: GameState;
  clearedCells: ClearedCellEvent[];
  collectedGems: ClearedGemEvent[];
} {
  if (state.status !== 'playing' && state.status !== 'defeat') {
    return { nextState: state, clearedCells: [], collectedGems: [] };
  }

  const numRows = state.grid.length;
  const numCols = numRows > 0 ? state.grid[0].length : 0;

  if (
    !Number.isInteger(centerRow) ||
    !Number.isInteger(centerCol) ||
    centerRow < 0 ||
    centerRow >= numRows ||
    centerCol < 0 ||
    centerCol >= numCols
  ) {
    return { nextState: state, clearedCells: [], collectedGems: [] };
  }

  const minRow = Math.max(0, centerRow - 1);
  const maxRow = Math.min(numRows - 1, centerRow + 1);
  const minCol = Math.max(0, centerCol - 1);
  const maxCol = Math.min(numCols - 1, centerCol + 1);

  let hasAnyFilledTarget = false;
  for (let r = minRow; r <= maxRow && !hasAnyFilledTarget; r++) {
    for (let c = minCol; c <= maxCol; c++) {
      const target = state.grid[r][c];
      if (!target.blocked && target.filled) {
        hasAnyFilledTarget = true;
        break;
      }
    }
  }

  if (!hasAnyFilledTarget) {
    return { nextState: state, clearedCells: [], collectedGems: [] };
  }

  const nextGrid = cloneGrid(state.grid);
  const clearedCells: ClearedCellEvent[] = [];
  const collectedGems: ClearedGemEvent[] = [];
  let iceMeltedCount = 0;
  let locksBrokenCount = 0;

  for (let r = minRow; r <= maxRow; r++) {
    for (let c = minCol; c <= maxCol; c++) {
      const cell = nextGrid[r][c];
      if (cell.blocked || !cell.filled) {
        continue;
      }

      const cellColor: BlockColor = cell.color ?? 'amber';
      iceMeltedCount += Math.max(0, cell.iceLayers);
      if (cell.locked) {
        locksBrokenCount += 1;
      }

      const clearedEvent: ClearedCellEvent = {
        row: r,
        col: c,
        color: cellColor,
        gem: cell.gem,
        hadIce: cell.iceLayers > 0,
        wasLocked: cell.locked,
      };
      if (cell.special != null) {
        clearedEvent.special = cell.special;
      }
      clearedCells.push(clearedEvent);

      if (cell.gem !== null) {
        collectedGems.push({
          row: r,
          col: c,
          gem: cell.gem,
          color: cellColor,
        });
      }

      nextGrid[r][c] = createEmptyCell();
    }
  }

  const nextState = finalizeBoardClearBooster(
    state,
    nextGrid,
    clearedCells,
    collectedGems,
    iceMeltedCount,
    locksBrokenCount,
    starThresholds,
    baseRewardGold,
  );

  return {
    nextState,
    clearedCells,
    collectedGems,
  };
}

/**
 * Shuffle Booster: replaces all unplaced tray pieces (or deals a fresh 3-piece
 * tray when reviving from defeat or when all pieces are unplaced/placed),
 * recomputes `canFit` for every tray piece, and restores `status = 'playing'`
 * whenever at least one move is valid.
 */
export function applyShuffleBooster(
  state: GameState,
  refillTrayFn: RefillTrayFn,
): { nextState: GameState; shuffled: boolean } {
  if (state.status !== 'playing' && state.status !== 'defeat') {
    return { nextState: state, shuffled: false };
  }

  const nextDealIndex = state.dealIndex + 1;
  const freshTray = refillTrayFn(state.grid, state.goals, nextDealIndex);

  if (freshTray.length === 0) {
    return { nextState: state, shuffled: false };
  }

  const unplacedCount = state.tray.filter((piece) => !piece.placed).length;
  const dealingFreshTray =
    state.status === 'defeat' ||
    state.tray.length === 0 ||
    unplacedCount === 0 ||
    unplacedCount === state.tray.length;

  let candidateTray: TrayPiece[];

  if (dealingFreshTray) {
    // Full fresh tray deal on revive from defeat or when replacing the full tray
    candidateTray = freshTray.map((piece) => ({
      ...piece,
      cells: piece.cells.map((cell) => ({ ...cell })),
      placed: false,
    }));
  } else {
    // Replace only unplaced slots, prioritizing dealt pieces that fit on the current board
    const fittingPieces = freshTray.filter((piece) =>
      canPieceFitAnywhere(state.grid, piece),
    );
    const nonFittingPieces = freshTray.filter(
      (piece) => !canPieceFitAnywhere(state.grid, piece),
    );
    const prioritized = [...fittingPieces, ...nonFittingPieces];

    let replacementIdx = 0;
    candidateTray = state.tray.map((piece) => {
      if (piece.placed) {
        return {
          ...piece,
          cells: piece.cells.map((cell) => ({ ...cell })),
        };
      }

      const replacement = prioritized[replacementIdx];
      if (!replacement) {
        return {
          ...piece,
          cells: piece.cells.map((cell) => ({ ...cell })),
        };
      }
      replacementIdx += 1;

      return {
        ...replacement,
        cells: replacement.cells.map((cell) => ({ ...cell })),
        placed: false,
      };
    });
  }

  const nextTray = updateTrayFitStatus(state.grid, candidateTray);
  const nextStatus: GameStatus = hasAnyValidMove(state.grid, nextTray)
    ? 'playing'
    : 'defeat';

  return {
    nextState: {
      ...state,
      tray: nextTray,
      status: nextStatus,
      activeBooster: null,
      dealIndex: nextDealIndex,
      holdUsedThisDeal: dealingFreshTray ? false : (state.holdUsedThisDeal ?? false),
    },
    shuffled: true,
  };
}

/**
 * Undo Booster: pops the most recent placement snapshot from `state.undoStack`,
 * restoring grid, tray, hold slot, score, goals, fever meter, and `status = 'playing'`.
 */
export function applyUndoBooster(state: GameState): {
  nextState: GameState;
  undone: boolean;
} {
  return undoLastMove(state);
}

/**
 * Rotate Booster: rotates the specified unplaced tray piece 90° clockwise,
 * recomputes `canFit` across the tray, and revives/maintains `status = 'playing'`
 * whenever a valid move exists.
 */
export function applyRotateBooster(
  state: GameState,
  pieceUid: string,
): { nextState: GameState; rotated: boolean } {
  return rotateTrayPiece(state, pieceUid);
}

export type DockBoosterType = 'rotate' | 'hammer' | 'shuffle';

export interface RescueBoosterAdvice {
  /** Which of the 3 bottom dock buttons should gently pulse to draw attention */
  recommended: DockBoosterType | null;
  /** True when zero tray moves remain right now */
  noMovesLeft: boolean;
  /** True when the player owns at least 1 charge of a booster that can rescue a zero-move board */
  canRescueWithOwnedBooster: boolean;
  /** Diagnostic reason for tests & UI clarity */
  reason: 'none' | 'rotate_fits' | 'hammer_opens' | 'shuffle_refreshes' | 'critical_squeeze';
}

function canRotateMakeAnyPieceFit(grid: BoardGrid, pieces: readonly TrayPiece[]): boolean {
  for (const piece of pieces) {
    if (piece.placed || !canPieceMeaningfullyRotate(piece)) continue;
    let currentCells = piece.cells;
    for (let step = 0; step < 3; step += 1) {
      const rotated = rotateOffsetsCW(currentCells);
      currentCells = rotated.cells;
      const candidate: TrayPiece = {
        ...piece,
        cells: rotated.cells,
        width: rotated.width,
        height: rotated.height,
      };
      if (canPieceFitAnywhere(grid, candidate)) {
        return true;
      }
    }
  }
  return false;
}

function canSingleHammerMakeAnyPieceFit(grid: BoardGrid, pieces: readonly TrayPiece[]): boolean {
  const targets = pieces.filter((p) => !p.placed);
  if (targets.length === 0) return false;

  const working = cloneGrid(grid);
  for (let r = 0; r < working.length; r += 1) {
    const row = working[r];
    for (let c = 0; c < row.length; c += 1) {
      const cell = row[c];
      if (cell.blocked || !cell.filled) continue;
      const saved = { ...cell };
      row[c] = createEmptyCell();
      let unlocked = false;
      for (const piece of targets) {
        if (canPieceFitAnywhere(working, piece)) {
          unlocked = true;
          break;
        }
      }
      row[c] = saved;
      if (unlocked) {
        return true;
      }
    }
  }
  return false;
}

function hasAnyFilledBreakableCell(grid: BoardGrid): boolean {
  for (let r = 0; r < grid.length; r += 1) {
    const row = grid[r];
    for (let c = 0; c < row.length; c += 1) {
      const cell = row[c];
      if (!cell.blocked && cell.filled) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Intelligently recommends which of the 3 bottom dock buttons (Rotate / Hammer / Shuffle)
 * the player needs when no moves remain or a tray piece cannot fit, so ONLY the most
 * helpful button gently grows & shrinks to draw attention.
 */
export function recommendRescueBooster(
  grid: BoardGrid,
  tray: readonly TrayPiece[],
  boosters: Partial<Record<BoosterType, number>>,
  totalValidPlacements?: number,
): RescueBoosterAdvice {
  const unplaced = tray.filter((p) => !p.placed);
  if (unplaced.length === 0) {
    return {
      recommended: null,
      noMovesLeft: false,
      canRescueWithOwnedBooster: false,
      reason: 'none',
    };
  }

  const placeable = unplaced.filter((p) => p.canFit);
  const unplaceable = unplaced.filter((p) => !p.canFit);
  const noMovesLeft = placeable.length === 0;
  const isTightSqueeze =
    unplaceable.length > 0 ||
    (totalValidPlacements !== undefined && totalValidPlacements <= 2);

  if (!noMovesLeft && !isTightSqueeze) {
    return {
      recommended: null,
      noMovesLeft: false,
      canRescueWithOwnedBooster: false,
      reason: 'none',
    };
  }

  const hasRotate = (boosters.rotate ?? 0) > 0;
  const hasHammer = (boosters.hammer ?? 0) > 0;
  const hasShuffle = (boosters.shuffle ?? 0) > 0;
  const hasFilledCell = hasAnyFilledBreakableCell(grid);

  const checkPool = unplaceable.length > 0 ? unplaceable : unplaced;
  const rotateCanFix = canRotateMakeAnyPieceFit(grid, checkPool);
  const hammerCanFix = hasFilledCell && canSingleHammerMakeAnyPieceFit(grid, checkPool);

  const canRescueWithOwnedBooster =
    hasShuffle ||
    (hasRotate && rotateCanFix) ||
    (hasHammer && hasFilledCell);

  // 1. Prefer an owned booster that directly solves the stuck shape
  if (rotateCanFix && hasRotate) {
    return {
      recommended: 'rotate',
      noMovesLeft,
      canRescueWithOwnedBooster,
      reason: 'rotate_fits',
    };
  }

  if (hammerCanFix && hasHammer) {
    return {
      recommended: 'hammer',
      noMovesLeft,
      canRescueWithOwnedBooster,
      reason: 'hammer_opens',
    };
  }

  if (hasShuffle) {
    return {
      recommended: 'shuffle',
      noMovesLeft,
      canRescueWithOwnedBooster,
      reason: noMovesLeft ? 'shuffle_refreshes' : 'critical_squeeze',
    };
  }

  if (hasHammer && hasFilledCell) {
    return {
      recommended: 'hammer',
      noMovesLeft,
      canRescueWithOwnedBooster,
      reason: 'hammer_opens',
    };
  }

  // 2. No owned booster directly available -> still highlight the best rescue tool (opens shop)
  if (rotateCanFix) {
    return {
      recommended: 'rotate',
      noMovesLeft,
      canRescueWithOwnedBooster,
      reason: 'rotate_fits',
    };
  }

  if (hammerCanFix) {
    return {
      recommended: 'hammer',
      noMovesLeft,
      canRescueWithOwnedBooster,
      reason: 'hammer_opens',
    };
  }

  return {
    recommended: 'shuffle',
    noMovesLeft,
    canRescueWithOwnedBooster,
    reason: 'shuffle_refreshes',
  };
}
