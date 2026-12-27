import { CHAPTERS } from '../data/chapters';
import {
  ENDLESS_STARTER_CONSTELLATIONS,
  getDailyPuzzleConfig,
  getLevelById,
  SUBGRID_STARTER_CONSTELLATIONS,
  TOTAL_LEVELS,
} from '../data/levels';
import { PIECE_BY_ID } from './pieceLibrary';
import type {
  BlockColor,
  ChapterId,
  LevelConfig,
  PieceTemplate,
  PresetCellSpec,
  SpecialTileType,
  StarterPieceSpec,
} from '../types/game';

export type LevelValidationIssueCode =
  | 'INVALID_BOARD_SIZE'
  | 'INVALID_SUBGRID_BOARD_SIZE'
  | 'PRESET_TOO_FEW'
  | 'PRESET_TOO_MANY'
  | 'OUT_OF_BOUNDS'
  | 'DUPLICATE_CELL'
  | 'BLOCKED_OUT_OF_BOUNDS'
  | 'DUPLICATE_BLOCKED_CELL'
  | 'BLOCKED_PRESET_OVERLAP'
  | 'INVALID_ICE_LAYERS'
  | 'INVALID_SPECIAL_TILE'
  | 'PREFILLED_ROW'
  | 'PREFILLED_COL'
  | 'PREFILLED_SUBGRID'
  | 'NO_2X2_OPENING'
  | 'NO_3X3_OPENING'
  | 'INSUFFICIENT_EMPTY_CELLS'
  | 'TOO_MANY_EMPTY_CELLS'
  | 'INVALID_STARTER_TRAY'
  | 'UNFITTABLE_STARTER_TRAY'
  | 'NO_GOALS'
  | 'INVALID_GOAL_TARGET'
  | 'MISSING_GEM_TYPE'
  | 'UNREACHABLE_GEM_GOAL'
  | 'MISSING_COLOR_TYPE'
  | 'INVALID_COLOR_TYPE'
  | 'UNREACHABLE_COLOR_GOAL'
  | 'INSUFFICIENT_ICE'
  | 'INVALID_STAR_THRESHOLDS'
  | 'INVALID_GEM_SPAWN_CHANCE'
  | 'INVALID_PAR_MOVES';

export interface LevelValidationIssue {
  code: LevelValidationIssueCode;
  message: string;
}

export interface BoardPresetValidationResult {
  valid: boolean;
  errors: string[];
  issues: LevelValidationIssue[];
  emptyCells: number;
  presetCount: number;
  blockedCount: number;
  has2x2Opening: boolean;
  has3x3Opening: boolean;
  totalIceLayers: number;
  presetGemCounts: Record<string, number>;
  presetColorCounts: Record<string, number>;
}

export interface LevelValidationResult {
  levelId: number;
  valid: boolean;
  errors: string[];
  issues: LevelValidationIssue[];
  emptyCells: number;
  presetCount: number;
  blockedCount: number;
  has2x2Opening: boolean;
  has3x3Opening: boolean;
}

const MIN_PRESET_CELLS = 8;
const MAX_PRESET_RATIO = 0.69;
const MIN_EMPTY_CELLS = 6;
const MAX_SCULPTED_EMPTY_CELLS = 28;
const MAX_CAMPAIGN_EMPTY_CELLS = 44;
const VALID_SPECIAL_TILES = new Set<SpecialTileType>([
  'multiplier2x',
  'row_blast',
  'col_blast',
  'prism',
  'cute_bomb',
]);
const VALID_BLOCK_COLORS = new Set<BlockColor>([
  'amber',
  'crimson',
  'emerald',
  'sapphire',
  'amethyst',
  'cyan',
  'rose',
  'obsidian',
]);

function hasContiguousOpenSquare(
  unusable: boolean[][],
  boardSize: number,
  squareSize: number,
): boolean {
  if (boardSize < squareSize) {
    return false;
  }

  for (let r0 = 0; r0 <= boardSize - squareSize; r0 += 1) {
    for (let c0 = 0; c0 <= boardSize - squareSize; c0 += 1) {
      let allOpen = true;
      for (let dr = 0; dr < squareSize && allOpen; dr += 1) {
        for (let dc = 0; dc < squareSize; dc += 1) {
          if (unusable[r0 + dr][c0 + dc]) {
            allOpen = false;
            break;
          }
        }
      }
      if (allOpen) {
        return true;
      }
    }
  }

  return false;
}

function findAllPiecePlacements(
  blocked: boolean[][],
  occupied: boolean[][],
  boardSize: number,
  template: PieceTemplate,
): Array<{ row: number; col: number }> {
  const results: Array<{ row: number; col: number }> = [];
  for (let r0 = 0; r0 <= boardSize - template.height; r0 += 1) {
    for (let c0 = 0; c0 <= boardSize - template.width; c0 += 1) {
      let fits = true;
      for (const offset of template.cells) {
        const r = r0 + offset.dr;
        const c = c0 + offset.dc;
        if (
          r < 0 ||
          r >= boardSize ||
          c < 0 ||
          c >= boardSize ||
          blocked[r][c] ||
          occupied[r][c]
        ) {
          fits = false;
          break;
        }
      }
      if (fits) {
        results.push({ row: r0, col: c0 });
      }
    }
  }
  return results;
}

function findPiecePlacement(
  blocked: boolean[][],
  occupied: boolean[][],
  boardSize: number,
  template: PieceTemplate,
): { row: number; col: number } | null {
  const all = findAllPiecePlacements(blocked, occupied, boardSize, template);
  return all.length > 0 ? all[0] : null;
}

function canPlaceStarterTraySequentially(
  blocked: boolean[][],
  initialOccupied: boolean[][],
  boardSize: number,
  templates: PieceTemplate[],
): boolean {
  let visitedStates = 0;
  const MAX_SEARCH_STATES = 400;

  const tryOrder = (occupied: boolean[][], remaining: PieceTemplate[]): boolean => {
    if (remaining.length === 0) {
      return true;
    }
    if (visitedStates >= MAX_SEARCH_STATES) {
      return false;
    }

    for (let i = 0; i < remaining.length; i += 1) {
      const piece = remaining[i];
      const placements = findAllPiecePlacements(blocked, occupied, boardSize, piece);
      const rest = remaining.filter((_, idx) => idx !== i);

      for (const placement of placements) {
        visitedStates += 1;
        if (visitedStates > MAX_SEARCH_STATES) {
          return false;
        }

        const nextOccupied = occupied.map((row) => [...row]);
        for (const offset of piece.cells) {
          nextOccupied[placement.row + offset.dr][placement.col + offset.dc] = true;
        }

        const fullRows: number[] = [];
        for (let r = 0; r < boardSize; r += 1) {
          let playable = 0;
          let filled = 0;
          for (let c = 0; c < boardSize; c += 1) {
            if (!blocked[r][c]) {
              playable += 1;
              if (nextOccupied[r][c]) filled += 1;
            }
          }
          if (playable > 0 && filled === playable) {
            fullRows.push(r);
          }
        }

        const fullCols: number[] = [];
        for (let c = 0; c < boardSize; c += 1) {
          let playable = 0;
          let filled = 0;
          for (let r = 0; r < boardSize; r += 1) {
            if (!blocked[r][c]) {
              playable += 1;
              if (nextOccupied[r][c]) filled += 1;
            }
          }
          if (playable > 0 && filled === playable) {
            fullCols.push(c);
          }
        }

        for (const r of fullRows) {
          for (let c = 0; c < boardSize; c += 1) {
            if (!blocked[r][c]) nextOccupied[r][c] = false;
          }
        }
        for (const c of fullCols) {
          for (let r = 0; r < boardSize; r += 1) {
            if (!blocked[r][c]) nextOccupied[r][c] = false;
          }
        }

        if (tryOrder(nextOccupied, rest)) {
          return true;
        }
      }
    }

    return false;
  };

  return tryOrder(initialOccupied, templates);
}

interface InternalBoardCheck extends BoardPresetValidationResult {
  blocked: boolean[][];
  occupied: boolean[][];
}

function validateBoardPresetsInternal(
  boardSize: number,
  presetCells: PresetCellSpec[],
  enableSubgridClear: boolean,
  blockedCells: ReadonlyArray<{ row: number; col: number }>,
  prefix: string,
): InternalBoardCheck {
  const issues: LevelValidationIssue[] = [];
  const pushIssue = (code: LevelValidationIssueCode, message: string): void => {
    issues.push({ code, message });
  };

  const validBoardSize = Number.isInteger(boardSize) && boardSize >= 4 && boardSize <= 9;
  if (!validBoardSize) {
    pushIssue(
      'INVALID_BOARD_SIZE',
      `${prefix}: boardSize must be an integer in [4, 9] (got ${boardSize}).`,
    );
  }

  if (enableSubgridClear && validBoardSize && boardSize % 3 !== 0) {
    pushIssue(
      'INVALID_SUBGRID_BOARD_SIZE',
      `${prefix}: enableSubgridClear requires boardSize divisible by 3 (got ${boardSize}).`,
    );
  }

  const presetCount = presetCells.length;
  const maxPresets = validBoardSize ? Math.floor(boardSize * boardSize * MAX_PRESET_RATIO) : 39;

  if (presetCount < MIN_PRESET_CELLS) {
    pushIssue(
      'PRESET_TOO_FEW',
      `${prefix}: presetCells.length must be >= ${MIN_PRESET_CELLS} (got ${presetCount}).`,
    );
  }
  if (presetCount > maxPresets) {
    pushIssue(
      'PRESET_TOO_MANY',
      `${prefix}: presetCells.length must be <= ${maxPresets} for ${boardSize}x${boardSize} (got ${presetCount}).`,
    );
  }

  const safeSize = validBoardSize ? boardSize : 0;
  const blocked: boolean[][] = Array.from({ length: safeSize }, () =>
    Array.from({ length: safeSize }, () => false),
  );
  const occupied: boolean[][] = Array.from({ length: safeSize }, () =>
    Array.from({ length: safeSize }, () => false),
  );

  const seenBlocked = new Set<string>();
  let uniqueBlockedCount = 0;

  for (const wall of blockedCells) {
    const inBounds =
      validBoardSize &&
      Number.isInteger(wall.row) &&
      Number.isInteger(wall.col) &&
      wall.row >= 0 &&
      wall.row < boardSize &&
      wall.col >= 0 &&
      wall.col < boardSize;

    if (!inBounds) {
      pushIssue(
        'BLOCKED_OUT_OF_BOUNDS',
        `${prefix}: blocked cell (${wall.row}, ${wall.col}) is out of bounds for ${boardSize}x${boardSize}.`,
      );
      continue;
    }

    const key = `${wall.row},${wall.col}`;
    if (seenBlocked.has(key)) {
      pushIssue(
        'DUPLICATE_BLOCKED_CELL',
        `${prefix}: duplicate blocked cell at (${wall.row}, ${wall.col}).`,
      );
      continue;
    }
    seenBlocked.add(key);
    blocked[wall.row][wall.col] = true;
    uniqueBlockedCount += 1;
  }

  const seenCoords = new Set<string>();
  let uniquePresetCount = 0;
  let totalIceLayers = 0;
  const presetGemCounts: Record<string, number> = {};
  const presetColorCounts: Record<string, number> = {};

  for (const cell of presetCells) {
    const inBounds =
      validBoardSize &&
      Number.isInteger(cell.row) &&
      Number.isInteger(cell.col) &&
      cell.row >= 0 &&
      cell.row < boardSize &&
      cell.col >= 0 &&
      cell.col < boardSize;

    if (!inBounds) {
      pushIssue(
        'OUT_OF_BOUNDS',
        `${prefix}: preset cell (${cell.row}, ${cell.col}) is out of bounds for ${boardSize}x${boardSize}.`,
      );
      continue;
    }

    const key = `${cell.row},${cell.col}`;
    if (seenBlocked.has(key)) {
      pushIssue(
        'BLOCKED_PRESET_OVERLAP',
        `${prefix}: preset cell at (${cell.row}, ${cell.col}) overlaps a blockedCell.`,
      );
      continue;
    }

    if (seenCoords.has(key)) {
      pushIssue(
        'DUPLICATE_CELL',
        `${prefix}: duplicate preset cell at (${cell.row}, ${cell.col}).`,
      );
      continue;
    }
    seenCoords.add(key);
    occupied[cell.row][cell.col] = true;
    uniquePresetCount += 1;

    if (cell.iceLayers !== undefined) {
      if (!Number.isInteger(cell.iceLayers) || cell.iceLayers < 0 || cell.iceLayers > 2) {
        pushIssue(
          'INVALID_ICE_LAYERS',
          `${prefix}: cell (${cell.row}, ${cell.col}) has invalid iceLayers=${cell.iceLayers}.`,
        );
      } else {
        totalIceLayers += cell.iceLayers;
      }
    }

    if (cell.special !== undefined && !VALID_SPECIAL_TILES.has(cell.special)) {
      pushIssue(
        'INVALID_SPECIAL_TILE',
        `${prefix}: cell (${cell.row}, ${cell.col}) has invalid special="${String(cell.special)}".`,
      );
    }

    if (cell.gem) {
      presetGemCounts[cell.gem] = (presetGemCounts[cell.gem] ?? 0) + 1;
    }

    if (cell.color) {
      presetColorCounts[cell.color] = (presetColorCounts[cell.color] ?? 0) + 1;
    }
  }

  if (validBoardSize) {
    for (let r = 0; r < boardSize; r += 1) {
      let playableInRow = 0;
      let filledInRow = 0;
      for (let c = 0; c < boardSize; c += 1) {
        if (!blocked[r][c]) {
          playableInRow += 1;
          if (occupied[r][c]) {
            filledInRow += 1;
          }
        }
      }
      if (playableInRow > 0 && filledInRow >= playableInRow) {
        pushIssue(
          'PREFILLED_ROW',
          `${prefix}: playable row ${r} is completely pre-filled (${filledInRow}/${playableInRow}).`,
        );
      }
    }

    for (let c = 0; c < boardSize; c += 1) {
      let playableInCol = 0;
      let filledInCol = 0;
      for (let r = 0; r < boardSize; r += 1) {
        if (!blocked[r][c]) {
          playableInCol += 1;
          if (occupied[r][c]) {
            filledInCol += 1;
          }
        }
      }
      if (playableInCol > 0 && filledInCol >= playableInCol) {
        pushIssue(
          'PREFILLED_COL',
          `${prefix}: playable column ${c} is completely pre-filled (${filledInCol}/${playableInCol}).`,
        );
      }
    }

    if (enableSubgridClear && boardSize % 3 === 0) {
      const boxCount = boardSize / 3;
      for (let boxRow = 0; boxRow < boxCount; boxRow += 1) {
        for (let boxCol = 0; boxCol < boxCount; boxCol += 1) {
          let playableInBox = 0;
          let filledInBox = 0;
          for (let dr = 0; dr < 3; dr += 1) {
            for (let dc = 0; dc < 3; dc += 1) {
              const r = boxRow * 3 + dr;
              const c = boxCol * 3 + dc;
              if (!blocked[r][c]) {
                playableInBox += 1;
                if (occupied[r][c]) {
                  filledInBox += 1;
                }
              }
            }
          }
          if (playableInBox > 0 && filledInBox >= playableInBox) {
            pushIssue(
              'PREFILLED_SUBGRID',
              `${prefix}: playable 3x3 subgrid (${boxRow}, ${boxCol}) is completely pre-filled (${filledInBox}/${playableInBox}).`,
            );
          }
        }
      }
    }
  }

  const unusable: boolean[][] = Array.from({ length: safeSize }, (_, r) =>
    Array.from({ length: safeSize }, (_, c) => blocked[r][c] || occupied[r][c]),
  );

  const has2x2Opening = validBoardSize ? hasContiguousOpenSquare(unusable, boardSize, 2) : false;
  const has3x3Opening = validBoardSize ? hasContiguousOpenSquare(unusable, boardSize, 3) : false;
  const emptyCells = validBoardSize
    ? Math.max(0, boardSize * boardSize - uniqueBlockedCount - uniquePresetCount)
    : 0;

  if (emptyCells < MIN_EMPTY_CELLS) {
    pushIssue(
      'INSUFFICIENT_EMPTY_CELLS',
      `${prefix}: board must leave >= ${MIN_EMPTY_CELLS} empty playable cells (got ${emptyCells}).`,
    );
  }

  if (!has2x2Opening) {
    pushIssue(
      'NO_2X2_OPENING',
      `${prefix}: board must contain at least one contiguous 2x2 open pocket for opening moves.`,
    );
  }

  const isSculptedRoom = uniqueBlockedCount > 0;
  if (isSculptedRoom) {
    if (emptyCells > MAX_SCULPTED_EMPTY_CELLS) {
      pushIssue(
        'TOO_MANY_EMPTY_CELLS',
        `${prefix}: sculpted room must leave <= ${MAX_SCULPTED_EMPTY_CELLS} empty playable cells (got ${emptyCells}).`,
      );
    }
  } else if (validBoardSize && boardSize >= 7 && !has3x3Opening) {
    pushIssue(
      'NO_3X3_OPENING',
      `${prefix}: ${boardSize}x${boardSize} board must contain at least one contiguous 3x3 open region for opening moves.`,
    );
  }

  return {
    valid: issues.length === 0,
    errors: issues.map((issue) => issue.message),
    issues,
    emptyCells,
    presetCount,
    blockedCount: uniqueBlockedCount,
    has2x2Opening,
    has3x3Opening,
    totalIceLayers,
    presetGemCounts,
    presetColorCounts,
    blocked,
    occupied,
  };
}

/**
 * Validates any board preset constellation (4x4..9x9 Campaign, Daily, Endless, Blitz, or 9x9 Subgrid).
 */
export function validateBoardPresets(
  boardSize: number,
  presetCells: PresetCellSpec[],
  enableSubgridClear = false,
  blockedCells: ReadonlyArray<{ row: number; col: number }> = [],
): BoardPresetValidationResult {
  const modeLabel = enableSubgridClear
    ? `Board ${boardSize}x${boardSize} (Subgrid)`
    : blockedCells.length > 0
      ? `Board ${boardSize}x${boardSize} (Sculpted)`
      : `Board ${boardSize}x${boardSize}`;
  const { blocked: _b, occupied: _o, ...result } = validateBoardPresetsInternal(
    boardSize,
    presetCells,
    enableSubgridClear,
    blockedCells,
    modeLabel,
  );
  return result;
}

function validateStarterTray(
  starterTray: StarterPieceSpec[],
  blocked: boolean[][],
  occupied: boolean[][],
  boardSize: number,
  prefix: string,
  pushIssue: (code: LevelValidationIssueCode, message: string) => void,
): void {
  if (!Array.isArray(starterTray) || starterTray.length === 0) {
    pushIssue(
      'INVALID_STARTER_TRAY',
      `${prefix}: starterTray must be a non-empty array when provided.`,
    );
    return;
  }

  const templates: PieceTemplate[] = [];
  for (let idx = 0; idx < starterTray.length; idx += 1) {
    const spec = starterTray[idx];
    const template = PIECE_BY_ID[spec.shapeId];
    if (!template) {
      pushIssue(
        'INVALID_STARTER_TRAY',
        `${prefix}: starterTray[${idx}] references unknown shapeId "${String(spec.shapeId)}".`,
      );
      return;
    }
    templates.push(template);
  }

  let immediateFits = 0;
  for (const template of templates) {
    if (findPiecePlacement(blocked, occupied, boardSize, template) !== null) {
      immediateFits += 1;
    }
  }

  const minImmediate = Math.min(2, templates.length);
  if (immediateFits < minImmediate) {
    pushIssue(
      'UNFITTABLE_STARTER_TRAY',
      `${prefix}: only ${immediateFits}/${templates.length} starterTray pieces fit on move 1 (need >= ${minImmediate}).`,
    );
    return;
  }

  if (!canPlaceStarterTraySequentially(blocked, occupied, boardSize, templates)) {
    pushIssue(
      'UNFITTABLE_STARTER_TRAY',
      `${prefix}: starterTray pieces cannot all be placed sequentially on the initial board.`,
    );
  }
}

export function validateLevelConfig(level: LevelConfig): LevelValidationResult {
  const prefix = `Level ${level.id}`;
  const boardCheck = validateBoardPresetsInternal(
    level.boardSize,
    level.presetCells,
    Boolean(level.enableSubgridClear),
    level.blockedCells ?? [],
    prefix,
  );
  const issues: LevelValidationIssue[] = [...boardCheck.issues];
  const pushIssue = (code: LevelValidationIssueCode, message: string): void => {
    issues.push({ code, message });
  };

  if (
    level.starterTray !== undefined &&
    Number.isInteger(level.boardSize) &&
    level.boardSize >= 4 &&
    level.boardSize <= 9
  ) {
    validateStarterTray(
      level.starterTray,
      boardCheck.blocked,
      boardCheck.occupied,
      level.boardSize,
      prefix,
      pushIssue,
    );
  }

  const hasGemGoal = Array.isArray(level.goals) && level.goals.some((g) => g.type === 'gem');
  const hasColorGoal = Array.isArray(level.goals) && level.goals.some((g) => g.type === 'color');
  const isPureColorLevel = hasColorGoal && !hasGemGoal;

  if (!Array.isArray(level.goals) || level.goals.length < 1) {
    pushIssue('NO_GOALS', `${prefix}: must define at least one goal.`);
  } else {
    for (const goal of level.goals) {
      if (!Number.isFinite(goal.target) || goal.target <= 0) {
        pushIssue(
          'INVALID_GOAL_TARGET',
          `${prefix}: goal "${goal.id}" must have target > 0 (got ${goal.target}).`,
        );
      }

      if (goal.type === 'gem') {
        if (!goal.gem) {
          pushIssue(
            'MISSING_GEM_TYPE',
            `${prefix}: gem goal "${goal.id}" is missing a gem type.`,
          );
        } else {
          const onBoard = boardCheck.presetGemCounts[goal.gem] ?? 0;
          const spawnWeight = level.gemSpawnWeights[goal.gem] ?? 0;
          if (onBoard < goal.target && spawnWeight <= 0) {
            pushIssue(
              'UNREACHABLE_GEM_GOAL',
              `${prefix}: gem goal "${goal.id}" requires ${goal.target} ${goal.gem} but board only has ${onBoard} and spawn weight is 0.`,
            );
          }
        }
      }

      if (goal.type === 'color') {
        if (!goal.color) {
          pushIssue(
            'MISSING_COLOR_TYPE',
            `${prefix}: color goal "${goal.id}" is missing a block color.`,
          );
        } else if (!VALID_BLOCK_COLORS.has(goal.color)) {
          pushIssue(
            'INVALID_COLOR_TYPE',
            `${prefix}: color goal "${goal.id}" has invalid BlockColor "${String(goal.color)}".`,
          );
        } else {
          const onBoard = boardCheck.presetColorCounts[goal.color] ?? 0;
          const spawnWeight = level.colorSpawnWeights?.[goal.color] ?? 0;
          if (onBoard < goal.target && spawnWeight <= 0) {
            pushIssue(
              'UNREACHABLE_COLOR_GOAL',
              `${prefix}: color goal "${goal.id}" requires ${goal.target} ${goal.color} blocks but board only has ${onBoard} and colorSpawnWeights.${goal.color} is 0.`,
            );
          }
        }
      }

      if (goal.type === 'clear_ice' && boardCheck.totalIceLayers < goal.target) {
        pushIssue(
          'INSUFFICIENT_ICE',
          `${prefix}: clear_ice goal "${goal.id}" requires ${goal.target} ice melts but presetCells only has ${boardCheck.totalIceLayers} total ice layers.`,
        );
      }
    }
  }

  const [s1, s2, s3] = level.starThresholds;
  const validStars =
    Array.isArray(level.starThresholds) &&
    level.starThresholds.length === 3 &&
    Number.isFinite(s1) &&
    Number.isFinite(s2) &&
    Number.isFinite(s3) &&
    s1 > 0 &&
    s1 < s2 &&
    s2 < s3;
  if (!validStars) {
    pushIssue(
      'INVALID_STAR_THRESHOLDS',
      `${prefix}: starThresholds must be strictly ascending positive numbers [s1, s2, s3] (got [${level.starThresholds.join(', ')}]).`,
    );
  }

  const validGemChance =
    Number.isFinite(level.gemSpawnChance) &&
    level.gemSpawnChance <= 1 &&
    (isPureColorLevel ? level.gemSpawnChance >= 0 : level.gemSpawnChance > 0);
  if (!validGemChance) {
    pushIssue(
      'INVALID_GEM_SPAWN_CHANCE',
      `${prefix}: gemSpawnChance must be ${isPureColorLevel ? '>= 0' : '> 0'} and <= 1 (got ${level.gemSpawnChance}).`,
    );
  }

  if (
    level.parMoves !== undefined &&
    (!Number.isInteger(level.parMoves) || level.parMoves <= 0)
  ) {
    pushIssue(
      'INVALID_PAR_MOVES',
      `${prefix}: parMoves must be a positive integer when provided (got ${level.parMoves}).`,
    );
  }

  return {
    levelId: level.id,
    valid: issues.length === 0,
    errors: issues.map((issue) => issue.message),
    issues,
    emptyCells: boardCheck.emptyCells,
    presetCount: boardCheck.presetCount,
    blockedCount: boardCheck.blockedCount,
    has2x2Opening: boardCheck.has2x2Opening,
    has3x3Opening: boardCheck.has3x3Opening,
  };
}

export function validateAllLevels(levels: LevelConfig[]): {
  allValid: boolean;
  results: LevelValidationResult[];
} {
  const results = levels.map((level) => validateLevelConfig(level));
  const allValid = results.length > 0 && results.every((result) => result.valid);
  return { allValid, results };
}

export interface DailyCalendarValidationSummary {
  year: number;
  daysChecked: number;
  allValid: boolean;
  failedDates: Array<{ dateKey: string; errors: string[] }>;
}

export interface ConstellationValidationSummary {
  count: number;
  allValid: boolean;
  results: BoardPresetValidationResult[];
}

export interface AllModesValidationReport {
  allValid: boolean;
  campaign: {
    allValid: boolean;
    results: LevelValidationResult[];
    missingHintLevelIds: number[];
  };
  daily: DailyCalendarValidationSummary;
  endless: ConstellationValidationSummary;
  subgrid: ConstellationValidationSummary;
  errors: string[];
}

function buildCalendarDateKeys(year: number): string[] {
  const safeYear = Number.isInteger(year) && year >= 1970 && year <= 9999 ? year : 2026;
  const keys: string[] = [];
  const cursor = new Date(Date.UTC(safeYear, 0, 1));

  while (cursor.getUTCFullYear() === safeYear) {
    const mm = String(cursor.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(cursor.getUTCDate()).padStart(2, '0');
    keys.push(`${safeYear}-${mm}-${dd}`);
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return keys;
}

/**
 * Comprehensive integrity audit across every game mode:
 * - All campaign levels (TOTAL_LEVELS = 15,000 across 500 structures, full 8x8 100% playable) + bilingual strategic hints (hintTr & hintEn)
 * - Full calendar year (365/366 days) of Daily Puzzle configs
 * - All 6 Endless/Blitz starter constellations (8x8)
 * - All 3 Royal Blockudoku starter constellations (9x9 with 3x3 subgrid checks)
 */
export function validateAllModes(sampleYear = 2026): AllModesValidationReport {
  const errors: string[] = [];

  // 1. All 15,000 campaign levels + tailored TR & EN hints (streamed via getLevelById)
  const campaignResults: LevelValidationResult[] = [];
  const missingHintLevelIds: number[] = [];
  let allCampaignValid = true;

  for (let id = 1; id <= TOTAL_LEVELS; id += 1) {
    const level = getLevelById(id);
    if (!level) {
      allCampaignValid = false;
      errors.push(`Level ${id}: missing from getLevelById.`);
      continue;
    }
    const res = validateLevelConfig(level);
    campaignResults.push(res);
    if (!res.valid) {
      allCampaignValid = false;
      errors.push(...res.errors);
    }
    const hasHintTr = typeof level.hintTr === 'string' && level.hintTr.trim().length > 0;
    const hasHintEn = typeof level.hintEn === 'string' && level.hintEn.trim().length > 0;
    if (!hasHintTr || !hasHintEn) {
      missingHintLevelIds.push(level.id);
      errors.push(`Level ${level.id}: missing tailored hintTr/hintEn.`);
    }
  }

  const campaignValidation = {
    allValid: allCampaignValid && campaignResults.length === TOTAL_LEVELS,
    results: campaignResults,
  };

  const campaignAllValid = campaignValidation.allValid && missingHintLevelIds.length === 0;

  // 2. Full calendar year of Daily Puzzles
  const dateKeys = buildCalendarDateKeys(sampleYear);
  const failedDates: Array<{ dateKey: string; errors: string[] }> = [];

  for (const dateKey of dateKeys) {
    const dailyConfig = getDailyPuzzleConfig(dateKey);
    const dailyResult = validateLevelConfig(dailyConfig);
    if (!dailyResult.valid) {
      failedDates.push({ dateKey, errors: dailyResult.errors });
      errors.push(`Daily ${dateKey}: ${dailyResult.errors.join('; ')}`);
    }
  }

  const dailyAllValid = dateKeys.length >= 365 && failedDates.length === 0;

  // 3. All 6 Endless / Blitz starter constellations (8x8)
  const endlessResults = ENDLESS_STARTER_CONSTELLATIONS.map((cells) =>
    validateBoardPresets(8, cells, false),
  );
  endlessResults.forEach((res, idx) => {
    if (!res.valid) {
      errors.push(`Endless constellation #${idx}: ${res.errors.join('; ')}`);
    }
  });
  const endlessAllValid =
    endlessResults.length === 6 && endlessResults.every((result) => result.valid);

  // 4. All 3 Royal Blockudoku starter constellations (9x9 + 3x3 subgrid checks)
  const subgridResults = SUBGRID_STARTER_CONSTELLATIONS.map((cells) =>
    validateBoardPresets(9, cells, true),
  );
  subgridResults.forEach((res, idx) => {
    if (!res.valid) {
      errors.push(`Subgrid constellation #${idx}: ${res.errors.join('; ')}`);
    }
  });
  const subgridAllValid =
    subgridResults.length === 3 && subgridResults.every((result) => result.valid);

  return {
    allValid: campaignAllValid && dailyAllValid && endlessAllValid && subgridAllValid,
    campaign: {
      allValid: campaignAllValid,
      results: campaignValidation.results,
      missingHintLevelIds,
    },
    daily: {
      year: sampleYear,
      daysChecked: dateKeys.length,
      allValid: dailyAllValid,
      failedDates,
    },
    endless: {
      count: endlessResults.length,
      allValid: endlessAllValid,
      results: endlessResults,
    },
    subgrid: {
      count: subgridResults.length,
      allValid: subgridAllValid,
      results: subgridResults,
    },
    errors,
  };
}

export interface ChapterProgressionStats {
  chapterId: ChapterId;
  chapterIndex: number;
  avgRewardGold: number;
  nonBossAvgRewardGold: number;
  bossLevelId: number;
  bossRewardGold: number;
  bossExceedsChapterAverage: boolean;
}

export interface CampaignAuditReport {
  passed: boolean;
  allValid: boolean;
  chapterStats: ChapterProgressionStats[];
  monotonicChapterGold: boolean;
  bossesValid: boolean;
  parMovesValid: boolean;
  allSquaresPlayable: boolean;
  uniformAdultGrid: boolean;
  progressiveBoardSizes: boolean;
  limitedSpaceValid: boolean;
  sculptedRoomsValid: boolean;
  uniqueNamesTr: boolean;
  uniqueNamesEn: boolean;
  uniqueHintsTr: boolean;
  uniqueHintsEn: boolean;
  errors: string[];
}

const EXPECTED_BOSS_LEVEL_IDS: readonly number[] = Array.from(
  { length: Math.floor(TOTAL_LEVELS / 6) },
  (_, idx) => (idx + 1) * 6,
);
const MIN_CAMPAIGN_PAR_MOVES = 2;
const MAX_CAMPAIGN_PAR_MOVES = 35;

/**
 * Audits campaign-wide economy, boss pacing, 100%-playable adult 8x8 grid uniformity,
 * limited-space density, parMoves calibration, and bilingual copy uniqueness across all TOTAL_LEVELS (15,000):
 * - Zero blocked/unusable squares on any level (`allSquaresPlayable === true`)
 * - All campaign levels use the full adult 8x8 grid (`boardSize === 8`, 64 playable squares)
 * - Balanced playable open space (`emptyCells <= 44`) on every level
 * - Monotonically increasing chapter average rewardGold (Ch1 < Ch2 < Ch3 < Ch4 < Ch5)
 * - Every 6th Boss Vault level (6, 12, ..., 15000) marked `isBoss === true` with higher rewardGold than chapter non-boss average
 * - All levels have valid integer parMoves in [2, 35] and unique TR/EN names & hints
 */
export function auditCampaignProgression(): CampaignAuditReport {
  const errors: string[] = [];
  const sortedChapters = [...CHAPTERS].sort((a, b) => a.index - b.index);
  const chapterStats: ChapterProgressionStats[] = [];

  const chapterAccum = new Map<
    ChapterId,
    {
      totalGold: number;
      count: number;
      nonBossTotalGold: number;
      nonBossCount: number;
      firstBossId: number;
      firstBossGold: number;
      bossGolds: number[];
      bossIds: number[];
    }
  >();
  for (const ch of sortedChapters) {
    chapterAccum.set(ch.id, {
      totalGold: 0,
      count: 0,
      nonBossTotalGold: 0,
      nonBossCount: 0,
      firstBossId: -1,
      firstBossGold: 0,
      bossGolds: [],
      bossIds: [],
    });
  }

  const actualBossIds: number[] = [];
  let parMovesValid = true;
  let allSquaresPlayable = true;
  let uniformAdultGrid = true;
  let limitedSpaceValid = true;
  const namesTr = new Set<string>();
  const namesEn = new Set<string>();
  const hintsTr = new Set<string>();
  const hintsEn = new Set<string>();
  let uniqueNamesTr = true;
  let uniqueNamesEn = true;
  let uniqueHintsTr = true;
  let uniqueHintsEn = true;
  let visitedCount = 0;

  for (let id = 1; id <= TOTAL_LEVELS; id += 1) {
    const level = getLevelById(id);
    if (!level) {
      errors.push(`Level ${id}: missing from getLevelById.`);
      continue;
    }
    visitedCount += 1;

    const acc = chapterAccum.get(level.chapterId);
    if (acc) {
      acc.totalGold += level.rewardGold;
      acc.count += 1;
      if (level.isBoss) {
        if (acc.firstBossId === -1) {
          acc.firstBossId = level.id;
          acc.firstBossGold = level.rewardGold;
        }
        acc.bossGolds.push(level.rewardGold);
        acc.bossIds.push(level.id);
      } else {
        acc.nonBossTotalGold += level.rewardGold;
        acc.nonBossCount += 1;
      }
    }

    if (level.isBoss === true) {
      actualBossIds.push(level.id);
    }

    const blockedCount = level.blockedCells?.length ?? 0;
    if (blockedCount > 0) {
      allSquaresPlayable = false;
      errors.push(
        `Level ${level.id}: expected 0 blockedCells so 100% of squares are playable (got ${blockedCount}).`,
      );
    }

    if (level.boardSize !== 8) {
      uniformAdultGrid = false;
      errors.push(
        `Level ${level.id}: expected full adult 8x8 boardSize (64 playable squares), got ${level.boardSize}.`,
      );
    }

    const emptyCells = level.boardSize * level.boardSize - blockedCount - level.presetCells.length;
    if (emptyCells > MAX_CAMPAIGN_EMPTY_CELLS) {
      limitedSpaceValid = false;
      errors.push(
        `Level ${level.id}: emptyCells (${emptyCells}) exceeds limited-space cap ${MAX_CAMPAIGN_EMPTY_CELLS}.`,
      );
    }

    const par = level.parMoves;
    if (
      typeof par !== 'number' ||
      !Number.isInteger(par) ||
      par < MIN_CAMPAIGN_PAR_MOVES ||
      par > MAX_CAMPAIGN_PAR_MOVES
    ) {
      parMovesValid = false;
      errors.push(
        `Level ${level.id}: parMoves must be an integer in [${MIN_CAMPAIGN_PAR_MOVES}, ${MAX_CAMPAIGN_PAR_MOVES}] (got ${String(par)}).`,
      );
    }

    const nTr = level.nameTr.trim();
    const nEn = level.nameEn.trim();
    const hTr = level.hintTr?.trim() ?? '';
    const hEn = level.hintEn?.trim() ?? '';

    if (nTr.length === 0 || namesTr.has(nTr)) {
      uniqueNamesTr = false;
      errors.push(`Level ${level.id}: duplicate or empty nameTr ("${nTr}").`);
    }
    namesTr.add(nTr);

    if (nEn.length === 0 || namesEn.has(nEn)) {
      uniqueNamesEn = false;
      errors.push(`Level ${level.id}: duplicate or empty nameEn ("${nEn}").`);
    }
    namesEn.add(nEn);

    if (hTr.length === 0 || hintsTr.has(hTr)) {
      uniqueHintsTr = false;
      errors.push(`Level ${level.id}: duplicate or empty hintTr.`);
    }
    hintsTr.add(hTr);

    if (hEn.length === 0 || hintsEn.has(hEn)) {
      uniqueHintsEn = false;
      errors.push(`Level ${level.id}: duplicate or empty hintEn.`);
    }
    hintsEn.add(hEn);
  }

  if (visitedCount !== TOTAL_LEVELS) {
    errors.push(`Expected ${TOTAL_LEVELS} campaign levels, visited ${visitedCount}.`);
  }

  let bossesValid = true;
  if (
    actualBossIds.length !== EXPECTED_BOSS_LEVEL_IDS.length ||
    actualBossIds.some((id, idx) => id !== EXPECTED_BOSS_LEVEL_IDS[idx])
  ) {
    bossesValid = false;
    errors.push(
      `Expected ${EXPECTED_BOSS_LEVEL_IDS.length} boss level IDs, got ${actualBossIds.length}.`,
    );
  }

  for (const chapter of sortedChapters) {
    const acc = chapterAccum.get(chapter.id)!;
    const avgRewardGold = acc.count > 0 ? acc.totalGold / acc.count : 0;
    const nonBossAvgRewardGold =
      acc.nonBossCount > 0 ? acc.nonBossTotalGold / acc.nonBossCount : 0;

    const allBossesExceedAverage =
      acc.bossGolds.length > 0 &&
      acc.bossGolds.every((gold) => gold > nonBossAvgRewardGold);

    if (acc.bossGolds.length === 0) {
      bossesValid = false;
      errors.push(`Chapter "${chapter.id}" is missing a Boss Vault level.`);
    } else if (!allBossesExceedAverage) {
      bossesValid = false;
      for (let i = 0; i < acc.bossGolds.length; i += 1) {
        if (!(acc.bossGolds[i] > nonBossAvgRewardGold)) {
          errors.push(
            `Boss Level ${acc.bossIds[i]} rewardGold (${acc.bossGolds[i]}) must exceed chapter "${chapter.id}" non-boss average (${nonBossAvgRewardGold.toFixed(1)}).`,
          );
        }
      }
    }

    chapterStats.push({
      chapterId: chapter.id,
      chapterIndex: chapter.index,
      avgRewardGold: Number(avgRewardGold.toFixed(2)),
      nonBossAvgRewardGold: Number(nonBossAvgRewardGold.toFixed(2)),
      bossLevelId: acc.firstBossId,
      bossRewardGold: acc.firstBossGold,
      bossExceedsChapterAverage: allBossesExceedAverage,
    });
  }

  let monotonicChapterGold = chapterStats.length === 5;
  for (let i = 1; i < chapterStats.length; i += 1) {
    if (!(chapterStats[i].avgRewardGold > chapterStats[i - 1].avgRewardGold)) {
      monotonicChapterGold = false;
      errors.push(
        `Chapter ${chapterStats[i].chapterIndex} avgRewardGold (${chapterStats[i].avgRewardGold}) is not strictly greater than Chapter ${chapterStats[i - 1].chapterIndex} (${chapterStats[i - 1].avgRewardGold}).`,
      );
    }
  }

  const passed =
    monotonicChapterGold &&
    bossesValid &&
    parMovesValid &&
    allSquaresPlayable &&
    uniformAdultGrid &&
    limitedSpaceValid &&
    uniqueNamesTr &&
    uniqueNamesEn &&
    uniqueHintsTr &&
    uniqueHintsEn &&
    errors.length === 0;

  return {
    passed,
    allValid: passed,
    chapterStats,
    monotonicChapterGold,
    bossesValid,
    parMovesValid,
    allSquaresPlayable,
    uniformAdultGrid,
    progressiveBoardSizes: uniformAdultGrid,
    limitedSpaceValid,
    sculptedRoomsValid: allSquaresPlayable && limitedSpaceValid,
    uniqueNamesTr,
    uniqueNamesEn,
    uniqueHintsTr,
    uniqueHintsEn,
    errors,
  };
}
