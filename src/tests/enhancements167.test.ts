import { describe, expect, it } from 'vitest';
import { getLevelById } from '../data/levels';
import {
  ADVENTURE_WORLDS,
  ARCHITECTURAL_BLUEPRINTS,
  type WorldArchetypeId,
} from '../data/worldCatalog';
import {
  computeDioramaAnchors,
  getWorldDioramaType,
  isDioramaLitWindowMaterial,
  type WorldDioramaType,
} from '../data/worldDiorama';
import {
  applyPlacement,
  computeBoardFingerprint,
  createEmptyGrid,
  createInitialGameState,
  previewPlacement,
} from '../engine/boardEngine';
import {
  createSeededRng,
  createTrayPieceFromTemplate,
  getSpawnOptionsForMode,
  resolveFlowDdaMode,
  spawnTrayPiecesWithMeta,
} from '../engine/pieceSpawner';
import { getPieceTemplate } from '../engine/pieceLibrary';
import {
  createDefaultProfile,
  recordLevelVictory,
  recordRunEnded,
} from '../store/storage';
import type { BoardGrid, PresetCellSpec, TrayPiece } from '../types/game';

function fillCells(
  grid: BoardGrid,
  coords: Array<{ r: number; c: number; gem?: 'ruby' | 'emerald'; dewShell?: boolean }>
): void {
  for (const item of coords) {
    grid[item.r][item.c] = {
      filled: true,
      color: 'sapphire',
      gem: item.gem ?? null,
      iceLayers: 0,
      locked: false,
      ...(item.dewShell ? { dewShell: true } : {}),
      originPreset: true,
    };
  }
}

describe('Feature #1 — Two-Stage Morning Dew / Sugar-Glass Fruit Shell', () => {
  it('cracks dew shell & wakes sleeping fruit on 1st clear, then harvests fruit on 2nd clear', () => {
    const presets: PresetCellSpec[] = [];
    for (let c = 0; c < 7; c++) {
      presets.push({
        row: 0,
        col: c,
        color: 'sapphire',
        ...(c === 3 ? { gem: 'ruby', dewShell: true } : {}),
      });
    }

    const dotPiece1: TrayPiece = createTrayPieceFromTemplate(
      getPieceTemplate('DOT1'),
      'dot-1',
      { color: 'amber', canFit: true }
    );
    const dotPiece2: TrayPiece = createTrayPieceFromTemplate(
      getPieceTemplate('DOT1'),
      'dot-2',
      { color: 'emerald', canFit: true }
    );

    const testLevel = {
      ...getLevelById(31)!,
      boardSize: 8,
      presetCells: presets,
      goals: [{ id: 'g-ruby', type: 'gem' as const, gem: 'ruby' as const, target: 1 }],
    };

    const state = createInitialGameState({
      mode: 'level',
      level: testLevel,
      initialTray: [dotPiece1, dotPiece2],
    });

    // Clear preview must NOT mark the dew-shelled fruit as collected on the 1st pass
    const preview1 = previewPlacement(state.grid, dotPiece1, 0, 7);
    expect(preview1.valid).toBe(true);
    expect(preview1.willClearRows).toEqual([0]);
    expect(preview1.willCollectGems).toHaveLength(0);

    // Fingerprint differentiates dewShell: true vs dewShell: false
    const fpBefore = computeBoardFingerprint(state.grid);

    // 1st clear: cracks the sugar-glass dome and wakes up the fruit (does not harvest yet!)
    const step1 = applyPlacement(state, 'dot-1', 0, 7, () => [dotPiece2]);
    expect(step1.result.valid).toBe(true);
    expect(step1.result.linesCleared).toBe(1);
    expect(step1.result.dewShellsCrackedCount).toBe(1);
    expect(step1.result.collectedGems).toHaveLength(0);
    expect(
      step1.result.clearedCells.some(
        (c) => c.row === 0 && c.col === 3 && c.dewShellCracked === true
      )
    ).toBe(true);

    // The woken fruit remains filled at (0, 3) with dewShell === false
    const wokenCell = step1.nextState.grid[0][3];
    expect(wokenCell.filled).toBe(true);
    expect(wokenCell.gem).toBe('ruby');
    expect(wokenCell.dewShell).toBe(false);
    expect(step1.nextState.goals[0].current).toBe(0);
    expect(computeBoardFingerprint(step1.nextState.grid)).not.toBe(fpBefore);

    // Refill the other 6 cells of row 0 to trigger the 2nd clear
    const nextGrid = step1.nextState.grid.map((row) => row.map((cell) => ({ ...cell })));
    for (let c = 0; c < 7; c++) {
      if (c === 3) continue;
      nextGrid[0][c] = {
        filled: true,
        color: 'amber',
        gem: null,
        iceLayers: 0,
        locked: false,
        originPreset: false,
      };
    }
    const stateBeforeSecondClear = { ...step1.nextState, grid: nextGrid };

    // Now preview marks the woken fruit as ready to harvest!
    const preview2 = previewPlacement(stateBeforeSecondClear.grid, dotPiece2, 0, 7);
    expect(preview2.willCollectGems).toEqual([{ row: 0, col: 3, gem: 'ruby' }]);

    // 2nd clear: harvests the woken fruit cleanly and completes the goal!
    const step2 = applyPlacement(stateBeforeSecondClear, 'dot-2', 0, 7, () => [dotPiece2]);
    expect(step2.result.valid).toBe(true);
    expect(step2.result.collectedGems).toHaveLength(1);
    expect(step2.result.collectedGems[0].gem).toBe('ruby');
    expect(step2.nextState.grid[0][3].filled).toBe(false);
    expect(step2.nextState.goals[0].current).toBe(1);
    expect(step2.nextState.status).toBe('victory');
  });

  it('keeps World 1 (Şirin Ev) dew-shell-free and adds 2–3 clean dew shells on World 2+ fruit levels', () => {
    // World 1 (Levels 1..30) stays breezy with zero dew shells
    for (let id = 1; id <= 30; id++) {
      const lvl = getLevelById(id)!;
      const dewCount = lvl.presetCells.filter((c) => c.dewShell).length;
      expect(dewCount).toBe(0);
    }

    // World 2+ fruit levels (e.g. L31..L120) include dew-shelled fruits that never stack on locks/ice
    let levelsWithDew = 0;
    for (let id = 31; id <= 120; id++) {
      const lvl = getLevelById(id)!;
      const dewCells = lvl.presetCells.filter((c) => c.dewShell);
      if (dewCells.length > 0) {
        levelsWithDew += 1;
        expect(dewCells.length).toBeGreaterThanOrEqual(1);
        expect(dewCells.length).toBeLessThanOrEqual(3);
        for (const c of dewCells) {
          expect(c.gem).toBeTruthy();
          expect(Boolean(c.locked)).toBe(false);
          expect(c.iceLayers ?? 0).toBe(0);
          expect(c.special).toBeUndefined();
        }
      }
    }
    expect(levelsWithDew).toBeGreaterThanOrEqual(35);
  });
});

describe('Feature #6 — Completed World Diorama Awakening (All 500 Worlds)', () => {
  const VALID_TYPES = new Set<WorldDioramaType>([
    'hearth_home',
    'beacon_beam',
    'flowing_water',
    'royal_banners',
    'city_lanterns',
  ]);

  it('maps every architectural blueprint and all 500 worlds to a valid diorama with normalized anchors', () => {
    const archetypes = Object.keys(ARCHITECTURAL_BLUEPRINTS) as WorldArchetypeId[];
    expect(archetypes.length).toBeGreaterThanOrEqual(24);

    for (const arch of archetypes) {
      const dioramaType = getWorldDioramaType(arch);
      expect(VALID_TYPES.has(dioramaType)).toBe(true);
      const anchors = computeDioramaAnchors(ARCHITECTURAL_BLUEPRINTS[arch]);
      expect(anchors.topAnchorXPercent).toBeGreaterThanOrEqual(0);
      expect(anchors.topAnchorXPercent).toBeLessThanOrEqual(100);
      expect(anchors.topAnchorYPercent).toBeGreaterThanOrEqual(0);
      expect(anchors.topAnchorYPercent).toBeLessThanOrEqual(100);
      expect(anchors.secondaryAnchorXPercent).toBeGreaterThanOrEqual(0);
      expect(anchors.secondaryAnchorXPercent).toBeLessThanOrEqual(100);
    }

    expect(ADVENTURE_WORLDS).toHaveLength(500);
    for (const world of ADVENTURE_WORLDS) {
      expect(VALID_TYPES.has(getWorldDioramaType(world.archetype))).toBe(true);
    }

    // Flagship structural identities
    expect(getWorldDioramaType('house')).toBe('hearth_home');
    expect(getWorldDioramaType('lighthouse')).toBe('beacon_beam');
    expect(getWorldDioramaType('bridge')).toBe('flowing_water');
    expect(getWorldDioramaType('castle')).toBe('royal_banners');
    expect(getWorldDioramaType('skyscraper')).toBe('city_lanterns');

    // Warm lit window classification
    expect(isDioramaLitWindowMaterial('window')).toBe(true);
    expect(isDioramaLitWindowMaterial('lantern')).toBe(true);
    expect(isDioramaLitWindowMaterial('stone')).toBe(false);
    expect(isDioramaLitWindowMaterial('roof')).toBe(false);
  });
});

describe('Feature #7 — Silent DDA Flow Engine (Rescue & Combo Catalysts)', () => {
  it('resolves rescue, combo, and neutral flow states accurately', () => {
    expect(
      resolveFlowDdaMode({
        consecutiveFails: 2,
        occupancyRatio: 0.35,
        streak: 0,
        dealIndex: 0,
        enabled: true,
      })
    ).toBe('rescue');

    expect(
      resolveFlowDdaMode({
        consecutiveFails: 0,
        movesWithoutClear: 2,
        occupancyRatio: 0.6,
        streak: 0,
        dealIndex: 3,
        enabled: true,
      })
    ).toBe('rescue');

    expect(
      resolveFlowDdaMode({
        consecutiveFails: 0,
        movesWithoutClear: 0,
        occupancyRatio: 0.36,
        streak: 2,
        dealIndex: 2,
        enabled: true,
      })
    ).toBe('combo');

    // Disabled (e.g. seeded Daily Challenge) always remains neutral
    expect(
      resolveFlowDdaMode({
        consecutiveFails: 5,
        occupancyRatio: 0.7,
        streak: 4,
        dealIndex: 3,
        enabled: false,
      })
    ).toBe('neutral');
  });

  it('silently deals a precision-fit line-clearing savior when consecutiveFails >= 2', () => {
    const grid = createEmptyGrid(8);
    // Row 0 needs a 2-cell horizontal gap at (0, 6)-(0, 7) to clear!
    const fillCoords: Array<{ r: number; c: number }> = [];
    for (let c = 0; c < 6; c++) fillCoords.push({ r: 0, c });
    // Add moderate scattered occupancy (~40%) so board is non-trivial
    for (let r = 2; r < 6; r++) {
      for (let c = 0; c < 5; c++) {
        if ((r + c) % 2 === 0) fillCoords.push({ r, c });
      }
    }
    fillCells(grid, fillCoords);

    const deal = spawnTrayPiecesWithMeta(grid, {
      dealIndex: 4,
      consecutiveFails: 2,
      enableSilentFlowDda: true,
      maxDealDifficulty: 9,
      rng: createSeededRng('dda-rescue-test'),
    });

    expect(deal.flowDdaMode).toBe('rescue');
    expect(deal.isRescueDeal).toBe(true);
    expect(deal.pieces).toHaveLength(3);
    expect(deal.pieces.filter((p) => p.canFit).length).toBeGreaterThanOrEqual(2);
    // At least one piece should be able to fit cleanly into the (0,6)-(0,7) row-0 gap or clear a line
    const hasLineClearer = deal.pieces.some((p) => {
      for (let r = 0; r <= 8 - p.height; r++) {
        for (let c = 0; c <= 8 - p.width; c++) {
          const prev = previewPlacement(grid, p, r, c);
          if (prev.valid && (prev.willClearRows.length > 0 || prev.willClearCols.length > 0)) {
            return true;
          }
        }
      }
      return false;
    });
    expect(hasLineClearer).toBe(true);
  });

  it('silently elevates combo-catalyst shapes (L/J/T/2x2) when cruising smoothly', () => {
    const grid = createEmptyGrid(8);
    // Setup a clean cross-clear opportunity for a 2x2 O4 or L/T piece around (0..1, 6..7)
    const coords: Array<{ r: number; c: number }> = [];
    for (let c = 0; c < 6; c++) {
      coords.push({ r: 0, c });
      coords.push({ r: 1, c });
    }
    fillCells(grid, coords);

    const catalystSet = new Set([
      'L4_U', 'L4_D', 'L4_L', 'L4_R',
      'J4_U', 'J4_D', 'J4_L', 'J4_R',
      'T4_U', 'T4_D', 'T4_L', 'T4_R',
      'O4',
    ]);

    const deal = spawnTrayPiecesWithMeta(grid, {
      dealIndex: 3,
      streak: 2,
      consecutiveFails: 0,
      movesWithoutClear: 0,
      enableSilentFlowDda: true,
      maxDealDifficulty: 9,
      rng: createSeededRng('dda-combo-test'),
    });

    expect(deal.flowDdaMode).toBe('combo');
    expect(deal.pieces.some((p) => catalystSet.has(p.shapeId))).toBe(true);
  });

  it('persists consecutiveFails across defeats and resets to 0 on victory while keeping Daily neutral', () => {
    let profile = createDefaultProfile();
    const emptyGems = { diamond: 0, gold: 0, ruby: 0, emerald: 0, sapphire: 0 };

    profile = recordRunEnded(profile, {
      mode: 'level',
      levelId: 35,
      score: 120,
      collectedGems: emptyGems,
      linesCleared: 1,
      blocksPlaced: 6,
      maxStreak: 1,
      maxMultiClear: 1,
    }).nextProfile;
    expect(profile.levels[35]?.consecutiveFails).toBe(1);

    profile = recordRunEnded(profile, {
      mode: 'level',
      levelId: 35,
      score: 180,
      collectedGems: emptyGems,
      linesCleared: 2,
      blocksPlaced: 8,
      maxStreak: 1,
      maxMultiClear: 1,
    }).nextProfile;
    expect(profile.levels[35]?.consecutiveFails).toBe(2);

    // Victory resets consecutiveFails cleanly back to 0
    profile = recordLevelVictory(profile, {
      levelId: 35,
      score: 640,
      stars: 3,
      goldEarned: 120,
      collectedGems: emptyGems,
      linesCleared: 8,
      blocksPlaced: 22,
      maxStreak: 3,
      maxMultiClear: 2,
    }).nextProfile;
    expect(profile.levels[35]?.consecutiveFails ?? 0).toBe(0);

    // Daily Challenge keeps silent DDA disabled for strict global determinism
    const dailyOpts = getSpawnOptionsForMode({
      mode: 'daily',
      dealIndex: 2,
      dailyDateKey: '2026-12-28',
      consecutiveFails: 4,
    });
    expect(dailyOpts.enableSilentFlowDda).toBe(false);
  });
});
