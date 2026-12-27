import { describe, expect, it } from 'vitest';
import { getLevelById } from '../data/levels';
import {
  canPieceFitAnywhere,
  createEmptyGrid,
  createGridFromPresets,
} from '../engine/boardEngine';
import {
  ALL_GEMS,
  ALL_SPECIAL_TILES,
  pickContrastingBlockColor,
} from '../engine/gemCatalog';
import {
  canPieceMeaningfullyRotate,
  EXPERT_TEMPLATES,
  getPieceLocalizedName,
  GRAND_TEMPLATES,
  MINI_TEMPLATES,
  PIECE_BY_ID,
  PIECE_LIBRARY,
  TETROMINO_TEMPLATES,
} from '../engine/pieceLibrary';
import {
  canTemplateFitOnGrid,
  computeDealDifficulty,
  countPlayableBoardStats,
  createSeededRng as createStringSeededRng,
  createStarterTrayFromSpecs,
  createTrayPieceFromTemplate,
  getSpawnOptionsForMode,
  pickGemForBlock,
  spawnTrayPieces,
  spawnTrayPiecesWithMeta,
} from '../engine/pieceSpawner';
import type {
  GemType,
  LevelGoal,
  PieceShapeId,
  PresetCellSpec,
  SpecialTileType,
} from '../types/game';

/**
 * Deterministic Mulberry32 PRNG for reproducible test statistics.
 */
function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('Piece Library (37 Shapes) & 3-Piece Deal Distribution', () => {
  it('defines all 37 shapes across Tetromino (19), Mini (9), Grand (4), and Expert (5) pools with valid difficulty ratings', () => {
    expect(PIECE_LIBRARY).toHaveLength(37);
    expect(TETROMINO_TEMPLATES).toHaveLength(19);
    expect(MINI_TEMPLATES).toHaveLength(9);
    expect(GRAND_TEMPLATES).toHaveLength(4);
    expect(EXPERT_TEMPLATES).toHaveLength(5);
    expect(EXPERT_TEMPLATES.map((t) => t.shapeId).sort()).toEqual([
      'DIAG2',
      'L5',
      'T5',
      'U5',
      'Z5',
    ]);

    for (const template of PIECE_LIBRARY) {
      expect(template.cells.length).toBeGreaterThanOrEqual(1);
      expect(template.weight).toBeGreaterThan(0);
      expect(template.difficultyRating).toBeGreaterThanOrEqual(1);
      expect(template.difficultyRating).toBeLessThanOrEqual(5);
      expect(template.name.trim().length).toBeGreaterThan(0);
      expect(template.nameTr?.trim().length).toBeGreaterThan(0);

      const minDr = Math.min(...template.cells.map((c) => c.dr));
      const maxDr = Math.max(...template.cells.map((c) => c.dr));
      const minDc = Math.min(...template.cells.map((c) => c.dc));
      const maxDc = Math.max(...template.cells.map((c) => c.dc));
      expect(minDr).toBe(0);
      expect(minDc).toBe(0);
      expect(template.height).toBe(maxDr + 1);
      expect(template.width).toBe(maxDc + 1);
    }
  });

  it('always deals exactly 3 unplaced pieces with unique uids, deterministic string-seed repeatability, and accurate canFit flags', () => {
    const grid = createEmptyGrid(8);
    const rng = createSeededRng(202601);

    for (let dealIndex = 0; dealIndex < 50; dealIndex++) {
      const tray = spawnTrayPieces(grid, {
        dealIndex,
        allowGrandPieces: dealIndex % 2 === 0,
        allowExpertPieces: dealIndex % 3 === 0,
        rng,
      });

      expect(tray).toHaveLength(3);
      const uids = new Set(tray.map((p) => p.uid));
      expect(uids.size).toBe(3);

      for (const piece of tray) {
        expect(piece.placed).toBe(false);
        expect(piece.cells.length).toBeGreaterThanOrEqual(1);
        expect(piece.width).toBeGreaterThanOrEqual(1);
        expect(piece.height).toBeGreaterThanOrEqual(1);
        expect(piece.canFit).toBe(canPieceFitAnywhere(grid, piece));
      }

      const uniqueShapes = new Set(tray.map((p) => p.shapeId));
      expect(uniqueShapes.size).toBeGreaterThanOrEqual(2);

      const grandCount = tray.filter((p) => p.category === 'grand').length;
      expect(grandCount).toBeLessThanOrEqual(1);
    }

    const dailyA = spawnTrayPieces(grid, {
      dealIndex: 0,
      specialSpawnChance: 0.15,
      rng: createStringSeededRng('2026-12-24-0'),
    });
    const dailyB = spawnTrayPieces(grid, {
      dealIndex: 0,
      specialSpawnChance: 0.15,
      rng: createStringSeededRng('2026-12-24-0'),
    });
    expect(dailyA).toEqual(dailyB);
  });

  it('dominates deals with classic Tetris tetrominoes (~65-85% over 300 seeded deals) covering all 7 families', () => {
    const grid = createEmptyGrid(8);
    const rng = createSeededRng(424242);
    const totalDeals = 300;
    let totalPieces = 0;
    let tetrominoCount = 0;
    let grandCount = 0;
    const seenShapeIds = new Set<string>();

    for (let dealIndex = 0; dealIndex < totalDeals; dealIndex++) {
      const tray = spawnTrayPieces(grid, {
        dealIndex,
        tetrominoWeight: 0.72,
        allowGrandPieces: false,
        allowExpertPieces: false,
        rng,
      });

      for (const piece of tray) {
        totalPieces += 1;
        seenShapeIds.add(piece.shapeId);
        if (piece.category === 'tetromino') {
          tetrominoCount += 1;
        } else if (piece.category === 'grand') {
          grandCount += 1;
        }
      }
    }

    expect(totalPieces).toBe(totalDeals * 3);
    expect(grandCount).toBe(0);

    const tetrominoRatio = tetrominoCount / totalPieces;
    expect(tetrominoRatio).toBeGreaterThanOrEqual(0.65);
    expect(tetrominoRatio).toBeLessThanOrEqual(0.85);

    const families = ['I4_', 'O4', 'T4_', 'S4_', 'Z4_', 'J4_', 'L4_'];
    for (const prefix of families) {
      expect(
        Array.from(seenShapeIds).some((id) => id.startsWith(prefix)),
        `Expected classic tetromino family "${prefix}" to appear across 300 deals`,
      ).toBe(true);
    }

    for (const expert of EXPERT_TEMPLATES) {
      expect(seenShapeIds.has(expert.shapeId)).toBe(false);
    }
  });

  it('spawns grand & expert pieces only when enabled and caps grand pieces to 1 per deal', () => {
    const grid = createEmptyGrid(8);
    const rng = createSeededRng(77777);
    let totalGrand = 0;
    const seenExperts = new Set<string>();
    const expertIds = new Set(EXPERT_TEMPLATES.map((t) => t.shapeId));

    for (let dealIndex = 0; dealIndex < 250; dealIndex++) {
      const tray = spawnTrayPieces(grid, {
        dealIndex,
        tetrominoWeight: 0.62,
        allowGrandPieces: true,
        allowExpertPieces: true,
        rng,
      });
      const dealGrands = tray.filter((p) => p.category === 'grand').length;
      expect(dealGrands).toBeLessThanOrEqual(1);
      totalGrand += dealGrands;

      for (const piece of tray) {
        if (expertIds.has(piece.shapeId)) {
          seenExperts.add(piece.shapeId);
        }
      }
    }

    expect(totalGrand).toBeGreaterThan(15);
    expect(seenExperts.size).toBe(5);
  });
});

describe('Piece Spawner — Gems, Special Guard, Contrast Guard & Hot-Streak Treasure Boost', () => {
  it('embeds gems onto spawned block cells in EVERY deal where gemSpawnChance > 0 and spans all 5 gem types', () => {
    const grid = createEmptyGrid(8);
    const rng = createSeededRng(998877);
    const seenGems = new Set<GemType>();

    for (let dealIndex = 0; dealIndex < 150; dealIndex++) {
      const tray = spawnTrayPieces(grid, {
        dealIndex,
        gemSpawnChance: 0.72,
        rng,
      });

      const hasAnyGem = tray.some((piece) =>
        piece.cells.some((cell) => cell.gem != null),
      );
      expect(hasAnyGem).toBe(true);

      for (const piece of tray) {
        for (const cell of piece.cells) {
          if (cell.gem) {
            seenGems.add(cell.gem);
          }
        }
      }
    }

    for (const gem of ALL_GEMS) {
      expect(seenGems.has(gem)).toBe(true);
    }

    const lowChanceRng = createSeededRng(12345);
    for (let i = 0; i < 30; i++) {
      const tray = spawnTrayPieces(grid, {
        dealIndex: i,
        gemSpawnChance: 0.01,
        rng: lowChanceRng,
      });
      expect(tray.some((p) => p.cells.some((c) => c.gem != null))).toBe(true);
    }

    const zeroTray = spawnTrayPieces(grid, {
      dealIndex: 0,
      gemSpawnChance: 0,
      rng: createSeededRng(54321),
    });
    expect(zeroTray.every((p) => p.cells.every((c) => c.gem == null))).toBe(true);
  });

  it('enforces the special-tile 1-per-deal guard strictly onto non-gem cells across all 4 special types', () => {
    const grid = createEmptyGrid(8);
    const rng = createSeededRng(202699);
    const seenSpecials = new Set<SpecialTileType>();
    let totalSpecialCells = 0;

    // Even at specialSpawnChance = 1.0, EVERY deal is capped at <= 1 special tile across all 3 pieces!
    for (let dealIndex = 0; dealIndex < 180; dealIndex++) {
      const tray = spawnTrayPieces(grid, {
        dealIndex,
        gemSpawnChance: 0.75,
        specialSpawnChance: 1.0,
        allowGrandPieces: true,
        rng,
      });

      let specialsInDeal = 0;
      for (const piece of tray) {
        let specialsInPiece = 0;
        for (const cell of piece.cells) {
          if (cell.special != null) {
            expect(cell.gem).toBeNull();
            seenSpecials.add(cell.special);
            specialsInPiece += 1;
            specialsInDeal += 1;
            totalSpecialCells += 1;
          }
        }
        expect(specialsInPiece).toBeLessThanOrEqual(1);
      }
      expect(specialsInDeal).toBeLessThanOrEqual(1);
    }

    expect(totalSpecialCells).toBeGreaterThan(100);
    for (const special of ALL_SPECIAL_TILES) {
      expect(seenSpecials.has(special), `Expected special tile "${special}" to spawn`).toBe(true);
    }

    const noSpecials = spawnTrayPieces(grid, {
      dealIndex: 0,
      specialSpawnChance: 0,
      rng: createSeededRng(111222),
    });
    expect(
      noSpecials.every((piece) => piece.cells.every((cell) => cell.special == null)),
    ).toBe(true);
  });

  it('pickContrastingBlockColor prevents low-contrast gem/tile pairings and integrates cleanly in spawnTrayPieces', () => {
    expect(pickContrastingBlockColor('cyan', 'diamond')).toBe('sapphire');
    expect(pickContrastingBlockColor('cyan', 'gold')).toBe('emerald');
    expect(pickContrastingBlockColor('crimson', 'ruby')).toBe('obsidian');
    expect(pickContrastingBlockColor('rose', 'ruby')).toBe('sapphire');
    expect(pickContrastingBlockColor('emerald', 'emerald')).toBe('amethyst');
    expect(pickContrastingBlockColor('cyan', 'emerald')).toBe('obsidian');
    expect(pickContrastingBlockColor('sapphire', 'sapphire')).toBe('amber');
    expect(pickContrastingBlockColor('cyan', 'sapphire')).toBe('obsidian');

    // Already-contrasting pairs and null gems remain unchanged
    expect(pickContrastingBlockColor('amber', 'diamond')).toBe('amber');
    expect(pickContrastingBlockColor('obsidian', 'gold')).toBe('obsidian');
    expect(pickContrastingBlockColor('cyan', null)).toBe('cyan');

    // Verify single-gem spawned pieces obey the contrast guard (never low-contrast cyan+diamond or crimson+ruby)
    const grid = createEmptyGrid(8);
    const rng = createSeededRng(515151);
    for (let dealIndex = 0; dealIndex < 120; dealIndex++) {
      const tray = spawnTrayPieces(grid, {
        dealIndex,
        gemSpawnChance: 0.9,
        rng,
      });
      for (const piece of tray) {
        const pieceGems = piece.cells.map((c) => c.gem).filter((g): g is GemType => g != null);
        if (pieceGems.length === 1) {
          const gem = pieceGems[0];
          expect(pickContrastingBlockColor(piece.color, gem)).toBe(piece.color);
        }
      }
    }
  });

  it('boosts gem spawn chance (+0.15) and Diamond/Gold treasure weights (1.35×) on hot streaks (streak >= 3)', () => {
    const equalWeights: Partial<Record<GemType, number>> = {
      diamond: 20,
      gold: 20,
      ruby: 20,
      emerald: 20,
      sapphire: 20,
    };
    const grid = createEmptyGrid(8);
    const deals = 240;

    const rngCold = createSeededRng(606060);
    const rngHot = createSeededRng(606060);
    let coldGems = 0;
    let hotGems = 0;
    let coldTreasure = 0;
    let hotTreasure = 0;

    for (let d = 0; d < deals; d++) {
      const coldTray = spawnTrayPieces(grid, {
        dealIndex: d,
        gemSpawnWeights: equalWeights,
        gemSpawnChance: 0.6,
        streak: 0,
        rng: rngCold,
      });
      const hotTray = spawnTrayPieces(grid, {
        dealIndex: d,
        gemSpawnWeights: equalWeights,
        gemSpawnChance: 0.6,
        streak: 4,
        rng: rngHot,
      });

      for (const p of coldTray) {
        for (const c of p.cells) {
          if (c.gem) {
            coldGems += 1;
            if (c.gem === 'diamond' || c.gem === 'gold') coldTreasure += 1;
          }
        }
      }
      for (const p of hotTray) {
        for (const c of p.cells) {
          if (c.gem) {
            hotGems += 1;
            if (c.gem === 'diamond' || c.gem === 'gold') hotTreasure += 1;
          }
        }
      }
    }

    // Hot streak produces significantly more gems overall AND a higher Diamond/Gold share
    expect(hotGems).toBeGreaterThan(coldGems * 1.12);
    expect(hotTreasure / hotGems).toBeGreaterThan(coldTreasure / coldGems + 0.04);
  });

  it('boosts unmet gem goal types significantly compared to baseline / met goals', () => {
    const equalWeights: Partial<Record<GemType, number>> = {
      diamond: 20,
      gold: 20,
      ruby: 20,
      emerald: 20,
      sapphire: 20,
    };

    const unmetDiamondGoal: LevelGoal[] = [
      { id: 'g_diamond', type: 'gem', gem: 'diamond', target: 6, current: 1 },
    ];
    const metDiamondGoal: LevelGoal[] = [
      { id: 'g_diamond', type: 'gem', gem: 'diamond', target: 6, current: 6 },
    ];

    const samples = 600;
    const rngBaseline = createSeededRng(314159);
    const rngBoosted = createSeededRng(314159);
    const rngMet = createSeededRng(314159);

    let baselineDiamonds = 0;
    let boostedDiamonds = 0;
    let metGoalDiamonds = 0;

    for (let i = 0; i < samples; i++) {
      if (pickGemForBlock(undefined, equalWeights, rngBaseline) === 'diamond') {
        baselineDiamonds += 1;
      }
      if (pickGemForBlock(unmetDiamondGoal, equalWeights, rngBoosted) === 'diamond') {
        boostedDiamonds += 1;
      }
      if (pickGemForBlock(metDiamondGoal, equalWeights, rngMet) === 'diamond') {
        metGoalDiamonds += 1;
      }
    }

    expect(metGoalDiamonds).toBe(baselineDiamonds);
    expect(boostedDiamonds).toBeGreaterThan(baselineDiamonds * 1.4);

    const grid = createEmptyGrid(8);
    const dealRngA = createSeededRng(888111);
    const dealRngB = createSeededRng(888111);
    let trayBaseDiamonds = 0;
    let trayGoalDiamonds = 0;

    for (let d = 0; d < 120; d++) {
      const trayBase = spawnTrayPieces(grid, {
        dealIndex: d,
        gemSpawnWeights: equalWeights,
        gemSpawnChance: 0.9,
        rng: dealRngA,
      });
      const trayGoal = spawnTrayPieces(grid, {
        dealIndex: d,
        goals: unmetDiamondGoal,
        gemSpawnWeights: equalWeights,
        gemSpawnChance: 0.9,
        rng: dealRngB,
      });

      for (const p of trayBase) {
        trayBaseDiamonds += p.cells.filter((c) => c.gem === 'diamond').length;
      }
      for (const p of trayGoal) {
        trayGoalDiamonds += p.cells.filter((c) => c.gem === 'diamond').length;
      }
    }

    expect(trayGoalDiamonds).toBeGreaterThan(trayBaseDiamonds * 1.35);
  });
});

describe('Piece Spawner — Fairness Budget, Adaptive Rescue, Mode Tuning & Authentic Defeat', () => {
  it('spawnTrayPiecesWithMeta enforces global fairness budget (<= 10 normal, <= 9 tense rescue) and accurate metadata', () => {
    const openGrid = createEmptyGrid(8);
    const tensePresets: PresetCellSpec[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (r >= 4 && c >= 3) continue; // 20 open cells (68.75% occupancy >= 65%)
        tensePresets.push({ row: r, col: c, color: 'sapphire' });
      }
    }
    const tenseGrid = createGridFromPresets(8, tensePresets);

    const rngNormal = createSeededRng(707070);
    const rngTense = createSeededRng(707070);
    let tenseMiniCount = 0;
    let openMiniCount = 0;

    for (let dealIndex = 4; dealIndex < 154; dealIndex++) {
      const normalMeta = spawnTrayPiecesWithMeta(openGrid, {
        dealIndex,
        tetrominoWeight: 0.65,
        allowGrandPieces: true,
        allowExpertPieces: true,
        rng: rngNormal,
      });
      expect(normalMeta.isRescueDeal).toBe(false);
      expect(normalMeta.dealDifficulty).toBe(computeDealDifficulty(normalMeta.pieces));
      expect(normalMeta.dealDifficulty).toBeLessThanOrEqual(10);

      const tenseMeta = spawnTrayPiecesWithMeta(tenseGrid, {
        dealIndex,
        tetrominoWeight: 0.65,
        allowGrandPieces: true,
        allowExpertPieces: true,
        rng: rngTense,
      });
      expect(tenseMeta.isRescueDeal).toBe(true);
      expect(tenseMeta.dealDifficulty).toBe(computeDealDifficulty(tenseMeta.pieces));
      expect(tenseMeta.dealDifficulty).toBeLessThanOrEqual(9);
      expect(tenseMeta.pieces.some((p) => p.canFit)).toBe(true);

      tenseMiniCount += tenseMeta.pieces.filter((p) => p.category === 'mini').length;
      openMiniCount += normalMeta.pieces.filter((p) => p.category === 'mini').length;
    }

    expect(tenseMiniCount).toBeGreaterThan(openMiniCount * 1.25);
  });

  it('getSpawnOptionsForMode returns properly tuned SpawnOptions across all 5 game modes', () => {
    // 1. Campaign Level mode (smooth easy -> medium -> hard -> expert escalation across 120 levels)
    const lvl1Opts = getSpawnOptionsForMode({
      mode: 'level',
      dealIndex: 0,
      level: getLevelById(1),
      streak: 1,
    });
    expect(lvl1Opts.allowGrandPieces).toBe(false);
    expect(lvl1Opts.allowExpertPieces).toBe(false);
    expect(lvl1Opts.specialSpawnChance).toBe(0);
    expect(lvl1Opts.maxDealDifficulty).toBe(6);
    expect(lvl1Opts.openingFairDeals).toBe(12);
    expect(lvl1Opts.friendlyAssist).toBe(true);

    const lvl10Opts = getSpawnOptionsForMode({
      mode: 'level',
      dealIndex: 1,
      level: getLevelById(10),
    });
    expect(lvl10Opts.allowGrandPieces).toBe(false);
    expect(lvl10Opts.allowExpertPieces).toBe(false);
    expect(lvl10Opts.maxDealDifficulty).toBe(6);
    expect(lvl10Opts.friendlyAssist).toBe(true);

    const lvl15Opts = getSpawnOptionsForMode({
      mode: 'level',
      dealIndex: 2,
      level: getLevelById(15),
    });
    expect(lvl15Opts.specialSpawnChance).toBe(0.09);
    expect(lvl15Opts.allowCuteBombSpecial).toBe(false);
    expect(lvl15Opts.allowGrandPieces).toBe(false);
    expect(lvl15Opts.allowExpertPieces).toBe(false);
    expect(lvl15Opts.maxDealDifficulty).toBe(6);
    expect(lvl15Opts.friendlyAssist).toBe(true);

    const lvl25Opts = getSpawnOptionsForMode({
      mode: 'level',
      dealIndex: 4,
      level: getLevelById(25),
    });
    expect(lvl25Opts.allowGrandPieces).toBe(false);
    expect(lvl25Opts.allowExpertPieces).toBe(false);
    expect(lvl25Opts.maxDealDifficulty).toBe(7);
    expect(lvl25Opts.friendlyAssist).toBe(true);
    expect(lvl25Opts.specialSpawnChance).toBe(0.09);

    // Verify campaign levels NEVER spawn extra cute_bomb tiles into the 3-piece tray
    const emptyGrid = createEmptyGrid(8);
    for (let deal = 0; deal < 80; deal += 1) {
      const pieces = spawnTrayPieces(emptyGrid, {
        ...lvl25Opts,
        dealIndex: deal,
        specialSpawnChance: 1.0,
        rng: createSeededRng(1000 + deal),
      });
      for (const piece of pieces) {
        for (const cell of piece.cells) {
          expect(cell.special).not.toBe('cute_bomb');
        }
      }
    }

    const lvl50Opts = getSpawnOptionsForMode({
      mode: 'level',
      dealIndex: 4,
      level: getLevelById(50),
    });
    expect(lvl50Opts.allowGrandPieces).toBe(false);
    expect(lvl50Opts.allowExpertPieces).toBe(false);
    expect(lvl50Opts.maxDealDifficulty).toBe(8);
    expect(lvl50Opts.friendlyAssist).toBe(false);

    // Verify 2/3-filled Board-Purge level (Level 35) NEVER spawns the pre-filled relic color in the tray
    const lvl35 = getLevelById(35)!;
    expect(lvl35.boardPurgeColor).toBeDefined();
    const purgeGrid = createEmptyGrid(8);
    const lvl35Opts = getSpawnOptionsForMode({
      mode: 'level',
      dealIndex: 0,
      goals: lvl35.goals.map((g) => ({ ...g, current: 0 })),
      level: lvl35,
    });
    expect(lvl35Opts.boardPurgeColor).toBe(lvl35.boardPurgeColor);
    for (let deal = 0; deal < 60; deal += 1) {
      const pieces = spawnTrayPieces(purgeGrid, {
        ...lvl35Opts,
        dealIndex: deal,
        rng: createSeededRng(2000 + deal),
      });
      for (const piece of pieces) {
        expect(
          piece.color,
          `Board-Purge Level 35 deal ${deal} must NEVER spawn relic color ${lvl35.boardPurgeColor}`,
        ).not.toBe(lvl35.boardPurgeColor);
      }
    }

    const lvl70Opts = getSpawnOptionsForMode({
      mode: 'level',
      dealIndex: 4,
      level: getLevelById(70),
    });
    expect(lvl70Opts.allowGrandPieces).toBe(false);
    expect(lvl70Opts.allowExpertPieces).toBe(false);
    expect(lvl70Opts.maxDealDifficulty).toBe(8);
    expect(lvl70Opts.friendlyAssist).toBe(false);

    const lvl80Opts = getSpawnOptionsForMode({
      mode: 'level',
      dealIndex: 4,
      level: getLevelById(80),
    });
    expect(lvl80Opts.allowGrandPieces).toBe(true);
    expect(lvl80Opts.allowExpertPieces).toBe(false);
    expect(lvl80Opts.maxDealDifficulty).toBe(8);
    expect(lvl80Opts.friendlyAssist).toBe(false);

    const lvl105Opts = getSpawnOptionsForMode({
      mode: 'level',
      dealIndex: 4,
      level: getLevelById(105),
    });
    expect(lvl105Opts.allowGrandPieces).toBe(true);
    expect(lvl105Opts.allowExpertPieces).toBe(true);
    expect(lvl105Opts.maxDealDifficulty).toBe(9);
    expect(lvl105Opts.friendlyAssist).toBe(false);

    // 2. Endless mode (score-gated grand & expert escalation)
    const endlessEarly = getSpawnOptionsForMode({ mode: 'endless', dealIndex: 0, score: 200 });
    expect(endlessEarly.allowGrandPieces).toBe(false);
    expect(endlessEarly.allowExpertPieces).toBe(false);
    expect(endlessEarly.specialSpawnChance).toBe(0.11);

    const endlessMid = getSpawnOptionsForMode({ mode: 'endless', dealIndex: 5, score: 1200 });
    expect(endlessMid.allowGrandPieces).toBe(true);
    expect(endlessMid.allowExpertPieces).toBe(false);

    const endlessLate = getSpawnOptionsForMode({ mode: 'endless', dealIndex: 12, score: 3000 });
    expect(endlessLate.allowGrandPieces).toBe(true);
    expect(endlessLate.allowExpertPieces).toBe(true);

    // 3. Daily mode (deterministic RNG per dateKey + dealIndex)
    const dailyA = getSpawnOptionsForMode({
      mode: 'daily',
      dealIndex: 2,
      dailyDateKey: '2026-12-24',
    });
    const dailyB = getSpawnOptionsForMode({
      mode: 'daily',
      dealIndex: 2,
      dailyDateKey: '2026-12-24',
    });
    expect(dailyA.rng).toBeTypeOf('function');
    expect(dailyA.allowExpertPieces).toBe(false);
    expect(dailyA.rng!()).toBe(dailyB.rng!());

    const dailyLate = getSpawnOptionsForMode({
      mode: 'daily',
      dealIndex: 5,
      dailyDateKey: '2026-12-24',
    });
    expect(dailyLate.allowExpertPieces).toBe(true);

    // 4. 9x9 Subgrid mode
    const subEarly = getSpawnOptionsForMode({ mode: 'subgrid', dealIndex: 0, score: 400 });
    expect(subEarly.tetrominoWeight).toBe(0.78);
    expect(subEarly.allowGrandPieces).toBe(true);
    expect(subEarly.allowExpertPieces).toBe(false);
    expect(subEarly.specialSpawnChance).toBe(0.1);

    const subLate = getSpawnOptionsForMode({ mode: 'subgrid', dealIndex: 6, score: 1800 });
    expect(subLate.allowExpertPieces).toBe(true);

    // 5. Blitz Rush mode
    const blitzOpts = getSpawnOptionsForMode({ mode: 'blitz', dealIndex: 3, streak: 4 });
    expect(blitzOpts.gemSpawnChance).toBe(0.84);
    expect(blitzOpts.tetrominoWeight).toBe(0.76);
    expect(blitzOpts.allowGrandPieces).toBe(false);
    expect(blitzOpts.allowExpertPieces).toBe(false);
    expect(blitzOpts.specialSpawnChance).toBe(0.14);
    expect(blitzOpts.streak).toBe(4);
  });

  it('guarantees >= 2 fitting pieces on opening deals (0..2) and >= 1 fitting piece on open boards (>= 12 empty cells)', () => {
    const pairPresets: PresetCellSpec[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const isPairHole =
          r % 2 === 0 && (c === 0 || c === 1 || c === 5 || c === 6);
        if (isPairHole) continue;
        pairPresets.push({ row: r, col: c, color: 'obsidian' });
      }
    }

    const constrainedGrid = createGridFromPresets(8, pairPresets);
    const emptyCount = constrainedGrid.flat().filter((c) => !c.filled).length;
    expect(emptyCount).toBe(16);

    const rng = createSeededRng(555000);

    for (let trial = 0; trial < 25; trial++) {
      for (const dealIndex of [0, 1, 2]) {
        const tray = spawnTrayPieces(constrainedGrid, {
          dealIndex,
          allowGrandPieces: true,
          rng,
        });
        const fittingCount = tray.filter((p) => p.canFit).length;
        expect(fittingCount).toBeGreaterThanOrEqual(2);
        for (const p of tray) {
          expect(p.canFit).toBe(canPieceFitAnywhere(constrainedGrid, p));
        }
      }
    }

    for (let dealIndex = 3; dealIndex < 53; dealIndex++) {
      const tray = spawnTrayPieces(constrainedGrid, {
        dealIndex,
        allowGrandPieces: true,
        rng,
      });
      const fittingCount = tray.filter((p) => p.canFit).length;
      expect(fittingCount).toBeGreaterThanOrEqual(1);
    }
  });

  it('deals naturally on cramped boards (< 12 empty cells) on dealIndex >= 3 so authentic game-over occurs', () => {
    const isolatedEmptyCoords = new Set([
      '0,0',
      '1,3',
      '2,6',
      '4,1',
      '5,4',
      '7,7',
    ]);
    const crampedPresets: PresetCellSpec[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (isolatedEmptyCoords.has(`${r},${c}`)) continue;
        crampedPresets.push({ row: r, col: c, color: 'obsidian' });
      }
    }

    const crampedGrid = createGridFromPresets(8, crampedPresets);
    expect(crampedGrid.flat().filter((c) => !c.filled)).toHaveLength(6);

    const fittingTemplates = PIECE_LIBRARY.filter((tpl) =>
      canTemplateFitOnGrid(crampedGrid, tpl),
    );
    expect(fittingTemplates.map((t) => t.shapeId)).toEqual(['DOT1']);

    const rng = createSeededRng(654321);
    let zeroFitDeals = 0;
    const totalDeals = 60;

    for (let i = 0; i < totalDeals; i++) {
      const tray = spawnTrayPieces(crampedGrid, {
        dealIndex: 5 + i,
        allowGrandPieces: true,
        rng,
      });
      const fittingCount = tray.filter((p) => p.canFit).length;
      if (fittingCount === 0) {
        zeroFitDeals += 1;
      }
    }

    expect(zeroFitDeals).toBeGreaterThan(totalDeals * 0.7);
  });
});

describe('Sprint 22 Piece Localization, Dual-Gem Diversity & Variety Memory', () => {
  it('getPieceLocalizedName returns valid TR and EN labels for all 37 shapes in PIECE_LIBRARY', () => {
    expect(PIECE_LIBRARY).toHaveLength(37);
    const trLabels = new Set<string>();
    const enLabels = new Set<string>();

    for (const template of PIECE_LIBRARY) {
      const trName = getPieceLocalizedName(template.shapeId, 'tr');
      const enName = getPieceLocalizedName(template.shapeId, 'en');

      expect(trName.trim().length, `Empty TR name for ${template.shapeId}`).toBeGreaterThan(0);
      expect(enName.trim().length, `Empty EN name for ${template.shapeId}`).toBeGreaterThan(0);
      expect(enName).toBe(template.name);
      if (template.nameTr) {
        expect(trName).toBe(template.nameTr);
      }

      trLabels.add(trName);
      enLabels.add(enName);
    }

    // Every shape has a distinct localized name in both languages
    expect(trLabels.size).toBe(37);
    expect(enLabels.size).toBe(37);
  });

  it('canPieceMeaningfullyRotate returns false for placed pieces and 4 symmetric shapes, true for all 33 asymmetric shapes', () => {
    const symmetricIds = new Set<PieceShapeId>(['DOT1', 'O4', 'PLUS5', 'SQ3X3']);
    let symmetricCount = 0;
    let asymmetricCount = 0;

    for (const template of PIECE_LIBRARY) {
      const unplaced = createTrayPieceFromTemplate(template, `u_${template.shapeId}`);
      const placed = { ...unplaced, placed: true };

      // Placed pieces can never meaningfully rotate
      expect(canPieceMeaningfullyRotate(placed), `Placed ${template.shapeId} must not rotate`).toBe(
        false,
      );

      if (symmetricIds.has(template.shapeId)) {
        symmetricCount += 1;
        expect(
          canPieceMeaningfullyRotate(unplaced),
          `Symmetric ${template.shapeId} must return false`,
        ).toBe(false);
      } else {
        asymmetricCount += 1;
        expect(
          canPieceMeaningfullyRotate(unplaced),
          `Asymmetric ${template.shapeId} must return true`,
        ).toBe(true);
      }
    }

    expect(symmetricCount).toBe(4);
    expect(asymmetricCount).toBe(33);
  });

  it('previousShapeIds memory reduces consecutive-deal shape repetition significantly across seeded deals', () => {
    const emptyGrid = createEmptyGrid(8);
    const totalDeals = 250;

    // Run 1: WITHOUT previousShapeIds variety memory
    const rngBaseline = createSeededRng(202622);
    let baselineRepeats = 0;
    let prevBaseline = new Set<PieceShapeId>();
    for (let d = 0; d < totalDeals; d++) {
      const tray = spawnTrayPieces(emptyGrid, {
        dealIndex: d,
        allowGrandPieces: true,
        rng: rngBaseline,
      });
      if (d > 0) {
        for (const piece of tray) {
          if (prevBaseline.has(piece.shapeId)) baselineRepeats += 1;
        }
      }
      prevBaseline = new Set(tray.map((p) => p.shapeId));
    }

    // Run 2: WITH previousShapeIds variety memory
    const rngMemory = createSeededRng(202622);
    let memoryRepeats = 0;
    let prevMemory: PieceShapeId[] = [];
    for (let d = 0; d < totalDeals; d++) {
      const tray = spawnTrayPieces(emptyGrid, {
        dealIndex: d,
        allowGrandPieces: true,
        previousShapeIds: prevMemory,
        rng: rngMemory,
      });
      if (d > 0) {
        const prevSet = new Set(prevMemory);
        for (const piece of tray) {
          if (prevSet.has(piece.shapeId)) memoryRepeats += 1;
        }
      }
      prevMemory = tray.map((p) => p.shapeId);
    }

    expect(memoryRepeats).toBeLessThan(baselineRepeats * 0.65);

    // Also verify getSpawnOptionsForMode threads previousShapeIds cleanly
    const modeOpts = getSpawnOptionsForMode({
      mode: 'endless',
      dealIndex: 4,
      previousShapeIds: ['I4_H', 'T4_U', 'O4'],
    });
    expect(modeOpts.previousShapeIds).toEqual(['I4_H', 'T4_U', 'O4']);
  });

  it('zero-deadlock opening audit guarantees >= 2 fitting pieces on deals 0..2 for constrained 8×8 and 9×9 boards', () => {
    const buildTightGrid = (size: number) => {
      // Leave only a single 2×3 open pocket (6 empty cells < 12 cramped threshold!)
      // so classic opening deals STILL invoke the Step 3b zero-deadlock fallback
      const presets: PresetCellSpec[] = [];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (r >= 2 && r <= 3 && c >= 2 && c <= 4) continue;
          presets.push({ row: r, col: c, color: 'obsidian' });
        }
      }
      return createGridFromPresets(size, presets);
    };

    const tight8 = buildTightGrid(8);
    const tight9 = buildTightGrid(9);
    const rng = createSeededRng(998877);

    for (const [label, grid] of [
      ['8x8', tight8],
      ['9x9', tight9],
    ] as const) {
      for (let trial = 0; trial < 30; trial++) {
        for (const dealIndex of [0, 1, 2]) {
          const tray = spawnTrayPieces(grid, {
            dealIndex,
            allowGrandPieces: true,
            allowExpertPieces: true,
            rng,
          });
          const fittingCount = tray.filter((p) => canPieceFitAnywhere(grid, p)).length;
          expect(
            fittingCount,
            `${label} dealIndex=${dealIndex} trial=${trial} had < 2 fitting pieces`,
          ).toBeGreaterThanOrEqual(2);
          for (const piece of tray) {
            expect(piece.canFit).toBe(canPieceFitAnywhere(grid, piece));
          }
        }
      }
    }
  });

  it('dual-gem blocks enforce Manhattan distance >= 2 and pick two distinct unmet goal gem types', () => {
    const emptyGrid = createEmptyGrid(8);
    const dualGoals: LevelGoal[] = [
      { id: 'dg1', type: 'gem', gem: 'diamond', target: 10, current: 0 },
      { id: 'dg2', type: 'gem', gem: 'ruby', target: 10, current: 0 },
      { id: 'dg3', type: 'gem', gem: 'emerald', target: 10, current: 0 },
    ];
    const unmetSet = new Set<GemType>(['diamond', 'ruby', 'emerald']);

    const rng = createSeededRng(424242);
    let dualGemPiecesSeen = 0;

    for (let d = 0; d < 220; d++) {
      const tray = spawnTrayPieces(emptyGrid, {
        dealIndex: d,
        goals: dualGoals,
        gemSpawnChance: 1.0,
        tetrominoWeight: 0.85,
        allowGrandPieces: true,
        rng,
      });

      for (const piece of tray) {
        const gemCells = piece.cells.filter((c) => c.gem != null);
        if (gemCells.length === 2) {
          dualGemPiecesSeen += 1;

          const [a, b] = gemCells;
          const manhattan = Math.abs(a.dr - b.dr) + Math.abs(a.dc - b.dc);
          expect(
            manhattan,
            `Dual-gem ${piece.shapeId} cells (${a.dr},${a.dc}) & (${b.dr},${b.dc}) too close`,
          ).toBeGreaterThanOrEqual(2);

          expect(a.gem).not.toBe(b.gem);
          expect(unmetSet.has(a.gem!)).toBe(true);
          expect(unmetSet.has(b.gem!)).toBe(true);
        }
      }
    }

    // Ensure strong statistical coverage of dual-gem spawns
    expect(dualGemPiecesSeen).toBeGreaterThanOrEqual(50);
  });
});

describe('Carved Architectural Walls — countPlayableBoardStats, Wall-Aware Fit & createStarterTrayFromSpecs', () => {
  it('countPlayableBoardStats scales crampedThreshold proportionally on sculpted chambers and preserves 12 on open 8×8/9×9 boards', () => {
    // 1. Standard open 8×8 board -> 64 playable, crampedThreshold = 12
    const open8 = createEmptyGrid(8);
    expect(countPlayableBoardStats(open8)).toEqual({
      totalPlayable: 64,
      emptyCells: 64,
      filledCells: 0,
      blockedCells: 0,
      occupancyRatio: 0,
      crampedThreshold: 12,
    });

    // 2. Standard open 9×9 board -> 81 playable, crampedThreshold = 12
    const open9 = createEmptyGrid(9);
    expect(countPlayableBoardStats(open9)).toEqual({
      totalPlayable: 81,
      emptyCells: 81,
      filledCells: 0,
      blockedCells: 0,
      occupancyRatio: 0,
      crampedThreshold: 12,
    });

    // 3a. Full 8×8 Level 1 grid (0 walls, 64 playable, 22 presets, 42 empty) -> crampedThreshold = 12
    const level1 = getLevelById(1)!;
    const gridL1 = createGridFromPresets(
      level1.boardSize,
      level1.presetCells,
      level1.blockedCells,
    );
    const statsL1 = countPlayableBoardStats(gridL1);
    expect(statsL1.totalPlayable).toBe(64);
    expect(statsL1.blockedCells).toBe(0);
    expect(statsL1.filledCells).toBe(22);
    expect(statsL1.emptyCells).toBe(42);
    expect(statsL1.occupancyRatio).toBeCloseTo(22 / 64, 6);
    expect(statsL1.crampedThreshold).toBe(12);

    // 3b. Synthetic compact 4×4 playable grid (0 walls, 16 playable) -> crampedThreshold = 5
    const compact4 = createEmptyGrid(4);
    expect(countPlayableBoardStats(compact4).crampedThreshold).toBe(5);

    // 3b. Synthetic walled 8×8 chamber with 4×4 playable interior (48 walls, 16 playable) -> crampedThreshold = 5
    const walls48: Array<{ row: number; col: number }> = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (r >= 2 && r <= 5 && c >= 2 && c <= 5) continue;
        walls48.push({ row: r, col: c });
      }
    }
    const walledChamber = createGridFromPresets(
      8,
      [
        { row: 2, col: 2, color: 'amber' },
        { row: 2, col: 3, color: 'amber' },
        { row: 3, col: 2, color: 'amber' },
        { row: 3, col: 3, color: 'amber' },
      ],
      walls48,
    );
    const statsWalled = countPlayableBoardStats(walledChamber);
    expect(statsWalled.totalPlayable).toBe(16);
    expect(statsWalled.blockedCells).toBe(48);
    expect(statsWalled.filledCells).toBe(4);
    expect(statsWalled.emptyCells).toBe(12);
    expect(statsWalled.occupancyRatio).toBeCloseTo(0.25, 6);
    expect(statsWalled.crampedThreshold).toBe(5);

    // 4. Mid-size sculpted chamber (28 playable cells, 36 walls) -> floor(28 * 0.28) = 7
    const walls36: Array<{ row: number; col: number }> = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (r >= 2 && r <= 5 && c >= 1 && c <= 7) continue; // 4×7 = 28 playable
        walls36.push({ row: r, col: c });
      }
    }
    const grid28 = createGridFromPresets(
      8,
      [{ row: 2, col: 1, color: 'amber' }],
      walls36,
    );
    const stats28 = countPlayableBoardStats(grid28);
    expect(stats28.totalPlayable).toBe(28);
    expect(stats28.blockedCells).toBe(36);
    expect(stats28.filledCells).toBe(1);
    expect(stats28.emptyCells).toBe(27);
    expect(stats28.crampedThreshold).toBe(7);

    // 5. All-blocked grid -> safe zero totals
    const allWalls: Array<{ row: number; col: number }> = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) allWalls.push({ row: r, col: c });
    }
    const solidGrid = createGridFromPresets(8, [], allWalls);
    expect(countPlayableBoardStats(solidGrid)).toEqual({
      totalPlayable: 0,
      emptyCells: 0,
      filledCells: 0,
      blockedCells: 64,
      occupancyRatio: 0,
      crampedThreshold: 12,
    });
  });

  it('canTemplateFitOnGrid respects carved walls and tight sculpted rooms suppress unfittable bulky grand pieces', () => {
    // Sculpt a tiny 2×2 open alcove surrounded by 60 carved walls
    const walls: Array<{ row: number; col: number }> = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (r >= 3 && r <= 4 && c >= 3 && c <= 4) continue;
        walls.push({ row: r, col: c });
      }
    }
    const alcoveGrid = createGridFromPresets(8, [], walls);

    expect(canTemplateFitOnGrid(alcoveGrid, PIECE_BY_ID.DOT1)).toBe(true);
    expect(canTemplateFitOnGrid(alcoveGrid, PIECE_BY_ID.DOM2_H)).toBe(true);
    expect(canTemplateFitOnGrid(alcoveGrid, PIECE_BY_ID.O4)).toBe(true);
    expect(canTemplateFitOnGrid(alcoveGrid, PIECE_BY_ID.CORNER3_TL)).toBe(true);
    expect(canTemplateFitOnGrid(alcoveGrid, PIECE_BY_ID.I4_H)).toBe(false);
    expect(canTemplateFitOnGrid(alcoveGrid, PIECE_BY_ID.I4_V)).toBe(false);
    expect(canTemplateFitOnGrid(alcoveGrid, PIECE_BY_ID.SQ3X3)).toBe(false);
    expect(canTemplateFitOnGrid(alcoveGrid, PIECE_BY_ID.RECT2X3)).toBe(false);

    // On tight sculpted rooms (<= 28 playable), spawnTrayPieces suppresses unfittable SQ3X3/RECT2X3/RECT3X2
    const rng = createSeededRng(314159);
    const bulkyIds = new Set(['SQ3X3', 'RECT2X3', 'RECT3X2']);
    for (let d = 0; d < 80; d++) {
      const tray = spawnTrayPieces(alcoveGrid, {
        dealIndex: d,
        allowGrandPieces: true,
        rng,
      });
      for (const piece of tray) {
        expect(bulkyIds.has(piece.shapeId)).toBe(false);
        expect(piece.canFit).toBe(canPieceFitAnywhere(alcoveGrid, piece));
      }
    }
  });

  it('createStarterTrayFromSpecs builds curated 3-piece trays with gems, specials, contrast guard, wall-aware canFit & partial fallback padding', () => {
    const level1 = getLevelById(1)!;
    const gridL1 = createGridFromPresets(
      level1.boardSize,
      level1.presetCells,
      level1.blockedCells,
    );

    // 1. Full 3-piece handcrafted starter tray (8×8 Level 1)
    const l1Tray = createStarterTrayFromSpecs(gridL1, level1.starterTray!, 0);
    expect(l1Tray).toHaveLength(3);
    expect(l1Tray.map((p) => p.shapeId)).toEqual(['O4', 'DOM2_H', 'LINE3_H']);
    expect(l1Tray.map((p) => p.uid)).toEqual([
      'starter-0-0-O4',
      'starter-0-1-DOM2_H',
      'starter-0-2-LINE3_H',
    ]);
    expect(l1Tray[0].color).toBe('crimson');
    expect(l1Tray[0].cells[0].gem).toBe('ruby');
    expect(l1Tray[0].cells[3].gem).toBe('emerald');
    expect(l1Tray[1].color).toBe('emerald');
    expect(l1Tray[1].cells[0].gem).toBe('emerald');
    expect(l1Tray[1].cells[1].gem).toBe('ruby');
    expect(l1Tray[2].color).toBe('rose');
    expect(l1Tray[2].cells[1].gem).toBe('ruby');
    expect(l1Tray.every((p) => !p.placed && p.canFit)).toBe(true);

    // 2. Unfittable spec gets canFit = false on a tight walled pocket; omitted color applies high-contrast guard & preserves specials
    const tightPocketWalls: Array<{ row: number; col: number }> = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (r >= 3 && r <= 4 && c >= 3 && c <= 4) continue;
        tightPocketWalls.push({ row: r, col: c });
      }
    }
    const tightPocketGrid = createGridFromPresets(8, [], tightPocketWalls);
    const customTray = createStarterTrayFromSpecs(
      tightPocketGrid,
      [
        { shapeId: 'SQ3X3', gems: { 4: 'diamond' } }, // cannot fit in a 2×2 pocket
        { shapeId: 'DOM2_H', gems: { 0: 'gold' }, specials: { 1: 'row_blast' } },
      ],
      2,
    );
    expect(customTray).toHaveLength(3); // 2 curated + 1 padded fallback!
    expect(customTray[0].uid).toBe('starter-2-0-SQ3X3');
    expect(customTray[0].canFit).toBe(false);
    expect(customTray[0].cells[4].gem).toBe('diamond');
    expect(customTray[1].uid).toBe('starter-2-1-DOM2_H');
    expect(customTray[1].canFit).toBe(true);
    expect(customTray[1].cells[0].gem).toBe('gold');
    expect(customTray[1].cells[1].special).toBe('row_blast');
    // Padded 3rd slot is valid, unplaced, has unique UID, and prioritizes fitting piece
    expect(customTray[2].placed).toBe(false);
    expect(customTray[2].canFit).toBe(true);
    expect(new Set(customTray.map((p) => p.uid)).size).toBe(3);

    // 3. Excess specs (> 3) cleanly slice to 3 pieces
    const trimmed = createStarterTrayFromSpecs(gridL1, [
      { shapeId: 'DOT1' },
      { shapeId: 'DOM2_H' },
      { shapeId: 'O4' },
      { shapeId: 'I4_H' },
    ]);
    expect(trimmed).toHaveLength(3);
    expect(trimmed.map((p) => p.shapeId)).toEqual(['DOT1', 'DOM2_H', 'O4']);
  });
});

describe('5-Fruit Harvest High-Density Spawner', () => {
  it('enforces strict target-fruit focus, >= 75% cell fruit coverage on high-remaining goals, deficit weighting, and remaining-goal focus', () => {
    const empty8 = createEmptyGrid(8);
    const nonTargetFruits = new Set<GemType>(['gold', 'diamond', 'sapphire']);

    // 1 & 2. High-density target harvest: 40 ruby (Çilek) + 55 emerald (Armut) remaining (total = 95 >= 35)
    const highHarvestGoals: LevelGoal[] = [
      { id: 'h_ruby', type: 'gem', gem: 'ruby', target: 40, current: 0 },
      { id: 'h_emerald', type: 'gem', gem: 'emerald', target: 55, current: 0 },
    ];
    const targetWeights: Partial<Record<GemType, number>> = {
      ruby: 40,
      emerald: 55,
    };

    const rngHigh = createSeededRng(202655);
    let totalCells = 0;
    let totalFruitCells = 0;
    let rubyCount = 0;
    let emeraldCount = 0;
    let nonTargetCount = 0;

    for (let deal = 0; deal < 100; deal++) {
      const tray = spawnTrayPieces(empty8, {
        dealIndex: deal,
        goals: highHarvestGoals,
        gemSpawnWeights: targetWeights,
        gemSpawnChance: 0.9,
        rng: rngHigh,
      });

      expect(tray).toHaveLength(3);
      for (const piece of tray) {
        const pieceFruits = piece.cells.filter((c) => c.gem != null);
        // On high harvest levels, every spawned piece carries target fruits
        expect(pieceFruits.length).toBeGreaterThanOrEqual(1);

        totalCells += piece.cells.length;
        totalFruitCells += pieceFruits.length;

        for (const cell of pieceFruits) {
          if (cell.gem === 'ruby') rubyCount += 1;
          else if (cell.gem === 'emerald') emeraldCount += 1;
          else if (cell.gem && nonTargetFruits.has(cell.gem)) nonTargetCount += 1;
        }
      }
    }

    const meanCoverage = totalFruitCells / totalCells;
    expect(nonTargetCount).toBe(0); // Strict target-fruit focus: ZERO gold/diamond/sapphire!
    expect(meanCoverage).toBeGreaterThanOrEqual(0.75); // High-density >= 75% cell coverage
    expect(emeraldCount).toBeGreaterThan(rubyCount); // Deficit-weighting favors 55 emerald > 40 ruby

    // 3. Remaining-goal focus: once ruby is completed (40/40) and emerald still has 20 left,
    // spawned fruits focus overwhelmingly/exclusively on emerald!
    const singleRemainingGoals: LevelGoal[] = [
      { id: 'h_ruby', type: 'gem', gem: 'ruby', target: 40, current: 40 },
      { id: 'h_emerald', type: 'gem', gem: 'emerald', target: 55, current: 35 },
    ];
    const rngRemaining = createSeededRng(202699);
    let remEmerald = 0;
    let remRuby = 0;
    let remOther = 0;

    for (let deal = 0; deal < 80; deal++) {
      const tray = spawnTrayPieces(empty8, {
        dealIndex: deal,
        goals: singleRemainingGoals,
        gemSpawnWeights: targetWeights,
        gemSpawnChance: 0.9,
        rng: rngRemaining,
      });

      for (const piece of tray) {
        for (const cell of piece.cells) {
          if (cell.gem === 'emerald') remEmerald += 1;
          else if (cell.gem === 'ruby') remRuby += 1;
          else if (cell.gem != null) remOther += 1;
        }
      }
    }

    const totalRemainingSpawned = remEmerald + remRuby + remOther;
    expect(totalRemainingSpawned).toBeGreaterThan(200);
    expect(remOther).toBe(0);
    expect(remEmerald / totalRemainingSpawned).toBeGreaterThanOrEqual(0.95);
  });
});

describe('Color Completion & Hybrid Fruit+Color Spawning', () => {
  it('Pure 2-color level spawns 0 fruits, 100% target colors with deficit weighting, and shifts 100% to remaining color once one finishes', () => {
    const empty7 = createEmptyGrid(7);
    const twoColorGoals: LevelGoal[] = [
      { id: 'c_crim', type: 'color', color: 'crimson', target: 24, current: 0 },
      { id: 'c_em', type: 'color', color: 'emerald', target: 28, current: 0 },
    ];
    const colorWeights = { crimson: 24, emerald: 28 };

    const rngA = createSeededRng(440011);
    let totalFruits = 0;
    let crimsonPieces = 0;
    let emeraldPieces = 0;
    let otherColorPieces = 0;

    for (let deal = 0; deal < 100; deal++) {
      const tray = spawnTrayPieces(empty7, {
        dealIndex: deal,
        goals: twoColorGoals,
        gemSpawnWeights: {},
        colorSpawnWeights: colorWeights,
        gemSpawnChance: 0,
        rng: rngA,
      });

      expect(tray).toHaveLength(3);
      for (const piece of tray) {
        totalFruits += piece.cells.filter((c) => c.gem != null).length;
        if (piece.color === 'crimson') crimsonPieces += 1;
        else if (piece.color === 'emerald') emeraldPieces += 1;
        else otherColorPieces += 1;
      }
    }

    expect(totalFruits).toBe(0);
    expect(otherColorPieces).toBe(0);
    expect(crimsonPieces + emeraldPieces).toBe(300);
    expect(emeraldPieces).toBeGreaterThan(crimsonPieces);

    // Once crimson finishes (24/24) and emerald has 12 left -> 100% of spawned pieces are emerald!
    const oneColorLeftGoals: LevelGoal[] = [
      { id: 'c_crim', type: 'color', color: 'crimson', target: 24, current: 24 },
      { id: 'c_em', type: 'color', color: 'emerald', target: 28, current: 16 },
    ];
    const rngB = createSeededRng(440022);
    let remEmeraldPieces = 0;
    let remNonEmeraldPieces = 0;
    let remFruits = 0;

    for (let deal = 0; deal < 60; deal++) {
      const tray = spawnTrayPieces(empty7, {
        dealIndex: deal,
        goals: oneColorLeftGoals,
        gemSpawnWeights: {},
        colorSpawnWeights: colorWeights,
        gemSpawnChance: 0,
        rng: rngB,
      });
      for (const piece of tray) {
        remFruits += piece.cells.filter((c) => c.gem != null).length;
        if (piece.color === 'emerald') remEmeraldPieces += 1;
        else remNonEmeraldPieces += 1;
      }
    }

    expect(remFruits).toBe(0);
    expect(remNonEmeraldPieces).toBe(0);
    expect(remEmeraldPieces).toBe(180);
  });

  it('Hybrid Fruit + Color level delivers heavy target color, high fruit density, zero non-target fruits, and zero contrast clashes', () => {
    const empty8 = createEmptyGrid(8);
    const hybridGoals: LevelGoal[] = [
      { id: 'h_ruby', type: 'gem', gem: 'ruby', target: 36, current: 0 },
      { id: 'h_emerald', type: 'gem', gem: 'emerald', target: 40, current: 0 },
      { id: 'h_amethyst', type: 'color', color: 'amethyst', target: 36, current: 0 },
    ];
    const rng = createSeededRng(550088);

    let totalPieces = 0;
    let amethystPieces = 0;
    let totalCells = 0;
    let totalFruitCells = 0;
    let rubyCount = 0;
    let emeraldCount = 0;
    let nonTargetFruits = 0;
    let contrastClashes = 0;

    for (let deal = 0; deal < 100; deal++) {
      const tray = spawnTrayPieces(empty8, {
        dealIndex: deal,
        goals: hybridGoals,
        gemSpawnWeights: { ruby: 36, emerald: 40 },
        colorSpawnWeights: { amethyst: 80, amber: 20 },
        gemSpawnChance: 0.92,
        rng,
      });

      for (const piece of tray) {
        totalPieces += 1;
        if (piece.color === 'amethyst') amethystPieces += 1;
        totalCells += piece.cells.length;

        for (const cell of piece.cells) {
          if (cell.gem != null) {
            totalFruitCells += 1;
            if (cell.gem === 'ruby') rubyCount += 1;
            else if (cell.gem === 'emerald') emeraldCount += 1;
            else nonTargetFruits += 1;

            // Zero contrast clashes: every fruit must contrast cleanly with its piece color!
            if (pickContrastingBlockColor(piece.color, cell.gem) !== piece.color) {
              contrastClashes += 1;
            }
          }
        }
      }
    }

    expect(totalPieces).toBe(300);
    expect(amethystPieces / totalPieces).toBeGreaterThanOrEqual(0.7);
    expect(totalFruitCells / totalCells).toBeGreaterThanOrEqual(0.75);
    expect(rubyCount).toBeGreaterThan(100);
    expect(emeraldCount).toBeGreaterThan(100);
    expect(nonTargetFruits).toBe(0);
    expect(contrastClashes).toBe(0);
  });
});
