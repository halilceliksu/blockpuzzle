import type {
  BlockColor,
  BoardGrid,
  BoardMetrics,
  BoardTension,
  ClearedCellEvent,
  ClearedGemEvent,
  ClearedSubgridEvent,
  ClearPreview,
  GameMode,
  GameState,
  GameStatus,
  GemType,
  GridCell,
  HintMove,
  LevelConfig,
  LevelGoal,
  PieceCellOffset,
  PlacementResult,
  PresetCellSpec,
  SpecialTileType,
  TrayPiece,
  UndoSnapshot,
} from '../types/game';
import {
  calculateBlitzTimeDelta,
  calculateLevelGoldReward,
  calculateMoveScore,
  calculateStars,
} from './scoringEngine';

export const DEFAULT_STAR_THRESHOLDS: [number, number, number] = [500, 1200, 2200];
export const DEFAULT_BASE_REWARD_GOLD = 50;
export const MAX_UNDO_STACK = 10;

const FEVER_TRIGGER_THRESHOLD = 100;
const FEVER_DURATION_TURNS = 3;
const FEVER_PER_LINE = 25;
const FEVER_STREAK_BONUS = 10;

export type RefillTrayFn = (
  grid: BoardGrid,
  goals: LevelGoal[],
  dealIndex: number,
) => TrayPiece[];

/**
 * Returns a fresh empty gem tally record initialized to zero for every gem type.
 */
export function createEmptyGemCounts(): Record<GemType, number> {
  return {
    diamond: 0,
    gold: 0,
    ruby: 0,
    emerald: 0,
    sapphire: 0,
  };
}

/**
 * Returns a fresh empty colored-block tally record initialized to zero for all 8 BlockColors.
 */
export function createEmptyColorCounts(): Record<BlockColor, number> {
  return {
    amber: 0,
    crimson: 0,
    emerald: 0,
    sapphire: 0,
    amethyst: 0,
    cyan: 0,
    rose: 0,
    obsidian: 0,
  };
}

/**
 * Creates a fresh, empty board cell.
 */
export function createEmptyCell(): GridCell {
  return {
    filled: false,
    color: null,
    gem: null,
    iceLayers: 0,
    locked: false,
    originPreset: false,
  };
}

/**
 * Creates a square empty BoardGrid of the specified size (default 8x8).
 */
export function createEmptyGrid(size = 8): BoardGrid {
  const safeSize = Math.max(1, Math.floor(size));
  return Array.from({ length: safeSize }, () =>
    Array.from({ length: safeSize }, () => createEmptyCell()),
  );
}

/**
 * Builds a BoardGrid initialized with optional carved architectural walls
 * (`blockedCells`, permanent & indestructible) and preset obstacle/gem cells.
 * Out-of-bounds entries and presets overlapping carved walls are safely ignored.
 */
export function createGridFromPresets(
  size: number,
  presetCells: PresetCellSpec[],
  blockedCells?: Array<{ row: number; col: number }>,
): BoardGrid {
  const grid = createEmptyGrid(size);
  const numRows = grid.length;

  if (blockedCells) {
    for (const wall of blockedCells) {
      if (
        !Number.isInteger(wall.row) ||
        !Number.isInteger(wall.col) ||
        wall.row < 0 ||
        wall.row >= numRows ||
        wall.col < 0 ||
        wall.col >= grid[wall.row].length
      ) {
        continue;
      }

      grid[wall.row][wall.col] = {
        ...createEmptyCell(),
        blocked: true,
      };
    }
  }

  for (const spec of presetCells) {
    if (
      !Number.isInteger(spec.row) ||
      !Number.isInteger(spec.col) ||
      spec.row < 0 ||
      spec.row >= numRows ||
      spec.col < 0 ||
      spec.col >= grid[spec.row].length
    ) {
      continue;
    }

    if (grid[spec.row][spec.col].blocked) {
      continue;
    }

    const cell: GridCell = {
      filled: true,
      color: spec.color,
      gem: spec.gem ?? null,
      iceLayers: Math.max(0, spec.iceLayers ?? 0),
      locked: spec.locked ?? false,
      originPreset: true,
    };

    if (spec.dewShell) {
      cell.dewShell = true;
    }

    if (spec.special != null) {
      cell.special = spec.special;
    }

    grid[spec.row][spec.col] = cell;
  }

  return grid;
}

/**
 * Deep-clones a BoardGrid so state transitions remain strictly immutable,
 * preserving carved wall `blocked` flags cleanly.
 */
export function cloneGrid(grid: BoardGrid): BoardGrid {
  return grid.map((row) =>
    row.map((cell) =>
      cell.blocked ? { ...cell, blocked: true } : { ...cell },
    ),
  );
}

/**
 * Deep-clones a TrayPiece without mutating the source piece.
 */
function cloneTrayPiece(piece: TrayPiece): TrayPiece {
  return {
    ...piece,
    cells: piece.cells.map((cell) => ({ ...cell })),
  };
}

/**
 * Captures a deep, immutable UndoSnapshot of `state` prior to applying a move.
 */
function createUndoSnapshot(state: GameState): UndoSnapshot {
  return {
    grid: cloneGrid(state.grid),
    tray: state.tray.map((piece) => cloneTrayPiece(piece)),
    heldPiece: state.heldPiece ? cloneTrayPiece(state.heldPiece) : null,
    holdUsedThisDeal: state.holdUsedThisDeal ?? false,
    score: state.score,
    moves: state.moves,
    streak: state.streak,
    maxStreak: state.maxStreak,
    comboChain: state.comboChain ?? 0,
    comboGraceMoves: state.comboGraceMoves ?? 0,
    maxComboChain: state.maxComboChain ?? 0,
    totalLinesCleared: state.totalLinesCleared,
    goals: state.goals.map((goal) => ({ ...goal })),
    collectedGems: { ...state.collectedGems },
    collectedColors: state.collectedColors
      ? { ...state.collectedColors }
      : createEmptyColorCounts(),
    dealIndex: state.dealIndex,
    feverMeter: state.feverMeter ?? 0,
    feverTurnsLeft: state.feverTurnsLeft ?? 0,
    bestMovePoints: state.bestMovePoints ?? 0,
  };
}

/**
 * Computes the bounding offsets of a piece's cells for tight valid-placement scanning.
 */
function getPieceOffsetBounds(piece: Pick<TrayPiece, 'cells'>): {
  minDr: number;
  maxDr: number;
  minDc: number;
  maxDc: number;
} | null {
  if (piece.cells.length === 0) {
    return null;
  }

  let minDr = Infinity;
  let maxDr = -Infinity;
  let minDc = Infinity;
  let maxDc = -Infinity;

  for (const cell of piece.cells) {
    if (cell.dr < minDr) minDr = cell.dr;
    if (cell.dr > maxDr) maxDr = cell.dr;
    if (cell.dc < minDc) minDc = cell.dc;
    if (cell.dc > maxDc) maxDc = cell.dc;
  }

  return { minDr, maxDr, minDc, maxDc };
}

/**
 * Checks whether a piece can be placed with its origin at (originRow, originCol)
 * such that every cell lies within board bounds and onto an empty cell.
 */
export function canPlacePiece(
  grid: BoardGrid,
  piece: Pick<TrayPiece, 'cells'>,
  originRow: number,
  originCol: number,
): boolean {
  if (piece.cells.length === 0 || grid.length === 0) {
    return false;
  }
  if (!Number.isInteger(originRow) || !Number.isInteger(originCol)) {
    return false;
  }

  const numRows = grid.length;

  for (const offset of piece.cells) {
    const r = originRow + offset.dr;
    const c = originCol + offset.dc;

    if (r < 0 || r >= numRows) {
      return false;
    }

    const row = grid[r];
    if (!row || c < 0 || c >= row.length) {
      return false;
    }

    if (row[c].filled || row[c].blocked) {
      return false;
    }
  }

  return true;
}

/**
 * Returns true if the given piece has at least one valid placement anywhere on the board.
 */
export function canPieceFitAnywhere(
  grid: BoardGrid,
  piece: Pick<TrayPiece, 'cells'>,
): boolean {
  const numRows = grid.length;
  const numCols = numRows > 0 ? grid[0].length : 0;
  if (numRows === 0 || numCols === 0) {
    return false;
  }

  const bounds = getPieceOffsetBounds(piece);
  if (!bounds) {
    return false;
  }

  const startRow = 0 - bounds.minDr;
  const endRow = numRows - 1 - bounds.maxDr;
  const startCol = 0 - bounds.minDc;
  const endCol = numCols - 1 - bounds.maxDc;

  for (let row = startRow; row <= endRow; row++) {
    for (let col = startCol; col <= endCol; col++) {
      if (canPlacePiece(grid, piece, row, col)) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Finds every valid (row, col) origin where the given piece can be placed on the board.
 */
export function findAllValidPlacements(
  grid: BoardGrid,
  piece: Pick<TrayPiece, 'cells'>,
): Array<{ row: number; col: number }> {
  const placements: Array<{ row: number; col: number }> = [];
  const numRows = grid.length;
  const numCols = numRows > 0 ? grid[0].length : 0;
  if (numRows === 0 || numCols === 0) {
    return placements;
  }

  const bounds = getPieceOffsetBounds(piece);
  if (!bounds) {
    return placements;
  }

  const startRow = 0 - bounds.minDr;
  const endRow = numRows - 1 - bounds.maxDr;
  const startCol = 0 - bounds.minDc;
  const endCol = numCols - 1 - bounds.maxDc;

  for (let row = startRow; row <= endRow; row++) {
    for (let col = startCol; col <= endCol; col++) {
      if (canPlacePiece(grid, piece, row, col)) {
        placements.push({ row, col });
      }
    }
  }

  return placements;
}

/**
 * Recomputes `canFit` for every piece in the tray without mutating the input array.
 * Already-placed pieces always receive `canFit = false`.
 */
export function updateTrayFitStatus(
  grid: BoardGrid,
  tray: TrayPiece[],
): TrayPiece[] {
  return tray.map((piece) => ({
    ...cloneTrayPiece(piece),
    canFit: piece.placed ? false : canPieceFitAnywhere(grid, piece),
  }));
}

/**
 * Returns true iff at least one unplaced tray piece can fit somewhere on the grid.
 */
export function hasAnyValidMove(grid: BoardGrid, tray: TrayPiece[]): boolean {
  return tray.some((piece) => !piece.placed && canPieceFitAnywhere(grid, piece));
}

/**
 * Returns true iff the board has at least one playable (non-blocked) cell
 * and every non-blocked cell is empty (`filled === false`).
 */
export function isBoardCompletelyEmpty(grid: BoardGrid): boolean {
  if (grid.length === 0) {
    return false;
  }

  let hasPlayable = false;
  for (let r = 0; r < grid.length; r++) {
    const row = grid[r];
    for (let c = 0; c < row.length; c++) {
      const cell = row[c];
      if (cell.blocked) {
        continue;
      }
      hasPlayable = true;
      if (cell.filled) {
        return false;
      }
    }
  }

  return hasPlayable;
}

/**
 * Computes real-time board space telemetry and tension level using an exact
 * dynamic-programming pass for the largest open `k × k` empty playable square.
 * Carved walls (`cell.blocked === true`) are excluded from `totalCells` and `emptyCells`.
 * - `'critical'`: `occupancyRatio >= 0.75` or `emptyCells <= 10` or `largestOpenSquare <= 1`
 * - `'caution'`:  `occupancyRatio >= 0.58` or `largestOpenSquare === 2`
 * - `'safe'`:     otherwise
 */
export function computeBoardMetrics(grid: BoardGrid): BoardMetrics {
  const numRows = grid.length;
  const numCols = numRows > 0 ? grid[0].length : 0;

  if (numRows === 0 || numCols === 0) {
    return {
      emptyCells: 0,
      totalCells: 0,
      occupancyRatio: 1,
      largestOpenSquare: 0,
      tension: 'critical',
    };
  }

  let totalCells = 0;
  let emptyCells = 0;
  let largestOpenSquare = 0;

  let prevRow = new Uint16Array(numCols);
  let currRow = new Uint16Array(numCols);

  for (let r = 0; r < numRows; r++) {
    const row = grid[r];
    currRow.fill(0);

    for (let c = 0; c < numCols; c++) {
      const cell = row[c];
      if (cell.blocked) {
        continue;
      }

      totalCells += 1;
      if (!cell.filled) {
        emptyCells += 1;
        const size =
          r === 0 || c === 0
            ? 1
            : 1 + Math.min(prevRow[c], currRow[c - 1], prevRow[c - 1]);
        currRow[c] = size;
        if (size > largestOpenSquare) {
          largestOpenSquare = size;
        }
      }
    }

    const temp = prevRow;
    prevRow = currRow;
    currRow = temp;
  }

  if (totalCells === 0) {
    return {
      emptyCells: 0,
      totalCells: 0,
      occupancyRatio: 1,
      largestOpenSquare: 0,
      tension: 'critical',
    };
  }

  const occupancyRatio = (totalCells - emptyCells) / totalCells;

  const criticalEmptyCutoff = Math.min(
    10,
    Math.max(3, Math.floor(totalCells * 0.16)),
  );
  let tension: BoardTension = 'safe';
  if (
    occupancyRatio >= 0.75 ||
    emptyCells <= criticalEmptyCutoff ||
    largestOpenSquare <= 1
  ) {
    tension = 'critical';
  } else if (
    occupancyRatio >= 0.58 ||
    (totalCells >= 36 && largestOpenSquare === 2)
  ) {
    tension = 'caution';
  }

  return {
    emptyCells,
    totalCells,
    occupancyRatio,
    largestOpenSquare,
    tension,
  };
}

export interface NextMoveDanger {
  totalValidPlacements: number;
  criticalScarcity: boolean;
  playablePieceCount: number;
}

/**
 * Computes a `rows × cols` placement fit heatmap where `heatmap[r][c]` equals
 * the number of legal placements across all currently unplaced tray pieces that
 * cover empty cell `(r, c)` (`0` for filled cells).
 */
export function computePlacementHeatmap(
  grid: BoardGrid,
  tray: TrayPiece[],
): number[][] {
  const numRows = grid.length;
  const numCols = numRows > 0 ? grid[0].length : 0;

  const heatmap: number[][] = Array.from({ length: numRows }, () =>
    new Array<number>(numCols).fill(0),
  );

  if (numRows === 0 || numCols === 0) {
    return heatmap;
  }

  for (const piece of tray) {
    if (piece.placed || piece.cells.length === 0) {
      continue;
    }

    const placements = findAllValidPlacements(grid, piece);
    for (const { row, col } of placements) {
      for (const offset of piece.cells) {
        heatmap[row + offset.dr][col + offset.dc] += 1;
      }
    }
  }

  return heatmap;
}

const FNV_OFFSET_1 = 0x811c9dc5;
const FNV_OFFSET_2 = 0x050c5d1f;
const FNV_PRIME_32 = 0x01000193;

const COLOR_HASH_CODES: Record<BlockColor, number> = {
  amber: 1,
  crimson: 2,
  emerald: 3,
  sapphire: 4,
  amethyst: 5,
  cyan: 6,
  rose: 7,
  obsidian: 8,
};

const GEM_HASH_CODES: Record<GemType, number> = {
  diamond: 1,
  gold: 2,
  ruby: 3,
  emerald: 4,
  sapphire: 5,
};

const SPECIAL_HASH_CODES: Record<SpecialTileType, number> = {
  multiplier2x: 1,
  row_blast: 2,
  col_blast: 3,
  prism: 4,
  cute_bomb: 5,
};

/**
 * Computes a fast, deterministic 64-bit dual-lane FNV-1a hex fingerprint over
 * grid dimensions, filled flags, colors, gems, iceLayers, locked flags, and
 * special tiles (ideal for memoizing Smart Hint queries & verifying undo fidelity).
 */
export function computeBoardFingerprint(grid: BoardGrid): string {
  const numRows = grid.length;
  const numCols = numRows > 0 ? grid[0].length : 0;

  let h1 = FNV_OFFSET_1;
  let h2 = FNV_OFFSET_2;

  const mix = (value: number): void => {
    const v = value & 0xff;
    h1 ^= v;
    h1 = Math.imul(h1, FNV_PRIME_32) >>> 0;
    h2 ^= (v + 0x9e) & 0xff;
    h2 = Math.imul(h2, FNV_PRIME_32) >>> 0;
  };

  mix(numRows);
  mix(numCols);

  for (let r = 0; r < numRows; r++) {
    const row = grid[r];
    mix(row.length);
    for (let c = 0; c < row.length; c++) {
      const cell = row[c];
      const filledBit = cell.filled ? 1 : 0;
      const lockedBit = cell.locked ? 1 : 0;
      const blockedBit = cell.blocked ? 1 : 0;
      const dewShellBit = cell.dewShell ? 1 : 0;
      const colorCode = cell.color !== null ? COLOR_HASH_CODES[cell.color] : 0;
      const gemCode = cell.gem !== null ? GEM_HASH_CODES[cell.gem] : 0;
      const specialCode =
        cell.special != null ? SPECIAL_HASH_CODES[cell.special] : 0;
      const iceCode = Math.max(0, Math.min(127, cell.iceLayers));

      // Pack cell state tightly into 3 bytes (including carved wall blocked & dewShell bits) and mix deterministically
      mix(
        (filledBit << 7) |
          (lockedBit << 6) |
          (blockedBit << 5) |
          (colorCode & 0x1f),
      );
      mix((gemCode << 4) | (specialCode & 0x0f));
      mix((dewShellBit << 7) | (iceCode & 0x7f));
    }
  }

  return (
    (h1 >>> 0).toString(16).padStart(8, '0') +
    (h2 >>> 0).toString(16).padStart(8, '0')
  );
}

/**
 * Evaluates endgame placement scarcity across all unplaced tray pieces.
 * Flags `criticalScarcity = true` whenever only 1–3 total legal placements remain.
 */
export function predictNextMoveDanger(
  grid: BoardGrid,
  tray: TrayPiece[],
): NextMoveDanger {
  let totalValidPlacements = 0;
  let playablePieceCount = 0;

  for (const piece of tray) {
    if (piece.placed || piece.cells.length === 0) {
      continue;
    }

    const validCount = findAllValidPlacements(grid, piece).length;
    if (validCount > 0) {
      playablePieceCount += 1;
      totalValidPlacements += validCount;
    }
  }

  return {
    totalValidPlacements,
    criticalScarcity: totalValidPlacements > 0 && totalValidPlacements <= 3,
    playablePieceCount,
  };
}

/**
 * Rotates a TrayPiece 90° clockwise around its bounding box:
 * `(dr, dc) -> (dc, height - 1 - dr)`, normalizes offsets to `(0, 0)`,
 * updates `width`, `height`, and `rotationSteps`, and preserves every cell's `gem` and `special`.
 */
export function rotatePieceCW(piece: TrayPiece): TrayPiece {
  if (piece.cells.length === 0) {
    return cloneTrayPiece(piece);
  }

  const bounds = getPieceOffsetBounds(piece);
  const effectiveHeight = bounds
    ? Math.max(piece.height, bounds.maxDr + 1)
    : piece.height;

  const rawRotated = piece.cells.map((cell) => ({
    dr: cell.dc,
    dc: effectiveHeight - 1 - cell.dr,
    gem: cell.gem,
    special: cell.special,
  }));

  let minDr = Infinity;
  let maxDr = -Infinity;
  let minDc = Infinity;
  let maxDc = -Infinity;

  for (const cell of rawRotated) {
    if (cell.dr < minDr) minDr = cell.dr;
    if (cell.dr > maxDr) maxDr = cell.dr;
    if (cell.dc < minDc) minDc = cell.dc;
    if (cell.dc > maxDc) maxDc = cell.dc;
  }

  const normalizedCells: PieceCellOffset[] = rawRotated.map((cell) => {
    const nextCell: PieceCellOffset = {
      dr: cell.dr - minDr,
      dc: cell.dc - minDc,
    };
    if (cell.gem !== undefined) {
      nextCell.gem = cell.gem;
    }
    if (cell.special !== undefined) {
      nextCell.special = cell.special;
    }
    return nextCell;
  });

  return {
    ...piece,
    cells: normalizedCells,
    width: maxDc - minDc + 1,
    height: maxDr - minDr + 1,
    rotationSteps: ((piece.rotationSteps ?? 0) + 1) % 4,
  };
}

/**
 * Returns true if rotating the piece 90° clockwise yields the exact same
 * set of normalized cell coordinates (e.g. O4, DOT1, PLUS5, SQ3X3).
 */
export function isPieceRotationallySymmetric(
  piece: Pick<TrayPiece, 'cells' | 'width' | 'height'>,
): boolean {
  if (piece.cells.length <= 1) {
    return true;
  }

  const bounds = getPieceOffsetBounds(piece);
  if (!bounds) {
    return true;
  }

  const originalCoords = new Set<string>();
  for (const cell of piece.cells) {
    originalCoords.add(`${cell.dr - bounds.minDr},${cell.dc - bounds.minDc}`);
  }

  const effectiveHeight = Math.max(piece.height, bounds.maxDr + 1);
  const rotatedRaw = piece.cells.map((cell) => ({
    dr: cell.dc,
    dc: effectiveHeight - 1 - cell.dr,
  }));

  let minRotDr = Infinity;
  let minRotDc = Infinity;
  for (const cell of rotatedRaw) {
    if (cell.dr < minRotDr) minRotDr = cell.dr;
    if (cell.dc < minRotDc) minRotDc = cell.dc;
  }

  if (rotatedRaw.length !== originalCoords.size) {
    return false;
  }

  for (const cell of rotatedRaw) {
    if (!originalCoords.has(`${cell.dr - minRotDr},${cell.dc - minRotDc}`)) {
      return false;
    }
  }

  return true;
}

/**
 * Rotates an unplaced piece in the player's tray 90° clockwise immutably,
 * recomputes `canFit`, and restores/maintains `status = 'playing'` if any move is valid.
 */
export function rotateTrayPiece(
  state: GameState,
  pieceUid: string,
): { nextState: GameState; rotated: boolean } {
  if (state.status !== 'playing' && state.status !== 'defeat') {
    return { nextState: state, rotated: false };
  }

  const targetIndex = state.tray.findIndex((item) => item.uid === pieceUid);
  if (targetIndex === -1 || state.tray[targetIndex].placed) {
    return { nextState: state, rotated: false };
  }

  const rotatedTray = state.tray.map((item, idx) =>
    idx === targetIndex ? rotatePieceCW(item) : cloneTrayPiece(item),
  );

  const nextTray = updateTrayFitStatus(state.grid, rotatedTray);
  const nextStatus: GameStatus = hasAnyValidMove(state.grid, nextTray)
    ? 'playing'
    : 'defeat';

  return {
    nextState: {
      ...state,
      tray: nextTray,
      status: nextStatus,
      activeBooster: null,
    },
    rotated: true,
  };
}

/**
 * Moves an unplaced tray piece into the Hold/Reserve slot, or swaps it with
 * the currently held piece (allowed once per deal while `status === 'playing'`).
 * When holding leaves all tray slots placed and `refillTrayFn` is supplied,
 * a fresh tray is cleanly dealt.
 */
export function holdOrSwapPiece(
  state: GameState,
  pieceUid: string,
  refillTrayFn?: RefillTrayFn,
): { nextState: GameState; swapped: boolean } {
  if (state.status !== 'playing' || state.holdUsedThisDeal) {
    return { nextState: state, swapped: false };
  }

  const selectedIndex = state.tray.findIndex((item) => item.uid === pieceUid);
  if (selectedIndex === -1 || state.tray[selectedIndex].placed) {
    return { nextState: state, swapped: false };
  }

  const selectedPiece = state.tray[selectedIndex];
  const nextHeldPiece: TrayPiece = {
    ...cloneTrayPiece(selectedPiece),
    placed: false,
    canFit: canPieceFitAnywhere(state.grid, selectedPiece),
  };

  let nextTray: TrayPiece[];
  let nextDealIndex = state.dealIndex;
  let nextHoldUsedThisDeal = true;

  if (state.heldPiece == null) {
    nextTray = state.tray.map((item, idx) =>
      idx === selectedIndex
        ? { ...cloneTrayPiece(item), placed: true, canFit: false }
        : cloneTrayPiece(item),
    );

    if (
      refillTrayFn &&
      nextTray.length > 0 &&
      nextTray.every((item) => item.placed)
    ) {
      nextDealIndex = state.dealIndex + 1;
      nextTray = refillTrayFn(state.grid, state.goals, nextDealIndex);
      // Fresh 3-piece deal dealt: reset per-deal hold lock cleanly
      nextHoldUsedThisDeal = false;
    }
  } else {
    const incomingPiece: TrayPiece = {
      ...cloneTrayPiece(state.heldPiece),
      placed: false,
    };

    nextTray = state.tray.map((item, idx) =>
      idx === selectedIndex ? incomingPiece : cloneTrayPiece(item),
    );
  }

  const updatedTray = updateTrayFitStatus(state.grid, nextTray);
  const nextStatus: GameStatus = hasAnyValidMove(state.grid, updatedTray)
    ? 'playing'
    : 'defeat';

  return {
    nextState: {
      ...state,
      tray: updatedTray,
      heldPiece: nextHeldPiece,
      holdUsedThisDeal: nextHoldUsedThisDeal,
      dealIndex: nextDealIndex,
      status: nextStatus,
      activeBooster: null,
    },
    swapped: true,
  };
}

/**
 * Reverts the most recent placement using the immutable `undoStack`,
 * restoring board, tray (with recomputed `canFit`), hold slot, score, streak,
 * goals, collected gems, deal index, fever meter, and `status = 'playing'`.
 */
export function undoLastMove(state: GameState): {
  nextState: GameState;
  undone: boolean;
} {
  if (state.status !== 'playing' && state.status !== 'defeat') {
    return { nextState: state, undone: false };
  }

  const stack = state.undoStack ?? [];
  if (stack.length === 0) {
    return { nextState: state, undone: false };
  }

  const snapshot = stack[stack.length - 1];
  const nextUndoStack = stack.slice(0, -1);

  const restoredGrid = cloneGrid(snapshot.grid);
  const restoredTray = updateTrayFitStatus(restoredGrid, snapshot.tray);
  const restoredHeldPiece = snapshot.heldPiece
    ? {
        ...cloneTrayPiece(snapshot.heldPiece),
        canFit: canPieceFitAnywhere(restoredGrid, snapshot.heldPiece),
      }
    : null;

  return {
    nextState: {
      ...state,
      grid: restoredGrid,
      tray: restoredTray,
      heldPiece: restoredHeldPiece,
      holdUsedThisDeal: snapshot.holdUsedThisDeal,
      score: snapshot.score,
      moves: snapshot.moves,
      streak: snapshot.streak,
      maxStreak: snapshot.maxStreak,
      comboChain: snapshot.comboChain ?? 0,
      comboGraceMoves: snapshot.comboGraceMoves ?? 0,
      maxComboChain: snapshot.maxComboChain ?? 0,
      totalLinesCleared: snapshot.totalLinesCleared,
      goals: snapshot.goals.map((goal) => ({ ...goal })),
      collectedGems: { ...snapshot.collectedGems },
      collectedColors: snapshot.collectedColors
        ? { ...snapshot.collectedColors }
        : createEmptyColorCounts(),
      dealIndex: snapshot.dealIndex,
      feverMeter: snapshot.feverMeter,
      feverTurnsLeft: snapshot.feverTurnsLeft,
      bestMovePoints: snapshot.bestMovePoints,
      // Explicitly preserve live Blitz countdown so undo never rewinds the real-time clock
      blitzSecondsLeft: state.blitzSecondsLeft,
      undoStack: nextUndoStack,
      status: 'playing',
      activeBooster: null,
      lastPlacement: null,
      starsEarned: 0,
      goldEarnedThisRun: 0,
    },
    undone: true,
  };
}

/**
 * Finds all completed row indices and column indices simultaneously.
 * A row or column is complete iff it contains at least one playable (non-blocked)
 * cell and every non-blocked cell in it is filled.
 */
function findFullLines(grid: BoardGrid): {
  fullRows: number[];
  fullCols: number[];
} {
  const numRows = grid.length;
  const numCols = numRows > 0 ? grid[0].length : 0;
  const fullRows: number[] = [];
  const fullCols: number[] = [];

  if (numRows === 0 || numCols === 0) {
    return { fullRows, fullCols };
  }

  for (let r = 0; r < numRows; r++) {
    let hasPlayable = false;
    let rowFull = true;
    for (let c = 0; c < numCols; c++) {
      const cell = grid[r][c];
      if (cell.blocked) {
        continue;
      }
      hasPlayable = true;
      if (!cell.filled) {
        rowFull = false;
        break;
      }
    }
    if (hasPlayable && rowFull) {
      fullRows.push(r);
    }
  }

  for (let c = 0; c < numCols; c++) {
    let hasPlayable = false;
    let colFull = true;
    for (let r = 0; r < numRows; r++) {
      const cell = grid[r][c];
      if (cell.blocked) {
        continue;
      }
      hasPlayable = true;
      if (!cell.filled) {
        colFull = false;
        break;
      }
    }
    if (hasPlayable && colFull) {
      fullCols.push(c);
    }
  }

  return { fullRows, fullCols };
}

/**
 * Finds all completed 3×3 subgrids on a 9×9 board (`boxRow 0..2`, `boxCol 0..2`).
 * A 3×3 subgrid is complete iff it has at least one non-blocked cell and all
 * non-blocked cells within it are filled.
 */
function findFullSubgrids(grid: BoardGrid): ClearedSubgridEvent[] {
  const fullSubgrids: ClearedSubgridEvent[] = [];
  if (grid.length !== 9 || grid[0]?.length !== 9) {
    return fullSubgrids;
  }

  for (let boxRow = 0; boxRow < 3; boxRow++) {
    const rStart = boxRow * 3;
    for (let boxCol = 0; boxCol < 3; boxCol++) {
      const cStart = boxCol * 3;
      let hasPlayable = false;
      let boxFull = true;

      for (let dr = 0; dr < 3 && boxFull; dr++) {
        const row = grid[rStart + dr];
        for (let dc = 0; dc < 3; dc++) {
          const cell = row[cStart + dc];
          if (cell.blocked) {
            continue;
          }
          hasPlayable = true;
          if (!cell.filled) {
            boxFull = false;
            break;
          }
        }
      }

      if (hasPlayable && boxFull) {
        fullSubgrids.push({ boxRow, boxCol });
      }
    }
  }

  return fullSubgrids;
}

/**
 * Previews placing `piece` at `(originRow, originCol)`, computing validity,
 * target cell coordinates, rows/columns (and 3×3 subgrids on 9×9 when enabled)
 * that will clear simultaneously, and gems that will actually be collected
 * (excluding locked cells or 2-layer crystal ice).
 */
export function previewPlacement(
  grid: BoardGrid,
  piece: TrayPiece,
  originRow: number,
  originCol: number,
  enableSubgridClear = false,
): ClearPreview {
  const numRows = grid.length;
  const numCols = numRows > 0 ? grid[0].length : 0;

  const projectedCells: ClearPreview['cells'] = piece.cells.map((offset) => {
    const entry: ClearPreview['cells'][number] = {
      row: originRow + offset.dr,
      col: originCol + offset.dc,
      gem: offset.gem ?? null,
    };
    if (offset.special != null) {
      entry.special = offset.special;
    }
    return entry;
  });

  const valid = !piece.placed && canPlacePiece(grid, piece, originRow, originCol);

  if (!valid) {
    const inBoundsCells = projectedCells.filter(
      (cell) =>
        Number.isInteger(cell.row) &&
        Number.isInteger(cell.col) &&
        cell.row >= 0 &&
        cell.row < numRows &&
        cell.col >= 0 &&
        cell.col < numCols,
    );

    return {
      valid: false,
      cells: inBoundsCells,
      willClearRows: [],
      willClearCols: [],
      willClearSubgrids: [],
      willCollectGems: [],
    };
  }

  const simGrid = cloneGrid(grid);
  for (const cell of projectedCells) {
    const placedCell: GridCell = {
      filled: true,
      color: piece.color,
      gem: cell.gem,
      iceLayers: 0,
      locked: false,
      originPreset: false,
    };
    if (cell.special != null) {
      placedCell.special = cell.special;
    }
    simGrid[cell.row][cell.col] = placedCell;
  }

  const { fullRows, fullCols } = findFullLines(simGrid);
  const subgridEnabled = enableSubgridClear && numRows === 9 && numCols === 9;
  const fullSubgrids = subgridEnabled ? findFullSubgrids(simGrid) : [];
  const willCollectGems: Array<{ row: number; col: number; gem: GemType }> = [];
  const willBombBlastCells: Array<{ row: number; col: number }> = [];

  if (fullRows.length > 0 || fullCols.length > 0 || fullSubgrids.length > 0) {
    const rowSet = new Set(fullRows);
    const colSet = new Set(fullCols);
    const boxSet = new Set(fullSubgrids.map((b) => `${b.boxRow},${b.boxCol}`));
    const visitedPreview = new Set<string>();
    const blastPreviewSet = new Set<string>();
    const queue: Array<{ r: number; c: number }> = [];

    for (let r = 0; r < numRows; r++) {
      for (let c = 0; c < numCols; c++) {
        const inClearedBox =
          fullSubgrids.length > 0 &&
          boxSet.has(`${Math.floor(r / 3)},${Math.floor(c / 3)}`);
        if (!rowSet.has(r) && !colSet.has(c) && !inClearedBox) {
          continue;
        }
        const key = `${r},${c}`;
        if (!visitedPreview.has(key)) {
          visitedPreview.add(key);
          queue.push({ r, c });
        }
      }
    }

    let head = 0;
    while (head < queue.length) {
      const { r, c } = queue[head++];
      const cell = simGrid[r][c];
      if (cell.blocked) {
        continue;
      }
      // A cell clears (and yields its gem / fires its special) on this move iff it is not locked,
      // not encased in a 2-stage dew-glass shell, and has at most 1 layer of ice (1-layer frost melts immediately).
      if (!cell.locked && !cell.dewShell && cell.iceLayers <= 1) {
        if (cell.gem !== null) {
          willCollectGems.push({ row: r, col: c, gem: cell.gem });
        }
        if (cell.special === 'cute_bomb') {
          // Catching the roaming cute bomb blasts EVERY currently filled non-blocked square on the board!
          for (let nr = 0; nr < numRows; nr++) {
            for (let nc = 0; nc < numCols; nc++) {
              const target = simGrid[nr][nc];
              if (target.blocked || !target.filled) continue;
              const nKey = `${nr},${nc}`;
              if (!blastPreviewSet.has(nKey)) {
                blastPreviewSet.add(nKey);
                willBombBlastCells.push({ row: nr, col: nc });
              }
              if (!visitedPreview.has(nKey)) {
                visitedPreview.add(nKey);
                if (target.gem !== null) {
                  willCollectGems.push({ row: nr, col: nc, gem: target.gem });
                }
                queue.push({ r: nr, c: nc });
              }
            }
          }
        }
      }
    }
  }

  return {
    valid: true,
    cells: projectedCells,
    willClearRows: fullRows,
    willClearCols: fullCols,
    willClearSubgrids: fullSubgrids,
    ...(willBombBlastCells.length > 0 ? { willBombBlastCells } : {}),
    willCollectGems,
  };
}

/**
 * Returns true when goals are non-empty and every goal target has been met or exceeded.
 */
export function checkGoalsCompleted(goals: LevelGoal[], score: number): boolean {
  if (goals.length === 0) {
    return false;
  }

  return goals.every((goal) =>
    goal.type === 'score' ? score >= goal.target : goal.current >= goal.target,
  );
}

/**
 * Produces an updated copy of level goals reflecting newly collected gems,
 * cleared colored cells, melted ice layers, cleared lines, and updated score.
 */
export function updateGoalsProgress(
  goals: LevelGoal[],
  updates: {
    collectedGems: ClearedGemEvent[];
    clearedCells?: ClearedCellEvent[];
    iceMeltedCount: number;
    linesCleared: number;
    nextScore: number;
  },
): LevelGoal[] {
  const {
    collectedGems,
    clearedCells = [],
    iceMeltedCount,
    linesCleared,
    nextScore,
  } = updates;

  return goals.map((goal) => {
    switch (goal.type) {
      case 'gem': {
        const matchingCount = goal.gem
          ? collectedGems.filter((event) => event.gem === goal.gem).length
          : collectedGems.length;
        return { ...goal, current: goal.current + matchingCount };
      }
      case 'color': {
        const matchingCount = goal.color
          ? clearedCells.filter((cell) => cell.color === goal.color).length
          : clearedCells.length;
        return { ...goal, current: goal.current + matchingCount };
      }
      case 'clear_ice':
        return { ...goal, current: goal.current + iceMeltedCount };
      case 'clear_lines':
        return { ...goal, current: goal.current + linesCleared };
      case 'score':
        return { ...goal, current: nextScore };
    }
  });
}

/**
 * Creates a clean initial GameState for Level, Endless, Daily, 9×9 Subgrid, or Blitz mode.
 */
export function createInitialGameState(params: {
  mode: GameMode;
  level: LevelConfig | null;
  initialTray: TrayPiece[];
  boardSize?: number;
  endlessPresetCells?: PresetCellSpec[];
  blockedCells?: Array<{ row: number; col: number }>;
  enableSubgridClear?: boolean;
  blitzSecondsLeft?: number;
  dailyDateKey?: string | null;
}): GameState {
  const {
    mode,
    level,
    initialTray,
    boardSize,
    endlessPresetCells,
    blockedCells,
    enableSubgridClear,
    blitzSecondsLeft,
    dailyDateKey,
  } = params;

  const resolvedBoardSize = level
    ? level.boardSize
    : (boardSize ?? (mode === 'subgrid' ? 9 : 8));
  const resolvedSubgridClear =
    enableSubgridClear ??
    level?.enableSubgridClear ??
    (mode === 'subgrid' && resolvedBoardSize === 9);
  const presets = level ? level.presetCells : (endlessPresetCells ?? []);
  const resolvedBlockedCells = level ? level.blockedCells : blockedCells;
  const grid = createGridFromPresets(resolvedBoardSize, presets, resolvedBlockedCells);
  const tray = updateTrayFitStatus(grid, initialTray);
  const goals: LevelGoal[] = level
    ? level.goals.map((goal) => ({ ...goal, current: 0 }))
    : [];

  const status: GameStatus = hasAnyValidMove(grid, tray) ? 'playing' : 'defeat';

  return {
    mode,
    levelId: level ? level.id : null,
    boardSize: resolvedBoardSize,
    grid,
    tray,
    score: 0,
    moves: 0,
    streak: 0,
    maxStreak: 0,
    comboChain: 0,
    comboGraceMoves: 0,
    maxComboChain: 0,
    totalLinesCleared: 0,
    goals,
    collectedGems: createEmptyGemCounts(),
    collectedColors: createEmptyColorCounts(),
    status,
    activeBooster: null,
    dealIndex: 0,
    lastPlacement: null,
    goldEarnedThisRun: 0,
    starsEarned: 0,
    enableSubgridClear: resolvedSubgridClear,
    heldPiece: null,
    holdUsedThisDeal: false,
    undoStack: [],
    feverMeter: 0,
    feverTurnsLeft: 0,
    blitzSecondsLeft: blitzSecondsLeft ?? (mode === 'blitz' ? 120 : undefined),
    dailyDateKey: dailyDateKey ?? null,
    bestMovePoints: 0,
    parMoves: level?.parMoves,
    subgridClearsThisRun: 0,
    feverActivationsThisRun: 0,
    clutchSavesThisRun: 0,
  };
}

/**
 * Applies a piece placement immutably, pushing an undo snapshot, clearing full
 * rows, columns, and (on 9×9 subgrid mode) 3×3 subgrids simultaneously,
 * breaking locks/melting ice, collecting gems, scoring (with Aurelia Fever &
 * `multiplier2x` special tile bonuses), refilling the tray when all pieces are
 * used, and evaluating strict victory/defeat conditions.
 */
export function applyPlacement(
  state: GameState,
  pieceUid: string,
  originRow: number,
  originCol: number,
  refillTrayFn: RefillTrayFn,
  starThresholds?: [number, number, number],
  baseRewardGold?: number,
): { nextState: GameState; result: PlacementResult } {
  const invalidResult: PlacementResult = {
    valid: false,
    placedCells: [],
    clearedRows: [],
    clearedCols: [],
    clearedSubgrids: [],
    clearedCells: [],
    collectedGems: [],
    iceMeltedCount: 0,
    locksBrokenCount: 0,
    linesCleared: 0,
    pointsEarned: 0,
    comboMultiplier: 1,
    streakCount: state.streak,
    comboChain: state.comboChain ?? 0,
    comboGraceMoves: state.comboGraceMoves ?? 0,
    allClearBonus: false,
    trayRefilled: false,
    nextStatus: state.status,
    feverTriggered: false,
    feverActive: (state.feverTurnsLeft ?? 0) > 0,
    clutchSave: false,
    harmonyBonus: false,
  };

  if (state.status !== 'playing') {
    return { nextState: state, result: invalidResult };
  }

  const piece = state.tray.find((item) => item.uid === pieceUid);
  if (!piece || piece.placed || !canPlacePiece(state.grid, piece, originRow, originCol)) {
    return { nextState: state, result: invalidResult };
  }

  // 0a. Measure pre-placement board occupancy for Clutch Save detection
  const preMetrics = computeBoardMetrics(state.grid);

  // 0b. Capture immutable undo snapshot BEFORE applying this move (capped at last 10 moves)
  const snapshot = createUndoSnapshot(state);
  const prevUndoStack = state.undoStack ?? [];
  const nextUndoStack = [...prevUndoStack, snapshot].slice(-MAX_UNDO_STACK);

  // 1. Place piece cells onto a cloned grid (preserving any embedded gem & special tile)
  const nextGrid = cloneGrid(state.grid);
  const placedCells: PlacementResult['placedCells'] = [];

  for (const offset of piece.cells) {
    const r = originRow + offset.dr;
    const c = originCol + offset.dc;
    const gem = offset.gem ?? null;

    const placedCell: GridCell = {
      filled: true,
      color: piece.color,
      gem,
      iceLayers: 0,
      locked: false,
      originPreset: false,
    };
    if (offset.special != null) {
      placedCell.special = offset.special;
    }
    nextGrid[r][c] = placedCell;

    const placedEvent: PlacementResult['placedCells'][number] = {
      row: r,
      col: c,
      color: piece.color,
      gem,
    };
    if (offset.special != null) {
      placedEvent.special = offset.special;
    }
    placedCells.push(placedEvent);
  }

  // 2. Detect all completed rows, columns, and (when enabled on 9×9) 3×3 subgrids simultaneously
  const { fullRows: clearedRows, fullCols: clearedCols } = findFullLines(nextGrid);
  const subgridEnabled =
    Boolean(state.enableSubgridClear) &&
    state.boardSize === 9 &&
    nextGrid.length === 9 &&
    nextGrid[0]?.length === 9;
  const clearedSubgrids: ClearedSubgridEvent[] = subgridEnabled
    ? findFullSubgrids(nextGrid)
    : [];
  const linesCleared =
    clearedRows.length + clearedCols.length + clearedSubgrids.length;

  // 3. Process union of cells across cleared rows, columns, 3×3 subgrids + chained special blasts
  const clearedCells: ClearedCellEvent[] = [];
  const removedCells: ClearedCellEvent[] = [];
  const collectedGems: ClearedGemEvent[] = [];
  const specialTriggers: Array<{ row: number; col: number; type: SpecialTileType }> = [];
  let iceMeltedCount = 0;
  let locksBrokenCount = 0;
  let dewShellsCrackedCount = 0;
  let specialChainCount = 0;
  let megaBombDetonated = false;

  if (linesCleared > 0) {
    const rowSet = new Set(clearedRows);
    const colSet = new Set(clearedCols);
    const boxSet = new Set(clearedSubgrids.map((b) => `${b.boxRow},${b.boxCol}`));
    const numRows = nextGrid.length;
    const numCols = numRows > 0 ? nextGrid[0].length : 0;

    const clearQueue: Array<{ r: number; c: number }> = [];
    const visitedCells = new Set<string>();
    const processedSpecials = new Set<string>();

    const enqueueCell = (r: number, c: number): void => {
      if (r < 0 || r >= numRows || c < 0 || c >= numCols) {
        return;
      }
      const key = `${r},${c}`;
      const target = nextGrid[r][c];
      if (visitedCells.has(key) || target.blocked || !target.filled) {
        return;
      }
      visitedCells.add(key);
      clearQueue.push({ r, c });
    };

    const triggerSpecialTile = (r: number, c: number, cell: GridCell): void => {
      const special = cell.special;
      if (special == null) {
        return;
      }
      const key = `${r},${c}`;
      if (processedSpecials.has(key)) {
        return;
      }
      processedSpecials.add(key);
      specialTriggers.push({ row: r, col: c, type: special });

      if (special === 'row_blast') {
        specialChainCount += 1;
        for (let cc = 0; cc < numCols; cc++) {
          enqueueCell(r, cc);
        }
      } else if (special === 'col_blast') {
        specialChainCount += 1;
        for (let rr = 0; rr < numRows; rr++) {
          enqueueCell(rr, c);
        }
      } else if (special === 'cute_bomb') {
        specialChainCount += 1;
        megaBombDetonated = true;
        // Catching the roaming cute bomb blasts EVERY currently filled square across the entire board!
        for (let rr = 0; rr < numRows; rr++) {
          for (let cc = 0; cc < numCols; cc++) {
            if (rr === r && cc === c) continue;
            const candidate = nextGrid[rr][cc];
            if (!candidate.blocked && candidate.filled) {
              enqueueCell(rr, cc);
            }
          }
        }
      } else if (special === 'prism') {
        specialChainCount += 1;
        const targetGem = cell.gem;
        const targetColor = cell.color;
        for (let rr = 0; rr < numRows; rr++) {
          for (let cc = 0; cc < numCols; cc++) {
            const candidate = nextGrid[rr][cc];
            if (candidate.blocked || !candidate.filled) {
              continue;
            }
            const matches =
              targetGem !== null
                ? candidate.gem === targetGem
                : targetColor !== null && candidate.color === targetColor;
            if (matches) {
              enqueueCell(rr, cc);
            }
          }
        }
      }
    };

    // Seed initial queue in deterministic row-major order
    for (let r = 0; r < numRows; r++) {
      for (let c = 0; c < numCols; c++) {
        const inClearedBox =
          clearedSubgrids.length > 0 &&
          boxSet.has(`${Math.floor(r / 3)},${Math.floor(c / 3)}`);
        if (rowSet.has(r) || colSet.has(c) || inClearedBox) {
          enqueueCell(r, c);
        }
      }
    }

    // Drain BFS clear queue (handles chained row_blast / col_blast / prism cascades deterministically)
    let queueHead = 0;
    while (queueHead < clearQueue.length) {
      const { r, c } = clearQueue[queueHead++];
      const cell = nextGrid[r][c];
      if (cell.blocked || !cell.filled) {
        continue;
      }

      const cellColor: BlockColor = cell.color ?? 'amber';

      if (megaBombDetonated) {
        // Mega-Bomb vaporizes EVERY filled cell completely (breaking locks, dew shells & melting all ice at once)
        const wasLocked = cell.locked;
        const hadIce = cell.iceLayers > 0;
        const hadDewShell = Boolean(cell.dewShell);
        if (wasLocked) locksBrokenCount += 1;
        if (hadIce) iceMeltedCount += cell.iceLayers;
        if (hadDewShell) dewShellsCrackedCount += 1;
        if (cell.gem !== null) {
          collectedGems.push({
            row: r,
            col: c,
            gem: cell.gem,
            color: cellColor,
          });
        }
        nextGrid[r][c] = createEmptyCell();
        triggerSpecialTile(r, c, cell);
        const event: ClearedCellEvent = {
          row: r,
          col: c,
          color: cellColor,
          gem: cell.gem,
          hadIce,
          wasLocked,
          ...(hadDewShell ? { dewShellCracked: true } : {}),
        };
        if (cell.special != null) {
          event.special = cell.special;
        }
        clearedCells.push(event);
        removedCells.push(event);
      } else if (cell.locked) {
        // Caged cell: first clear removes lock; block stays on board (does not fire special)
        nextGrid[r][c] = {
          ...cell,
          locked: false,
        };
        locksBrokenCount += 1;
        const event: ClearedCellEvent = {
          row: r,
          col: c,
          color: cellColor,
          gem: cell.gem,
          hadIce: cell.iceLayers > 0,
          wasLocked: true,
        };
        if (cell.special != null) {
          event.special = cell.special;
        }
        clearedCells.push(event);
      } else if (cell.dewShell) {
        // 2-Stage Morning Dew / Sugar-Glass Fruit Shell: 1st clear cracks dome & wakes fruit smiling;
        // tile stays filled so the 2nd clear harvests the woken fruit!
        nextGrid[r][c] = {
          ...cell,
          dewShell: false,
        };
        dewShellsCrackedCount += 1;
        const event: ClearedCellEvent = {
          row: r,
          col: c,
          color: cellColor,
          gem: cell.gem,
          hadIce: cell.iceLayers > 0,
          wasLocked: false,
          dewShellCracked: true,
        };
        if (cell.special != null) {
          event.special = cell.special;
        }
        clearedCells.push(event);
      } else if (cell.iceLayers > 0) {
        const remainingIce = cell.iceLayers - 1;
        iceMeltedCount += 1;

        if (remainingIce > 0) {
          // Crystal ice (2 -> 1): melts one layer and stays filled (does not fire special)
          nextGrid[r][c] = {
            ...cell,
            iceLayers: remainingIce,
          };
        } else {
          // Frost (1 -> 0): melts completely and clears the cell, collecting gem & firing special
          if (cell.gem !== null) {
            collectedGems.push({
              row: r,
              col: c,
              gem: cell.gem,
              color: cellColor,
            });
          }
          nextGrid[r][c] = createEmptyCell();
          triggerSpecialTile(r, c, cell);
        }

        const event: ClearedCellEvent = {
          row: r,
          col: c,
          color: cellColor,
          gem: cell.gem,
          hadIce: true,
          wasLocked: false,
        };
        if (cell.special != null) {
          event.special = cell.special;
        }
        clearedCells.push(event);
        if (remainingIce === 0) {
          removedCells.push(event);
        }
      } else {
        // Normal unlocked, un-iced cell: clears completely, collects gem & fires special
        if (cell.gem !== null) {
          collectedGems.push({
            row: r,
            col: c,
            gem: cell.gem,
            color: cellColor,
          });
        }
        nextGrid[r][c] = createEmptyCell();
        triggerSpecialTile(r, c, cell);
        const event: ClearedCellEvent = {
          row: r,
          col: c,
          color: cellColor,
          gem: cell.gem,
          hadIce: false,
          wasLocked: false,
        };
        if (cell.special != null) {
          event.special = cell.special;
        }
        clearedCells.push(event);
        removedCells.push(event);
      }
    }

    // Mega-Bomb Final Sweep: if any locked or 2-layer ice cell sat BEFORE the bomb in the same
    // clearing row/col and survived the first pass, vaporize it too so the entire board clears!
    if (megaBombDetonated) {
      for (let rr = 0; rr < numRows; rr++) {
        for (let cc = 0; cc < numCols; cc++) {
          const survivor = nextGrid[rr][cc];
          if (survivor.blocked || !survivor.filled) continue;
          const sColor: BlockColor = survivor.color ?? 'amber';
          if (survivor.locked) locksBrokenCount += 1;
          if (survivor.iceLayers > 0) iceMeltedCount += survivor.iceLayers;
          if (survivor.gem !== null) {
            collectedGems.push({
              row: rr,
              col: cc,
              gem: survivor.gem,
              color: sColor,
            });
          }
          nextGrid[rr][cc] = createEmptyCell();
          const event: ClearedCellEvent = {
            row: rr,
            col: cc,
            color: sColor,
            gem: survivor.gem,
            hadIce: survivor.iceLayers > 0,
            wasLocked: survivor.locked,
          };
          if (survivor.special != null) {
            event.special = survivor.special;
          }
          clearedCells.push(event);
          removedCells.push(event);
        }
      }
    }
  }

  // 4. Clutch Save, Harmony Bonus, Aurelia Fever status, score, streak, gem totals & goals
  const prevFeverMeter = state.feverMeter ?? 0;
  const prevFeverTurnsLeft = state.feverTurnsLeft ?? 0;
  const feverActive = prevFeverTurnsLeft > 0;

  const allClearBonus = linesCleared > 0 && isBoardCompletelyEmpty(nextGrid);
  const nextStreak = linesCleared > 0 ? state.streak + 1 : 0;
  const nextMaxStreak = Math.max(state.maxStreak, nextStreak);
  // Block Blast forgiving 3-move combo window: stays alive across up to 3 placements
  // (a full tray cycle) as long as at least 1 line is cleared before grace hits 0.
  const prevComboChain = state.comboChain ?? 0;
  const prevComboGrace = state.comboGraceMoves ?? 0;
  const nextComboChain =
    linesCleared > 0
      ? prevComboChain + 1
      : prevComboGrace > 1
        ? prevComboChain
        : 0;
  const nextComboGraceMoves =
    linesCleared > 0
      ? 3
      : prevComboGrace > 1
        ? prevComboGrace - 1
        : 0;
  const nextMaxComboChain = Math.max(state.maxComboChain ?? 0, nextComboChain);
  const hasMultiplier2x = specialTriggers.some((t) => t.type === 'multiplier2x');

  const clutchEmptyCutoff = Math.min(
    14,
    Math.max(4, Math.floor(preMetrics.totalCells * 0.22)),
  );
  const clutchSave =
    linesCleared >= 1 &&
    (preMetrics.occupancyRatio >= 0.72 ||
      preMetrics.emptyCells <= clutchEmptyCutoff);

  let harmonyBonus = false;
  if (linesCleared >= 1) {
    const colorCounts: Partial<Record<BlockColor, number>> = {};
    for (const clearedCell of clearedCells) {
      const count = (colorCounts[clearedCell.color] ?? 0) + 1;
      colorCounts[clearedCell.color] = count;
      if (count >= 5) {
        harmonyBonus = true;
        break;
      }
    }
    if (!harmonyBonus) {
      const gemCounts: Partial<Record<GemType, number>> = {};
      for (const gemEvent of collectedGems) {
        const count = (gemCounts[gemEvent.gem] ?? 0) + 1;
        gemCounts[gemEvent.gem] = count;
        if (count >= 3) {
          harmonyBonus = true;
          break;
        }
      }
    }
  }

  const blitzTimeAdded =
    state.mode === 'blitz'
      ? calculateBlitzTimeDelta(linesCleared, allClearBonus)
      : undefined;

  const { pointsEarned: basePointsEarned, comboMultiplier } = calculateMoveScore({
    placedCellCount: placedCells.length,
    linesCleared,
    streakCount: nextStreak,
    collectedGems,
    iceMeltedCount,
    locksBrokenCount,
    allClearBonus,
    feverActive,
    hasMultiplier2x,
    specialChainCount,
    clutchSave,
    harmonyBonus,
  });
  const pointsEarned = basePointsEarned + dewShellsCrackedCount * 15;

  // Update Fever meter & turns left after scoring this move
  let nextFeverMeter = prevFeverMeter;
  let nextFeverTurnsLeft = prevFeverTurnsLeft;
  let feverTriggered = false;
  let nextFeverActivations = state.feverActivationsThisRun ?? 0;

  if (feverActive) {
    nextFeverTurnsLeft = Math.max(0, prevFeverTurnsLeft - 1);
    nextFeverMeter = 0;
  } else if (linesCleared > 0) {
    const gainedFever =
      linesCleared * FEVER_PER_LINE + (nextStreak > 1 ? FEVER_STREAK_BONUS : 0);
    const updatedMeter = prevFeverMeter + gainedFever;
    if (updatedMeter >= FEVER_TRIGGER_THRESHOLD) {
      feverTriggered = true;
      nextFeverMeter = 0;
      nextFeverTurnsLeft = FEVER_DURATION_TURNS;
      nextFeverActivations += 1;
    } else {
      nextFeverMeter = updatedMeter;
    }
  }

  const nextScore = state.score + pointsEarned;
  const nextMoves = state.moves + 1;
  const nextTotalLinesCleared = state.totalLinesCleared + linesCleared;
  const nextBestMovePoints = Math.max(state.bestMovePoints ?? 0, pointsEarned);
  const nextSubgridClearsThisRun =
    (state.subgridClearsThisRun ?? 0) + clearedSubgrids.length;
  const nextClutchSavesThisRun =
    (state.clutchSavesThisRun ?? 0) + (clutchSave ? 1 : 0);

  const nextCollectedGems: Record<GemType, number> = { ...state.collectedGems };
  for (const gemEvent of collectedGems) {
    nextCollectedGems[gemEvent.gem] += 1;
  }

  const nextCollectedColors: Record<BlockColor, number> = state.collectedColors
    ? { ...state.collectedColors }
    : createEmptyColorCounts();
  for (const clearedCell of removedCells) {
    nextCollectedColors[clearedCell.color] += 1;
  }

  const rawNextGoals = updateGoalsProgress(state.goals, {
    collectedGems,
    clearedCells: removedCells,
    iceMeltedCount,
    linesCleared,
    nextScore,
  });

  // Exploding the roaming cute_bomb in a level clears the board AND immediately completes the level!
  const bombInstantVictory =
    megaBombDetonated && (state.mode === 'level' || state.mode === 'daily');
  const nextGoals = bombInstantVictory
    ? rawNextGoals.map((goal) => ({
        ...goal,
        current: Math.max(goal.current, goal.target),
      }))
    : rawNextGoals;

  // 5. Mark placed piece and deal fresh tray if all tray pieces are now placed
  let nextTray: TrayPiece[] = state.tray.map((item) =>
    item.uid === pieceUid
      ? { ...cloneTrayPiece(item), placed: true, canFit: false }
      : cloneTrayPiece(item),
  );

  let nextDealIndex = state.dealIndex;
  let trayRefilled = false;
  let nextHoldUsedThisDeal = state.holdUsedThisDeal ?? false;

  if (nextTray.length > 0 && nextTray.every((item) => item.placed)) {
    nextDealIndex = state.dealIndex + 1;
    nextTray = refillTrayFn(nextGrid, nextGoals, nextDealIndex);
    trayRefilled = true;
    nextHoldUsedThisDeal = false;
  }

  // 6. Recompute canFit for every piece in the resulting tray
  nextTray = updateTrayFitStatus(nextGrid, nextTray);

  // 7. Evaluate victory / defeat / playing status
  let nextStatus: GameStatus = 'playing';
  let nextStarsEarned = state.starsEarned;
  let nextGoldEarned = state.goldEarnedThisRun;

  if (
    (state.mode === 'level' || state.mode === 'daily') &&
    (bombInstantVictory || checkGoalsCompleted(nextGoals, nextScore))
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
  } else if (!hasAnyValidMove(nextGrid, nextTray)) {
    nextStatus = 'defeat';
  }

  const result: PlacementResult = {
    valid: true,
    placedCells,
    clearedRows,
    clearedCols,
    clearedSubgrids,
    clearedCells,
    collectedGems,
    iceMeltedCount,
    locksBrokenCount,
    ...(dewShellsCrackedCount > 0 ? { dewShellsCrackedCount } : {}),
    linesCleared,
    pointsEarned,
    comboMultiplier,
    streakCount: nextStreak,
    comboChain: nextComboChain,
    comboGraceMoves: nextComboGraceMoves,
    allClearBonus,
    trayRefilled,
    nextStatus,
    feverTriggered,
    feverActive,
    clutchSave,
    harmonyBonus,
    ...(specialTriggers.length > 0 ? { specialTriggers } : {}),
    ...(blitzTimeAdded !== undefined ? { blitzTimeAdded } : {}),
  };

  const nextState: GameState = {
    ...state,
    grid: nextGrid,
    tray: nextTray,
    score: nextScore,
    moves: nextMoves,
    streak: nextStreak,
    maxStreak: nextMaxStreak,
    comboChain: nextComboChain,
    comboGraceMoves: nextComboGraceMoves,
    maxComboChain: nextMaxComboChain,
    totalLinesCleared: nextTotalLinesCleared,
    goals: nextGoals,
    collectedGems: nextCollectedGems,
    collectedColors: nextCollectedColors,
    status: nextStatus,
    activeBooster: null,
    dealIndex: nextDealIndex,
    lastPlacement: result,
    goldEarnedThisRun: nextGoldEarned,
    starsEarned: nextStarsEarned,
    holdUsedThisDeal: nextHoldUsedThisDeal,
    undoStack: nextUndoStack,
    feverMeter: nextFeverMeter,
    feverTurnsLeft: nextFeverTurnsLeft,
    bestMovePoints: nextBestMovePoints,
    subgridClearsThisRun: nextSubgridClearsThisRun,
    feverActivationsThisRun: nextFeverActivations,
    clutchSavesThisRun: nextClutchSavesThisRun,
  };

  return { nextState, result };
}

export const BOMB_ROAM_INTERVAL_MS = 5000;

export interface BombMoveEvent {
  fromRow: number;
  fromCol: number;
  toRow: number;
  toCol: number;
}

export interface RoamCuteBombsOptions {
  avoidCoords?: ReadonlySet<string>;
  rng?: () => number;
}

const EIGHT_WAY_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
];

/**
 * Advances roaming `cute_bomb` tiles by 1 square in any of the 8 directions
 * (up, down, left, right, or diagonal) onto an adjacent empty cell.
 *
 * Designed to be genuinely tricky to catch ("imkansız olmasın ama çok zor olsun"):
 *  - Avoids stepping into near-complete rows/cols (escapes player traps if you wait >5s)
 *  - Prefers open cells with higher mobility so it slips around the board playfully
 *  - Never self-triggers a line clear, never jumps under an actively dragged ghost,
 *    never causes an unfair instant defeat by blocking the tray's last legal move,
 *    and stays put when completely boxed in by the player's blocks!
 */
export function stepRoamingCuteBombs(
  state: GameState,
  options?: RoamCuteBombsOptions,
): { nextState: GameState; moves: BombMoveEvent[] } {
  if (state.status !== 'playing') {
    return { nextState: state, moves: [] };
  }

  const numRows = state.grid.length;
  const numCols = numRows > 0 ? state.grid[0].length : 0;
  if (numRows === 0 || numCols === 0) {
    return { nextState: state, moves: [] };
  }

  const bombs: Array<{ row: number; col: number }> = [];
  for (let r = 0; r < numRows; r++) {
    for (let c = 0; c < numCols; c++) {
      const cell = state.grid[r][c];
      if (
        cell.filled &&
        !cell.blocked &&
        !cell.locked &&
        cell.iceLayers === 0 &&
        cell.special === 'cute_bomb'
      ) {
        bombs.push({ row: r, col: c });
      }
    }
  }

  if (bombs.length === 0) {
    return { nextState: state, moves: [] };
  }

  const avoidCoords = options?.avoidCoords;
  const rng = options?.rng ?? Math.random;
  const nextGrid = cloneGrid(state.grid);
  const moves: BombMoveEvent[] = [];

  for (const bomb of bombs) {
    const bombCell = nextGrid[bomb.row][bomb.col];
    if (!bombCell.filled || bombCell.special !== 'cute_bomb') {
      continue;
    }

    // Precompute row & column fill counts WITHOUT the bomb at its old position
    const rowPlayable = new Int16Array(numRows);
    const rowFilled = new Int16Array(numRows);
    const colPlayable = new Int16Array(numCols);
    const colFilled = new Int16Array(numCols);

    for (let r = 0; r < numRows; r++) {
      for (let c = 0; c < numCols; c++) {
        const cell = nextGrid[r][c];
        if (cell.blocked) continue;
        rowPlayable[r] += 1;
        colPlayable[c] += 1;
        if (cell.filled && !(r === bomb.row && c === bomb.col)) {
          rowFilled[r] += 1;
          colFilled[c] += 1;
        }
      }
    }

    const candidates: Array<{ row: number; col: number; score: number }> = [];

    for (const [dr, dc] of EIGHT_WAY_OFFSETS) {
      const nr = bomb.row + dr;
      const nc = bomb.col + dc;
      if (nr < 0 || nr >= numRows || nc < 0 || nc >= numCols) {
        continue;
      }
      const target = nextGrid[nr][nc];
      if (target.blocked || target.filled) {
        continue;
      }
      if (avoidCoords?.has(`${nr},${nc}`)) {
        continue;
      }
      // Never step into a spot that would accidentally auto-complete a row or column
      if (
        (rowPlayable[nr] > 0 && rowFilled[nr] + 1 >= rowPlayable[nr]) ||
        (colPlayable[nc] > 0 && colFilled[nc] + 1 >= colPlayable[nc])
      ) {
        continue;
      }

      // Ensure moving here does not unfairly destroy the player's last remaining legal move
      nextGrid[bomb.row][bomb.col] = createEmptyCell();
      nextGrid[nr][nc] = { ...bombCell };
      const stillPlayable = hasAnyValidMove(nextGrid, state.tray);
      nextGrid[nr][nc] = createEmptyCell();
      nextGrid[bomb.row][bomb.col] = bombCell;
      if (!stillPlayable) {
        continue;
      }

      // Count open 8-way breathing room around candidate (nr, nc)
      let openNeighbors = 0;
      for (const [adr, adc] of EIGHT_WAY_OFFSETS) {
        const ar = nr + adr;
        const ac = nc + adc;
        if (ar < 0 || ar >= numRows || ac < 0 || ac >= numCols) continue;
        if (ar === bomb.row && ac === bomb.col) {
          openNeighbors += 1;
        } else if (!nextGrid[ar][ac].blocked && !nextGrid[ar][ac].filled) {
          openNeighbors += 1;
        }
      }

      const rPressure = rowPlayable[nr] > 0 ? rowFilled[nr] / rowPlayable[nr] : 0;
      const cPressure = colPlayable[nc] > 0 ? colFilled[nc] / colPlayable[nc] : 0;
      const maxPressure = Math.max(rPressure, cPressure);
      const sumPressure = rPressure + cPressure;
      // Slightly prefer diagonal hops (feels extra sneaky!) and escaping high-pressure lanes
      const diagBonus = dr !== 0 && dc !== 0 ? 1.5 : 0;
      const evasiveScore =
        -maxPressure * 24 - sumPressure * 8 + openNeighbors * 2.2 + diagBonus;

      candidates.push({ row: nr, col: nc, score: evasiveScore });
    }

    if (candidates.length === 0) {
      continue;
    }

    candidates.sort((a, b) => b.score - a.score);

    // Choose among top 2-3 evasive empty squares (tricky to catch, yet natural & readable!)
    let pickIdx = 0;
    if (candidates.length >= 2) {
      const roll = rng();
      if (candidates.length >= 3 && candidates[0].score - candidates[2].score <= 5) {
        pickIdx = roll < 0.56 ? 0 : roll < 0.84 ? 1 : 2;
      } else if (candidates[0].score - candidates[1].score <= 7) {
        pickIdx = roll < 0.68 ? 0 : 1;
      } else {
        pickIdx = roll < 0.82 ? 0 : 1;
      }
    }

    const chosen = candidates[pickIdx];
    nextGrid[bomb.row][bomb.col] = createEmptyCell();
    nextGrid[chosen.row][chosen.col] = { ...bombCell };
    moves.push({
      fromRow: bomb.row,
      fromCol: bomb.col,
      toRow: chosen.row,
      toCol: chosen.col,
    });
  }

  if (moves.length === 0) {
    return { nextState: state, moves: [] };
  }

  const nextTray = updateTrayFitStatus(nextGrid, state.tray);
  return {
    nextState: {
      ...state,
      grid: nextGrid,
      tray: nextTray,
    },
    moves,
  };
}

/**
 * Smart Best-Move Hint Solver: evaluates every valid `(piece, row, col)` across
 * unplaced tray pieces using a fast board-state heuristic:
 *   +140 * expectedLines
 *   + 95 * expectedGems
 *   + 40 * expectedIce
 *   + 20 * completedGoalProgress
 *   +  6 * piece.cells.length
 *   - 12 * isolatedHolePenalty
 *   +  8 * edgeHuggingBonus
 *
 * Returns the highest-scoring `HintMove`, or `null` if no valid moves exist.
 */
export function findBestHintMove(state: GameState): HintMove | null {
  if (state.status === 'victory') {
    return null;
  }

  const grid = state.grid;
  const numRows = grid.length;
  const numCols = numRows > 0 ? grid[0].length : 0;
  if (numRows === 0 || numCols === 0) {
    return null;
  }

  const subgridEnabled =
    Boolean(state.enableSubgridClear) && numRows === 9 && numCols === 9;

  // Flat byte occupancy & carved-wall buffers for ultra-fast, allocation-free move simulation.
  // Carved walls (`cell.blocked === true`) are marked as occupied (`1`) in baseOcc so pieces
  // never land on them, and row/col/box completion checks require at least one playable cell.
  const baseOcc = new Uint8Array(numRows * numCols);
  const rowHasPlayable = new Uint8Array(numRows);
  const colHasPlayable = new Uint8Array(numCols);
  const boxHasPlayable = new Uint8Array(9);

  for (let r = 0; r < numRows; r++) {
    const row = grid[r];
    const rowOffset = r * numCols;
    const boxRowBase = subgridEnabled ? Math.floor(r / 3) * 3 : 0;
    for (let c = 0; c < numCols; c++) {
      const cell = row[c];
      if (cell.blocked) {
        baseOcc[rowOffset + c] = 1;
      } else {
        rowHasPlayable[r] = 1;
        colHasPlayable[c] = 1;
        if (subgridEnabled) {
          boxHasPlayable[boxRowBase + Math.floor(c / 3)] = 1;
        }
        if (cell.filled) {
          baseOcc[rowOffset + c] = 1;
        }
      }
    }
  }
  const simOcc = new Uint8Array(numRows * numCols);
  const fullRowFlags = new Uint8Array(numRows);
  const fullColFlags = new Uint8Array(numCols);
  const fullBoxFlags = new Uint8Array(9);

  // Pre-filter currently unmet goals so goal-progress scoring is fast
  const unmetGoals = state.goals.filter((goal) =>
    goal.type === 'score' ? state.score < goal.target : goal.current < goal.target,
  );
  const unmetTargetColors = new Set<BlockColor>();
  for (const goal of unmetGoals) {
    if (goal.type === 'color' && goal.color) {
      unmetTargetColors.add(goal.color);
    }
  }

  let bestMove: HintMove | null = null;

  for (const piece of state.tray) {
    if (piece.placed || piece.cells.length === 0) {
      continue;
    }

    const placements = findAllValidPlacements(grid, piece);
    if (placements.length === 0) {
      continue;
    }

    const pieceSize = piece.cells.length;

    for (const { row: originRow, col: originCol } of placements) {
      simOcc.set(baseOcc);

      // Compute edge-hugging bonus (walls + adjacent pre-existing filled/blocked cells)
      // and stamp piece cells onto simOcc
      let edgeHuggingBonus = 0;
      for (let i = 0; i < pieceSize; i++) {
        const offset = piece.cells[i];
        const r = originRow + offset.dr;
        const c = originCol + offset.dc;
        simOcc[r * numCols + c] = 1;

        if (r === 0 || baseOcc[(r - 1) * numCols + c] === 1) edgeHuggingBonus++;
        if (r === numRows - 1 || baseOcc[(r + 1) * numCols + c] === 1) edgeHuggingBonus++;
        if (c === 0 || baseOcc[r * numCols + (c - 1)] === 1) edgeHuggingBonus++;
        if (c === numCols - 1 || baseOcc[r * numCols + (c + 1)] === 1) edgeHuggingBonus++;
      }

      // Detect completed rows, columns, and (if 9×9 subgrid mode) 3×3 boxes
      // (only rows/cols/boxes with at least 1 non-blocked cell are completable)
      fullRowFlags.fill(0);
      fullColFlags.fill(0);
      let expectedLines = 0;

      for (let r = 0; r < numRows; r++) {
        if (rowHasPlayable[r] === 0) {
          continue;
        }
        const rowOffset = r * numCols;
        let full = true;
        for (let c = 0; c < numCols; c++) {
          if (simOcc[rowOffset + c] === 0) {
            full = false;
            break;
          }
        }
        if (full) {
          fullRowFlags[r] = 1;
          expectedLines++;
        }
      }

      for (let c = 0; c < numCols; c++) {
        if (colHasPlayable[c] === 0) {
          continue;
        }
        let full = true;
        for (let r = 0; r < numRows; r++) {
          if (simOcc[r * numCols + c] === 0) {
            full = false;
            break;
          }
        }
        if (full) {
          fullColFlags[c] = 1;
          expectedLines++;
        }
      }

      let clearedBoxCount = 0;
      if (subgridEnabled) {
        fullBoxFlags.fill(0);
        for (let boxRow = 0; boxRow < 3; boxRow++) {
          const rStart = boxRow * 3;
          for (let boxCol = 0; boxCol < 3; boxCol++) {
            const boxIdx = boxRow * 3 + boxCol;
            if (boxHasPlayable[boxIdx] === 0) {
              continue;
            }
            const cStart = boxCol * 3;
            let full = true;
            for (let dr = 0; dr < 3 && full; dr++) {
              const rowOffset = (rStart + dr) * 9;
              for (let dc = 0; dc < 3; dc++) {
                if (simOcc[rowOffset + cStart + dc] === 0) {
                  full = false;
                  break;
                }
              }
            }
            if (full) {
              fullBoxFlags[boxIdx] = 1;
              clearedBoxCount++;
              expectedLines++;
            }
          }
        }
      }

      // Evaluate expected gems, expected ice melts, target-color clears, and post-clear occupancy
      let expectedGems = 0;
      let expectedIce = 0;
      let expectedTargetColorCells = 0;
      const collectedGemCounts: Partial<Record<GemType, number>> = {};
      const clearedColorCounts: Partial<Record<BlockColor, number>> = {};

      if (expectedLines > 0) {
        // Quick lookup for gems carried by the placed piece itself
        const placedGemByIdx = new Map<number, GemType>();
        for (let i = 0; i < pieceSize; i++) {
          const offset = piece.cells[i];
          if (offset.gem != null) {
            const idx = (originRow + offset.dr) * numCols + (originCol + offset.dc);
            placedGemByIdx.set(idx, offset.gem);
          }
        }

        for (let r = 0; r < numRows; r++) {
          const rowCleared = fullRowFlags[r] === 1;
          const rowOffset = r * numCols;
          const boxRowBase = subgridEnabled ? Math.floor(r / 3) * 3 : 0;

          for (let c = 0; c < numCols; c++) {
            const inBox =
              clearedBoxCount > 0 && fullBoxFlags[boxRowBase + Math.floor(c / 3)] === 1;
            if (!rowCleared && fullColFlags[c] === 0 && !inBox) {
              continue;
            }

            const idx = rowOffset + c;
            const origCell = grid[r][c];

            if (origCell.blocked) {
              // Carved architectural walls are permanent and stay occupied (`simOcc = 1`)
              continue;
            }

            if (origCell.filled) {
              if (origCell.locked || origCell.dewShell) {
                // Unlocking or cracking a 2-stage dew-glass shell leaves the cell filled on the post-clear board
                continue;
              }
              if (origCell.iceLayers > 0) {
                expectedIce++;
                if (origCell.iceLayers >= 2) {
                  // 2-layer crystal ice melts to 1 and remains filled
                  continue;
                }
              }
              // Cleared cell (normal or 1-layer frost)
              simOcc[idx] = 0;
              const clearedColor: BlockColor = origCell.color ?? 'amber';
              clearedColorCounts[clearedColor] =
                (clearedColorCounts[clearedColor] ?? 0) + 1;
              if (unmetTargetColors.has(clearedColor)) {
                expectedTargetColorCells++;
              }
              if (origCell.gem !== null) {
                expectedGems++;
                collectedGemCounts[origCell.gem] =
                  (collectedGemCounts[origCell.gem] ?? 0) + 1;
              }
            } else {
              // Newly placed cell from `piece` clears immediately
              simOcc[idx] = 0;
              clearedColorCounts[piece.color] =
                (clearedColorCounts[piece.color] ?? 0) + 1;
              if (unmetTargetColors.has(piece.color)) {
                expectedTargetColorCells++;
              }
              const placedGem = placedGemByIdx.get(idx);
              if (placedGem !== undefined) {
                expectedGems++;
                collectedGemCounts[placedGem] =
                  (collectedGemCounts[placedGem] ?? 0) + 1;
              }
            }
          }
        }
      }

      // Compute progress toward currently unmet level goals
      let completedGoalProgress = 0;
      for (let i = 0; i < unmetGoals.length; i++) {
        const goal = unmetGoals[i];
        switch (goal.type) {
          case 'gem': {
            const remaining = goal.target - goal.current;
            const gained = goal.gem
              ? (collectedGemCounts[goal.gem] ?? 0)
              : expectedGems;
            completedGoalProgress += Math.min(remaining, gained);
            break;
          }
          case 'color': {
            const remaining = goal.target - goal.current;
            const gained = goal.color
              ? (clearedColorCounts[goal.color] ?? 0)
              : 0;
            completedGoalProgress += Math.min(remaining, gained);
            break;
          }
          case 'clear_ice':
            completedGoalProgress += Math.min(goal.target - goal.current, expectedIce);
            break;
          case 'clear_lines':
            completedGoalProgress += Math.min(goal.target - goal.current, expectedLines);
            break;
          case 'score':
            if (expectedLines > 0) {
              completedGoalProgress += expectedLines;
            }
            break;
        }
      }

      // Count isolated 1×1 holes (empty cells surrounded on all 4 sides by walls or filled cells)
      let isolatedHolePenalty = 0;
      for (let r = 0; r < numRows; r++) {
        const rowOffset = r * numCols;
        for (let c = 0; c < numCols; c++) {
          if (simOcc[rowOffset + c] !== 0) {
            continue;
          }
          const upBlocked = r === 0 || simOcc[(r - 1) * numCols + c] === 1;
          const downBlocked = r === numRows - 1 || simOcc[(r + 1) * numCols + c] === 1;
          const leftBlocked = c === 0 || simOcc[rowOffset + (c - 1)] === 1;
          const rightBlocked = c === numCols - 1 || simOcc[rowOffset + (c + 1)] === 1;
          if (upBlocked && downBlocked && leftBlocked && rightBlocked) {
            isolatedHolePenalty++;
          }
        }
      }

      const moveScore =
        140 * expectedLines +
        95 * expectedGems +
        40 * expectedIce +
        340 * expectedTargetColorCells +
        20 * completedGoalProgress +
        6 * pieceSize -
        12 * isolatedHolePenalty +
        8 * edgeHuggingBonus;

      if (bestMove === null || moveScore > bestMove.score) {
        bestMove = {
          pieceUid: piece.uid,
          originRow,
          originCol,
          score: moveScore,
          expectedLines,
          expectedGems,
        };
      }
    }
  }

  return bestMove;
}
