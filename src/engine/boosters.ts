import type {
  BlockColor,
  ClearedCellEvent,
  ClearedGemEvent,
  GameState,
  GameStatus,
  GemType,
  TrayPiece,
} from '../types/game';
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
