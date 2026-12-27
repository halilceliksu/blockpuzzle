import { describe, expect, it } from 'vitest';
import {
  getEndlessStarterPresets,
  getLevelById,
  getSubgridStarterPresets,
} from '../data/levels';
import {
  applyPlacement,
  canPieceFitAnywhere,
  createGridFromPresets,
  createInitialGameState,
  findBestHintMove,
  hasAnyValidMove,
  stepRoamingCuteBombs,
  type RefillTrayFn,
} from '../engine/boardEngine';
import {
  createSeededRng,
  createStarterTrayFromSpecs,
  getSpawnOptionsForMode,
  spawnTrayPieces,
} from '../engine/pieceSpawner';
import type { GameMode, GameState, LevelConfig } from '../types/game';

interface SimulatedRunStats {
  status: GameState['status'];
  moves: number;
  score: number;
  starsEarned: number;
  linesCleared: number;
  maxStreak: number;
  maxMultiClear: number;
  totalGems: number;
  totalColors: number;
  subgridClears: number;
  feverActivations: number;
}

function assertStateInvariants(
  state: GameState,
  expectedBlockedCells?: Array<{ row: number; col: number }>,
): void {
  expect(state.grid).toHaveLength(state.boardSize);
  expect(state.tray).toHaveLength(3);
  expect(Number.isFinite(state.score)).toBe(true);
  expect(state.score).toBeGreaterThanOrEqual(0);
  expect(state.moves).toBeGreaterThanOrEqual(0);

  if (expectedBlockedCells) {
    for (const wall of expectedBlockedCells) {
      expect(state.grid[wall.row][wall.col].blocked).toBe(true);
      expect(state.grid[wall.row][wall.col].filled).toBe(false);
    }
  }

  for (const piece of state.tray) {
    const expectedCanFit = piece.placed
      ? false
      : canPieceFitAnywhere(state.grid, piece);
    expect(piece.canFit).toBe(expectedCanFit);
  }

  if (state.status === 'defeat') {
    expect(hasAnyValidMove(state.grid, state.tray)).toBe(false);
  }

  if (state.status === 'victory') {
    expect(state.starsEarned).toBeGreaterThanOrEqual(1);
    expect(state.starsEarned).toBeLessThanOrEqual(3);
    for (const goal of state.goals) {
      if (goal.type === 'score') {
        expect(state.score).toBeGreaterThanOrEqual(goal.target);
      } else {
        expect(goal.current).toBeGreaterThanOrEqual(goal.target);
      }
    }
  }
}

function simulateSmartBotGame(params: {
  mode: GameMode;
  level: LevelConfig | null;
  seedKey: string;
  constellationIndex?: number;
  maxMoves: number;
}): SimulatedRunStats {
  const { mode, level, seedKey, constellationIndex = 0, maxMoves } = params;
  const rng = createSeededRng(seedKey);

  const boardSize = level ? level.boardSize : mode === 'subgrid' ? 9 : 8;
  const presets = level
    ? level.presetCells
    : mode === 'subgrid'
      ? getSubgridStarterPresets(constellationIndex)
      : getEndlessStarterPresets(constellationIndex);

  let liveScore = 0;
  let liveStreak = 0;

  const refillTray: RefillTrayFn = (grid, goals, dealIndex) => {
    const opts = getSpawnOptionsForMode({
      mode,
      dealIndex,
      score: liveScore,
      streak: liveStreak,
      level,
      goals,
    });
    return spawnTrayPieces(grid, { ...opts, rng });
  };

  const blockedCells = level?.blockedCells;
  const initGrid = createGridFromPresets(boardSize, presets, blockedCells);
  const initGoals = level
    ? level.goals.map((g) => ({ ...g, current: 0 }))
    : [];
  const initialTray =
    level?.starterTray && level.starterTray.length > 0
      ? createStarterTrayFromSpecs(initGrid, level.starterTray, 0)
      : refillTray(initGrid, initGoals, 0);

  let state = createInitialGameState({
    mode,
    level,
    boardSize,
    blockedCells,
    enableSubgridClear: mode === 'subgrid' ? true : level?.enableSubgridClear,
    endlessPresetCells: level ? undefined : presets,
    initialTray,
  });

  let maxMultiClear = 0;

  for (let step = 0; step < maxMoves && state.status === 'playing'; step++) {
    const hint = findBestHintMove(state);
    if (!hint) {
      break;
    }

    const { nextState, result } = applyPlacement(
      state,
      hint.pieceUid,
      hint.originRow,
      hint.originCol,
      refillTray,
      level?.starThresholds,
      level?.rewardGold,
    );

    expect(result.valid).toBe(true);
    maxMultiClear = Math.max(maxMultiClear, result.linesCleared);
    liveScore = nextState.score;
    liveStreak = nextState.streak;
    state = nextState;

    // Simulate real-time 5-second roaming cute bomb hop every ~2 moves
    if (state.status === 'playing' && step % 2 === 1) {
      state = stepRoamingCuteBombs(state, { rng }).nextState;
    }
  }

  assertStateInvariants(state, blockedCells);

  const totalGems = Object.values(state.collectedGems).reduce(
    (sum, count) => sum + count,
    0,
  );
  const totalColors = Object.values(state.collectedColors ?? {}).reduce(
    (sum, count) => sum + count,
    0,
  );

  return {
    status: state.status,
    moves: state.moves,
    score: state.score,
    starsEarned: state.starsEarned,
    linesCleared: state.totalLinesCleared,
    maxStreak: state.maxStreak,
    maxMultiClear,
    totalGems,
    totalColors,
    subgridClears: state.subgridClearsThisRun ?? 0,
    feverActivations: state.feverActivationsThisRun ?? 0,
  };
}

describe('500-Game Monte Carlo Balance & Stability Simulation', () => {
  it('completes 500 deterministic smart-bot games across Level 1, Level 10, Level 20, 9×9 Subgrid & Endless with zero errors and balanced win/combo telemetry', () => {
    const startTime = performance.now();

    const level1 = getLevelById(1)!;
    const level10 = getLevelById(10)!;
    const level20 = getLevelById(20)!;

    // 1. Level 1 — 100 runs (breezy Şirin Ev opener: >= 98% win rate, ~10-16 move easy flow, zero early lockouts!)
    let l1Wins = 0;
    let l1TotalMoves = 0;
    for (let i = 0; i < 100; i++) {
      const run = simulateSmartBotGame({
        mode: 'level',
        level: level1,
        seedKey: `mc-l1-${i}`,
        maxMoves: 45,
      });
      if (run.status === 'victory') l1Wins += 1;
      l1TotalMoves += run.moves;
      expect(run.moves).toBeGreaterThanOrEqual(5);
    }
    const l1AvgMoves = l1TotalMoves / 100;
    expect(l1Wins).toBeGreaterThanOrEqual(98);
    expect(l1AvgMoves).toBeGreaterThanOrEqual(8);
    expect(l1AvgMoves).toBeLessThanOrEqual(18);

    // 2. Level 10 — 100 runs (Easy 8×8 Pure-Color Jade Terraces: zero fruits, >= 95% win rate around ~12-16 moves!)
    let l10Wins = 0;
    let l10TotalGems = 0;
    let l10TotalColors = 0;
    let l10TotalLines = 0;
    for (let i = 0; i < 100; i++) {
      const run = simulateSmartBotGame({
        mode: 'level',
        level: level10,
        seedKey: `mc-l10-${i}`,
        maxMoves: 45,
      });
      if (run.status === 'victory') l10Wins += 1;
      l10TotalGems += run.totalGems;
      l10TotalColors += run.totalColors;
      l10TotalLines += run.linesCleared;
      expect(['victory', 'defeat', 'playing']).toContain(run.status);
    }
    expect(l10Wins).toBeGreaterThanOrEqual(95);
    expect(l10TotalGems).toBe(0);
    expect(l10TotalColors).toBeGreaterThan(2500);
    expect(l10TotalLines).toBeGreaterThan(280);

    // 3. Level 20 — 100 runs (Easy Şirin Ev Glacial Bridge: >= 95% win rate, breezy ~12-18 move pacing!)
    let l20Wins = 0;
    let l20TotalGems = 0;
    let l20TotalLines = 0;
    let l20MaxScore = 0;
    for (let i = 0; i < 100; i++) {
      const run = simulateSmartBotGame({
        mode: 'level',
        level: level20,
        seedKey: `mc-l20-${i}`,
        maxMoves: 45,
      });
      if (run.status === 'victory') l20Wins += 1;
      l20TotalGems += run.totalGems;
      l20TotalLines += run.linesCleared;
      l20MaxScore = Math.max(l20MaxScore, run.score);
      expect(['victory', 'defeat', 'playing']).toContain(run.status);
    }
    expect(l20Wins).toBeGreaterThanOrEqual(95);
    expect(l20TotalGems).toBeGreaterThan(1500);
    expect(l20TotalLines).toBeGreaterThan(400);
    expect(l20MaxScore).toBeGreaterThan(1200);

    // 4. 9×9 Royal Blockudoku Subgrid — 100 runs
    let subgridClearsTotal = 0;
    let subgridMultiClearRuns = 0;
    let subgridGemsTotal = 0;
    for (let i = 0; i < 100; i++) {
      const run = simulateSmartBotGame({
        mode: 'subgrid',
        level: null,
        seedKey: `mc-subgrid-${i}`,
        constellationIndex: i % 3,
        maxMoves: 30,
      });
      subgridClearsTotal += run.subgridClears;
      if (run.maxMultiClear >= 2) subgridMultiClearRuns += 1;
      subgridGemsTotal += run.totalGems;
      expect(run.score).toBeGreaterThan(0);
    }
    expect(subgridClearsTotal).toBeGreaterThan(50);
    expect(subgridMultiClearRuns).toBeGreaterThan(20);
    expect(subgridGemsTotal).toBeGreaterThan(300);

    // 5. Classic Endless — 100 runs
    let endlessMultiClearRuns = 0;
    let endlessGemsTotal = 0;
    let endlessLinesTotal = 0;
    let endlessMaxStreak = 0;
    for (let i = 0; i < 100; i++) {
      const run = simulateSmartBotGame({
        mode: 'endless',
        level: null,
        seedKey: `mc-endless-${i}`,
        constellationIndex: i % 6,
        maxMoves: 30,
      });
      if (run.maxMultiClear >= 2) endlessMultiClearRuns += 1;
      endlessGemsTotal += run.totalGems;
      endlessLinesTotal += run.linesCleared;
      endlessMaxStreak = Math.max(endlessMaxStreak, run.maxStreak);
      expect(run.score).toBeGreaterThan(0);
    }
    expect(endlessMultiClearRuns).toBeGreaterThan(25);
    expect(endlessGemsTotal).toBeGreaterThan(400);
    expect(endlessLinesTotal).toBeGreaterThan(300);
    expect(endlessMaxStreak).toBeGreaterThanOrEqual(2);

    const elapsedMs = performance.now() - startTime;
    // Ensure headless 500-game suite remains snappy
    expect(elapsedMs).toBeLessThan(10000);
  }, 15000);
});
