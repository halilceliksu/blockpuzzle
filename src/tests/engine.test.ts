import { describe, expect, it, vi } from 'vitest';
import {
  applyPlacement,
  canPieceFitAnywhere,
  canPlacePiece,
  computeBoardFingerprint,
  computeBoardMetrics,
  computePlacementHeatmap,
  createEmptyGrid,
  createGridFromPresets,
  createInitialGameState,
  findAllValidPlacements,
  findBestHintMove,
  hasAnyValidMove,
  holdOrSwapPiece,
  isBoardCompletelyEmpty,
  isPieceRotationallySymmetric,
  MAX_UNDO_STACK,
  predictNextMoveDanger,
  previewPlacement,
  rotatePieceCW,
  rotateTrayPiece,
  stepRoamingCuteBombs,
  undoLastMove,
  type RefillTrayFn,
} from '../engine/boardEngine';
import {
  applyBombBooster,
  applyHammerBooster,
  applyRotateBooster,
  applyShuffleBooster,
  applyUndoBooster,
} from '../engine/boosters';
import {
  isCellsRotationallySymmetric,
  PIECE_BY_ID,
  rotateOffsetsCW,
} from '../engine/pieceLibrary';
import { createTrayPieceFromTemplate } from '../engine/pieceSpawner';
import {
  calculateBlitzTimeDelta,
  calculateLevelGoldReward,
  calculateMoveGrade,
  calculateMoveScore,
  calculateStars,
  estimateGoalCompletionRatio,
  GEM_POINT_VALUES,
} from '../engine/scoringEngine';
import type {
  BlockColor,
  BoardGrid,
  GemType,
  LevelConfig,
  PieceShapeId,
  PresetCellSpec,
  SpecialTileType,
  TrayPiece,
} from '../types/game';

const NON_HARMONY_COLORS: BlockColor[] = [
  'amber',
  'emerald',
  'sapphire',
  'crimson',
  'amethyst',
  'rose',
];

function variedColor(index: number): BlockColor {
  return NON_HARMONY_COLORS[index % NON_HARMONY_COLORS.length];
}

function makePiece(
  shapeId: PieceShapeId,
  uid: string,
  options?: {
    color?: BlockColor;
    gemsByCellIndex?: Record<number, GemType>;
    specialsByCellIndex?: Record<number, SpecialTileType>;
    placed?: boolean;
    canFit?: boolean;
  },
): TrayPiece {
  const piece = createTrayPieceFromTemplate(PIECE_BY_ID[shapeId], uid, {
    color: options?.color,
    gemsByCellIndex: options?.gemsByCellIndex,
    specialsByCellIndex: options?.specialsByCellIndex,
    canFit: options?.canFit ?? true,
  });
  return {
    ...piece,
    placed: options?.placed ?? false,
  };
}

function makeDummyRefill(
  shapes: [PieceShapeId, PieceShapeId, PieceShapeId] = ['DOT1', 'DOM2_H', 'O4'],
): RefillTrayFn {
  return (_grid, _goals, dealIndex) =>
    shapes.map((shapeId, idx) => makePiece(shapeId, `refill-${dealIndex}-${idx}`));
}

function buildTestLevel(overrides: Partial<LevelConfig> = {}): LevelConfig {
  return {
    id: 1,
    chapterId: 'golden_courtyard',
    nameTr: 'Test Bölümü',
    nameEn: 'Test Level',
    subtitleTr: 'Test alt başlık',
    subtitleEn: 'Test subtitle',
    boardSize: 8,
    presetCells: [
      { row: 0, col: 0, color: 'amber', gem: 'gold' },
      { row: 0, col: 1, color: 'cyan', gem: 'diamond' },
      { row: 0, col: 2, color: 'emerald' },
      { row: 0, col: 3, color: 'sapphire', iceLayers: 1 },
      { row: 0, col: 4, color: 'crimson', iceLayers: 2, gem: 'ruby' },
      { row: 0, col: 5, color: 'obsidian', locked: true, gem: 'emerald' },
      { row: 0, col: 6, color: 'amethyst' },
      { row: 7, col: 7, color: 'rose', gem: 'sapphire' },
    ],
    goals: [
      { id: 'g_gold', type: 'gem', gem: 'gold', target: 1 },
      { id: 'g_diamond', type: 'gem', gem: 'diamond', target: 1 },
    ],
    starThresholds: [300, 600, 1000],
    gemSpawnWeights: { gold: 50, diamond: 50 },
    gemSpawnChance: 0.75,
    tetrominoWeight: 0.75,
    allowGrandPieces: false,
    rewardGold: 100,
    difficulty: 'easy',
    ...overrides,
  };
}

describe('Board Engine — Initialization & Placement Validation', () => {
  it('initializes non-empty board from presetCells preserving exact metadata and ignoring out-of-bounds specs', () => {
    const presets: PresetCellSpec[] = [
      { row: 0, col: 0, color: 'amber', gem: 'gold' },
      { row: 2, col: 3, color: 'cyan', gem: 'diamond', iceLayers: 2 },
      { row: 4, col: 5, color: 'crimson', gem: 'ruby', locked: true },
      { row: 6, col: 1, color: 'emerald', iceLayers: 1 },
      { row: -1, col: 0, color: 'obsidian' },
      { row: 8, col: 2, color: 'obsidian' },
      { row: 1, col: 9, color: 'obsidian' },
    ];

    const grid = createGridFromPresets(8, presets);
    expect(grid).toHaveLength(8);
    expect(grid[0]).toHaveLength(8);
    expect(isBoardCompletelyEmpty(grid)).toBe(false);

    expect(grid[0][0]).toEqual({
      filled: true,
      color: 'amber',
      gem: 'gold',
      iceLayers: 0,
      locked: false,
      originPreset: true,
    });

    expect(grid[2][3]).toEqual({
      filled: true,
      color: 'cyan',
      gem: 'diamond',
      iceLayers: 2,
      locked: false,
      originPreset: true,
    });

    expect(grid[4][5]).toEqual({
      filled: true,
      color: 'crimson',
      gem: 'ruby',
      iceLayers: 0,
      locked: true,
      originPreset: true,
    });

    expect(grid[6][1]).toEqual({
      filled: true,
      color: 'emerald',
      gem: null,
      iceLayers: 1,
      locked: false,
      originPreset: true,
    });

    expect(grid[3][3]).toEqual({
      filled: false,
      color: null,
      gem: null,
      iceLayers: 0,
      locked: false,
      originPreset: false,
    });

    const filledCount = grid.flat().filter((c) => c.filled).length;
    expect(filledCount).toBe(4);
  });

  it('validates bounds, overlaps, non-integer coordinates, and preserves input grid immutability', () => {
    const grid = createGridFromPresets(8, [
      { row: 2, col: 2, color: 'amber', gem: 'gold' },
    ]);
    const snapshot = structuredClone(grid);
    const o4 = makePiece('O4', 'p1', { gemsByCellIndex: { 0: 'diamond' } });
    const i4h = makePiece('I4_H', 'p2');

    expect(canPlacePiece(grid, o4, 0, 0)).toBe(true);
    expect(canPlacePiece(grid, o4, 6, 6)).toBe(true);
    expect(canPlacePiece(grid, i4h, 0, 4)).toBe(true);

    expect(canPlacePiece(grid, o4, -1, 0)).toBe(false);
    expect(canPlacePiece(grid, o4, 0, -1)).toBe(false);
    expect(canPlacePiece(grid, o4, 7, 6)).toBe(false);
    expect(canPlacePiece(grid, o4, 6, 7)).toBe(false);
    expect(canPlacePiece(grid, i4h, 0, 5)).toBe(false);
    expect(canPlacePiece(grid, o4, 1.5, 1)).toBe(false);

    expect(canPlacePiece(grid, o4, 1, 1)).toBe(false);
    expect(canPlacePiece(grid, o4, 2, 2)).toBe(false);
    expect(canPlacePiece(grid, o4, 2, 1)).toBe(false);
    expect(canPlacePiece(grid, o4, 1, 2)).toBe(false);

    const state = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [o4, i4h, makePiece('DOT1', 'p3')],
      endlessPresetCells: [{ row: 2, col: 2, color: 'amber', gem: 'gold' }],
    });
    const gridBeforeApply = structuredClone(state.grid);

    const bad = applyPlacement(state, 'p1', 1, 1, makeDummyRefill());
    expect(bad.result.valid).toBe(false);
    expect(bad.nextState).toBe(state);

    const good = applyPlacement(state, 'p1', 0, 0, makeDummyRefill());
    expect(good.result.valid).toBe(true);
    expect(state.grid).toEqual(gridBeforeApply);
    expect(grid).toEqual(snapshot);
    expect(good.nextState.grid[0][0].filled).toBe(true);
    expect(good.nextState.grid[0][0].gem).toBe('diamond');
    expect(good.nextState.grid[0][0].originPreset).toBe(false);

    const replaySame = applyPlacement(good.nextState, 'p1', 4, 4, makeDummyRefill());
    expect(replaySame.result.valid).toBe(false);
  });
});

describe('Board Engine — Line Clearing, Ice, Locks, Scoring & Combos', () => {
  it('clears simultaneous row + column once at the intersection, collects intersection gem once, and computes combo score accurately', () => {
    const presets: PresetCellSpec[] = [];
    // Diversified alternating colors across row 3 & col 4 so Harmony Bonus does not trigger here
    for (let c = 0; c < 8; c++) {
      if (c === 4) continue;
      presets.push({
        row: 3,
        col: c,
        color: variedColor(c),
        gem: c === 0 ? 'gold' : undefined,
      });
    }
    for (let r = 0; r < 8; r++) {
      if (r === 3) continue;
      presets.push({
        row: r,
        col: 4,
        color: variedColor(r + 3),
        gem: r === 0 ? 'ruby' : undefined,
      });
    }
    presets.push({ row: 7, col: 7, color: 'emerald' });

    const dotWithDiamond = makePiece('DOT1', 'p1', {
      color: 'cyan',
      gemsByCellIndex: { 0: 'diamond' },
    });

    const state = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [dotWithDiamond, makePiece('DOT1', 'p2'), makePiece('DOT1', 'p3')],
      endlessPresetCells: presets,
    });

    const { nextState, result } = applyPlacement(state, 'p1', 3, 4, makeDummyRefill());

    expect(result.valid).toBe(true);
    expect(result.clearedRows).toEqual([3]);
    expect(result.clearedCols).toEqual([4]);
    expect(result.linesCleared).toBe(2);
    expect(result.clearedCells).toHaveLength(15);
    expect(result.harmonyBonus).toBe(false);

    const intersectionClears = result.clearedCells.filter((c) => c.row === 3 && c.col === 4);
    expect(intersectionClears).toHaveLength(1);

    expect(result.collectedGems).toHaveLength(3);
    const diamondEvents = result.collectedGems.filter((g) => g.gem === 'diamond');
    expect(diamondEvents).toHaveLength(1);
    expect(nextState.collectedGems).toEqual({
      diamond: 1,
      gold: 1,
      ruby: 1,
      emerald: 0,
      sapphire: 0,
    });

    for (let c = 0; c < 8; c++) expect(nextState.grid[3][c].filled).toBe(false);
    for (let r = 0; r < 8; r++) expect(nextState.grid[r][4].filled).toBe(false);
    expect(nextState.grid[7][7].filled).toBe(true);

    expect(result.comboMultiplier).toBe(1.5);
    expect(result.streakCount).toBe(1);
    expect(result.allClearBonus).toBe(false);
    const expectedPoints =
      10 +
      Math.round(260 * 1.5) +
      GEM_POINT_VALUES.diamond +
      GEM_POINT_VALUES.gold +
      GEM_POINT_VALUES.ruby;
    expect(result.pointsEarned).toBe(expectedPoints);
    expect(nextState.score).toBe(expectedPoints);
  });

  it('melts iceLayers 2 -> 1 (stays filled, gem stays) and iceLayers 1 -> 0 (clears cell & collects gem)', () => {
    const presets: PresetCellSpec[] = [
      { row: 0, col: 0, color: 'cyan', gem: 'diamond', iceLayers: 2 },
      { row: 0, col: 1, color: 'emerald', gem: 'emerald', iceLayers: 1 },
      { row: 0, col: 2, color: 'amber' },
      { row: 0, col: 3, color: 'sapphire' },
      { row: 0, col: 4, color: 'crimson' },
      { row: 0, col: 5, color: 'amethyst' },
      { row: 0, col: 6, color: 'rose' },
    ];

    const level = buildTestLevel({
      presetCells: [...presets, { row: 7, col: 7, color: 'rose' }],
      goals: [
        { id: 'ice_goal', type: 'clear_ice', target: 3 },
        { id: 'diamond_goal', type: 'gem', gem: 'diamond', target: 1 },
      ],
    });

    const state = createInitialGameState({
      mode: 'level',
      level,
      initialTray: [
        makePiece('DOT1', 'p1'),
        makePiece('I4_H', 'p2'),
        makePiece('LINE3_H', 'p3'),
      ],
    });

    const step1 = applyPlacement(state, 'p1', 0, 7, makeDummyRefill(), level.starThresholds, level.rewardGold);
    expect(step1.result.linesCleared).toBe(1);
    expect(step1.result.iceMeltedCount).toBe(2);

    expect(step1.nextState.grid[0][0].filled).toBe(true);
    expect(step1.nextState.grid[0][0].iceLayers).toBe(1);
    expect(step1.nextState.grid[0][0].gem).toBe('diamond');

    expect(step1.nextState.grid[0][1].filled).toBe(false);
    expect(step1.result.collectedGems).toHaveLength(1);
    expect(step1.result.collectedGems[0].gem).toBe('emerald');
    expect(step1.nextState.goals.find((g) => g.id === 'ice_goal')?.current).toBe(2);

    const step2a = applyPlacement(step1.nextState, 'p2', 0, 1, makeDummyRefill(), level.starThresholds, level.rewardGold);
    expect(step2a.result.linesCleared).toBe(0);

    const step2b = applyPlacement(step2a.nextState, 'p3', 0, 5, makeDummyRefill(), level.starThresholds, level.rewardGold);
    expect(step2b.result.linesCleared).toBe(1);
    expect(step2b.result.iceMeltedCount).toBe(1);

    expect(step2b.nextState.grid[0][0].filled).toBe(false);
    expect(step2b.result.collectedGems.some((g) => g.gem === 'diamond')).toBe(true);
    expect(step2b.nextState.goals.find((g) => g.id === 'ice_goal')?.current).toBe(3);
    expect(step2b.nextState.goals.find((g) => g.id === 'diamond_goal')?.current).toBe(1);
    expect(step2b.result.nextStatus).toBe('victory');
  });

  it('unlocks locked cells on first line clear (staying filled) and clears + collects gem on subsequent clear', () => {
    const presets: PresetCellSpec[] = [
      { row: 1, col: 0, color: 'crimson', gem: 'ruby', locked: true },
      { row: 1, col: 1, color: 'amber' },
      { row: 1, col: 2, color: 'emerald' },
      { row: 1, col: 3, color: 'sapphire' },
      { row: 1, col: 4, color: 'amethyst' },
      { row: 1, col: 5, color: 'rose' },
      { row: 1, col: 6, color: 'cyan' },
      { row: 7, col: 7, color: 'obsidian' },
    ];

    const state = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [
        makePiece('DOT1', 'p1'),
        makePiece('I4_H', 'p2'),
        makePiece('LINE3_H', 'p3'),
      ],
      endlessPresetCells: presets,
    });

    const first = applyPlacement(state, 'p1', 1, 7, makeDummyRefill());
    expect(first.result.linesCleared).toBe(1);
    expect(first.result.locksBrokenCount).toBe(1);
    expect(first.result.collectedGems).toHaveLength(0);
    expect(first.result.harmonyBonus).toBe(false);
    expect(first.nextState.grid[1][0].filled).toBe(true);
    expect(first.nextState.grid[1][0].locked).toBe(false);
    expect(first.nextState.grid[1][0].gem).toBe('ruby');
    expect(first.result.clearedCells.find((c) => c.row === 1 && c.col === 0)?.wasLocked).toBe(true);
    expect(first.result.pointsEarned).toBe(145);

    const fillA = applyPlacement(first.nextState, 'p2', 1, 1, makeDummyRefill());
    const second = applyPlacement(fillA.nextState, 'p3', 1, 5, makeDummyRefill());
    expect(second.result.linesCleared).toBe(1);
    expect(second.result.locksBrokenCount).toBe(0);
    expect(second.nextState.grid[1][0].filled).toBe(false);
    expect(second.result.collectedGems).toHaveLength(1);
    expect(second.result.collectedGems[0].gem).toBe('ruby');
  });

  it('escalates streak on consecutive clears, resets streak on non-clearing move, and awards +600 All-Clear bonus', () => {
    const presets: PresetCellSpec[] = [];
    for (let c = 0; c < 7; c++) presets.push({ row: 0, col: c, color: variedColor(c) });
    for (let c = 0; c < 7; c++) presets.push({ row: 1, col: c, color: variedColor(c + 1) });
    for (let c = 0; c < 7; c++) presets.push({ row: 2, col: c, color: variedColor(c + 2) });

    const state = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [
        makePiece('DOT1', 'p1', { color: 'cyan' }),
        makePiece('DOT1', 'p2', { color: 'cyan' }),
        makePiece('DOT1', 'p3', { color: 'cyan' }),
      ],
      endlessPresetCells: presets,
    });

    const m1 = applyPlacement(state, 'p1', 0, 7, makeDummyRefill(['DOT1', 'DOT1', 'DOT1']));
    expect(m1.result.streakCount).toBe(1);
    expect(m1.result.comboMultiplier).toBe(1);
    expect(m1.result.allClearBonus).toBe(false);
    expect(m1.result.harmonyBonus).toBe(false);
    expect(m1.result.pointsEarned).toBe(110);

    const m2 = applyPlacement(m1.nextState, 'p2', 1, 7, makeDummyRefill(['DOT1', 'DOT1', 'DOT1']));
    expect(m2.result.streakCount).toBe(2);
    expect(m2.result.comboMultiplier).toBe(1.25);
    expect(m2.result.allClearBonus).toBe(false);
    expect(m2.result.pointsEarned).toBe(135);

    const m3 = applyPlacement(m2.nextState, 'p3', 2, 7, makeDummyRefill(['DOT1', 'DOT1', 'DOT1']));
    expect(m3.result.streakCount).toBe(3);
    expect(m3.result.comboMultiplier).toBe(1.5);
    expect(m3.result.allClearBonus).toBe(true);
    expect(isBoardCompletelyEmpty(m3.nextState.grid)).toBe(true);
    expect(m3.result.pointsEarned).toBe(10 + 150 + 600);
    expect(m3.nextState.maxStreak).toBe(3);

    const m4 = applyPlacement(
      m3.nextState,
      m3.nextState.tray[0].uid,
      4,
      4,
      makeDummyRefill(['DOT1', 'DOT1', 'DOT1']),
    );
    expect(m4.result.linesCleared).toBe(0);
    expect(m4.result.streakCount).toBe(0);
    expect(m4.nextState.streak).toBe(0);
    expect(m4.nextState.maxStreak).toBe(3);
  });

  it('calculates scoring engine formulas accurately for multi-line, stars, and gold rewards', () => {
    const quadStreak = calculateMoveScore({
      placedCellCount: 4,
      linesCleared: 4,
      streakCount: 3,
      collectedGems: [{ row: 0, col: 0, gem: 'diamond', color: 'cyan' }],
      iceMeltedCount: 2,
      locksBrokenCount: 1,
      allClearBonus: true,
    });
    expect(quadStreak.comboMultiplier).toBe(3);
    expect(quadStreak.pointsEarned).toBe(3275);

    expect(calculateStars(100, [500, 1000, 1800], false)).toBe(0);
    expect(calculateStars(100, [500, 1000, 1800], true)).toBe(1);
    expect(calculateStars(1000, [500, 1000, 1800], true)).toBe(2);
    expect(calculateStars(1800, [500, 1000, 1800], true)).toBe(3);

    expect(calculateLevelGoldReward(100, 1, 2, 1)).toBe(100 + 30 + 25);
    expect(calculateLevelGoldReward(100, 2, 0, 2)).toBe(125 + 50);
    expect(calculateLevelGoldReward(200, 3, 4, 2)).toBe(300 + 60 + 50);
  });
});

describe('Board Engine — Tray Lifecycle, Strict Game Over & Victory', () => {
  it('refills the 3-piece tray ONLY after all 3 pieces have been placed', () => {
    const refillSpy = vi.fn(makeDummyRefill(['T4_U', 'L4_R', 'O4']));
    const state = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [
        makePiece('DOT1', 't0'),
        makePiece('DOT1', 't1'),
        makePiece('DOT1', 't2'),
      ],
    });

    expect(state.tray).toHaveLength(3);
    expect(state.dealIndex).toBe(0);

    const s1 = applyPlacement(state, 't0', 0, 0, refillSpy);
    expect(s1.result.trayRefilled).toBe(false);
    expect(refillSpy).not.toHaveBeenCalled();
    expect(s1.nextState.tray.filter((p) => p.placed)).toHaveLength(1);
    expect(s1.nextState.dealIndex).toBe(0);

    const s2 = applyPlacement(s1.nextState, 't1', 0, 2, refillSpy);
    expect(s2.result.trayRefilled).toBe(false);
    expect(refillSpy).not.toHaveBeenCalled();
    expect(s2.nextState.tray.filter((p) => p.placed)).toHaveLength(2);
    expect(s2.nextState.dealIndex).toBe(0);

    const s3 = applyPlacement(s2.nextState, 't2', 0, 4, refillSpy);
    expect(s3.result.trayRefilled).toBe(true);
    expect(refillSpy).toHaveBeenCalledTimes(1);
    expect(refillSpy.mock.calls[0][2]).toBe(1);
    expect(s3.nextState.dealIndex).toBe(1);
    expect(s3.nextState.tray).toHaveLength(3);
    expect(s3.nextState.tray.every((p) => !p.placed)).toBe(true);
    expect(s3.nextState.tray.map((p) => p.shapeId)).toEqual(['T4_U', 'L4_R', 'O4']);
  });

  it('triggers strict mid-tray defeat immediately when remaining 1-2 pieces cannot fit anywhere', () => {
    const checkerPresets: PresetCellSpec[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if ((r + c) % 2 === 0) continue;
        checkerPresets.push({ row: r, col: c, color: 'obsidian' });
      }
    }

    const checkerState = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [
        makePiece('DOT1', 'dot'),
        makePiece('DOM2_H', 'dom'),
        makePiece('O4', 'sq'),
      ],
      endlessPresetCells: checkerPresets,
    });

    expect(checkerState.status).toBe('playing');
    expect(checkerState.tray[0].canFit).toBe(true);
    expect(checkerState.tray[1].canFit).toBe(false);
    expect(checkerState.tray[2].canFit).toBe(false);
    expect(hasAnyValidMove(checkerState.grid, checkerState.tray)).toBe(true);

    const afterDot = applyPlacement(checkerState, 'dot', 0, 0, makeDummyRefill());
    expect(afterDot.result.valid).toBe(true);
    expect(afterDot.result.linesCleared).toBe(0);
    expect(afterDot.result.trayRefilled).toBe(false);
    expect(afterDot.result.nextStatus).toBe('defeat');
    expect(afterDot.nextState.status).toBe('defeat');
    expect(afterDot.nextState.tray.every((p) => !p.canFit)).toBe(true);

    const blocked = applyPlacement(afterDot.nextState, 'dom', 0, 2, makeDummyRefill());
    expect(blocked.result.valid).toBe(false);
  });

  it('triggers strict post-refill defeat when newly dealt tray pieces cannot fit on a cramped board', () => {
    const checkerPresets: PresetCellSpec[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if ((r + c) % 2 === 0) continue;
        checkerPresets.push({ row: r, col: c, color: 'sapphire' });
      }
    }

    const state = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [
        makePiece('DOT1', 'a', { placed: true }),
        makePiece('DOT1', 'b', { placed: true }),
        makePiece('DOT1', 'last_dot'),
      ],
      endlessPresetCells: checkerPresets,
    });

    expect(state.status).toBe('playing');

    const postRefill = applyPlacement(
      state,
      'last_dot',
      2,
      2,
      makeDummyRefill(['I4_H', 'O4', 'SQ3X3']),
    );

    expect(postRefill.result.valid).toBe(true);
    expect(postRefill.result.trayRefilled).toBe(true);
    expect(postRefill.nextState.dealIndex).toBe(1);
    expect(postRefill.result.nextStatus).toBe('defeat');
    expect(postRefill.nextState.status).toBe('defeat');
    expect(postRefill.nextState.tray.every((p) => !p.placed && !p.canFit)).toBe(true);
  });

  it('detects level victory across gem, ice, line, and score goals, awarding stars and gold (even over defeat)', () => {
    const presets: PresetCellSpec[] = [
      { row: 0, col: 0, color: 'cyan', gem: 'diamond', iceLayers: 1 },
      { row: 0, col: 1, color: 'amber', gem: 'gold' },
      { row: 0, col: 2, color: 'emerald' },
      { row: 0, col: 3, color: 'sapphire' },
      { row: 0, col: 4, color: 'crimson' },
      { row: 0, col: 5, color: 'amethyst' },
      { row: 0, col: 6, color: 'rose' },
      { row: 7, col: 7, color: 'rose' },
    ];

    const level = buildTestLevel({
      presetCells: presets,
      goals: [
        { id: 'g_diamond', type: 'gem', gem: 'diamond', target: 1 },
        { id: 'g_gold', type: 'gem', gem: 'gold', target: 1 },
        { id: 'g_ice', type: 'clear_ice', target: 1 },
        { id: 'g_lines', type: 'clear_lines', target: 1 },
        { id: 'g_score', type: 'score', target: 300 },
      ],
      starThresholds: [300, 340, 500],
      rewardGold: 120,
    });

    const state = createInitialGameState({
      mode: 'level',
      level,
      initialTray: [
        makePiece('DOT1', 'win_dot', { color: 'obsidian' }),
        makePiece('O4', 'other1'),
        makePiece('O4', 'other2'),
      ],
    });

    const { nextState, result } = applyPlacement(
      state,
      'win_dot',
      0,
      7,
      makeDummyRefill(),
      level.starThresholds,
      level.rewardGold,
    );

    expect(result.valid).toBe(true);
    expect(result.harmonyBonus).toBe(false);
    expect(result.pointsEarned).toBe(350);
    expect(result.nextStatus).toBe('victory');
    expect(nextState.status).toBe('victory');
    expect(nextState.starsEarned).toBe(2);
    expect(nextState.goldEarnedThisRun).toBe(190);
    expect(nextState.goals.every((g) => g.current >= g.target)).toBe(true);
  });
});

describe('Board Engine — Boosters (Hammer, Bomb, Shuffle) & Preview', () => {
  it('Hammer booster clears 1 cell, melts ice, breaks lock, collects gem, and can revive or trigger victory', () => {
    const level = buildTestLevel({
      presetCells: [
        { row: 3, col: 3, color: 'cyan', gem: 'diamond', iceLayers: 2, locked: true },
        { row: 0, col: 0, color: 'amber' },
        { row: 0, col: 1, color: 'amber' },
        { row: 0, col: 2, color: 'amber' },
        { row: 0, col: 3, color: 'amber' },
        { row: 0, col: 4, color: 'amber' },
        { row: 0, col: 5, color: 'amber' },
        { row: 0, col: 6, color: 'amber' },
      ],
      goals: [
        { id: 'g_diamond', type: 'gem', gem: 'diamond', target: 1 },
        { id: 'g_ice', type: 'clear_ice', target: 2 },
      ],
      starThresholds: [100, 200, 300],
      rewardGold: 100,
    });

    const state = createInitialGameState({
      mode: 'level',
      level,
      initialTray: [makePiece('DOT1', 'p1'), makePiece('DOT1', 'p2'), makePiece('DOT1', 'p3')],
    });

    const emptyHit = applyHammerBooster(state, 5, 5);
    expect(emptyHit.cleared).toBeNull();
    expect(emptyHit.collectedGem).toBeNull();
    expect(emptyHit.nextState).toBe(state);

    const oobHit = applyHammerBooster(state, -1, 0);
    expect(oobHit.cleared).toBeNull();

    const hit = applyHammerBooster(state, 3, 3, level.starThresholds, level.rewardGold);
    expect(hit.cleared).toEqual({
      row: 3,
      col: 3,
      color: 'cyan',
      gem: 'diamond',
      hadIce: true,
      wasLocked: true,
    });
    expect(hit.collectedGem).toEqual({
      row: 3,
      col: 3,
      gem: 'diamond',
      color: 'cyan',
    });
    expect(hit.nextState.grid[3][3].filled).toBe(false);
    expect(hit.nextState.collectedGems.diamond).toBe(1);
    expect(hit.nextState.score).toBe(235);
    expect(hit.nextState.status).toBe('victory');
    expect(hit.nextState.starsEarned).toBe(2);
    expect(state.grid[3][3].filled).toBe(true);
  });

  it('Bomb booster blasts 3x3 area, collects all embedded gems, clamps at edges, and revives from defeat', () => {
    const presets: PresetCellSpec[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if ((r + c) % 2 === 0) continue;
        const gem: GemType | undefined =
          r === 3 && c === 4 ? 'diamond' : r === 4 && c === 3 ? 'gold' : undefined;
        presets.push({ row: r, col: c, color: 'amber', gem });
      }
    }

    const state = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [makePiece('O4', 'p1'), makePiece('O4', 'p2'), makePiece('O4', 'p3')],
      endlessPresetCells: presets,
    });
    expect(state.status).toBe('defeat');

    const blast = applyBombBooster(state, 3, 3);
    expect(blast.clearedCells.length).toBeGreaterThan(0);
    expect(blast.collectedGems.map((g) => g.gem).sort()).toEqual(['diamond', 'gold']);

    for (let r = 2; r <= 4; r++) {
      for (let c = 2; c <= 4; c++) {
        expect(blast.nextState.grid[r][c].filled).toBe(false);
      }
    }
    expect(blast.nextState.status).toBe('playing');
    expect(blast.nextState.tray.every((p) => p.canFit)).toBe(true);
    expect(blast.nextState.collectedGems.diamond).toBe(1);
    expect(blast.nextState.collectedGems.gold).toBe(1);

    const noop = applyBombBooster(blast.nextState, 3, 3);
    expect(noop.clearedCells).toHaveLength(0);
    expect(noop.nextState).toBe(blast.nextState);
  });

  it('Shuffle booster replaces unplaced pieces during play and revives from defeat when a fitting deal is produced', () => {
    const openState = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [
        makePiece('DOT1', 'placed_0', { placed: true }),
        makePiece('SQ3X3', 'unplaced_1'),
        makePiece('PLUS5', 'unplaced_2'),
      ],
    });

    const midShuffle = applyShuffleBooster(
      openState,
      makeDummyRefill(['I4_H', 'T4_U', 'O4']),
    );
    expect(midShuffle.shuffled).toBe(true);
    expect(midShuffle.nextState.dealIndex).toBe(1);
    expect(midShuffle.nextState.tray[0].uid).toBe('placed_0');
    expect(midShuffle.nextState.tray[0].placed).toBe(true);
    expect(midShuffle.nextState.tray[1].placed).toBe(false);
    expect(midShuffle.nextState.tray[2].placed).toBe(false);
    expect(midShuffle.nextState.tray[1].shapeId).not.toBe('SQ3X3');
    expect(midShuffle.nextState.tray[2].shapeId).not.toBe('PLUS5');

    const checkerPresets: PresetCellSpec[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if ((r + c) % 2 === 0) continue;
        checkerPresets.push({ row: r, col: c, color: 'crimson' });
      }
    }

    const defeatState = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [
        makePiece('DOT1', 'used', { placed: true }),
        makePiece('O4', 'stuck1'),
        makePiece('I4_H', 'stuck2'),
      ],
      endlessPresetCells: checkerPresets,
    });
    expect(defeatState.status).toBe('defeat');

    const revived = applyShuffleBooster(
      defeatState,
      makeDummyRefill(['DOT1', 'O4', 'I4_H']),
    );
    expect(revived.shuffled).toBe(true);
    expect(revived.nextState.status).toBe('playing');
    expect(revived.nextState.tray).toHaveLength(3);
    expect(revived.nextState.tray.every((p) => !p.placed)).toBe(true);
    expect(revived.nextState.tray[0].canFit).toBe(true);
    expect(revived.nextState.tray[1].canFit).toBe(false);
  });

  it('previewPlacement accurately predicts willClearRows, willClearCols, and willCollectGems without mutating grid', () => {
    const presets: PresetCellSpec[] = [];
    for (let c = 0; c < 8; c++) {
      if (c === 2) continue;
      if (c === 0) {
        presets.push({ row: 2, col: c, color: 'amber', gem: 'gold', iceLayers: 1 });
      } else if (c === 1) {
        presets.push({ row: 2, col: c, color: 'cyan', gem: 'diamond', iceLayers: 2 });
      } else if (c === 3) {
        presets.push({ row: 2, col: c, color: 'crimson', gem: 'ruby', locked: true });
      } else {
        presets.push({ row: 2, col: c, color: 'emerald' });
      }
    }
    for (let r = 0; r < 8; r++) {
      if (r === 2) continue;
      presets.push({
        row: r,
        col: 2,
        color: 'sapphire',
        gem: r === 7 ? 'sapphire' : undefined,
      });
    }

    const grid: BoardGrid = createGridFromPresets(8, presets);
    const gridCopy = structuredClone(grid);
    const piece = makePiece('DOT1', 'p_preview', {
      color: 'cyan',
      gemsByCellIndex: { 0: 'emerald' },
    });

    const preview = previewPlacement(grid, piece, 2, 2);
    expect(preview.valid).toBe(true);
    expect(preview.cells).toEqual([{ row: 2, col: 2, gem: 'emerald' }]);
    expect(preview.willClearRows).toEqual([2]);
    expect(preview.willClearCols).toEqual([2]);
    expect(preview.willCollectGems).toHaveLength(3);
    expect(preview.willCollectGems.map((g) => g.gem).sort()).toEqual([
      'emerald',
      'gold',
      'sapphire',
    ]);
    expect(grid).toEqual(gridCopy);

    const invalidPreview = previewPlacement(grid, piece, 2, 0);
    expect(invalidPreview.valid).toBe(false);
    expect(invalidPreview.willClearRows).toEqual([]);
    expect(invalidPreview.willClearCols).toEqual([]);
    expect(invalidPreview.willCollectGems).toEqual([]);

    const emptyGrid = createEmptyGrid(8);
    expect(canPieceFitAnywhere(emptyGrid, PIECE_BY_ID.SQ3X3)).toBe(true);
    expect(findAllValidPlacements(emptyGrid, PIECE_BY_ID.SQ3X3)).toHaveLength(36);
  });
});

// =============================================================================
// CYCLE 1 — Undo, Hold/Swap & 90° Rotation Engine Tests
// =============================================================================
describe('Board Engine — Undo Stack, Hold/Swap & 90° Rotation', () => {
  it('captures undo snapshots capped strictly at 10 moves (MAX_UNDO_STACK)', () => {
    let state = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [
        makePiece('DOT1', 'u0'),
        makePiece('DOT1', 'u1'),
        makePiece('DOT1', 'u2'),
      ],
    });
    const refill = makeDummyRefill(['DOT1', 'DOT1', 'DOT1']);

    expect(MAX_UNDO_STACK).toBe(10);
    expect(state.undoStack).toEqual([]);

    for (let moveIdx = 0; moveIdx < 12; moveIdx++) {
      const piece = state.tray.find((p) => !p.placed)!;
      const r = Math.floor(moveIdx / 6);
      const c = moveIdx % 6;
      const { nextState, result } = applyPlacement(state, piece.uid, r, c, refill);
      expect(result.valid).toBe(true);
      state = nextState;
      expect(state.undoStack?.length).toBe(Math.min(moveIdx + 1, MAX_UNDO_STACK));
    }

    expect(state.moves).toBe(12);
    expect(state.undoStack).toHaveLength(10);
    expect(state.undoStack?.[0].moves).toBe(2);
    expect(state.undoStack?.[9].moves).toBe(11);
  });

  it('undoLastMove & applyUndoBooster restore exact grid/tray/score/streak/goals/fever/hold state and revive from defeat', () => {
    const presets: PresetCellSpec[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (r === 0) {
          if (c < 7) {
            presets.push({
              row: 0,
              col: c,
              color: variedColor(c),
              gem: c === 0 ? 'diamond' : undefined,
            });
          }
        } else if ((r + c) % 2 === 1) {
          presets.push({ row: r, col: c, color: 'obsidian' });
        }
      }
    }

    const level = buildTestLevel({
      presetCells: presets,
      goals: [
        { id: 'g_diamond', type: 'gem', gem: 'diamond', target: 3 },
        { id: 'g_lines', type: 'clear_lines', target: 4 },
      ],
    });

    const baseState = createInitialGameState({
      mode: 'level',
      level,
      initialTray: [
        makePiece('DOT1', 'p_clear'),
        makePiece('O4', 'p_hold_candidate'),
        makePiece('DOT1', 'p_fatal'),
      ],
    });

    const noUndo = undoLastMove(baseState);
    expect(noUndo.undone).toBe(false);
    expect(noUndo.nextState).toBe(baseState);

    const held = holdOrSwapPiece(baseState, 'p_hold_candidate', makeDummyRefill());
    expect(held.swapped).toBe(true);
    expect(held.nextState.heldPiece?.uid).toBe('p_hold_candidate');
    expect(held.nextState.holdUsedThisDeal).toBe(true);

    const afterClear = applyPlacement(
      held.nextState,
      'p_clear',
      0,
      7,
      makeDummyRefill(['SQ3X3', 'SQ3X3', 'SQ3X3']),
      level.starThresholds,
      level.rewardGold,
    );
    expect(afterClear.result.linesCleared).toBe(1);
    expect(afterClear.nextState.score).toBeGreaterThan(0);
    expect(afterClear.nextState.streak).toBe(1);
    expect(afterClear.nextState.feverMeter).toBe(25);
    expect(afterClear.nextState.collectedGems.diamond).toBe(1);
    expect(afterClear.nextState.goals[0].current).toBe(1);
    expect(afterClear.nextState.goals[1].current).toBe(1);

    const stateBeforeDefeat = structuredClone(afterClear.nextState);

    const fatal = applyPlacement(
      afterClear.nextState,
      'p_fatal',
      0,
      0,
      makeDummyRefill(['SQ3X3', 'SQ3X3', 'SQ3X3']),
      level.starThresholds,
      level.rewardGold,
    );
    expect(fatal.result.trayRefilled).toBe(true);
    expect(fatal.nextState.status).toBe('defeat');

    const revived = applyUndoBooster(fatal.nextState);
    expect(revived.undone).toBe(true);
    expect(revived.nextState.status).toBe('playing');
    expect(revived.nextState.grid).toEqual(stateBeforeDefeat.grid);
    expect(revived.nextState.score).toBe(stateBeforeDefeat.score);
    expect(revived.nextState.moves).toBe(stateBeforeDefeat.moves);
    expect(revived.nextState.streak).toBe(stateBeforeDefeat.streak);
    expect(revived.nextState.maxStreak).toBe(stateBeforeDefeat.maxStreak);
    expect(revived.nextState.totalLinesCleared).toBe(stateBeforeDefeat.totalLinesCleared);
    expect(revived.nextState.goals).toEqual(stateBeforeDefeat.goals);
    expect(revived.nextState.collectedGems).toEqual(stateBeforeDefeat.collectedGems);
    expect(revived.nextState.feverMeter).toBe(stateBeforeDefeat.feverMeter);
    expect(revived.nextState.feverTurnsLeft).toBe(stateBeforeDefeat.feverTurnsLeft);
    expect(revived.nextState.heldPiece?.uid).toBe('p_hold_candidate');
    expect(revived.nextState.holdUsedThisDeal).toBe(true);
    expect(revived.nextState.dealIndex).toBe(0);
    expect(revived.nextState.tray.find((p) => p.uid === 'p_fatal')?.placed).toBe(false);
    expect(revived.nextState.tray.find((p) => p.uid === 'p_fatal')?.canFit).toBe(true);

    const undoClear = undoLastMove(revived.nextState);
    expect(undoClear.undone).toBe(true);
    expect(undoClear.nextState.score).toBe(0);
    expect(undoClear.nextState.streak).toBe(0);
    expect(undoClear.nextState.feverMeter).toBe(0);
    expect(undoClear.nextState.collectedGems.diamond).toBe(0);
    expect(undoClear.nextState.goals[0].current).toBe(0);
    expect(undoClear.nextState.grid[0][0].filled).toBe(true);
    expect(undoClear.nextState.grid[0][0].gem).toBe('diamond');
    expect(undoClear.nextState.undoStack).toHaveLength(0);
  });

  it('holdOrSwapPiece supports empty stash, swap, 1-per-deal lock, fresh-deal reset, and tray refill on last-piece stash', () => {
    const refillSpy = vi.fn(makeDummyRefill(['I4_H', 'T4_U', 'O4']));
    const initial = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [
        makePiece('L4_U', 'tray_0'),
        makePiece('DOT1', 'tray_1'),
        makePiece('DOT1', 'tray_2'),
      ],
    });

    const hold1 = holdOrSwapPiece(initial, 'tray_0', refillSpy);
    expect(hold1.swapped).toBe(true);
    expect(hold1.nextState.heldPiece?.uid).toBe('tray_0');
    expect(hold1.nextState.tray[0].placed).toBe(true);
    expect(hold1.nextState.holdUsedThisDeal).toBe(true);
    expect(refillSpy).not.toHaveBeenCalled();

    const blockedHold = holdOrSwapPiece(hold1.nextState, 'tray_1', refillSpy);
    expect(blockedHold.swapped).toBe(false);
    expect(blockedHold.nextState).toBe(hold1.nextState);

    const p1 = applyPlacement(hold1.nextState, 'tray_1', 0, 0, refillSpy);
    expect(p1.nextState.holdUsedThisDeal).toBe(true);
    const p2 = applyPlacement(p1.nextState, 'tray_2', 0, 2, refillSpy);
    expect(p2.result.trayRefilled).toBe(true);
    expect(p2.nextState.dealIndex).toBe(1);
    expect(p2.nextState.holdUsedThisDeal).toBe(false);
    expect(p2.nextState.heldPiece?.uid).toBe('tray_0');

    const swap = holdOrSwapPiece(p2.nextState, p2.nextState.tray[0].uid, refillSpy);
    expect(swap.swapped).toBe(true);
    expect(swap.nextState.heldPiece?.shapeId).toBe('I4_H');
    expect(swap.nextState.tray[0].uid).toBe('tray_0');
    expect(swap.nextState.tray[0].shapeId).toBe('L4_U');
    expect(swap.nextState.tray[0].placed).toBe(false);
    expect(swap.nextState.holdUsedThisDeal).toBe(true);

    const lastSlotState = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [
        makePiece('DOT1', 'done0', { placed: true }),
        makePiece('DOT1', 'done1', { placed: true }),
        makePiece('Z4_H', 'last_unplaced'),
      ],
    });
    const refillOnStashSpy = vi.fn(makeDummyRefill(['DOT1', 'DOM2_H', 'O4']));
    const stashLast = holdOrSwapPiece(lastSlotState, 'last_unplaced', refillOnStashSpy);
    expect(stashLast.swapped).toBe(true);
    expect(refillOnStashSpy).toHaveBeenCalledTimes(1);
    expect(stashLast.nextState.dealIndex).toBe(1);
    expect(stashLast.nextState.heldPiece?.uid).toBe('last_unplaced');
    expect(stashLast.nextState.tray).toHaveLength(3);
    expect(stashLast.nextState.tray.every((p) => !p.placed)).toBe(true);
    // Sprint 21 spec: fresh deal triggered by holding the final tray piece resets holdUsedThisDeal
    expect(stashLast.nextState.holdUsedThisDeal).toBe(false);

    // Player can immediately swap with the newly dealt tray since holdUsedThisDeal was reset
    const swapOnFreshDeal = holdOrSwapPiece(
      stashLast.nextState,
      stashLast.nextState.tray[0].uid,
      refillOnStashSpy,
    );
    expect(swapOnFreshDeal.swapped).toBe(true);
    expect(swapOnFreshDeal.nextState.holdUsedThisDeal).toBe(true);
    expect(swapOnFreshDeal.nextState.tray[0].uid).toBe('last_unplaced');
  });

  it('rotatePieceCW, isPieceRotationallySymmetric, and applyRotateBooster preserve gems/specials and revive from defeat', () => {
    const symmetricIds: PieceShapeId[] = ['O4', 'DOT1', 'PLUS5', 'SQ3X3'];
    for (const id of symmetricIds) {
      const tpl = PIECE_BY_ID[id];
      expect(isPieceRotationallySymmetric(tpl), `${id} should be symmetric`).toBe(true);
      expect(isCellsRotationallySymmetric(tpl.cells), `${id} cells should be symmetric`).toBe(true);
    }

    const asymmetricIds: PieceShapeId[] = [
      'I4_H',
      'I4_V',
      'T4_U',
      'L4_R',
      'J4_U',
      'S4_H',
      'Z4_H',
      'DOM2_H',
      'LINE3_H',
      'CORNER3_TL',
      'RECT2X3',
      'U5',
      'Z5',
      'T5',
      'L5',
      'DIAG2',
    ];
    for (const id of asymmetricIds) {
      const tpl = PIECE_BY_ID[id];
      expect(isPieceRotationallySymmetric(tpl), `${id} should be asymmetric`).toBe(false);
      expect(isCellsRotationallySymmetric(tpl.cells), `${id} cells should be asymmetric`).toBe(false);
    }

    const original = makePiece('L4_U', 'rot_L', {
      gemsByCellIndex: { 0: 'diamond', 3: 'gold' },
      specialsByCellIndex: { 1: 'multiplier2x' },
    });
    const originalSnapshot = structuredClone(original);

    const r1 = rotatePieceCW(original);
    const r2 = rotatePieceCW(r1);
    const r3 = rotatePieceCW(r2);
    const r4 = rotatePieceCW(r3);

    expect(original).toEqual(originalSnapshot);
    expect(r1.width).toBe(original.height);
    expect(r1.height).toBe(original.width);
    expect([r1.rotationSteps, r2.rotationSteps, r3.rotationSteps, r4.rotationSteps]).toEqual([
      1, 2, 3, 0,
    ]);
    expect(r4.width).toBe(original.width);
    expect(r4.height).toBe(original.height);
    expect(r4.cells).toEqual(original.cells);

    const libRotated = rotateOffsetsCW(original.cells);
    expect(libRotated.width).toBe(r1.width);
    expect(libRotated.height).toBe(r1.height);
    expect(libRotated.cells).toEqual(r1.cells);

    const corridorPresets: PresetCellSpec[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (c === 3 && r < 4) continue;
        corridorPresets.push({ row: r, col: c, color: 'sapphire' });
      }
    }

    const defeatState = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [
        makePiece('I4_H', 'bar_h', { gemsByCellIndex: { 0: 'diamond' } }),
        makePiece('O4', 'sq_stuck'),
        makePiece('SQ3X3', 'big_stuck'),
      ],
      endlessPresetCells: corridorPresets,
    });

    expect(defeatState.status).toBe('defeat');
    expect(defeatState.tray[0].canFit).toBe(false);

    const revived = applyRotateBooster(defeatState, 'bar_h');
    expect(revived.rotated).toBe(true);
    expect(revived.nextState.status).toBe('playing');
    expect(revived.nextState.tray[0].width).toBe(1);
    expect(revived.nextState.tray[0].height).toBe(4);
    expect(revived.nextState.tray[0].canFit).toBe(true);
    expect(revived.nextState.tray[0].cells[0].gem).toBe('diamond');

    const badRotate = rotateTrayPiece(revived.nextState, 'missing_uid');
    expect(badRotate.rotated).toBe(false);
  });
});

// =============================================================================
// CYCLE 1 — 9×9 Subgrid Clears, Aurelia Fever, multiplier2x & Smart Hint Solver
// =============================================================================
describe('Board Engine — 9×9 Subgrid Clears, Fever Mode, multiplier2x & Smart Hint Solver', () => {
  it('detects 9×9 3×3 subgrid clears, simultaneous row + col + 3×3 union clears, and tracks subgridClearsThisRun', () => {
    const presets: PresetCellSpec[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (r === 2 && c === 2) continue;
        presets.push({
          row: r,
          col: c,
          color: 'emerald',
          gem: r === 0 && c === 0 ? 'emerald' : undefined,
        });
      }
    }
    for (let c = 3; c < 9; c++) {
      presets.push({
        row: 2,
        col: c,
        color: 'amber',
        gem: c === 8 ? 'gold' : undefined,
      });
    }
    for (let r = 3; r < 9; r++) {
      presets.push({
        row: r,
        col: 2,
        color: 'sapphire',
        gem: r === 8 ? 'sapphire' : undefined,
      });
    }
    presets.push({ row: 8, col: 8, color: 'crimson' });

    const dotWithDiamond = makePiece('DOT1', 'triple_dot', {
      color: 'cyan',
      gemsByCellIndex: { 0: 'diamond' },
    });

    const state = createInitialGameState({
      mode: 'subgrid',
      level: null,
      boardSize: 9,
      enableSubgridClear: true,
      initialTray: [dotWithDiamond, makePiece('DOT1', 'd2'), makePiece('DOT1', 'd3')],
      endlessPresetCells: presets,
    });

    expect(state.boardSize).toBe(9);
    expect(state.enableSubgridClear).toBe(true);

    const preview = previewPlacement(state.grid, dotWithDiamond, 2, 2, true);
    expect(preview.valid).toBe(true);
    expect(preview.willClearRows).toEqual([2]);
    expect(preview.willClearCols).toEqual([2]);
    expect(preview.willClearSubgrids).toEqual([{ boxRow: 0, boxCol: 0 }]);
    expect(preview.willCollectGems.map((g) => g.gem).sort()).toEqual([
      'diamond',
      'emerald',
      'gold',
      'sapphire',
    ]);

    const previewNoSubgrid = previewPlacement(state.grid, dotWithDiamond, 2, 2, false);
    expect(previewNoSubgrid.willClearSubgrids).toEqual([]);

    const { nextState, result } = applyPlacement(
      state,
      'triple_dot',
      2,
      2,
      makeDummyRefill(['DOT1', 'DOT1', 'DOT1']),
    );

    expect(result.valid).toBe(true);
    expect(result.clearedRows).toEqual([2]);
    expect(result.clearedCols).toEqual([2]);
    expect(result.clearedSubgrids).toEqual([{ boxRow: 0, boxCol: 0 }]);
    expect(result.linesCleared).toBe(3);
    expect(nextState.subgridClearsThisRun).toBe(1);
    expect(result.clearedCells).toHaveLength(21);

    const tripleIntersection = result.clearedCells.filter((c) => c.row === 2 && c.col === 2);
    expect(tripleIntersection).toHaveLength(1);

    expect(result.collectedGems).toHaveLength(4);
    expect(nextState.collectedGems.diamond).toBe(1);
    expect(nextState.collectedGems.emerald).toBe(1);
    expect(nextState.collectedGems.gold).toBe(1);
    expect(nextState.collectedGems.sapphire).toBe(1);

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        expect(nextState.grid[r][c].filled).toBe(false);
      }
    }
    for (let i = 0; i < 9; i++) {
      expect(nextState.grid[2][i].filled).toBe(false);
      expect(nextState.grid[i][2].filled).toBe(false);
    }
    expect(nextState.grid[8][8].filled).toBe(true);
  });

  it('charges Aurelia Fever to 100, triggers 3-turn 2× score duration with decay, and doubles score on multiplier2x tiles', () => {
    const presets: PresetCellSpec[] = [{ row: 7, col: 7, color: 'obsidian' }];
    // Diversified alternating colors across rows 0..5 so Harmony Bonus stays off and Fever/2x math is isolated
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 7; c++) {
        presets.push({
          row: r,
          col: c,
          color: variedColor(r + c),
          special: r === 4 && c === 0 ? 'multiplier2x' : undefined,
        });
      }
    }
    for (let c = 0; c < 7; c++) {
      presets.push({
        row: 5,
        col: c,
        color: variedColor(c + 2),
        special: c === 0 ? 'multiplier2x' : undefined,
      });
    }

    const refill = makeDummyRefill(['DOT1', 'DOT1', 'DOT1']);
    const state = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [
        makePiece('DOT1', 'c1', { color: 'cyan' }),
        makePiece('DOT1', 'c2', { color: 'cyan' }),
        makePiece('DOT1', 'c3', { color: 'cyan' }),
      ],
      endlessPresetCells: presets,
    });

    // Move 1: Clear row 0 (1 line, streak 1) -> fever +25 = 25
    const m1 = applyPlacement(state, 'c1', 0, 7, refill);
    expect(m1.result.feverTriggered).toBe(false);
    expect(m1.result.feverActive).toBe(false);
    expect(m1.nextState.feverMeter).toBe(25);
    expect(m1.nextState.feverTurnsLeft).toBe(0);

    // Move 2: Clear row 1 (streak 2 -> +35) -> fever = 60
    const m2 = applyPlacement(m1.nextState, 'c2', 1, 7, refill);
    expect(m2.result.feverTriggered).toBe(false);
    expect(m2.nextState.feverMeter).toBe(60);

    // Move 3: Clear row 2 (streak 3 -> +35) -> fever = 95
    const m3 = applyPlacement(m2.nextState, 'c3', 2, 7, refill);
    expect(m3.result.feverTriggered).toBe(false);
    expect(m3.nextState.feverMeter).toBe(95);

    // Move 4: Clear row 3 (streak 4 -> +35 => 130 >= 100!) -> FEVER TRIGGERED!
    const m4 = applyPlacement(m3.nextState, m3.nextState.tray[0].uid, 3, 7, refill);
    expect(m4.result.feverTriggered).toBe(true);
    expect(m4.result.feverActive).toBe(false);
    expect(m4.nextState.feverMeter).toBe(0);
    expect(m4.nextState.feverTurnsLeft).toBe(3);
    expect(m4.nextState.feverActivationsThisRun).toBe(1);

    // Fever Turn 1 (3 -> 2): Clear row 4 with multiplier2x -> base 210 * 4 = 840!
    const f1 = applyPlacement(m4.nextState, m4.nextState.tray[1].uid, 4, 7, refill);
    expect(f1.result.feverActive).toBe(true);
    expect(f1.result.harmonyBonus).toBe(false);
    expect(f1.result.specialTriggers).toEqual([{ row: 4, col: 0, type: 'multiplier2x' }]);
    expect(f1.result.pointsEarned).toBe(210 * 4);
    expect(f1.nextState.feverTurnsLeft).toBe(2);
    expect(f1.nextState.feverMeter).toBe(0);

    // Fever Turn 2 (2 -> 1): Non-clearing DOT1 (10 * 2x = 20)
    const f2 = applyPlacement(f1.nextState, f1.nextState.tray[2].uid, 6, 0, refill);
    expect(f2.result.feverActive).toBe(true);
    expect(f2.result.pointsEarned).toBe(20);
    expect(f2.nextState.feverTurnsLeft).toBe(1);

    // Fever Turn 3 (1 -> 0): Non-clearing DOT1 (10 * 2x = 20) -> Fever expires!
    const f3 = applyPlacement(f2.nextState, f2.nextState.tray[0].uid, 6, 2, refill);
    expect(f3.result.feverActive).toBe(true);
    expect(f3.result.pointsEarned).toBe(20);
    expect(f3.nextState.feverTurnsLeft).toBe(0);

    // Post-Fever turn: Clear row 5 with multiplier2x outside Fever -> 110 * 2 = 220!
    const postFever = applyPlacement(f3.nextState, f3.nextState.tray[1].uid, 5, 7, refill);
    expect(postFever.result.feverActive).toBe(false);
    expect(postFever.result.harmonyBonus).toBe(false);
    expect(postFever.result.specialTriggers).toEqual([{ row: 5, col: 0, type: 'multiplier2x' }]);
    expect(postFever.result.pointsEarned).toBe(220);
    expect(postFever.nextState.feverMeter).toBe(25);

    const boosterScore = calculateMoveScore({
      placedCellCount: 0,
      linesCleared: 0,
      streakCount: 0,
      collectedGems: [{ row: 0, col: 0, gem: 'diamond', color: 'cyan' }],
      iceMeltedCount: 0,
      locksBrokenCount: 0,
      allClearBonus: false,
      clearedCells: [
        {
          row: 0,
          col: 0,
          color: 'cyan',
          gem: 'diamond',
          special: 'multiplier2x',
          hadIce: false,
          wasLocked: false,
        },
      ],
    });
    expect(boosterScore.pointsEarned).toBe(GEM_POINT_VALUES.diamond * 2);
  });

  it('findBestHintMove prefers line-clearing & gem-collecting moves, supports 9×9 subgrids, and returns null when stuck', () => {
    const presets: PresetCellSpec[] = [
      { row: 0, col: 0, color: 'cyan', gem: 'diamond' },
      { row: 0, col: 1, color: 'cyan', gem: 'diamond' },
      { row: 0, col: 2, color: 'amber' },
      { row: 0, col: 3, color: 'amber' },
      { row: 0, col: 4, color: 'amber' },
      { row: 0, col: 5, color: 'amber' },
      { row: 0, col: 6, color: 'amber' },
      { row: 7, col: 7, color: 'obsidian' },
    ];
    const level = buildTestLevel({
      presetCells: presets,
      goals: [{ id: 'g_diamond', type: 'gem', gem: 'diamond', target: 2 }],
    });

    const state = createInitialGameState({
      mode: 'level',
      level,
      initialTray: [
        makePiece('O4', 'non_clearing_sq'),
        makePiece('DOT1', 'winning_dot'),
        makePiece('I4_H', 'non_clearing_bar'),
      ],
    });

    const best = findBestHintMove(state);
    expect(best).not.toBeNull();
    expect(best?.pieceUid).toBe('winning_dot');
    expect(best?.originRow).toBe(0);
    expect(best?.originCol).toBe(7);
    expect(best?.expectedLines).toBe(1);
    expect(best?.expectedGems).toBe(2);

    const subgridPresets: PresetCellSpec[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (r === 1 && c === 1) continue;
        subgridPresets.push({
          row: r,
          col: c,
          color: 'amber',
          gem: r === 0 && c === 0 ? 'gold' : undefined,
        });
      }
    }
    const subgridState = createInitialGameState({
      mode: 'subgrid',
      level: null,
      boardSize: 9,
      enableSubgridClear: true,
      initialTray: [makePiece('DOT1', 'box_dot'), makePiece('O4', 'box_sq')],
      endlessPresetCells: subgridPresets,
    });
    const subgridHint = findBestHintMove(subgridState);
    expect(subgridHint).not.toBeNull();
    expect(subgridHint?.pieceUid).toBe('box_dot');
    expect(subgridHint?.originRow).toBe(1);
    expect(subgridHint?.originCol).toBe(1);
    expect(subgridHint?.expectedLines).toBe(1);
    expect(subgridHint?.expectedGems).toBe(1);

    const checkerPresets: PresetCellSpec[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if ((r + c) % 2 === 0) continue;
        checkerPresets.push({ row: r, col: c, color: 'obsidian' });
      }
    }
    const stuckState = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [makePiece('O4', 's1'), makePiece('I4_H', 's2'), makePiece('SQ3X3', 's3')],
      endlessPresetCells: checkerPresets,
    });
    expect(stuckState.status).toBe('defeat');
    expect(findBestHintMove(stuckState)).toBeNull();
  });
});

// =============================================================================
// CYCLE 2 — SPRINT 20 ENHANCEMENT 1: Special Tile Chain Effects & Recursion Safety
// =============================================================================
describe('Board Engine — Special Tile Chain Effects & Infinite-Recursion Safety', () => {
  it('row_blast clears every filled cell along its entire row when triggered by a column clear', () => {
    const presets: PresetCellSpec[] = [
      // Fill col 0 rows 1..7 with a row_blast at (4, 0)
      { row: 1, col: 0, color: 'amber' },
      { row: 2, col: 0, color: 'emerald' },
      { row: 3, col: 0, color: 'sapphire' },
      { row: 4, col: 0, color: 'crimson', special: 'row_blast' },
      { row: 5, col: 0, color: 'amethyst' },
      { row: 6, col: 0, color: 'rose' },
      { row: 7, col: 0, color: 'cyan' },
      // Scattered targets along row 4
      { row: 4, col: 3, color: 'cyan', gem: 'diamond' },
      { row: 4, col: 6, color: 'amber', gem: 'gold', iceLayers: 1 },
      { row: 4, col: 7, color: 'crimson', gem: 'ruby', locked: true },
      // Unrelated cell outside col 0 & row 4 stays intact
      { row: 7, col: 7, color: 'obsidian' },
    ];

    const state = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [
        makePiece('DOT1', 'p_trigger', { color: 'obsidian' }),
        makePiece('DOT1', 'p2'),
        makePiece('DOT1', 'p3'),
      ],
      endlessPresetCells: presets,
    });

    const { nextState, result } = applyPlacement(state, 'p_trigger', 0, 0, makeDummyRefill());
    expect(result.valid).toBe(true);
    expect(result.clearedCols).toEqual([0]);
    expect(result.specialTriggers).toEqual([{ row: 4, col: 0, type: 'row_blast' }]);

    // Row 4 cells blasted: (4,3) cleared+diamond, (4,6) frost melted+gold, (4,7) lock broken (stays filled)
    expect(nextState.grid[4][3].filled).toBe(false);
    expect(nextState.grid[4][6].filled).toBe(false);
    expect(nextState.grid[4][7].filled).toBe(true);
    expect(nextState.grid[4][7].locked).toBe(false);
    expect(nextState.grid[7][7].filled).toBe(true);

    expect(result.iceMeltedCount).toBe(1);
    expect(result.locksBrokenCount).toBe(1);
    expect(result.collectedGems.map((g) => g.gem).sort()).toEqual(['diamond', 'gold']);
    // Score includes +85 specialChainBonus: 10 + 100 + 120 + 80 + 40 + 35 + 85 = 470
    expect(result.pointsEarned).toBe(470);
  });

  it('col_blast clears every filled cell along its entire column when triggered by a row clear', () => {
    const presets: PresetCellSpec[] = [
      { row: 0, col: 0, color: 'amber' },
      { row: 0, col: 1, color: 'emerald' },
      { row: 0, col: 2, color: 'sapphire' },
      { row: 0, col: 3, color: 'crimson' },
      { row: 0, col: 4, color: 'amethyst' },
      { row: 0, col: 5, color: 'sapphire', special: 'col_blast' },
      { row: 0, col: 6, color: 'rose' },
      // Targets along col 5
      { row: 3, col: 5, color: 'crimson', gem: 'ruby' },
      { row: 6, col: 5, color: 'emerald', gem: 'emerald' },
      // Untouched cell
      { row: 7, col: 7, color: 'obsidian' },
    ];

    const state = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [
        makePiece('DOT1', 'p_col', { color: 'cyan' }),
        makePiece('DOT1', 'p2'),
        makePiece('DOT1', 'p3'),
      ],
      endlessPresetCells: presets,
    });

    const { nextState, result } = applyPlacement(state, 'p_col', 0, 7, makeDummyRefill());
    expect(result.clearedRows).toEqual([0]);
    expect(result.specialTriggers).toEqual([{ row: 0, col: 5, type: 'col_blast' }]);
    expect(nextState.grid[3][5].filled).toBe(false);
    expect(nextState.grid[6][5].filled).toBe(false);
    expect(nextState.grid[7][7].filled).toBe(true);
    expect(result.collectedGems.map((g) => g.gem).sort()).toEqual(['emerald', 'ruby']);
  });

  it('prism clears all matching-color cells (when gemless) OR all matching-gem cells across the entire board', () => {
    // Case A: gemless amethyst prism clears all amethyst cells across board, leaving other colors intact
    const colorPrismPresets: PresetCellSpec[] = [
      { row: 0, col: 0, color: 'amber' },
      { row: 0, col: 1, color: 'emerald' },
      { row: 0, col: 2, color: 'sapphire' },
      { row: 0, col: 3, color: 'amethyst', special: 'prism' },
      { row: 0, col: 4, color: 'crimson' },
      { row: 0, col: 5, color: 'rose' },
      { row: 0, col: 6, color: 'cyan' },
      // Matching amethyst targets scattered around the board
      { row: 3, col: 2, color: 'amethyst', gem: 'diamond' },
      { row: 6, col: 6, color: 'amethyst', gem: 'gold' },
      // Non-matching colors stay untouched
      { row: 5, col: 5, color: 'emerald', gem: 'emerald' },
    ];

    const stateA = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [makePiece('DOT1', 'pa', { color: 'obsidian' }), makePiece('DOT1', 'p2'), makePiece('DOT1', 'p3')],
      endlessPresetCells: colorPrismPresets,
    });

    const resA = applyPlacement(stateA, 'pa', 0, 7, makeDummyRefill());
    expect(resA.result.specialTriggers).toEqual([{ row: 0, col: 3, type: 'prism' }]);
    expect(resA.nextState.grid[3][2].filled).toBe(false);
    expect(resA.nextState.grid[6][6].filled).toBe(false);
    expect(resA.nextState.grid[5][5].filled).toBe(true);
    expect(resA.result.collectedGems.map((g) => g.gem).sort()).toEqual(['diamond', 'gold']);

    // Case B: diamond-bearing prism clears all diamond cells across board regardless of color
    const gemPrismPresets: PresetCellSpec[] = [
      { row: 0, col: 0, color: 'amber' },
      { row: 0, col: 1, color: 'emerald' },
      { row: 0, col: 2, color: 'sapphire' },
      { row: 0, col: 3, color: 'cyan', gem: 'diamond', special: 'prism' },
      { row: 0, col: 4, color: 'crimson' },
      { row: 0, col: 5, color: 'rose' },
      { row: 0, col: 6, color: 'amethyst' },
      // Matching diamonds on different colors
      { row: 4, col: 1, color: 'amber', gem: 'diamond' },
      { row: 7, col: 5, color: 'obsidian', gem: 'diamond' },
      // Same color (cyan) but non-diamond stays untouched!
      { row: 5, col: 2, color: 'cyan', gem: 'sapphire' },
    ];

    const stateB = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [makePiece('DOT1', 'pb', { color: 'obsidian' }), makePiece('DOT1', 'p2'), makePiece('DOT1', 'p3')],
      endlessPresetCells: gemPrismPresets,
    });

    const resB = applyPlacement(stateB, 'pb', 0, 7, makeDummyRefill());
    expect(resB.nextState.grid[4][1].filled).toBe(false);
    expect(resB.nextState.grid[7][5].filled).toBe(false);
    expect(resB.nextState.grid[5][2].filled).toBe(true);
    expect(resB.result.collectedGems).toHaveLength(3);
    expect(resB.result.collectedGems.every((g) => g.gem === 'diamond')).toBe(true);
  });

  it('safely resolves cyclic row_blast -> col_blast -> prism -> row_blast -> col_blast cascades with zero duplicates and zero infinite loops', () => {
    const presets: PresetCellSpec[] = [
      // Col 0 rows 1..7 filled -> placing DOT1 at (0,0) clears col 0 and fires row_blast at (3,0)
      { row: 1, col: 0, color: 'amber' },
      { row: 2, col: 0, color: 'emerald' },
      { row: 3, col: 0, color: 'crimson', special: 'row_blast' },
      { row: 4, col: 0, color: 'sapphire' },
      { row: 5, col: 0, color: 'rose' },
      { row: 6, col: 0, color: 'cyan' },
      { row: 7, col: 0, color: 'obsidian' },
      // Row 3 holds col_blast at (3,5) -> fires down col 5
      { row: 3, col: 5, color: 'sapphire', special: 'col_blast' },
      // Col 5 holds amethyst prism at (6,5) -> fires all amethyst cells across board!
      { row: 6, col: 5, color: 'amethyst', special: 'prism' },
      // Scattered amethyst cells: one with diamond at (1,7), another with row_blast at (7,2)!
      { row: 1, col: 7, color: 'amethyst', gem: 'diamond' },
      { row: 7, col: 2, color: 'amethyst', special: 'row_blast' },
      // Row 7 holds gold at (7,4) AND a cyclic col_blast at (7,5) pointing back up col 5!
      { row: 7, col: 4, color: 'amber', gem: 'gold' },
      { row: 7, col: 5, color: 'sapphire', special: 'col_blast' },
      // Unrelated survivor cell at (2,7)
      { row: 2, col: 7, color: 'emerald' },
    ];

    const state = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [makePiece('DOT1', 'p_chain', { color: 'cyan' }), makePiece('DOT1', 'p2'), makePiece('DOT1', 'p3')],
      endlessPresetCells: presets,
    });

    const { nextState, result } = applyPlacement(state, 'p_chain', 0, 0, makeDummyRefill());
    expect(result.valid).toBe(true);

    // Verify all 5 chained specials triggered in deterministic BFS cascade without looping
    const triggeredTypes = result.specialTriggers?.map((s) => `${s.row},${s.col}:${s.type}`) ?? [];
    expect(triggeredTypes).toContain('3,0:row_blast');
    expect(triggeredTypes).toContain('3,5:col_blast');
    expect(triggeredTypes).toContain('6,5:prism');
    expect(triggeredTypes).toContain('7,2:row_blast');
    expect(triggeredTypes).toContain('7,5:col_blast');
    expect(new Set(triggeredTypes).size).toBe(triggeredTypes.length);

    // Zero duplicate cell clears!
    const clearedKeys = result.clearedCells.map((c) => `${c.row},${c.col}`);
    expect(new Set(clearedKeys).size).toBe(clearedKeys.length);

    // Both chain-reached gems collected once each; survivor (2,7) untouched
    expect(result.collectedGems.map((g) => g.gem).sort()).toEqual(['diamond', 'gold']);
    expect(nextState.grid[1][7].filled).toBe(false);
    expect(nextState.grid[7][4].filled).toBe(false);
    expect(nextState.grid[7][2].filled).toBe(false);
    expect(nextState.grid[2][7].filled).toBe(true);
  });

  it('cute_bomb blasts EVERY currently filled square across the entire board (including distant corners, locks & ice) and immediately wins the level', () => {
    const presets: PresetCellSpec[] = [
      // Row 3 has 7 filled cells; col 3 holds our primary cute_bomb, col 7 is open for DOT1 completion
      { row: 3, col: 0, color: 'crimson' },
      { row: 3, col: 1, color: 'amber' },
      { row: 3, col: 2, color: 'emerald' },
      { row: 3, col: 3, color: 'crimson', special: 'cute_bomb' },
      { row: 3, col: 4, color: 'sapphire' },
      { row: 3, col: 5, color: 'amethyst' },
      { row: 3, col: 6, color: 'cyan' },
      // Fruits & obstacles spread across the ENTIRE board including far corners (0,0), (0,7), (7,7)!
      { row: 1, col: 1, color: 'emerald', gem: 'emerald' },
      { row: 1, col: 5, color: 'amber', gem: 'gold', locked: true },
      { row: 5, col: 1, color: 'crimson', gem: 'ruby', iceLayers: 2 },
      { row: 7, col: 7, color: 'amethyst', gem: 'sapphire' },
      { row: 0, col: 0, color: 'obsidian' },
      { row: 0, col: 7, color: 'obsidian', gem: 'ruby' },
    ];

    const grid = createGridFromPresets(8, presets);
    const dot = makePiece('DOT1', 'u-bomb-trigger', { color: 'amber' });
    const mockLevel: LevelConfig = {
      id: 999,
      chapterId: 'golden_courtyard',
      nameTr: 'Test Bomba',
      nameEn: 'Test Bomb',
      subtitleTr: '',
      subtitleEn: '',
      boardSize: 8,
      presetCells: presets,
      goals: [{ id: 'g-ruby', type: 'gem', gem: 'ruby', target: 10 }],
      starThresholds: [500, 1000, 1500],
      gemSpawnWeights: { ruby: 100 },
      gemSpawnChance: 1,
      tetrominoWeight: 0.5,
      allowGrandPieces: false,
      rewardGold: 50,
      difficulty: 'medium',
    };
    const state = createInitialGameState({
      mode: 'level',
      level: mockLevel,
      initialTray: [
        dot,
        makePiece('DOM2_H', 'u-b2', { color: 'emerald', gemsByCellIndex: { 0: 'ruby' } }),
        makePiece('O4', 'u-b3', { color: 'amber', gemsByCellIndex: { 1: 'ruby' } }),
      ],
    });

    // Preview should report EVERY filled cell across the entire board (including corners!)
    const preview = previewPlacement(grid, dot, 3, 7);
    expect(preview.valid).toBe(true);
    expect(preview.willBombBlastCells?.some((c) => c.row === 0 && c.col === 0)).toBe(true);
    expect(preview.willBombBlastCells?.some((c) => c.row === 7 && c.col === 7)).toBe(true);
    expect(preview.willCollectGems.some((g) => g.row === 0 && g.col === 7 && g.gem === 'ruby')).toBe(true);

    const { nextState, result } = applyPlacement(state, 'u-bomb-trigger', 3, 7, makeDummyRefill());
    expect(result.valid).toBe(true);
    expect(result.specialTriggers?.some((t) => t.type === 'cute_bomb')).toBe(true);

    // ENTIRE board must now be completely cleared (including far corners, locked & 2-layer ice!)
    expect(isBoardCompletelyEmpty(nextState.grid)).toBe(true);
    expect(nextState.grid[0][0].filled).toBe(false);
    expect(nextState.grid[0][7].filled).toBe(false);
    expect(nextState.grid[1][5].filled).toBe(false);
    expect(nextState.grid[5][1].filled).toBe(false);
    expect(nextState.grid[7][7].filled).toBe(false);

    // Every fruit on the board was collected (2 rubies, 1 emerald, 1 gold, 1 sapphire)
    expect(nextState.collectedGems.ruby).toBe(2);
    expect(nextState.collectedGems.emerald).toBe(1);
    expect(nextState.collectedGems.gold).toBe(1);
    expect(nextState.collectedGems.sapphire).toBe(1);

    // Exploding the cute_bomb immediately completes the level and fills all remaining goals!
    expect(nextState.status).toBe('victory');
    expect(result.nextStatus).toBe('victory');
    expect(nextState.goals[0].current).toBe(10);
    expect(nextState.starsEarned).toBeGreaterThanOrEqual(1);
    expect(nextState.goldEarnedThisRun).toBeGreaterThan(0);
  });

  it('stepRoamingCuteBombs hops 1 square in 8 directions onto empty cells, dodges high-pressure lines, respects hovered ghost cells, and stays put when boxed in', () => {
    // 1. Evasive escape from a 6/8 high-pressure row (Row 3 has 6 filled cells including bomb at (3,3))
    const presets: PresetCellSpec[] = [
      { row: 3, col: 0, color: 'amber' },
      { row: 3, col: 1, color: 'amber' },
      { row: 3, col: 2, color: 'amber' },
      { row: 3, col: 3, color: 'crimson', special: 'cute_bomb' },
      { row: 3, col: 4, color: 'amber' },
      { row: 3, col: 5, color: 'amber' },
    ];
    const state = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [makePiece('DOT1', 'r1'), makePiece('DOM2_H', 'r2'), makePiece('O4', 'r3')],
      endlessPresetCells: presets,
    });

    const { nextState, moves } = stepRoamingCuteBombs(state, { rng: () => 0.1 });
    expect(moves).toHaveLength(1);
    const mv = moves[0];
    expect(mv.fromRow).toBe(3);
    expect(mv.fromCol).toBe(3);
    expect(Math.max(Math.abs(mv.toRow - 3), Math.abs(mv.toCol - 3))).toBe(1);
    // Must escape OUT of dangerous Row 3 into quieter Row 2 or Row 4!
    expect(mv.toRow).not.toBe(3);
    expect(nextState.grid[3][3].filled).toBe(false);
    expect(nextState.grid[mv.toRow][mv.toCol].special).toBe('cute_bomb');

    // 2. Boxed-in trap: when all 8 surrounding cells are occupied, bomb CANNOT escape (catchable!)
    const boxedPresets: PresetCellSpec[] = [
      { row: 3, col: 3, color: 'crimson', special: 'cute_bomb' },
      { row: 2, col: 2, color: 'amber' },
      { row: 2, col: 3, color: 'amber' },
      { row: 2, col: 4, color: 'amber' },
      { row: 3, col: 2, color: 'amber' },
      { row: 3, col: 4, color: 'amber' },
      { row: 4, col: 2, color: 'amber' },
      { row: 4, col: 3, color: 'amber' },
      { row: 4, col: 4, color: 'amber' },
    ];
    const boxedState = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [makePiece('DOT1', 'b1'), makePiece('DOM2_H', 'b2'), makePiece('O4', 'b3')],
      endlessPresetCells: boxedPresets,
    });
    const boxedStep = stepRoamingCuteBombs(boxedState, { rng: () => 0.2 });
    expect(boxedStep.moves).toHaveLength(0);
    expect(boxedStep.nextState.grid[3][3].special).toBe('cute_bomb');
  });
});

// =============================================================================
// CYCLE 2 — SPRINT 20 ENHANCEMENT 2: Tension, Clutch Save, Harmony, Blitz & Grade
// =============================================================================
describe('Board Engine — Board Tension Telemetry, Clutch Save, Harmony Bonus, Blitz Time & Move Grade', () => {
  it('computeBoardMetrics accurately measures emptyCells, occupancyRatio, largestOpenSquare DP, and safe/caution/critical tension', () => {
    // 1. Empty 8x8 -> safe, 8x8 open square
    const emptyMetrics = computeBoardMetrics(createEmptyGrid(8));
    expect(emptyMetrics).toEqual({
      emptyCells: 64,
      totalCells: 64,
      occupancyRatio: 0,
      largestOpenSquare: 8,
      tension: 'safe',
    });

    // 2. Caution via largestOpenSquare === 2 (low occupancy, but rows 2 & 5 filled except edges + cols 2 & 5 filled)
    const partitionedPresets: PresetCellSpec[] = [];
    for (let i = 0; i < 8; i++) {
      partitionedPresets.push({ row: 2, col: i, color: 'obsidian' });
      partitionedPresets.push({ row: 5, col: i, color: 'obsidian' });
      if (i !== 2 && i !== 5) {
        partitionedPresets.push({ row: i, col: 2, color: 'obsidian' });
        partitionedPresets.push({ row: i, col: 5, color: 'obsidian' });
      }
    }
    const cautionSquareMetrics = computeBoardMetrics(createGridFromPresets(8, partitionedPresets));
    expect(cautionSquareMetrics.largestOpenSquare).toBe(2);
    expect(cautionSquareMetrics.tension).toBe('caution');

    // 3. Caution via occupancyRatio >= 0.58 (38 filled / 64 = 0.59375, leaving a 3x3+ open corner)
    const cautionOccPresets: PresetCellSpec[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (r >= 5 && c >= 5) continue; // 3x3 open (9 cells)
        if (r === 4 && c >= 4) continue; // +4 cells (13)
        if (r >= 5 && c <= 4 && c >= 2) continue; // +9 cells (22)
        if (r === 3 && c >= 4) continue; // +4 cells (26 empty -> 38 filled = 59.375%)
        cautionOccPresets.push({ row: r, col: c, color: 'sapphire' });
      }
    }
    const cautionOccMetrics = computeBoardMetrics(createGridFromPresets(8, cautionOccPresets));
    expect(cautionOccMetrics.emptyCells).toBe(26);
    expect(cautionOccMetrics.occupancyRatio).toBeCloseTo(38 / 64, 5);
    expect(cautionOccMetrics.largestOpenSquare).toBeGreaterThanOrEqual(3);
    expect(cautionOccMetrics.tension).toBe('caution');

    // 4. Critical via checkerboard (largestOpenSquare === 1 even at 50% occupancy)
    const checkerPresets: PresetCellSpec[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if ((r + c) % 2 === 1) checkerPresets.push({ row: r, col: c, color: 'obsidian' });
      }
    }
    const checkerMetrics = computeBoardMetrics(createGridFromPresets(8, checkerPresets));
    expect(checkerMetrics.emptyCells).toBe(32);
    expect(checkerMetrics.largestOpenSquare).toBe(1);
    expect(checkerMetrics.tension).toBe('critical');

    // 5. Critical via occupancyRatio >= 0.75 (50/64 filled)
    const densePresets: PresetCellSpec[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (r >= 6 && c >= 1) continue; // 14 empty -> 50 filled (78.125%)
        densePresets.push({ row: r, col: c, color: 'amber' });
      }
    }
    const denseMetrics = computeBoardMetrics(createGridFromPresets(8, densePresets));
    expect(denseMetrics.emptyCells).toBe(14);
    expect(denseMetrics.occupancyRatio).toBeCloseTo(50 / 64, 5);
    expect(denseMetrics.tension).toBe('critical');

    // 6. Empty 0x0 edge case
    expect(computeBoardMetrics([])).toEqual({
      emptyCells: 0,
      totalCells: 0,
      occupancyRatio: 1,
      largestOpenSquare: 0,
      tension: 'critical',
    });
  });

  it('triggers Clutch Save (+150) & increments clutchSavesThisRun when clearing from a critically crowded board', () => {
    // Exactly 50 filled cells (78.125% occupancy >= 72%, 14 empty cells <= 14)
    // with ZERO pre-completed rows or columns and varied colors (no Harmony Bonus):
    // - Rows 0..5: cols 0..6 (42 cells)
    // - Row 6: cols 0..5 + col 7 (7 cells)
    // - Row 7: col 6 (1 cell)
    const presets: PresetCellSpec[] = [];
    for (let r = 0; r <= 5; r++) {
      for (let c = 0; c < 7; c++) {
        presets.push({ row: r, col: c, color: variedColor(r + c) });
      }
    }
    for (let c = 0; c <= 5; c++) {
      presets.push({ row: 6, col: c, color: variedColor(6 + c) });
    }
    presets.push({ row: 6, col: 7, color: 'rose' });
    presets.push({ row: 7, col: 6, color: 'amethyst' });

    const state = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [
        makePiece('DOT1', 'p_clutch', { color: 'cyan' }),
        makePiece('DOT1', 'p_nonclear', { color: 'cyan' }),
        makePiece('DOT1', 'p3'),
      ],
      endlessPresetCells: presets,
    });

    const preMetrics = computeBoardMetrics(state.grid);
    expect(preMetrics.emptyCells).toBe(14);
    expect(preMetrics.occupancyRatio).toBeCloseTo(50 / 64, 5);

    // Non-clearing placement at (7,7) clears 0 lines -> does NOT trigger Clutch Save
    const noClear = applyPlacement(state, 'p_nonclear', 7, 7, makeDummyRefill());
    expect(noClear.result.linesCleared).toBe(0);
    expect(noClear.result.clutchSave).toBe(false);
    expect(noClear.nextState.clutchSavesThisRun).toBe(0);

    // Clearing row 0 from dense board triggers Clutch Save (+150)!
    const clutch = applyPlacement(state, 'p_clutch', 0, 7, makeDummyRefill());
    expect(clutch.result.linesCleared).toBe(1);
    expect(clutch.result.clutchSave).toBe(true);
    expect(clutch.result.harmonyBonus).toBe(false);
    expect(clutch.nextState.clutchSavesThisRun).toBe(1);
    // 10 (cell) + 100 (1 line) + 150 (clutchSave) = 260
    expect(clutch.result.pointsEarned).toBe(260);
  });

  it('triggers Harmony Bonus (+120) for >= 5 same BlockColor cleared OR >= 3 same GemType collected', () => {
    // Trigger A: 5 emerald cells + 3 other colors, zero gems -> Harmony Bonus (+120)!
    const colorHarmonyPresets: PresetCellSpec[] = [
      { row: 0, col: 0, color: 'emerald' },
      { row: 0, col: 1, color: 'emerald' },
      { row: 0, col: 2, color: 'emerald' },
      { row: 0, col: 3, color: 'emerald' },
      { row: 0, col: 4, color: 'emerald' },
      { row: 0, col: 5, color: 'amber' },
      { row: 0, col: 6, color: 'sapphire' },
      { row: 7, col: 7, color: 'obsidian' },
    ];
    const stateColor = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [makePiece('DOT1', 'p1', { color: 'crimson' }), makePiece('DOT1', 'p2'), makePiece('DOT1', 'p3')],
      endlessPresetCells: colorHarmonyPresets,
    });
    const resColor = applyPlacement(stateColor, 'p1', 0, 7, makeDummyRefill());
    expect(resColor.result.harmonyBonus).toBe(true);
    expect(resColor.result.pointsEarned).toBe(10 + 100 + 120);

    // Trigger B: Diverse colors (max 2 each) + 3 diamonds -> Harmony Bonus (+120)!
    const gemHarmonyPresets: PresetCellSpec[] = [
      { row: 0, col: 0, color: 'amber', gem: 'diamond' },
      { row: 0, col: 1, color: 'emerald', gem: 'diamond' },
      { row: 0, col: 2, color: 'sapphire', gem: 'diamond' },
      { row: 0, col: 3, color: 'crimson' },
      { row: 0, col: 4, color: 'amethyst' },
      { row: 0, col: 5, color: 'rose' },
      { row: 0, col: 6, color: 'cyan' },
      { row: 7, col: 7, color: 'obsidian' },
    ];
    const stateGem = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [makePiece('DOT1', 'p1', { color: 'obsidian' }), makePiece('DOT1', 'p2'), makePiece('DOT1', 'p3')],
      endlessPresetCells: gemHarmonyPresets,
    });
    const resGem = applyPlacement(stateGem, 'p1', 0, 7, makeDummyRefill());
    expect(resGem.result.harmonyBonus).toBe(true);
    expect(resGem.result.pointsEarned).toBe(10 + 100 + 3 * GEM_POINT_VALUES.diamond + 120);

    // Negative case: 4 emerald + 2 diamonds -> NOT enough for Harmony Bonus
    const belowThresholdPresets: PresetCellSpec[] = [
      { row: 0, col: 0, color: 'emerald', gem: 'diamond' },
      { row: 0, col: 1, color: 'emerald', gem: 'diamond' },
      { row: 0, col: 2, color: 'emerald' },
      { row: 0, col: 3, color: 'emerald' },
      { row: 0, col: 4, color: 'amber' },
      { row: 0, col: 5, color: 'sapphire' },
      { row: 0, col: 6, color: 'crimson' },
      { row: 7, col: 7, color: 'obsidian' },
    ];
    const stateNoHarmony = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [makePiece('DOT1', 'p1', { color: 'rose' }), makePiece('DOT1', 'p2'), makePiece('DOT1', 'p3')],
      endlessPresetCells: belowThresholdPresets,
    });
    const resNoHarmony = applyPlacement(stateNoHarmony, 'p1', 0, 7, makeDummyRefill());
    expect(resNoHarmony.result.harmonyBonus).toBe(false);
  });

  it('computes Blitz time extensions (calculateBlitzTimeDelta & result.blitzTimeAdded) and tactical Move Grades (S/A/B/C)', () => {
    // 1. Blitz delta formula
    expect(calculateBlitzTimeDelta(0, false)).toBe(0);
    expect(calculateBlitzTimeDelta(1, false)).toBe(4);
    expect(calculateBlitzTimeDelta(2, false)).toBe(8);
    expect(calculateBlitzTimeDelta(3, false)).toBe(13);
    expect(calculateBlitzTimeDelta(4, false)).toBe(13);
    expect(calculateBlitzTimeDelta(1, true)).toBe(19);
    expect(calculateBlitzTimeDelta(2, true)).toBe(23);
    expect(calculateBlitzTimeDelta(3, true)).toBe(28);

    // 2. Blitz mode integration in applyPlacement
    const presets: PresetCellSpec[] = [];
    for (let c = 0; c < 7; c++) presets.push({ row: 0, col: c, color: variedColor(c) });

    const blitzState = createInitialGameState({
      mode: 'blitz',
      level: null,
      initialTray: [makePiece('DOT1', 'b1'), makePiece('DOT1', 'b2'), makePiece('DOT1', 'b3')],
      endlessPresetCells: presets,
    });
    expect(blitzState.blitzSecondsLeft).toBe(120);

    // Non-clearing move -> blitzTimeAdded === 0
    const bNoClear = applyPlacement(blitzState, 'b1', 4, 4, makeDummyRefill());
    expect(bNoClear.result.blitzTimeAdded).toBe(0);

    // 1-line clear (not All-Clear since (4,4) is filled) -> blitzTimeAdded === 4
    const bOneLine = applyPlacement(bNoClear.nextState, 'b2', 0, 7, makeDummyRefill());
    expect(bOneLine.result.blitzTimeAdded).toBe(4);

    // 1-line All-Clear directly on initial blitzState -> blitzTimeAdded === 19!
    const bAllClear = applyPlacement(blitzState, 'b1', 0, 7, makeDummyRefill());
    expect(bAllClear.result.allClearBonus).toBe(true);
    expect(bAllClear.result.blitzTimeAdded).toBe(19);

    // Non-Blitz mode omits blitzTimeAdded
    const endlessState = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [makePiece('DOT1', 'e1'), makePiece('DOT1', 'e2'), makePiece('DOT1', 'e3')],
      endlessPresetCells: presets,
    });
    const eClear = applyPlacement(endlessState, 'e1', 0, 7, makeDummyRefill());
    expect(eClear.result.blitzTimeAdded).toBeUndefined();

    // 3. Tactical Move Grade across S, A, B, C
    expect(
      calculateMoveGrade({ moves: 12, parMoves: 15, stars: 3, maxStreak: 3, allClearCount: 0 }),
    ).toBe('S'); // 50 + 35 + 18 = 103 >= 85
    expect(
      calculateMoveGrade({ moves: 14, parMoves: 15, stars: 2, maxStreak: 2, allClearCount: 0 }),
    ).toBe('A'); // 32 + 35 + 10 = 77 (62..84)
    expect(
      calculateMoveGrade({ moves: 18, parMoves: 15, stars: 1, maxStreak: 1, allClearCount: 0 }),
    ).toBe('B'); // 18 + 20 + 5 = 43 (38..61)
    expect(
      calculateMoveGrade({ moves: 30, parMoves: 15, stars: 1, maxStreak: 0, allClearCount: 0 }),
    ).toBe('C'); // 18 + 0 + 0 = 18 < 38
    // All-Clear lifts a borderline A run into S!
    expect(
      calculateMoveGrade({ moves: 18, parMoves: 15, stars: 2, maxStreak: 3, allClearCount: 2 }),
    ).toBe('S'); // 32 + 20 + 18 + 30 = 100 >= 85
  });
});

describe('Sprint 21 Engine Analytics & Hardening', () => {
  it('computePlacementHeatmap accurately counts covering placements per empty cell and zeros filled cells & placed pieces', () => {
    const empty8 = createEmptyGrid(8);
    // Single DOT1 can cover every empty cell exactly once
    const hmDot = computePlacementHeatmap(empty8, [makePiece('DOT1', 'd1')]);
    expect(hmDot).toHaveLength(8);
    expect(hmDot.every((row) => row.length === 8)).toBe(true);
    expect(hmDot.flat().every((v) => v === 1)).toBe(true);

    // DOM2_H on an empty 8×8 covers edge columns (0 and 7) once and interior columns (1..6) twice
    const hmDom = computePlacementHeatmap(empty8, [
      makePiece('DOM2_H', 'h1'),
      makePiece('DOT1', 'already_placed', { placed: true }),
    ]);
    expect(hmDom[0][0]).toBe(1);
    expect(hmDom[0][1]).toBe(2);
    expect(hmDom[0][6]).toBe(2);
    expect(hmDom[0][7]).toBe(1);

    // Filled cells always have 0 heat, and adjacent cells lose blocked placements
    const blockedGrid = createGridFromPresets(8, [
      { row: 0, col: 1, color: 'amber' },
      { row: 4, col: 4, color: 'sapphire' },
    ]);
    const hmBlocked = computePlacementHeatmap(blockedGrid, [
      makePiece('DOM2_H', 'h1'),
      makePiece('DOT1', 'd1'),
    ]);
    expect(hmBlocked[0][1]).toBe(0); // filled cell
    expect(hmBlocked[4][4]).toBe(0); // filled cell
    expect(hmBlocked[0][0]).toBe(1); // DOM2_H blocked at (0,0)-(0,1), only DOT1 fits
    expect(hmBlocked[0][2]).toBe(2); // DOT1 + DOM2_H at (0,2)-(0,3)
    expect(hmBlocked[0][3]).toBe(3); // DOT1 + DOM2_H(0,2) + DOM2_H(0,3)

    // 9×9 subgrid board dimensions supported cleanly
    const empty9 = createEmptyGrid(9);
    const hm9 = computePlacementHeatmap(empty9, [makePiece('O4', 'o9')]);
    expect(hm9).toHaveLength(9);
    expect(hm9[0][0]).toBe(1); // top-left corner covered by 1 2×2 placement
    expect(hm9[4][4]).toBe(4); // interior cell covered by 4 2×2 placements
  });

  it('computeBoardFingerprint is deterministic and sensitive to filled, color, gem, ice, locked, special, and size mutations', () => {
    const basePresets: PresetCellSpec[] = [
      { row: 1, col: 2, color: 'amber', gem: 'diamond', iceLayers: 1, locked: false },
      { row: 3, col: 4, color: 'sapphire', special: 'row_blast' },
    ];
    const g1 = createGridFromPresets(8, basePresets);
    const g2 = createGridFromPresets(8, basePresets);

    const fp1 = computeBoardFingerprint(g1);
    const fp2 = computeBoardFingerprint(g2);
    expect(fp1).toMatch(/^[0-9a-f]{16}$/);
    expect(fp1).toBe(fp2);

    const mutateAndHash = (mutate: (grid: BoardGrid) => void): string => {
      const cloned = createGridFromPresets(8, basePresets);
      mutate(cloned);
      return computeBoardFingerprint(cloned);
    };

    const fpColor = mutateAndHash((g) => {
      g[1][2].color = 'crimson';
    });
    const fpGem = mutateAndHash((g) => {
      g[1][2].gem = 'ruby';
    });
    const fpIce = mutateAndHash((g) => {
      g[1][2].iceLayers = 2;
    });
    const fpLocked = mutateAndHash((g) => {
      g[1][2].locked = true;
    });
    const fpSpecial = mutateAndHash((g) => {
      g[3][4].special = 'prism';
    });
    const fpFilled = mutateAndHash((g) => {
      g[6][6] = {
        filled: true,
        color: 'emerald',
        gem: null,
        iceLayers: 0,
        locked: false,
        originPreset: false,
      };
    });
    const fpSize9 = computeBoardFingerprint(createGridFromPresets(9, basePresets));

    const allFingerprints = [
      fp1,
      fpColor,
      fpGem,
      fpIce,
      fpLocked,
      fpSpecial,
      fpFilled,
      fpSize9,
    ];
    expect(new Set(allFingerprints).size).toBe(allFingerprints.length);
  });

  it('predictNextMoveDanger flags criticalScarcity strictly for 1..3 legal placements (false for 0 and 4+)', () => {
    // Helper: create an 8×8 grid with exactly `emptyCoords` left empty
    const gridWithOnlyEmpty = (emptyCoords: Array<[number, number]>): BoardGrid => {
      const open = new Set(emptyCoords.map(([r, c]) => `${r},${c}`));
      const presets: PresetCellSpec[] = [];
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (open.has(`${r},${c}`)) continue;
          presets.push({ row: r, col: c, color: 'obsidian' });
        }
      }
      return createGridFromPresets(8, presets);
    };

    const dotTray = [
      makePiece('DOT1', 'p1'),
      makePiece('SQ3X3', 'p2'),
      makePiece('DOT1', 'p3_placed', { placed: true }),
    ];

    // 0 valid placements -> deadlock, NOT criticalScarcity
    const grid0 = gridWithOnlyEmpty([]);
    expect(predictNextMoveDanger(grid0, dotTray)).toEqual({
      totalValidPlacements: 0,
      criticalScarcity: false,
      playablePieceCount: 0,
    });

    // 1 valid placement -> criticalScarcity === true
    const grid1 = gridWithOnlyEmpty([[0, 0]]);
    expect(predictNextMoveDanger(grid1, dotTray)).toEqual({
      totalValidPlacements: 1,
      criticalScarcity: true,
      playablePieceCount: 1,
    });

    // 2 valid placements -> criticalScarcity === true
    const grid2 = gridWithOnlyEmpty([
      [0, 0],
      [7, 7],
    ]);
    expect(predictNextMoveDanger(grid2, dotTray)).toEqual({
      totalValidPlacements: 2,
      criticalScarcity: true,
      playablePieceCount: 1,
    });

    // 3 valid placements across 2 playable pieces -> criticalScarcity === true
    const grid3 = gridWithOnlyEmpty([
      [0, 0],
      [0, 1],
    ]);
    const twoPlayableTray = [
      makePiece('DOT1', 'd1'), // 2 placements: (0,0), (0,1)
      makePiece('DOM2_H', 'h1'), // 1 placement: (0,0)
      makePiece('O4', 'o1'), // 0 placements
    ];
    expect(predictNextMoveDanger(grid3, twoPlayableTray)).toEqual({
      totalValidPlacements: 3,
      criticalScarcity: true,
      playablePieceCount: 2,
    });

    // 4 valid placements -> comfortable, criticalScarcity === false
    const grid4 = gridWithOnlyEmpty([
      [0, 0],
      [0, 3],
      [4, 4],
      [7, 7],
    ]);
    expect(predictNextMoveDanger(grid4, dotTray)).toEqual({
      totalValidPlacements: 4,
      criticalScarcity: false,
      playablePieceCount: 1,
    });
  });

  it('undoLastMove and applyUndoBooster preserve live blitzSecondsLeft monotonically without rewinding the Blitz clock', () => {
    const initialBlitz = createInitialGameState({
      mode: 'blitz',
      level: null,
      blitzSecondsLeft: 120,
      initialTray: [
        makePiece('DOT1', 'b1'),
        makePiece('DOM2_H', 'b2'),
        makePiece('O4', 'b3'),
      ],
    });

    const move1 = applyPlacement(initialBlitz, 'b1', 0, 0, makeDummyRefill());
    expect(move1.result.valid).toBe(true);

    // Simulate 37 seconds elapsing on the live Blitz countdown after placing piece 1
    const afterTimerTick = {
      ...move1.nextState,
      blitzSecondsLeft: 83,
    };

    const undone = undoLastMove(afterTimerTick);
    expect(undone.undone).toBe(true);
    expect(undone.nextState.moves).toBe(0);
    expect(undone.nextState.grid[0][0].filled).toBe(false);
    // Monotonic timer guarantee: clock stays at 83s instead of rewinding to 120s!
    expect(undone.nextState.blitzSecondsLeft).toBe(83);

    // Also verify via applyUndoBooster wrapper
    const move2 = applyPlacement(undone.nextState, 'b2', 2, 2, makeDummyRefill());
    const tickedFurther = { ...move2.nextState, blitzSecondsLeft: 64 };
    const boosterUndo = applyUndoBooster(tickedFurther);
    expect(boosterUndo.undone).toBe(true);
    expect(boosterUndo.nextState.blitzSecondsLeft).toBe(64);
    expect(boosterUndo.nextState.grid[2][2].filled).toBe(false);
  });

  it('estimateGoalCompletionRatio clamps each goal independently to [0, 1] without cross-goal masking', () => {
    // Empty goals -> 0
    expect(estimateGoalCompletionRatio([], 9999)).toBe(0);

    // Overachieved goal (20/4 diamonds) MUST clamp to 1.0 so it does not mask 0/6 gold goal
    const ratio = estimateGoalCompletionRatio(
      [
        { id: 'g1', type: 'gem', gem: 'diamond', target: 4, current: 20 },
        { id: 'g2', type: 'gem', gem: 'gold', target: 6, current: 0 },
      ],
      0,
    );
    expect(ratio).toBeCloseTo(0.5, 6);

    // Mixed goal types including score goal
    const mixedRatio = estimateGoalCompletionRatio(
      [
        { id: 'g1', type: 'score', target: 2000, current: 0 }, // uses score param (1000 -> 0.5)
        { id: 'g2', type: 'clear_lines', target: 4, current: 3 }, // 0.75
        { id: 'g3', type: 'clear_ice', target: 4, current: 1 }, // 0.25
      ],
      1000,
    );
    expect(mixedRatio).toBeCloseTo(0.5, 6);

    // Negative current values clamp to 0; over-target score clamps to 1
    expect(
      estimateGoalCompletionRatio(
        [
          { id: 'g1', type: 'gem', gem: 'ruby', target: 5, current: -3 },
          { id: 'g2', type: 'score', target: 500, current: 0 },
        ],
        5000,
      ),
    ).toBeCloseTo(0.5, 6);

    // All goals met -> strictly 1.0
    expect(
      estimateGoalCompletionRatio(
        [
          { id: 'g1', type: 'gem', gem: 'diamond', target: 3, current: 5 },
          { id: 'g2', type: 'score', target: 1000, current: 0 },
        ],
        2500,
      ),
    ).toBe(1);
  });
});

describe('Carved Architectural Walls (GridCell.blocked / blockedCells)', () => {
  /**
   * Builds an 8×8 sculpted chamber with an open 4×4 interior (rows 2..5, cols 2..5)
   * surrounded by 48 permanent carved walls.
   */
  function build4x4ChamberWalls(): Array<{ row: number; col: number }> {
    const walls: Array<{ row: number; col: number }> = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (r >= 2 && r <= 5 && c >= 2 && c <= 5) continue;
        walls.push({ row: r, col: c });
      }
    }
    return walls;
  }

  it('rejects placements onto carved wall cells and ignores presets overlapping walls', () => {
    const walls = build4x4ChamberWalls();
    const grid = createGridFromPresets(
      8,
      [
        { row: 0, col: 0, color: 'crimson', gem: 'ruby' }, // overlaps carved wall -> ignored
        { row: 2, col: 2, color: 'amber', gem: 'gold' }, // valid playable cell
      ],
      walls,
    );

    expect(grid[0][0].blocked).toBe(true);
    expect(grid[0][0].filled).toBe(false);
    expect(grid[0][0].gem).toBeNull();
    expect(grid[2][2].blocked).toBeUndefined();
    expect(grid[2][2].filled).toBe(true);
    expect(grid[2][2].gem).toBe('gold');

    const dot = makePiece('DOT1', 'd1');
    const bar4 = makePiece('I4_H', 'i4');
    const bar5 = makePiece('LINE3_H', 'l3');

    // Cannot place onto wall cells or spanning across wall boundaries
    expect(canPlacePiece(grid, dot, 0, 0)).toBe(false);
    expect(canPlacePiece(grid, dot, 1, 3)).toBe(false);
    expect(canPlacePiece(grid, bar4, 2, 1)).toBe(false); // overlaps wall at (2,1)
    expect(canPlacePiece(grid, bar4, 2, 2)).toBe(false); // overlaps preset at (2,2)
    expect(canPlacePiece(grid, bar4, 3, 2)).toBe(true); // clean 4-wide interior row!
    expect(canPlacePiece(grid, bar5, 2, 3)).toBe(true); // cols 3,4,5 open

    // findAllValidPlacements strictly stays within the 4×4 interior
    const dotPlacements = findAllValidPlacements(grid, dot);
    expect(dotPlacements).toHaveLength(15); // 16 playable - 1 preset
    for (const { row, col } of dotPlacements) {
      expect(row).toBeGreaterThanOrEqual(2);
      expect(row).toBeLessThanOrEqual(5);
      expect(col).toBeGreaterThanOrEqual(2);
      expect(col).toBeLessThanOrEqual(5);
      expect(grid[row][col].blocked).not.toBe(true);
    }

    // applyPlacement rejects dropping onto a carved wall immutably
    const state = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [dot, bar4, makePiece('O4', 'o1')],
      blockedCells: walls,
      endlessPresetCells: [{ row: 2, col: 2, color: 'amber', gem: 'gold' }],
    });
    const rejected = applyPlacement(state, 'd1', 0, 0, makeDummyRefill());
    expect(rejected.result.valid).toBe(false);
    expect(rejected.nextState).toBe(state);
    expect(rejected.nextState.grid[0][0].blocked).toBe(true);
    expect(rejected.nextState.grid[0][0].filled).toBe(false);
  });

  it('completes shortened playable rows/cols and partial 9×9 subgrids while all-blocked rows/cols/boxes NEVER complete', () => {
    const walls = build4x4ChamberWalls();
    // Fill row 2 cols 2,3,5 and col 4 rows 3,4,5 -> placing DOT1 at (2,4) completes row 2 & col 4!
    const presets: PresetCellSpec[] = [
      { row: 2, col: 2, color: 'amber', gem: 'gold' },
      { row: 2, col: 3, color: 'emerald' },
      { row: 2, col: 5, color: 'sapphire', gem: 'diamond' },
      { row: 3, col: 4, color: 'crimson' },
      { row: 4, col: 4, color: 'amethyst' },
      { row: 5, col: 4, color: 'rose', gem: 'ruby' },
    ];

    const state = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [
        makePiece('DOT1', 'key_dot', { color: 'cyan', gemsByCellIndex: { 0: 'emerald' } }),
        makePiece('DOT1', 'd2'),
        makePiece('DOT1', 'd3'),
      ],
      blockedCells: walls,
      endlessPresetCells: presets,
    });

    // Preview matches shortened row/col completion and ignores all-blocked outer rows/cols
    const preview = previewPlacement(state.grid, state.tray[0], 2, 4);
    expect(preview.valid).toBe(true);
    expect(preview.willClearRows).toEqual([2]);
    expect(preview.willClearCols).toEqual([4]);
    expect(preview.willCollectGems).toHaveLength(4); // gold, diamond, ruby, emerald

    const { nextState, result } = applyPlacement(state, 'key_dot', 2, 4, makeDummyRefill());
    expect(result.valid).toBe(true);
    expect(result.clearedRows).toEqual([2]); // all-blocked rows 0,1,6,7 NEVER complete
    expect(result.clearedCols).toEqual([4]); // all-blocked cols 0,1,6,7 NEVER complete
    expect(result.linesCleared).toBe(2);
    expect(result.clearedCells).toHaveLength(7); // 4 in row 2 + 4 in col 4 - 1 intersection
    expect(result.collectedGems).toHaveLength(4);
    expect(result.allClearBonus).toBe(true); // all non-blocked cells cleared -> All Clear!

    // Every carved wall remained completely untouched
    for (const w of walls) {
      expect(nextState.grid[w.row][w.col].blocked).toBe(true);
      expect(nextState.grid[w.row][w.col].filled).toBe(false);
    }

    // 9×9 subgrid mode: box (0,0) fully blocked never completes; box (1,1) with 2 walls completes with 7 filled cells
    const walls9: Array<{ row: number; col: number }> = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        walls9.push({ row: r, col: c }); // entire box (0,0) blocked
      }
    }
    walls9.push({ row: 3, col: 3 }, { row: 5, col: 5 }); // 2 corner walls inside box (1,1)

    const presets9: PresetCellSpec[] = [];
    for (let r = 3; r <= 5; r++) {
      for (let c = 3; c <= 5; c++) {
        if ((r === 3 && c === 3) || (r === 5 && c === 5) || (r === 4 && c === 4)) continue;
        presets9.push({ row: r, col: c, color: variedColor(r + c) });
      }
    }

    const state9 = createInitialGameState({
      mode: 'subgrid',
      level: null,
      boardSize: 9,
      enableSubgridClear: true,
      blockedCells: walls9,
      endlessPresetCells: presets9,
      initialTray: [makePiece('DOT1', 'center9'), makePiece('DOT1', 'b9'), makePiece('DOT1', 'c9')],
    });

    const res9 = applyPlacement(state9, 'center9', 4, 4, makeDummyRefill());
    expect(res9.result.valid).toBe(true);
    expect(res9.result.clearedSubgrids).toEqual([{ boxRow: 1, boxCol: 1 }]);
    expect(res9.result.clearedCells).toHaveLength(7);
    expect(res9.nextState.grid[3][3].blocked).toBe(true);
    expect(res9.nextState.grid[5][5].blocked).toBe(true);
    expect(res9.nextState.grid[0][0].blocked).toBe(true);
  });

  it('carved walls survive special chains (row_blast, col_blast, prism), Hammer, and Bomb completely untouched', () => {
    const walls = build4x4ChamberWalls();
    // Row 2 has row_blast at (2,2), col 3 has col_blast at (3,3), prism at (4,3) matching crimson at (5,5)
    const presets: PresetCellSpec[] = [
      { row: 2, col: 2, color: 'crimson', special: 'row_blast' },
      { row: 2, col: 3, color: 'sapphire', special: 'col_blast' },
      { row: 2, col: 4, color: 'emerald' },
      { row: 4, col: 3, color: 'crimson', special: 'prism' },
      { row: 5, col: 5, color: 'crimson', gem: 'diamond' },
    ];

    const state = createInitialGameState({
      mode: 'endless',
      level: null,
      blockedCells: walls,
      endlessPresetCells: presets,
      initialTray: [makePiece('DOT1', 'trig'), makePiece('DOT1', 'p2'), makePiece('DOT1', 'p3')],
    });

    // Placing at (2,5) completes row 2 -> fires row_blast + col_blast (col 3) -> fires prism -> blasts (5,5)
    const chainRes = applyPlacement(state, 'trig', 2, 5, makeDummyRefill());
    expect(chainRes.result.valid).toBe(true);
    expect(chainRes.result.specialTriggers?.map((s) => s.type).sort()).toEqual([
      'col_blast',
      'prism',
      'row_blast',
    ]);
    expect(chainRes.nextState.grid[5][5].filled).toBe(false);
    expect(chainRes.result.collectedGems.some((g) => g.gem === 'diamond')).toBe(true);

    // Zero carved walls in clearedCells, all 48 carved walls intact!
    const wallSet = new Set(walls.map((w) => `${w.row},${w.col}`));
    for (const cleared of chainRes.result.clearedCells) {
      expect(wallSet.has(`${cleared.row},${cleared.col}`)).toBe(false);
    }
    for (const w of walls) {
      expect(chainRes.nextState.grid[w.row][w.col].blocked).toBe(true);
      expect(chainRes.nextState.grid[w.row][w.col].filled).toBe(false);
    }

    // Hammer directly on a carved wall -> rejected cleanly
    const hammerWall = applyHammerBooster(state, 1, 2);
    expect(hammerWall.cleared).toBeNull();
    expect(hammerWall.nextState).toBe(state);
    expect(hammerWall.nextState.grid[1][2].blocked).toBe(true);

    // Bomb centered at (2, 2) spans walls (1,1..1,3; 2,1; 3,1) and filled presets (2,2; 2,3)
    const bombEdge = applyBombBooster(state, 2, 2);
    expect(bombEdge.clearedCells.map((c) => `${c.row},${c.col}`).sort()).toEqual(['2,2', '2,3']);
    expect(bombEdge.nextState.grid[2][2].filled).toBe(false);
    expect(bombEdge.nextState.grid[2][3].filled).toBe(false);
    for (const w of walls) {
      expect(bombEdge.nextState.grid[w.row][w.col].blocked).toBe(true);
      expect(bombEdge.nextState.grid[w.row][w.col].filled).toBe(false);
    }

    // Bomb centered in pure wall zone (0,0) -> no filled targets, returns unchanged state
    const bombPureWalls = applyBombBooster(state, 0, 0);
    expect(bombPureWalls.clearedCells).toEqual([]);
    expect(bombPureWalls.nextState).toBe(state);
  });

  it('isBoardCompletelyEmpty, computeBoardMetrics, computePlacementHeatmap, computeBoardFingerprint & findBestHintMove strictly handle carved walls', () => {
    const walls = build4x4ChamberWalls();

    // 1. isBoardCompletelyEmpty
    const emptyChamber = createGridFromPresets(8, [], walls);
    expect(isBoardCompletelyEmpty(emptyChamber)).toBe(true);

    const occupiedChamber = createGridFromPresets(
      8,
      [{ row: 2, col: 2, color: 'amber', gem: 'gold' }],
      walls,
    );
    expect(isBoardCompletelyEmpty(occupiedChamber)).toBe(false);

    const allWalls: Array<{ row: number; col: number }> = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) allWalls.push({ row: r, col: c });
    }
    const solidWallGrid = createGridFromPresets(8, [], allWalls);
    expect(isBoardCompletelyEmpty(solidWallGrid)).toBe(false);

    // 2. computeBoardMetrics excludes carved walls from totalCells/emptyCells and bounds largestOpenSquare
    const mEmpty = computeBoardMetrics(emptyChamber);
    expect(mEmpty.totalCells).toBe(16);
    expect(mEmpty.emptyCells).toBe(16);
    expect(mEmpty.occupancyRatio).toBe(0);
    expect(mEmpty.largestOpenSquare).toBe(4);
    expect(mEmpty.tension).toBe('safe');

    const mSolid = computeBoardMetrics(solidWallGrid);
    expect(mSolid).toEqual({
      emptyCells: 0,
      totalCells: 0,
      occupancyRatio: 1,
      largestOpenSquare: 0,
      tension: 'critical',
    });

    // 3. computePlacementHeatmap gives 0 to all carved walls and exact interior counts
    const hm = computePlacementHeatmap(emptyChamber, [makePiece('O4', 'o1')]);
    for (const w of walls) {
      expect(hm[w.row][w.col]).toBe(0);
    }
    expect(hm[2][2]).toBe(1); // top-left corner of 4×4 chamber covered by 1 2×2 placement
    expect(hm[3][3]).toBe(4); // interior cell covered by 4 2×2 placements

    // 4. computeBoardFingerprint changes when any cell flips between empty, filled, and blocked
    const gOpen = createEmptyGrid(8);
    const gOneWall = createGridFromPresets(8, [], [{ row: 0, col: 0 }]);
    const gOneFilled = createGridFromPresets(8, [{ row: 0, col: 0, color: 'obsidian' }]);
    const fpOpen = computeBoardFingerprint(gOpen);
    const fpWall = computeBoardFingerprint(gOneWall);
    const fpFilled = computeBoardFingerprint(gOneFilled);
    expect(new Set([fpOpen, fpWall, fpFilled]).size).toBe(3);

    // 5. findBestHintMove detects shortened row/col clears inside walled chamber & never touches walls
    const hintState = createInitialGameState({
      mode: 'endless',
      level: null,
      blockedCells: walls,
      endlessPresetCells: [
        { row: 2, col: 2, color: 'amber', gem: 'gold' },
        { row: 2, col: 3, color: 'emerald', gem: 'diamond' },
        { row: 2, col: 4, color: 'sapphire' },
      ],
      initialTray: [
        makePiece('DOT1', 'finisher'),
        makePiece('DOM2_H', 'no_clear_dom'),
        makePiece('O4', 'no_clear_sq'),
      ],
    });
    const best = findBestHintMove(hintState);
    expect(best).not.toBeNull();
    expect(best!.pieceUid).toBe('finisher');
    expect(best!.originRow).toBe(2);
    expect(best!.originCol).toBe(5);
    expect(best!.expectedLines).toBe(1);
    expect(best!.expectedGems).toBe(2);

    // When SQ3X3 is offered in the same chamber, findBestHintMove discovers the 3-column shortened triple clear at (3,2)!
    const tripleHintState = createInitialGameState({
      mode: 'endless',
      level: null,
      blockedCells: walls,
      endlessPresetCells: [
        { row: 2, col: 2, color: 'amber', gem: 'gold' },
        { row: 2, col: 3, color: 'emerald', gem: 'diamond' },
        { row: 2, col: 4, color: 'sapphire' },
      ],
      initialTray: [
        makePiece('DOT1', 'finisher'),
        makePiece('SQ3X3', 'triple_col_clear'),
        makePiece('O4', 'no_clear_sq'),
      ],
    });
    const bestTriple = findBestHintMove(tripleHintState);
    expect(bestTriple).not.toBeNull();
    expect(bestTriple!.pieceUid).toBe('triple_col_clear');
    expect(bestTriple!.originRow).toBe(3);
    expect(bestTriple!.originCol).toBe(2);
    expect(bestTriple!.expectedLines).toBe(3);
    expect(bestTriple!.expectedGems).toBe(2);

    // Unfittable large piece inside walled chamber -> findBestHintMove returns null
    const stuckState = createInitialGameState({
      mode: 'endless',
      level: null,
      blockedCells: walls,
      endlessPresetCells: [
        { row: 2, col: 2, color: 'amber' },
        { row: 4, col: 4, color: 'emerald' },
      ],
      initialTray: [
        makePiece('SQ3X3', 'too_big_1'),
        makePiece('SQ3X3', 'too_big_2'),
        makePiece('SQ3X3', 'too_big_3'),
      ],
    });
    expect(stuckState.status).toBe('defeat');
    expect(findBestHintMove(stuckState)).toBeNull();
  });
});

describe('Color Completion Goals (type: "color")', () => {
  function makeColorLevel(
    presets: PresetCellSpec[],
    goals: LevelConfig['goals'],
    boardSize = 6,
  ): LevelConfig {
    return {
      id: 901,
      chapterId: 'golden_courtyard',
      nameTr: 'Renk Testi',
      nameEn: 'Color Trial',
      subtitleTr: 'Renk hedefleri testi',
      subtitleEn: 'Color goals test',
      boardSize,
      presetCells: presets,
      goals,
      starThresholds: [200, 500, 900],
      gemSpawnWeights: {},
      colorSpawnWeights: { sapphire: 50, amber: 50 },
      gemSpawnChance: 0,
      tetrominoWeight: 0.8,
      allowGrandPieces: false,
      rewardGold: 150,
      difficulty: 'easy',
    };
  }

  it('tallies removed cells into collectedColors and advances matching color goals to Victory', () => {
    const level = makeColorLevel(
      [
        { row: 0, col: 0, color: 'sapphire' },
        { row: 0, col: 1, color: 'sapphire' },
        { row: 0, col: 2, color: 'sapphire' },
        { row: 0, col: 3, color: 'amber' },
        { row: 0, col: 4, color: 'amber' },
      ],
      [
        { id: 'c_sap', type: 'color', color: 'sapphire', target: 4 },
        { id: 'c_amb', type: 'color', color: 'amber', target: 2 },
      ],
    );

    const state = createInitialGameState({
      mode: 'level',
      level,
      initialTray: [
        makePiece('DOT1', 'sap_dot', { color: 'sapphire' }),
        makePiece('DOT1', 'd2', { color: 'amber' }),
        makePiece('DOT1', 'd3', { color: 'emerald' }),
      ],
    });
    expect(state.collectedColors?.sapphire).toBe(0);
    expect(state.collectedColors?.amber).toBe(0);

    // Placing sapphire DOT1 at (0,5) completes row 0 -> clears 4 sapphire + 2 amber -> instant Victory!
    const { nextState, result } = applyPlacement(
      state,
      'sap_dot',
      0,
      5,
      makeDummyRefill(),
      level.starThresholds,
      level.rewardGold,
    );

    expect(result.valid).toBe(true);
    expect(result.clearedRows).toEqual([0]);
    expect(nextState.collectedColors?.sapphire).toBe(4);
    expect(nextState.collectedColors?.amber).toBe(2);
    expect(nextState.goals[0].current).toBe(4);
    expect(nextState.goals[1].current).toBe(2);
    expect(nextState.status).toBe('victory');
    expect(nextState.starsEarned).toBeGreaterThanOrEqual(1);
    expect(nextState.goldEarnedThisRun).toBeGreaterThan(0);
  });

  it('does NOT count locked or 2-layer crystal-ice cells toward collectedColors until actually removed, while 1-layer frost counts immediately', () => {
    const level = makeColorLevel(
      [
        { row: 0, col: 0, color: 'sapphire', locked: true }, // stays filled on clear 1 -> NOT counted!
        { row: 0, col: 1, color: 'sapphire', iceLayers: 2 }, // melts 2->1, stays filled -> NOT counted!
        { row: 0, col: 2, color: 'sapphire', iceLayers: 1 }, // melts 1->0, REMOVED -> counted!
        { row: 0, col: 3, color: 'amber' }, // normal, REMOVED -> counted!
        { row: 0, col: 4, color: 'amber' }, // normal, REMOVED -> counted!
      ],
      [{ id: 'c_sap', type: 'color', color: 'sapphire', target: 5 }],
    );

    const state = createInitialGameState({
      mode: 'level',
      level,
      initialTray: [
        makePiece('DOT1', 'c1', { color: 'crimson' }),
        makePiece('I4_H', 'c2', { color: 'sapphire' }),
        makePiece('DOT1', 'c3', { color: 'amber' }),
      ],
    });

    // Clear 1: row 0 clears (0,2 sapphire frost), (0,3 amber), (0,4 amber), (0,5 crimson); (0,0) unlocks & (0,1) melts to ice=1
    const move1 = applyPlacement(state, 'c1', 0, 5, makeDummyRefill());
    expect(move1.result.locksBrokenCount).toBe(1);
    expect(move1.result.iceMeltedCount).toBe(2);
    expect(move1.nextState.grid[0][0].filled).toBe(true);
    expect(move1.nextState.grid[0][0].locked).toBe(false);
    expect(move1.nextState.grid[0][1].filled).toBe(true);
    expect(move1.nextState.grid[0][1].iceLayers).toBe(1);
    expect(move1.nextState.collectedColors?.sapphire).toBe(1); // ONLY the 1-layer frost cell!
    expect(move1.nextState.collectedColors?.amber).toBe(2);
    expect(move1.nextState.collectedColors?.crimson).toBe(1);
    expect(move1.nextState.goals[0].current).toBe(1);

    // Clear 2: place sapphire I4_H at (0,2..5) -> now (0,0) and (0,1) ARE removed (+2 sapphire + 4 placed sapphire = +6!)
    const move2 = applyPlacement(move1.nextState, 'c2', 0, 2, makeDummyRefill());
    expect(move2.result.clearedRows).toEqual([0]);
    expect(move2.nextState.grid[0][0].filled).toBe(false);
    expect(move2.nextState.grid[0][1].filled).toBe(false);
    expect(move2.nextState.collectedColors?.sapphire).toBe(7); // 1 + 6
    expect(move2.nextState.goals[0].current).toBe(7);
    expect(move2.nextState.status).toBe('victory');
  });

  it('undoLastMove and applyUndoBooster restore collectedColors and color goal progress accurately', () => {
    const level = makeColorLevel(
      [
        { row: 0, col: 0, color: 'crimson' },
        { row: 0, col: 1, color: 'crimson' },
        { row: 0, col: 2, color: 'emerald' },
        { row: 0, col: 3, color: 'emerald' },
        { row: 0, col: 4, color: 'crimson' },
      ],
      [
        { id: 'c_crim', type: 'color', color: 'crimson', target: 10 },
        { id: 'c_em', type: 'color', color: 'emerald', target: 10 },
      ],
    );

    const state = createInitialGameState({
      mode: 'level',
      level,
      initialTray: [
        makePiece('DOT1', 'u1', { color: 'crimson' }),
        makePiece('DOT1', 'u2', { color: 'emerald' }),
        makePiece('DOT1', 'u3', { color: 'amber' }),
      ],
    });

    const cleared = applyPlacement(state, 'u1', 0, 5, makeDummyRefill());
    expect(cleared.nextState.collectedColors?.crimson).toBe(4);
    expect(cleared.nextState.collectedColors?.emerald).toBe(2);
    expect(cleared.nextState.goals[0].current).toBe(4);
    expect(cleared.nextState.goals[1].current).toBe(2);

    const undone = undoLastMove(cleared.nextState);
    expect(undone.undone).toBe(true);
    expect(undone.nextState.collectedColors?.crimson).toBe(0);
    expect(undone.nextState.collectedColors?.emerald).toBe(0);
    expect(undone.nextState.goals[0].current).toBe(0);
    expect(undone.nextState.goals[1].current).toBe(0);

    // Repeat via applyUndoBooster wrapper
    const clearedAgain = applyPlacement(undone.nextState, 'u1', 0, 5, makeDummyRefill());
    const boosterUndone = applyUndoBooster(clearedAgain.nextState);
    expect(boosterUndone.undone).toBe(true);
    expect(boosterUndone.nextState.collectedColors?.crimson).toBe(0);
    expect(boosterUndone.nextState.goals[0].current).toBe(0);
  });

  it('Hammer and Bomb boosters increment collectedColors and can trigger a color-goal Victory', () => {
    // 1. Hammer booster completes a 1-tile amethyst goal
    const hammerLevel = makeColorLevel(
      [{ row: 2, col: 2, color: 'amethyst', locked: true }],
      [{ id: 'c_am', type: 'color', color: 'amethyst', target: 1 }],
    );
    const hState = createInitialGameState({
      mode: 'level',
      level: hammerLevel,
      initialTray: [makePiece('DOT1', 'h1'), makePiece('DOT1', 'h2'), makePiece('DOT1', 'h3')],
    });
    const hRes = applyHammerBooster(
      hState,
      2,
      2,
      hammerLevel.starThresholds,
      hammerLevel.rewardGold,
    );
    expect(hRes.cleared?.color).toBe('amethyst');
    expect(hRes.nextState.collectedColors?.amethyst).toBe(1);
    expect(hRes.nextState.goals[0].current).toBe(1);
    expect(hRes.nextState.status).toBe('victory');

    // 2. Bomb booster blasts a 3×3 cluster of 4 cyan cells to complete a cyan goal
    const bombLevel = makeColorLevel(
      [
        { row: 1, col: 1, color: 'cyan' },
        { row: 1, col: 2, color: 'cyan' },
        { row: 2, col: 1, color: 'cyan' },
        { row: 2, col: 2, color: 'cyan' },
        { row: 2, col: 3, color: 'obsidian' },
      ],
      [{ id: 'c_cy', type: 'color', color: 'cyan', target: 4 }],
    );
    const bState = createInitialGameState({
      mode: 'level',
      level: bombLevel,
      initialTray: [makePiece('DOT1', 'b1'), makePiece('DOT1', 'b2'), makePiece('DOT1', 'b3')],
    });
    const bRes = applyBombBooster(
      bState,
      2,
      2,
      bombLevel.starThresholds,
      bombLevel.rewardGold,
    );
    expect(bRes.clearedCells).toHaveLength(5);
    expect(bRes.nextState.collectedColors?.cyan).toBe(4);
    expect(bRes.nextState.collectedColors?.obsidian).toBe(1);
    expect(bRes.nextState.goals[0].current).toBe(4);
    expect(bRes.nextState.status).toBe('victory');
  });

  it('findBestHintMove prioritizes clearing rows/cols containing target-color cells on a color-goal level', () => {
    // Symmetric board: Row 0 has 5 target 'sapphire' cells (missing col 5); Row 5 has 5 non-target 'obsidian' cells (missing col 5)
    const presets: PresetCellSpec[] = [];
    for (let c = 0; c < 5; c++) {
      presets.push({ row: 0, col: c, color: 'sapphire' });
      presets.push({ row: 5, col: c, color: 'obsidian' });
    }
    const level = makeColorLevel(presets, [
      { id: 'c_sap', type: 'color', color: 'sapphire', target: 10 },
    ]);

    const state = createInitialGameState({
      mode: 'level',
      level,
      initialTray: [
        makePiece('DOT1', 'pick_me', { color: 'amber' }),
        makePiece('O4', 'other1', { color: 'obsidian' }),
        makePiece('O4', 'other2', { color: 'obsidian' }),
      ],
    });

    const best = findBestHintMove(state);
    expect(best).not.toBeNull();
    expect(best!.pieceUid).toBe('pick_me');
    // Strictly prefers Row 0 (5 sapphire target cells) over identically-scored Row 5 (5 obsidian non-target cells)!
    expect(best!.originRow).toBe(0);
    expect(best!.originCol).toBe(5);
    expect(best!.expectedLines).toBe(1);
  });
});
