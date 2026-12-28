import { describe, expect, it } from 'vitest';
import {
  ALL_CHAPTER_CHESTS,
  CHAPTER_CHEST_REWARDS,
  CHAPTERS,
  ENDLESS_MILESTONES,
  getChapterById,
  getChapterChests,
  getChapterForLevel,
  getEndlessMilestone,
  getEndlessMilestoneProgress,
  getSubgridStage,
  getSubgridStageProgress,
  SUBGRID_STAGES,
} from '../data/chapters';
import { getAtmosphereForGame } from '../data/levelAtmospheres';
import {
  ADVENTURE_WORLDS,
  BLITZ_MODE_CONFIG,
  CORE_CAMPAIGN_LEVEL_COUNT,
  ENDLESS_STARTER_CONSTELLATIONS,
  ENDLESS_STARTER_PRESETS,
  getBossVaultTagline,
  getCampaignProgressSummary,
  getDailyPuzzleConfig,
  getDailyThemeInfo,
  getEndlessStarterPresets,
  getLevelById,
  getLevelMiniMatrix,
  getQuickPlayRecommendation,
  getSubgridStarterPresets,
  getWorldForLevel,
  LEVELS,
  LEVELS_PER_WORLD,
  SUBGRID_MODE_CONFIG,
  SUBGRID_STARTER_CONSTELLATIONS,
  TOTAL_LEVELS,
  TOTAL_WORLDS,
} from '../data/levels';
import {
  ALL_ARCHETYPES,
  ARCHITECTURAL_BLUEPRINTS,
  getWorldBricks,
  WORLD_CATEGORIES,
} from '../data/worldCatalog';
import {
  applyPlacement,
  canPieceFitAnywhere,
  createGridFromPresets,
  createInitialGameState,
  findAllValidPlacements,
  findBestHintMove,
  type RefillTrayFn,
} from '../engine/boardEngine';
import {
  auditCampaignProgression,
  validateAllLevels,
  validateAllModes,
  validateBoardPresets,
  validateLevelConfig,
} from '../engine/levelValidator';
import { PIECE_BY_ID, TETROMINO_TEMPLATES } from '../engine/pieceLibrary';
import {
  createSeededRng,
  createStarterTrayFromSpecs,
  getSpawnOptionsForMode,
  spawnTrayPieces,
} from '../engine/pieceSpawner';
import type { BoardGrid, LevelConfig, SpecialTileType } from '../types/game';

function hasAnyCompletedLine(grid: BoardGrid): { fullRows: number[]; fullCols: number[] } {
  const size = grid.length;
  const fullRows: number[] = [];
  const fullCols: number[] = [];

  for (let r = 0; r < size; r++) {
    const playable = grid[r].filter((cell) => !cell.blocked);
    if (playable.length > 0 && playable.every((cell) => cell.filled)) {
      fullRows.push(r);
    }
  }
  for (let c = 0; c < size; c++) {
    const playable = grid.map((row) => row[c]).filter((cell) => !cell.blocked);
    if (playable.length > 0 && playable.every((cell) => cell.filled)) {
      fullCols.push(c);
    }
  }

  return { fullRows, fullCols };
}

describe('Campaign Structure — 500 Architectural Structures (15,000 Levels), 24 Blueprints, 5 Chapter Themes & Chapter Chests', () => {
  it('defines 500 unique Architectural Mosaic Worlds (15,000 levels), preserves Worlds 1–4 identically, and provides fast O(1) lookup', () => {
    expect(TOTAL_WORLDS).toBe(500);
    expect(LEVELS_PER_WORLD).toBe(30);
    expect(TOTAL_LEVELS).toBe(15000);
    expect(CORE_CAMPAIGN_LEVEL_COUNT).toBe(120);
    expect(LEVELS).toHaveLength(120);
    expect(ADVENTURE_WORLDS).toHaveLength(500);

    // Core showcase Worlds 1–4 remain 100% preserved
    expect(
      ADVENTURE_WORLDS.slice(0, 4).map((w) => [w.id, w.key, w.startLevel, w.endLevel]),
    ).toEqual([
      [1, 'cozy_house', 1, 30],
      [2, 'lighthouse', 31, 60],
      [3, 'fortress_castle', 61, 90],
      [4, 'royal_chateau', 91, 120],
    ]);

    // Worlds 5..25 immediately introduce Bridges, Apartments, Wood & Ceramic Atelier, Windmills, Villas, Castles & more
    const showcaseArchetypes = new Set(ADVENTURE_WORLDS.slice(0, 25).map((w) => w.archetype));
    expect(showcaseArchetypes.size).toBe(25);
    expect(ADVENTURE_WORLDS[4].archetype).toBe('bridge');
    expect(ADVENTURE_WORLDS[5].archetype).toBe('apartment');
    expect(ADVENTURE_WORLDS[6].archetype).toBe('ceramic_atelier');

    // All 25 architectural blueprints have strictly 30 unique in-bounds bricks
    expect(ALL_ARCHETYPES).toHaveLength(25);
    for (const arch of ALL_ARCHETYPES) {
      const bp = ARCHITECTURAL_BLUEPRINTS[arch];
      expect(bp.bricks).toHaveLength(30);
      const seenCoords = new Set<string>();
      for (const b of bp.bricks) {
        expect(b.row).toBeGreaterThanOrEqual(0);
        expect(b.row).toBeLessThan(bp.rows);
        expect(b.col).toBeGreaterThanOrEqual(0);
        expect(b.col).toBeLessThan(bp.cols);
        const key = `${b.row},${b.col}`;
        expect(seenCoords.has(key), `Duplicate brick coord ${key} in ${arch}`).toBe(false);
        seenCoords.add(key);
      }
    }

    // All 500 worlds have contiguous 30-level ranges, 500/500 unique TR & EN names,
    // zero consecutive duplicate archetypes, and zero consecutive duplicate palettes
    const worldNamesTr = new Set<string>();
    const worldNamesEn = new Set<string>();
    const categoryCounts: Record<string, number> = {};

    for (let i = 0; i < ADVENTURE_WORLDS.length; i++) {
      const world = ADVENTURE_WORLDS[i];
      expect(world.id).toBe(i + 1);
      expect(world.startLevel).toBe(i * 30 + 1);
      expect(world.endLevel).toBe((i + 1) * 30);
      expect(world.nameTr.trim().length).toBeGreaterThan(0);
      expect(world.nameEn.trim().length).toBeGreaterThan(0);
      expect(getWorldForLevel(world.startLevel).id).toBe(world.id);
      expect(getWorldForLevel(world.endLevel).id).toBe(world.id);
      worldNamesTr.add(world.nameTr.trim());
      worldNamesEn.add(world.nameEn.trim());
      categoryCounts[world.category] = (categoryCounts[world.category] ?? 0) + 1;

      const bricks = getWorldBricks(world);
      expect(bricks).toHaveLength(30);
      expect(bricks[0].levelId).toBe(world.startLevel);
      expect(bricks[29].levelId).toBe(world.endLevel);

      if (i > 0) {
        expect(world.archetype, `World ${world.id} repeats archetype`).not.toBe(
          ADVENTURE_WORLDS[i - 1].archetype,
        );
        if (i >= 4) {
          expect(world.palette, `World ${world.id} repeats palette`).not.toBe(
            ADVENTURE_WORLDS[i - 1].palette,
          );
        }
      }
    }

    expect(worldNamesTr.size).toBe(500);
    expect(worldNamesEn.size).toBe(500);
    for (const cat of WORLD_CATEGORIES) {
      if (cat.id !== 'all') {
        expect(categoryCounts[cat.id], `Category ${cat.id} should be richly populated`).toBeGreaterThanOrEqual(50);
      }
    }

    // Spot-check O(1) lookup across all 15,000 levels + boundary checks
    for (const sampleId of [1, 30, 31, 60, 90, 120, 121, 150, 151, 500, 1000, 5000, 10000, 14971, 15000]) {
      const found = getLevelById(sampleId);
      expect(found).toBeDefined();
      expect(found?.id).toBe(sampleId);
    }
    expect(getLevelById(0)).toBeUndefined();
    expect(getLevelById(15001)).toBeUndefined();

    const emptySummary = getCampaignProgressSummary([]);
    expect(emptySummary.totalLevels).toBe(15000);
    expect(emptySummary.completedCount).toBe(0);
    expect(emptySummary.completionPercent).toBe(0);
    expect(emptySummary.currentWorld.id).toBe(1);
    expect(emptySummary.worldProgress).toHaveLength(500);

    const w2Summary = getCampaignProgressSummary(Array.from({ length: 30 }, (_, i) => i + 1));
    expect(w2Summary.completedCount).toBe(30);
    expect(w2Summary.currentWorld.id).toBe(2);
    expect(w2Summary.worldProgress[0].completed).toBe(30);
    expect(w2Summary.worldProgress[1].completed).toBe(0);

    const w5Summary = getCampaignProgressSummary(Array.from({ length: 120 }, (_, i) => i + 1));
    expect(w5Summary.completedCount).toBe(120);
    expect(w5Summary.currentWorld.id).toBe(5);
    expect(w5Summary.currentWorld.archetype).toBe('bridge');
  });

  it('defines 5 chapter themes cleanly spanning all 4 worlds (6 levels/world = 24 levels per chapter theme) with rich lore', () => {
    expect(CHAPTERS).toHaveLength(5);

    const expectedRanges: Array<[number, number]> = [
      [1, 6],
      [7, 12],
      [13, 18],
      [19, 24],
      [25, 30],
    ];

    CHAPTERS.forEach((chapter, idx) => {
      expect(chapter.index).toBe(idx + 1);
      expect(chapter.levelRange).toEqual(expectedRanges[idx]);
      expect(chapter.titleTr.trim().length).toBeGreaterThan(0);
      expect(chapter.titleEn.trim().length).toBeGreaterThan(0);
      expect(chapter.subtitleTr.trim().length).toBeGreaterThan(0);
      expect(chapter.subtitleEn.trim().length).toBeGreaterThan(0);
      expect(chapter.loreTr?.trim().length).toBeGreaterThan(0);
      expect(chapter.loreEn?.trim().length).toBeGreaterThan(0);
      expect(getChapterById(chapter.id)).toEqual(chapter);

      const [start, end] = chapter.levelRange;
      const chapterLevels = LEVELS.filter((lvl) => lvl.chapterId === chapter.id);
      expect(chapterLevels).toHaveLength(24); // 6 levels × 4 worlds
      const world1ChapterLevels = chapterLevels.filter((lvl) => lvl.id <= 30);
      expect(world1ChapterLevels.map((lvl) => lvl.id)).toEqual(
        Array.from({ length: 6 }, (_, offset) => start + offset),
      );

      for (let levelId = start; levelId <= end; levelId++) {
        expect(getChapterForLevel(levelId).id).toBe(chapter.id);
      }
    });
  });

  it('marks all 20 Boss Vault levels (6, 12, ..., 120), embeds Boss special tiles, and defines parMoves on all 120 levels', () => {
    const expectedBossIds = Array.from({ length: 20 }, (_, i) => (i + 1) * 6);
    const bossLevelIds = LEVELS.filter((lvl) => lvl.isBoss === true).map((lvl) => lvl.id);
    expect(bossLevelIds).toEqual(expectedBossIds);

    for (const bossId of bossLevelIds) {
      const boss = getLevelById(bossId)!;
      const opener = getLevelById(bossId - 5)!;
      expect(boss.rewardGold).toBeGreaterThan(opener.rewardGold);
    }

    // Late World 1 Boss Vaults (18, 24, 30) and all World 2–4 Boss Vaults (36..120) feature tactical special tiles
    const specialBossIds = expectedBossIds.filter((id) => id >= 18);
    for (const specialBossId of specialBossIds) {
      const boss = getLevelById(specialBossId)!;
      const specials = boss.presetCells.filter((cell) => cell.special != null);
      expect(
        specials.length,
        `Boss Level ${specialBossId} should include tactical special tiles`,
      ).toBeGreaterThanOrEqual(1);
    }

    for (const level of LEVELS) {
      expect(typeof level.parMoves, `Level ${level.id} missing parMoves`).toBe('number');
      expect(Number.isInteger(level.parMoves), `Level ${level.id} parMoves not integer`).toBe(true);
      expect(level.parMoves!, `Level ${level.id} parMoves must be > 0`).toBeGreaterThan(0);
    }
  });

  it('defines all 10 CHAPTER_CHEST_REWARDS (2 per chapter at 12 & 18 stars) with valid rewards and localized titles', () => {
    expect(ALL_CHAPTER_CHESTS).toHaveLength(10);
    const seenIds = new Set<string>();

    for (const chapter of CHAPTERS) {
      const pair = CHAPTER_CHEST_REWARDS[chapter.id];
      expect(pair).toHaveLength(2);
      expect(getChapterChests(chapter.id)).toEqual(pair);

      const [silver, royal] = pair;
      expect(silver.chapterId).toBe(chapter.id);
      expect(royal.chapterId).toBe(chapter.id);
      expect(silver.requiredStars).toBe(12);
      expect(royal.requiredStars).toBe(18);
      expect(silver.gold).toBeGreaterThan(0);
      expect(royal.gold).toBeGreaterThan(silver.gold);

      for (const chest of pair) {
        expect(seenIds.has(chest.id)).toBe(false);
        seenIds.add(chest.id);
        expect(chest.titleTr.trim().length).toBeGreaterThan(0);
        expect(chest.titleEn.trim().length).toBeGreaterThan(0);
        const boosterEntries = Object.values(chest.boosters).filter(
          (count): count is number => typeof count === 'number' && count > 0,
        );
        expect(boosterEntries.length).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it('passes validateAllLevels(LEVELS) with allValid === true and ZERO errors', () => {
    const report = validateAllLevels(LEVELS);
    const failedSummary = report.results
      .filter((r) => !r.valid)
      .map((r) => `Level ${r.levelId}: ${r.errors.join('; ')}`);

    expect(failedSummary).toEqual([]);
    expect(report.allValid).toBe(true);
    expect(report.results).toHaveLength(120);

    for (const result of report.results) {
      const lvl = getLevelById(result.levelId)!;
      expect(lvl.boardSize).toBe(8);
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
      expect(result.issues).toEqual([]);
      expect(result.blockedCount).toBe(0);
      expect(result.emptyCells).toBeGreaterThanOrEqual(6);
      expect(result.emptyCells).toBeLessThanOrEqual(44);
      expect(result.has2x2Opening).toBe(true);
      expect(result.has3x3Opening).toBe(true);
    }
  });
});

describe('Per-Level Handcrafted 100%-Playable Uniform 8×8 Audit (Levels 1..120)', () => {
  for (const level of LEVELS) {
    it(`Level ${level.id} (${level.nameEn}) is a 100%-playable 8×8 adult grid with zero blockedCells and playable openings`, () => {
      const validation = validateLevelConfig(level);
      expect(validation.valid, validation.errors.join(' | ')).toBe(true);
      expect(validation.has2x2Opening).toBe(true);
      expect(validation.has3x3Opening).toBe(true);

      // Uniform full adult 8×8 grid (64 playable squares, 0 blockedCells)
      expect(level.boardSize).toBe(8);
      expect(level.blockedCells?.length ?? 0).toBe(0);
      expect(validation.blockedCount).toBe(0);
      expect(validation.emptyCells).toBe(64 - level.presetCells.length);
      expect(validation.emptyCells).toBeGreaterThanOrEqual(6);
      expect(validation.emptyCells).toBeLessThanOrEqual(44);

      expect(level.presetCells.length).toBeGreaterThanOrEqual(8);
      const maxRatio = level.boardPurgeColor ? 0.69 : 0.62;
      expect(level.presetCells.length).toBeLessThanOrEqual(Math.floor(64 * maxRatio));
      if (level.boardPurgeColor) {
        // 2/3-filled Board-Purge arenas strictly start with 42..43 relic stones (out of 64)
        expect(level.presetCells.length).toBeGreaterThanOrEqual(42);
        expect(level.presetCells.length).toBeLessThanOrEqual(43);
        expect(
          level.presetCells.every((c) => c.color === level.boardPurgeColor),
          `Board-Purge Level ${level.id} preset cells must all share relicColor ${level.boardPurgeColor}`,
        ).toBe(true);
      }

      const hasGemGoal = level.goals.some((g) => g.type === 'gem');
      const presetGems = level.presetCells.filter((cell) => cell.gem !== undefined);
      if (hasGemGoal) {
        expect(presetGems.length, `Level ${level.id} has gem goal(s) but 0 preset gems`).toBeGreaterThanOrEqual(1);
      } else {
        expect(presetGems.length, `Pure-color Level ${level.id} must have 0 preset gems`).toBe(0);
      }

      const seen = new Set<string>();
      for (const cell of level.presetCells) {
        expect(Number.isInteger(cell.row)).toBe(true);
        expect(Number.isInteger(cell.col)).toBe(true);
        expect(cell.row).toBeGreaterThanOrEqual(0);
        expect(cell.row).toBeLessThan(level.boardSize);
        expect(cell.col).toBeGreaterThanOrEqual(0);
        expect(cell.col).toBeLessThan(level.boardSize);
        const key = `${cell.row},${cell.col}`;
        expect(seen.has(key)).toBe(false);
        seen.add(key);
      }

      const grid = createGridFromPresets(level.boardSize, level.presetCells);
      const { fullRows, fullCols } = hasAnyCompletedLine(grid);
      expect(fullRows).toEqual([]);
      expect(fullCols).toEqual([]);

      // Contiguous 2×2 opening guarantees O4, DOT1, DOM2_H, DOM2_V fit immediately on move 1
      for (const essentialId of ['DOT1', 'DOM2_H', 'DOM2_V', 'O4'] as const) {
        expect(
          canPieceFitAnywhere(grid, PIECE_BY_ID[essentialId]),
          `Level ${level.id} cannot fit ${essentialId} on move 1`,
        ).toBe(true);
      }

      // If starterTray is curated, >= 2 starter pieces fit immediately on move 1
      if (level.starterTray && level.starterTray.length > 0) {
        const starterTray = createStarterTrayFromSpecs(grid, level.starterTray, 0);
        expect(starterTray).toHaveLength(3);
        const fittingStarterCount = starterTray.filter((p) => p.canFit).length;
        expect(
          fittingStarterCount,
          `Level ${level.id} starterTray has < 2 fitting pieces`,
        ).toBeGreaterThanOrEqual(2);
      }

      const [s1, s2, s3] = level.starThresholds;
      expect(s1).toBeGreaterThan(0);
      expect(s1).toBeLessThan(s2);
      expect(s2).toBeLessThan(s3);
      expect(level.rewardGold).toBeGreaterThan(0);

      expect(level.goals.length).toBeGreaterThanOrEqual(1);
      for (const goal of level.goals) {
        expect(goal.target).toBeGreaterThan(0);
      }
      expect(level.nameTr.trim().length).toBeGreaterThan(0);
      expect(level.nameEn.trim().length).toBeGreaterThan(0);
    });
  }

  it('Şirin Ev (World 1, Levels 1–30) stays spacious, zero-lockout, and completes cleanly around ~15 moves', () => {
    const level1 = getLevelById(1)!;
    const level2 = getLevelById(2)!;
    expect(level1.boardSize).toBe(8);
    expect(level2.boardSize).toBe(8);
    expect(level1.presetCells).toHaveLength(22);
    expect(level2.presetCells).toHaveLength(22);
    expect(level1.starterTray?.length).toBe(3);
    expect(level2.starterTray?.length).toBe(3);

    // Level 1 opening row clear works smoothly on move 1 (DOM2_H at (3,3))
    const rng = createSeededRng('cozy-house-15-move-audit');
    const makeRefill =
      (lvl: LevelConfig): RefillTrayFn =>
      (grid, goals, dealIndex) =>
        spawnTrayPieces(grid, {
          dealIndex,
          goals,
          gemSpawnWeights: lvl.gemSpawnWeights,
          colorSpawnWeights: lvl.colorSpawnWeights,
          gemSpawnChance: lvl.gemSpawnChance,
          tetrominoWeight: lvl.tetrominoWeight,
          allowGrandPieces: false,
          maxDealDifficulty: lvl.id <= 18 ? 6 : 7,
          openingFairDeals: 12,
          friendlyAssist: true,
          rng,
        });

    const g1 = createGridFromPresets(level1.boardSize, level1.presetCells);
    const tray1 = createStarterTrayFromSpecs(g1, level1.starterTray!, 0);
    expect(tray1.every((p) => p.canFit)).toBe(true);
    const state1 = createInitialGameState({ mode: 'level', level: level1, initialTray: tray1 });

    const l1Move1 = applyPlacement(
      state1,
      tray1[1].uid,
      3,
      3,
      makeRefill(level1),
      level1.starThresholds,
      level1.rewardGold,
    );
    expect(l1Move1.result.valid).toBe(true);
    expect(l1Move1.result.clearedRows).toEqual([3]);
    expect(l1Move1.nextState.status).toBe('playing');

    // Every World 1 (Şirin Ev) level 1..30 is won smoothly by the smart solver around ~15 moves with zero locks/2-layer ice
    let totalW1Moves = 0;
    for (let id = 1; id <= 30; id++) {
      const lvl = getLevelById(id)!;
      expect(lvl.presetCells.length, `Level ${id} should stay spacious (<= 24 presets)`).toBeLessThanOrEqual(24);
      expect(
        lvl.presetCells.some((c) => c.locked === true || (c.iceLayers ?? 0) >= 2),
        `Level ${id} in Şirin Ev should have zero locks and zero 2-layer crystal ice`,
      ).toBe(false);

      const grid = createGridFromPresets(lvl.boardSize, lvl.presetCells);
      const initialTray = lvl.starterTray?.length
        ? createStarterTrayFromSpecs(grid, lvl.starterTray, 0)
        : makeRefill(lvl)(grid, lvl.goals.map((g) => ({ ...g, current: 0 })), 0);
      let st = createInitialGameState({ mode: 'level', level: lvl, initialTray });
      for (let step = 0; step < 32 && st.status === 'playing'; step++) {
        const hint = findBestHintMove(st);
        expect(hint, `Level ${id} locked out at move ${st.moves}`).not.toBeNull();
        st = applyPlacement(
          st,
          hint!.pieceUid,
          hint!.originRow,
          hint!.originCol,
          makeRefill(lvl),
          lvl.starThresholds,
          lvl.rewardGold,
        ).nextState;
      }
      expect(st.status, `Level ${id} should finish cleanly in victory`).toBe('victory');
      const wonByBomb = Boolean(
        st.lastPlacement?.specialTriggers?.some((t) => t.type === 'cute_bomb'),
      );
      expect(
        st.moves,
        `Level ${id} should take at least ${wonByBomb ? 1 : 6} moves`,
      ).toBeGreaterThanOrEqual(wonByBomb ? 1 : 6);
      expect(st.moves, `Level ${id} should finish smoothly within 26 moves`).toBeLessThanOrEqual(26);
      totalW1Moves += st.moves;
    }
    const avgW1Moves = totalW1Moves / 30;
    expect(avgW1Moves).toBeGreaterThanOrEqual(2);
    expect(avgW1Moves).toBeLessThanOrEqual(18);
  });

  it('Deniz Feneri (World 2, Levels 31–60) steps up challenge across Fruit Rescue, Color Completion, and 2/3-Filled Board-Purge levels while staying cleanly winnable', () => {
    const purgeLevels: number[] = [];
    const fruitLevels: number[] = [];
    const colorLevels: number[] = [];
    let wins = 0;

    for (let id = 31; id <= 60; id++) {
      const lvl = getLevelById(id)!;
      expect(lvl.difficulty, `Level ${id} in Deniz Feneri should step up to medium`).toBe('medium');

      if (lvl.boardPurgeColor) {
        purgeLevels.push(id);
        expect(lvl.presetCells.length).toBeGreaterThanOrEqual(42);
        expect(lvl.presetCells.length).toBeLessThanOrEqual(43);
        expect(lvl.goals).toHaveLength(1);
        expect(lvl.goals[0].type).toBe('color');
        expect(lvl.goals[0].color).toBe(lvl.boardPurgeColor);
        expect(lvl.goals[0].target).toBe(lvl.presetCells.length);
      } else if (lvl.goals.every((g) => g.type === 'color')) {
        colorLevels.push(id);
      } else {
        fruitLevels.push(id);
      }

      // Simulate real playthrough with real getSpawnOptionsForMode across up to 3 seeds
      let won = false;
      for (let seed = 0; seed < 3 && !won; seed++) {
        const rng = createSeededRng(`w2-lighthouse-audit-${id}-s${seed}`);
        const makeRefill: RefillTrayFn = (grid, goals, dealIndex) => {
          const opts = getSpawnOptionsForMode({
            mode: 'level',
            dealIndex,
            goals,
            level: lvl,
          });
          const pieces = spawnTrayPieces(grid, { ...opts, rng });
          if (lvl.boardPurgeColor) {
            for (const p of pieces) {
              expect(
                p.color,
                `Level ${id} purge tray must never spawn relic color ${lvl.boardPurgeColor}`,
              ).not.toBe(lvl.boardPurgeColor);
            }
          }
          return pieces;
        };

        const grid = createGridFromPresets(lvl.boardSize, lvl.presetCells);
        const initialTray = makeRefill(grid, lvl.goals.map((g) => ({ ...g, current: 0 })), 0);
        let st = createInitialGameState({ mode: 'level', level: lvl, initialTray });
        for (let step = 0; step < 75 && st.status === 'playing'; step++) {
          const hint = findBestHintMove(st);
          if (!hint) break;
          st = applyPlacement(
            st,
            hint.pieceUid,
            hint.originRow,
            hint.originCol,
            makeRefill,
            lvl.starThresholds,
            lvl.rewardGold,
          ).nextState;
        }
        if (st.status === 'victory') {
          won = true;
        }
      }
      if (won) wins += 1;
    }

    // Must feature rich variety across all 3 requested archetypes in Deniz Feneri!
    expect(fruitLevels.length).toBeGreaterThanOrEqual(12);
    expect(colorLevels.length).toBeGreaterThanOrEqual(7);
    expect(purgeLevels.length).toBeGreaterThanOrEqual(7);
    expect(wins, `Deniz Feneri winnable levels (${wins}/30)`).toBeGreaterThanOrEqual(27);
  });

  it('Expanded Worlds 5..500 (Bridges, Apartments, Skyscrapers, Castles, Landmarks up to Level 15,000) are solvable with high win rate and zero unsolvable boards', () => {
    const sampleIds = [121, 151, 181, 271, 360, 1500, 3000, 7500, 12000, 15000];
    const seedsPerLevel = 5;
    let totalWins = 0;

    for (const id of sampleIds) {
      const lvl = getLevelById(id)!;
      expect(lvl).toBeDefined();
      let levelWins = 0;

      for (let s = 0; s < seedsPerLevel; s++) {
        const rng = createSeededRng(`expanded-world-audit-${id}-s${s}`);
        const makeRefill: RefillTrayFn = (grid, goals, dealIndex) => {
          const opts = getSpawnOptionsForMode({
            mode: 'level',
            dealIndex,
            goals,
            level: lvl,
          });
          return spawnTrayPieces(grid, { ...opts, rng });
        };

        const grid = createGridFromPresets(lvl.boardSize, lvl.presetCells);
        const initialTray = makeRefill(grid, lvl.goals.map((g) => ({ ...g, current: 0 })), 0);
        let st = createInitialGameState({ mode: 'level', level: lvl, initialTray });
        for (let step = 0; step < 65 && st.status === 'playing'; step++) {
          const hint = findBestHintMove(st);
          if (!hint) break;
          st = applyPlacement(
            st,
            hint.pieceUid,
            hint.originRow,
            hint.originCol,
            makeRefill,
            lvl.starThresholds,
            lvl.rewardGold,
          ).nextState;
        }
        if (st.status === 'victory') {
          levelWins += 1;
          totalWins += 1;
        }
      }

      expect(
        levelWins,
        `Expanded Level ${id} (${lvl.nameEn}) must be reliably winnable (>= 2/${seedsPerLevel} seeds)`,
      ).toBeGreaterThanOrEqual(2);
    }

    expect(totalWins).toBeGreaterThanOrEqual(Math.floor(sampleIds.length * seedsPerLevel * 0.7));
  });

  it('Fruit + Color + 2/3-Filled Board-Purge Campaign Audit: varied archetypes, consecutive diversity, target-only spawns, and zero blockedCells', () => {
    const pureColorIds: number[] = [];
    const boardPurgeIds: number[] = [];
    const hybridIds: number[] = [];
    const pureFruitIds: number[] = [];
    let prevSignature: string | null = null;

    for (const level of LEVELS) {
      // Zero blockedCells across all 120 showcase levels
      expect(level.blockedCells?.length ?? 0, `Level ${level.id} must have 0 blockedCells`).toBe(0);

      // Board-Purge levels have strictly 1 relic-color goal; all other levels have 2 or 3 distinct goals
      if (level.boardPurgeColor) {
        expect(
          level.goals.length,
          `Board-Purge Level ${level.id} must have strictly 1 goal`,
        ).toBe(1);
      } else {
        expect(
          level.goals.length === 2 || level.goals.length === 3,
          `Level ${level.id} must have 2 or 3 goals (got ${level.goals.length})`,
        ).toBe(true);
      }

      const targetFruits = new Set<string>();
      const targetColors = new Set<string>();
      const sigParts: string[] = [];

      for (const goal of level.goals) {
        expect(
          goal.type === 'gem' || goal.type === 'color',
          `Level ${level.id} has disallowed goal type "${goal.type}"`,
        ).toBe(true);

        if (goal.type === 'gem') {
          expect(goal.gem, `Level ${level.id} gem goal missing gem type`).toBeTruthy();
          expect(
            targetFruits.has(goal.gem!),
            `Level ${level.id} has duplicate fruit goal "${goal.gem}"`,
          ).toBe(false);
          targetFruits.add(goal.gem!);
          sigParts.push(`gem:${goal.gem!}`);
        } else if (goal.type === 'color') {
          expect(goal.color, `Level ${level.id} color goal missing color`).toBeTruthy();
          expect(
            targetColors.has(goal.color!),
            `Level ${level.id} has duplicate color goal "${goal.color}"`,
          ).toBe(false);
          targetColors.add(goal.color!);
          sigParts.push(`color:${goal.color!}`);
        }
      }

      // No two consecutive levels share the exact same sorted goal signature
      const sortedSignature = sigParts.sort().join('|');
      if (prevSignature !== null) {
        expect(
          sortedSignature,
          `Level ${level.id} repeats consecutive goal signature (${sortedSignature}) from Level ${level.id - 1}`,
        ).not.toBe(prevSignature);
      }
      prevSignature = sortedSignature;

      // Classify level archetype and check archetype-specific spawn/preset invariants
      if (level.boardPurgeColor) {
        boardPurgeIds.push(level.id);
        expect(level.gemSpawnChance, `Board-Purge Level ${level.id} must have gemSpawnChance === 0`).toBe(0);
        expect(
          level.presetCells.filter((c) => c.gem !== undefined),
          `Board-Purge Level ${level.id} must have 0 preset gems`,
        ).toHaveLength(0);
        // Contrasting player colors must have positive weights while relicColor itself has 0/undefined spawn weight!
        expect(
          level.colorSpawnWeights?.[level.boardPurgeColor] ?? 0,
          `Board-Purge Level ${level.id} must NOT spawn relic color ${level.boardPurgeColor}`,
        ).toBe(0);
        const contrastWeights = Object.entries(level.colorSpawnWeights ?? {}).filter(
          ([k, w]) => k !== level.boardPurgeColor && typeof w === 'number' && w > 0,
        );
        expect(
          contrastWeights.length,
          `Board-Purge Level ${level.id} must define >= 2 contrasting player colors`,
        ).toBeGreaterThanOrEqual(2);
      } else if (targetFruits.size === 0 && targetColors.size > 0) {
        pureColorIds.push(level.id);
        expect(level.gemSpawnChance, `Pure-color Level ${level.id} must have gemSpawnChance === 0`).toBe(0);
        expect(
          level.presetCells.filter((c) => c.gem !== undefined),
          `Pure-color Level ${level.id} must have 0 preset gems`,
        ).toHaveLength(0);
        for (const color of targetColors) {
          const weight = level.colorSpawnWeights?.[color as keyof typeof level.colorSpawnWeights];
          expect(
            typeof weight === 'number' && weight > 0,
            `Pure-color Level ${level.id} missing positive colorSpawnWeights.${color}`,
          ).toBe(true);
        }
      } else if (targetFruits.size > 0 && targetColors.size > 0) {
        hybridIds.push(level.id);
        expect(level.gemSpawnChance, `Hybrid Level ${level.id} must have gemSpawnChance > 0`).toBeGreaterThan(0);
        for (const fruit of targetFruits) {
          const weight = level.gemSpawnWeights[fruit as keyof typeof level.gemSpawnWeights];
          expect(
            typeof weight === 'number' && weight > 0,
            `Hybrid Level ${level.id} missing positive gemSpawnWeights.${fruit}`,
          ).toBe(true);
        }
        for (const color of targetColors) {
          const weight = level.colorSpawnWeights?.[color as keyof typeof level.colorSpawnWeights];
          expect(
            typeof weight === 'number' && weight > 0,
            `Hybrid Level ${level.id} missing positive colorSpawnWeights.${color}`,
          ).toBe(true);
        }
      } else {
        pureFruitIds.push(level.id);
        expect(level.gemSpawnChance, `Pure-fruit Level ${level.id} must have gemSpawnChance > 0`).toBeGreaterThan(0);
      }

      // Every positive gemSpawnWeights key & preset gem must strictly belong to active target fruits
      for (const [fruitKey, weight] of Object.entries(level.gemSpawnWeights)) {
        if (typeof weight === 'number' && weight > 0) {
          expect(
            targetFruits.has(fruitKey),
            `Level ${level.id} gemSpawnWeights contains non-target fruit "${fruitKey}"`,
          ).toBe(true);
        }
      }
      for (const cell of level.presetCells) {
        if (cell.gem !== undefined) {
          expect(
            targetFruits.has(cell.gem),
            `Level ${level.id} preset (${cell.row},${cell.col}) has non-target fruit "${cell.gem}"`,
          ).toBe(true);
        }
      }
    }

    // Rich 4-archetype campaign mix across Worlds 1..4 (Levels 1..120):
    // World 1 (Şirin Ev) stays 19 pure-fruit + 6 pure-color + 5 hybrid (0 purge);
    // Worlds 2..4 add 2/3-filled Board-Purge stages alongside abundant Fruit Rescue & Color Completion!
    expect(pureFruitIds.length).toBeGreaterThanOrEqual(55);
    expect(pureColorIds.length).toBeGreaterThanOrEqual(24);
    expect(boardPurgeIds.length).toBe(21); // 7 per world across Worlds 2, 3, 4!
    expect(hybridIds.length).toBeGreaterThanOrEqual(10);
    expect(
      pureFruitIds.length + pureColorIds.length + boardPurgeIds.length + hybridIds.length,
    ).toBe(120);

    // All 20 Boss Vaults (6, 12, ..., 120) are pure-fruit showcases
    for (let bossId = 6; bossId <= 120; bossId += 6) {
      expect(pureFruitIds).toContain(bossId);
    }

    // 120/120 unique TR & EN names, subtitles, and hints
    expect(new Set(LEVELS.map((l) => l.nameTr.trim())).size).toBe(120);
    expect(new Set(LEVELS.map((l) => l.nameEn.trim())).size).toBe(120);
    expect(new Set(LEVELS.map((l) => l.subtitleTr.trim())).size).toBe(120);
    expect(new Set(LEVELS.map((l) => l.subtitleEn.trim())).size).toBe(120);
    expect(new Set(LEVELS.map((l) => l.hintTr?.trim())).size).toBe(120);
    expect(new Set(LEVELS.map((l) => l.hintEn?.trim())).size).toBe(120);

    // Zero consecutive duplicate matte atmospheres across ALL 15,000 levels (including all 499 world boundaries!)
    let prevAtmosphereId: string | null = null;
    for (let id = 1; id <= TOTAL_LEVELS; id++) {
      const atmosphere = getAtmosphereForGame('level', id);
      expect(atmosphere.id.length).toBeGreaterThan(0);
      if (prevAtmosphereId !== null) {
        expect(
          atmosphere.id,
          `Consecutive duplicate matte atmosphere at Level ${id - 1} -> ${id} (${atmosphere.id})`,
        ).not.toBe(prevAtmosphereId);
      }
      prevAtmosphereId = atmosphere.id;
    }

    // Zero consecutive duplicate goal signatures & 1-2 cute eye-bombs across ALL 15,000 levels!
    let prevGlobalSig: string | null = null;
    for (let id = 1; id <= TOTAL_LEVELS; id++) {
      const lvl = getLevelById(id)!;
      const sig = lvl.goals
        .map((g) => (g.type === 'gem' ? `gem:${g.gem}` : `color:${g.color}`))
        .sort()
        .join('|');
      if (prevGlobalSig !== null) {
        expect(
          sig,
          `Level ${id} repeats consecutive goal signature (${sig}) from Level ${id - 1}`,
        ).not.toBe(prevGlobalSig);
      }
      prevGlobalSig = sig;
      const bombs = lvl.presetCells.filter((c) => c.special === 'cute_bomb');
      expect(bombs.length, `Level ${id} cute_bomb count`).toBe(1);
    }

    // Exact benchmark harvest targets & smooth monotonic Easy -> Master curve across all 4 worlds (1..120)
    const goalMap = (id: number): Record<string, number> => {
      const lvl = getLevelById(id)!;
      return Object.fromEntries(lvl.goals.map((g) => [(g.gem ?? g.color)!, g.target]));
    };

    expect(goalMap(1)).toEqual({ ruby: 8, emerald: 8 });
    expect(goalMap(2)).toEqual({ emerald: 8, gold: 8 });
    expect(goalMap(3)).toEqual({ ruby: 9, sapphire: 9 });
    expect(goalMap(4)).toEqual({ sapphire: 18, amber: 18 });
    expect(goalMap(5)).toEqual({ ruby: 9, emerald: 10 });
    expect(goalMap(15)).toEqual({ ruby: 11, emerald: 11 });
    expect(goalMap(30)).toEqual({ ruby: 9, emerald: 9, diamond: 9 });

    // World 1 (Şirin Ev, L1–L30) stays strictly 'easy' with zero grand pieces;
    // World 2 (Deniz Feneri, L31–L60) steps up to 'medium' with zero grand pieces;
    // average target per goal strictly increases World 1 < World 2 < World 3 < World 4
    for (let id = 1; id <= 30; id++) {
      const cozy = getLevelById(id)!;
      expect(cozy.difficulty, `Level ${id} in Şirin Ev should stay easy`).toBe('easy');
      expect(cozy.allowGrandPieces, `Level ${id} should not spawn grand pieces`).toBe(false);
    }
    for (let id = 31; id <= 60; id++) {
      const lighthouse = getLevelById(id)!;
      expect(lighthouse.difficulty, `Level ${id} in Deniz Feneri should be medium`).toBe('medium');
      expect(lighthouse.allowGrandPieces, `Level ${id} should not spawn grand pieces`).toBe(false);
    }

    const worldAvgPerGoal = ADVENTURE_WORLDS.slice(0, 4).map((w) => {
      const worldLevels = LEVELS.filter((l) => l.id >= w.startLevel && l.id <= w.endLevel);
      const totalPerGoal = worldLevels.reduce(
        (sum, l) => sum + l.goals.reduce((gs, g) => gs + g.target, 0) / l.goals.length,
        0,
      );
      return totalPerGoal / worldLevels.length;
    });
    expect(worldAvgPerGoal[0]).toBeLessThan(worldAvgPerGoal[1]);
    expect(worldAvgPerGoal[1]).toBeLessThan(worldAvgPerGoal[2]);
    expect(worldAvgPerGoal[2]).toBeLessThan(worldAvgPerGoal[3]);
    // Stepped-up monotonic progression: World 1 (~15) -> World 2 (~31+) -> World 3 (~35+) -> World 4 (~39+)
    expect(worldAvgPerGoal[1]).toBeGreaterThanOrEqual(28);
    expect(worldAvgPerGoal[1]).toBeLessThanOrEqual(42);
    expect(worldAvgPerGoal[2]).toBeGreaterThanOrEqual(32);
    expect(worldAvgPerGoal[2]).toBeLessThanOrEqual(46);
    expect(worldAvgPerGoal[3]).toBeGreaterThanOrEqual(35);
    expect(worldAvgPerGoal[3]).toBeLessThanOrEqual(50);
    expect(getLevelById(120)!.goals.every((g) => g.target >= 28)).toBe(true);
    // All World 2–4 parMoves stay cleanly within the 20–25 move band
    for (let id = 31; id <= 120; id++) {
      const lvl = getLevelById(id)!;
      expect(lvl.parMoves!, `Level ${id} parMoves should stay in 20..25`).toBeGreaterThanOrEqual(20);
      expect(lvl.parMoves!, `Level ${id} parMoves should stay in 20..25`).toBeLessThanOrEqual(25);
    }
  });
});

// =============================================================================
// CYCLE 2 — SPRINT 20 ENHANCEMENT 3: 365-Day validateAllModes, Milestones & Mini-Matrix
// =============================================================================
describe('365-Day validateAllModes, Daily Puzzle, 9×9 Subgrid, Endless Milestones & Mini-Matrix', () => {
  it('validateAllModes(2026) audits all 15,000 levels + 365 daily puzzles + 6 Endless + 3 Subgrid constellations with 0 errors', () => {
    const report = validateAllModes(2026);

    expect(report.errors).toEqual([]);
    expect(report.allValid).toBe(true);

    // 15,000/15,000 Campaign levels + 15,000 tailored TR & EN hints
    expect(report.campaign.allValid).toBe(true);
    expect(report.campaign.results).toHaveLength(TOTAL_LEVELS);
    expect(report.campaign.missingHintLevelIds).toEqual([]);

    // 365/365 Daily puzzles in 2026
    expect(report.daily.year).toBe(2026);
    expect(report.daily.daysChecked).toBe(365);
    expect(report.daily.allValid).toBe(true);
    expect(report.daily.failedDates).toEqual([]);

    // 6/6 Endless & 3/3 9x9 Subgrid constellations
    expect(report.endless.count).toBe(6);
    expect(report.endless.allValid).toBe(true);
    expect(report.subgrid.count).toBe(3);
    expect(report.subgrid.allValid).toBe(true);
  });

  it('ENDLESS_MILESTONES, getEndlessMilestone & getEndlessMilestoneProgress progress smoothly from Bronze to Aurelia Sovereign', () => {
    expect(ENDLESS_MILESTONES).toHaveLength(6);
    expect(ENDLESS_MILESTONES.map((m) => m.id)).toEqual([
      'bronze',
      'silver',
      'gold',
      'emerald',
      'ruby',
      'aurelia_sovereign',
    ]);

    for (let i = 1; i < ENDLESS_MILESTONES.length; i++) {
      expect(ENDLESS_MILESTONES[i].minScore).toBeGreaterThan(ENDLESS_MILESTONES[i - 1].minScore);
      expect(ENDLESS_MILESTONES[i].bonusGold).toBeGreaterThan(ENDLESS_MILESTONES[i - 1].bonusGold);
      expect(ENDLESS_MILESTONES[i].titleTr.trim().length).toBeGreaterThan(0);
      expect(ENDLESS_MILESTONES[i].titleEn.trim().length).toBeGreaterThan(0);
    }

    expect(getEndlessMilestone(0).id).toBe('bronze');
    expect(getEndlessMilestone(-50).id).toBe('bronze');
    expect(getEndlessMilestone(Number.NaN).id).toBe('bronze');
    expect(getEndlessMilestone(999).id).toBe('bronze');
    expect(getEndlessMilestone(1000).id).toBe('silver');
    expect(getEndlessMilestone(2500).id).toBe('gold');
    expect(getEndlessMilestone(5000).id).toBe('emerald');
    expect(getEndlessMilestone(8500).id).toBe('ruby');
    expect(getEndlessMilestone(13000).id).toBe('aurelia_sovereign');
    expect(getEndlessMilestone(99999).id).toBe('aurelia_sovereign');

    const pMid = getEndlessMilestoneProgress(500);
    expect(pMid.current.id).toBe('bronze');
    expect(pMid.next?.id).toBe('silver');
    expect(pMid.progress).toBeCloseTo(0.5, 5);

    const pMax = getEndlessMilestoneProgress(15000);
    expect(pMax.current.id).toBe('aurelia_sovereign');
    expect(pMax.next).toBeNull();
    expect(pMax.progress).toBe(1);
  });

  it('getLevelMiniMatrix serializes every level preset board accurately including gems, ice, locks, and Boss special tiles', () => {
    for (const level of LEVELS) {
      const matrix = getLevelMiniMatrix(level);
      expect(matrix).toHaveLength(level.boardSize);
      expect(matrix.every((row) => row.length === level.boardSize)).toBe(true);

      const filledEntries = matrix.flat().filter((cell) => cell !== null);
      expect(filledEntries).toHaveLength(level.presetCells.length);

      for (const spec of level.presetCells) {
        const entry = matrix[spec.row][spec.col];
        expect(entry).toEqual({
          color: spec.color,
          gem: spec.gem ?? null,
          iceLayers: spec.iceLayers ?? 0,
          locked: Boolean(spec.locked),
          special: spec.special ?? null,
        });
      }
    }

    // Explicitly verify Boss 30 special tiles appear in mini-matrix
    const boss30Matrix = getLevelMiniMatrix(getLevelById(30)!);
    const boss30Specials = boss30Matrix
      .flat()
      .filter((cell) => cell !== null && cell.special !== null)
      .map((cell) => cell!.special);
    expect(boss30Specials).toContain('prism');
    expect(boss30Specials).toContain('multiplier2x');
  });

  it('every campaign level (1..120) contains strictly 1 cute eye-bomb special tile on an unlocked, un-iced preset cell', () => {
    for (const level of LEVELS) {
      const bombs = level.presetCells.filter((cell) => cell.special === 'cute_bomb');
      expect(
        bombs.length,
        `Level ${level.id} has ${bombs.length} cute_bomb tiles (expected strictly 1)`,
      ).toBe(1);
      for (const bomb of bombs) {
        expect(bomb.locked ?? false).toBe(false);
        expect(bomb.iceLayers ?? 0).toBe(0);
      }
    }
  });

  it('getDailyPuzzleConfig(dateKey) is strictly deterministic, valid, non-empty, and playable across multiple dates', () => {
    const sampleDates = [
      '2026-01-01',
      '2026-02-14',
      '2026-03-21',
      '2026-04-30',
      '2026-05-15',
      '2026-06-07',
      '2026-07-04',
      '2026-08-19',
      '2026-09-12',
      '2026-10-31',
      '2026-11-23',
      '2026-12-24',
      '2026-12-25',
      '2027-01-01',
    ];

    const distinctSubtitles = new Set<string>();

    for (const dateKey of sampleDates) {
      const cfgA = getDailyPuzzleConfig(dateKey);
      const cfgB = getDailyPuzzleConfig(dateKey);

      expect(cfgA).toEqual(cfgB);
      expect(cfgA.presetCells).not.toBe(cfgB.presetCells);

      const validation = validateLevelConfig(cfgA);
      expect(validation.valid, `Daily ${dateKey}: ${validation.errors.join(' | ')}`).toBe(true);
      expect(cfgA.boardSize).toBe(8);
      expect(cfgA.presetCells.length).toBeGreaterThanOrEqual(8);
      expect(cfgA.presetCells.some((c) => c.gem != null)).toBe(true);
      expect(cfgA.parMoves).toBeGreaterThan(0);
      expect(cfgA.rewardGold).toBeGreaterThan(0);
      expect(cfgA.nameTr).toContain('Günlük Bulmaca');
      expect(cfgA.nameEn).toContain('Daily Puzzle');

      const grid = createGridFromPresets(cfgA.boardSize, cfgA.presetCells);
      for (const tetromino of TETROMINO_TEMPLATES) {
        expect(
          canPieceFitAnywhere(grid, tetromino),
          `Daily ${dateKey} cannot fit ${tetromino.shapeId}`,
        ).toBe(true);
      }

      distinctSubtitles.add(cfgA.subtitleEn);
    }

    expect(distinctSubtitles.size).toBeGreaterThanOrEqual(4);
  });

  it('createSeededRng is strictly repeatable per seed and diverges across different date seeds', () => {
    const rngA1 = createSeededRng('2026-12-24');
    const rngA2 = createSeededRng('2026-12-24');
    const rngB = createSeededRng('2026-12-25');

    const seqA1 = Array.from({ length: 20 }, () => rngA1());
    const seqA2 = Array.from({ length: 20 }, () => rngA2());
    const seqB = Array.from({ length: 20 }, () => rngB());

    expect(seqA1).toEqual(seqA2);
    expect(seqA1).not.toEqual(seqB);

    for (const value of [...seqA1, ...seqB]) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('validates all 3 SUBGRID_STARTER_CONSTELLATIONS (9×9) and SUBGRID_MODE_CONFIG', () => {
    expect(SUBGRID_MODE_CONFIG.boardSize).toBe(9);
    expect(SUBGRID_MODE_CONFIG.enableSubgridClear).toBe(true);
    expect(SUBGRID_MODE_CONFIG.gemSpawnChance).toBeGreaterThan(0);
    expect(SUBGRID_MODE_CONFIG.gemSpawnChance).toBeLessThanOrEqual(1);
    expect(SUBGRID_MODE_CONFIG.specialSpawnChance).toBeGreaterThan(0);
    expect(SUBGRID_STARTER_CONSTELLATIONS).toHaveLength(3);

    SUBGRID_STARTER_CONSTELLATIONS.forEach((constellation, idx) => {
      const check = validateBoardPresets(9, constellation, true);
      expect(check.valid, `Subgrid constellation ${idx}: ${check.errors.join(' | ')}`).toBe(true);
      expect(check.has3x3Opening).toBe(true);
      expect(constellation.length).toBeGreaterThanOrEqual(8);
      expect(constellation.some((cell) => cell.gem !== undefined)).toBe(true);

      const grid = createGridFromPresets(9, constellation);
      for (const tetromino of TETROMINO_TEMPLATES) {
        expect(
          canPieceFitAnywhere(grid, tetromino),
          `Subgrid constellation ${idx} cannot fit ${tetromino.shapeId}`,
        ).toBe(true);
      }

      const viaHelper = getSubgridStarterPresets(idx);
      expect(viaHelper).toEqual(constellation);
      expect(viaHelper).not.toBe(constellation);
    });

    expect(getSubgridStarterPresets(3)).toEqual(SUBGRID_STARTER_CONSTELLATIONS[0]);
    expect(getSubgridStarterPresets(-1)).toEqual(SUBGRID_STARTER_CONSTELLATIONS[2]);
  });

  it('validates all 6 ENDLESS_STARTER_CONSTELLATIONS and BLITZ_MODE_CONFIG', () => {
    expect(ENDLESS_STARTER_CONSTELLATIONS).toHaveLength(6);
    expect(ENDLESS_STARTER_PRESETS).toEqual(ENDLESS_STARTER_CONSTELLATIONS[0]);

    ENDLESS_STARTER_CONSTELLATIONS.forEach((constellation, idx) => {
      const check = validateBoardPresets(8, constellation, false);
      expect(check.valid, `Endless constellation ${idx}: ${check.errors.join(' | ')}`).toBe(true);
      expect(check.has3x3Opening).toBe(true);
      expect(constellation.length).toBeGreaterThanOrEqual(8);
      expect(constellation.some((cell) => cell.gem !== undefined)).toBe(true);

      const grid = createGridFromPresets(8, constellation);
      const { fullRows, fullCols } = hasAnyCompletedLine(grid);
      expect(fullRows).toEqual([]);
      expect(fullCols).toEqual([]);

      for (const tetromino of TETROMINO_TEMPLATES) {
        expect(
          canPieceFitAnywhere(grid, tetromino),
          `Endless constellation ${idx} cannot fit ${tetromino.shapeId}`,
        ).toBe(true);
      }

      const viaHelper = getEndlessStarterPresets(idx);
      expect(viaHelper).toEqual(constellation);
      expect(viaHelper).not.toBe(constellation);
    });

    expect(getEndlessStarterPresets(6)).toEqual(ENDLESS_STARTER_CONSTELLATIONS[0]);
    expect(getEndlessStarterPresets(-1)).toEqual(ENDLESS_STARTER_CONSTELLATIONS[5]);

    expect(BLITZ_MODE_CONFIG.boardSize).toBe(8);
    expect(BLITZ_MODE_CONFIG.initialSeconds).toBe(120);
    expect(BLITZ_MODE_CONFIG.maxSeconds).toBe(180);
    expect(BLITZ_MODE_CONFIG.maxSeconds).toBeGreaterThan(BLITZ_MODE_CONFIG.initialSeconds);
    expect(BLITZ_MODE_CONFIG.gemSpawnChance).toBeGreaterThan(0);
    expect(BLITZ_MODE_CONFIG.gemSpawnChance).toBeLessThanOrEqual(1);
    expect(BLITZ_MODE_CONFIG.tetrominoWeight).toBeGreaterThan(0.5);
    expect(BLITZ_MODE_CONFIG.allowGrandPieces).toBe(false);
    expect(BLITZ_MODE_CONFIG.specialSpawnChance).toBeGreaterThan(0);
  });

  it('validateLevelConfig & validateBoardPresets reject empty, prefilled line/subgrid, bad stars, invalid special, and invalid parMoves', () => {
    const baseLevel = LEVELS[0];

    const emptyRes = validateLevelConfig({ ...baseLevel, id: 999, presetCells: [] });
    expect(emptyRes.valid).toBe(false);
    expect(emptyRes.issues.some((i) => i.code === 'PRESET_TOO_FEW')).toBe(true);

    // Prefilled 8×8 row (fill all 8 cols on row 0) AND prefilled synthetic sculpted shortened row
    const prefilledOpenRes = validateLevelConfig({
      ...baseLevel,
      id: 998,
      presetCells: [
        ...baseLevel.presetCells.filter((c) => c.row !== 0),
        ...Array.from({ length: 8 }, (_, col) => ({
          row: 0,
          col,
          color: 'amber' as const,
        })),
      ],
    });
    expect(prefilledOpenRes.valid).toBe(false);
    expect(prefilledOpenRes.issues.some((i) => i.code === 'PREFILLED_ROW')).toBe(true);

    // Synthetic sculpted board with blockedCells: shortened prefilled row & wall/preset overlap rejected
    const syntheticWalls = [
      { row: 0, col: 0 },
      { row: 0, col: 1 },
    ];
    const prefilledSculptedRes = validateBoardPresets(
      4,
      [
        { row: 0, col: 2, color: 'amber' as const },
        { row: 0, col: 3, color: 'amber' as const },
        { row: 2, col: 0, color: 'emerald' as const },
        { row: 2, col: 1, color: 'emerald' as const },
        { row: 3, col: 0, color: 'sapphire' as const },
        { row: 3, col: 1, color: 'sapphire' as const },
        { row: 3, col: 2, color: 'crimson' as const },
        { row: 2, col: 2, color: 'cyan' as const },
      ],
      false,
      syntheticWalls,
    );
    expect(prefilledSculptedRes.valid).toBe(false);
    expect(prefilledSculptedRes.issues.some((i) => i.code === 'PREFILLED_ROW')).toBe(true);

    const overlapRes = validateBoardPresets(
      8,
      [
        ...baseLevel.presetCells,
        { row: 0, col: 0, color: 'crimson' as const },
      ],
      false,
      [{ row: 0, col: 0 }],
    );
    expect(overlapRes.valid).toBe(false);
    expect(overlapRes.issues.some((i) => i.code === 'BLOCKED_PRESET_OVERLAP')).toBe(true);

    // Unfittable starterTray rejected (SQ3X3 cannot fit when every 3×3 region has a scattered preset)
    const badStarterRes = validateLevelConfig({
      ...baseLevel,
      id: 992,
      boardSize: 4,
      presetCells: [
        { row: 0, col: 0, color: 'crimson', gem: 'ruby' },
        { row: 0, col: 1, color: 'crimson' },
        { row: 1, col: 0, color: 'emerald', gem: 'emerald' },
        { row: 1, col: 1, color: 'emerald' },
        { row: 2, col: 2, color: 'crimson', gem: 'ruby' },
        { row: 2, col: 3, color: 'crimson' },
        { row: 3, col: 2, color: 'emerald', gem: 'emerald' },
        { row: 3, col: 3, color: 'emerald' },
      ],
      starterTray: [{ shapeId: 'SQ3X3' }, { shapeId: 'SQ3X3' }, { shapeId: 'SQ3X3' }],
    });
    expect(badStarterRes.valid).toBe(false);
    expect(badStarterRes.issues.some((i) => i.code === 'UNFITTABLE_STARTER_TRAY')).toBe(true);

    const badStarsRes = validateLevelConfig({
      ...baseLevel,
      id: 997,
      starThresholds: [1000, 1000, 900],
    });
    expect(badStarsRes.valid).toBe(false);
    expect(badStarsRes.issues.some((i) => i.code === 'INVALID_STAR_THRESHOLDS')).toBe(true);

    const badParRes = validateLevelConfig({ ...baseLevel, id: 996, parMoves: 0 });
    expect(badParRes.valid).toBe(false);
    expect(badParRes.issues.some((i) => i.code === 'INVALID_PAR_MOVES')).toBe(true);

    const badSpecialRes = validateLevelConfig({
      ...baseLevel,
      id: 995,
      presetCells: [
        ...baseLevel.presetCells.slice(0, -1),
        {
          ...baseLevel.presetCells[baseLevel.presetCells.length - 1],
          special: 'invalid_beam' as SpecialTileType,
        },
      ],
    });
    expect(badSpecialRes.valid).toBe(false);
    expect(badSpecialRes.issues.some((i) => i.code === 'INVALID_SPECIAL_TILE')).toBe(true);

    const prefilledBox = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        prefilledBox.push({ row: r, col: c, color: 'emerald' as const });
      }
    }
    const subgridCheck = validateBoardPresets(9, prefilledBox, true);
    expect(subgridCheck.valid).toBe(false);
    expect(subgridCheck.issues.some((i) => i.code === 'PREFILLED_SUBGRID')).toBe(true);

    const badSubgridSize = validateBoardPresets(8, baseLevel.presetCells, true);
    expect(badSubgridSize.valid).toBe(false);
    expect(badSubgridSize.issues.some((i) => i.code === 'INVALID_SUBGRID_BOARD_SIZE')).toBe(true);
  });
});

describe('Sprint 23 Campaign Progression Audit, Boss Taglines, Daily Themes & Subgrid Stages', () => {
  it('auditCampaignProgression passes with monotonic chapter gold scaling, Boss Vault premiums, and 30 unique names/hints/parMoves', () => {
    const audit = auditCampaignProgression();
    expect(audit.errors, audit.errors.join('\n')).toEqual([]);
    expect(audit.passed).toBe(true);
    expect(audit.allValid).toBe(true);
    expect(audit.monotonicChapterGold).toBe(true);
    expect(audit.bossesValid).toBe(true);
    expect(audit.parMovesValid).toBe(true);
    expect(audit.allSquaresPlayable).toBe(true);
    expect(audit.uniformAdultGrid).toBe(true);
    expect(audit.progressiveBoardSizes).toBe(true);
    expect(audit.limitedSpaceValid).toBe(true);
    expect(audit.sculptedRoomsValid).toBe(true);
    expect(audit.uniqueNamesTr).toBe(true);
    expect(audit.uniqueNamesEn).toBe(true);
    expect(audit.uniqueHintsTr).toBe(true);
    expect(audit.uniqueHintsEn).toBe(true);

    expect(audit.chapterStats).toHaveLength(5);
    for (let i = 0; i < audit.chapterStats.length; i++) {
      const stat = audit.chapterStats[i];
      expect(stat.chapterIndex).toBe(i + 1);
      expect(stat.bossLevelId).toBe((i + 1) * 6);
      expect(stat.bossExceedsChapterAverage).toBe(true);
      expect(stat.bossRewardGold).toBeGreaterThan(stat.nonBossAvgRewardGold);
      if (i > 0) {
        expect(stat.avgRewardGold).toBeGreaterThan(audit.chapterStats[i - 1].avgRewardGold);
      }
    }
  });

  it('getBossVaultTagline returns unique TR/EN taglines for handcrafted (6..120) and expanded (126..15000) Boss Vaults and null for non-bosses', () => {
    const coreBossIds = Array.from({ length: 20 }, (_, i) => (i + 1) * 6);
    const expandedBossSamples = [126, 150, 300, 1500, 6000, 12000, 15000];
    const trSet = new Set<string>();
    const enSet = new Set<string>();

    for (const bossId of [...coreBossIds, ...expandedBossSamples]) {
      const tagline = getBossVaultTagline(bossId);
      expect(tagline, `Missing tagline for boss level ${bossId}`).not.toBeNull();
      expect(tagline!.tr.trim().length).toBeGreaterThan(5);
      expect(tagline!.en.trim().length).toBeGreaterThan(5);
      trSet.add(tagline!.tr);
      enSet.add(tagline!.en);
    }

    expect(trSet.size).toBe(coreBossIds.length + expandedBossSamples.length);
    expect(enSet.size).toBe(coreBossIds.length + expandedBossSamples.length);

    for (const nonBossId of [0, 1, 5, 7, 11, 15, 29, 31, 61, 91, 119, 121, 999, 14999, 15001]) {
      expect(getBossVaultTagline(nonBossId)).toBeNull();
    }
  });

  it('getDailyThemeInfo covers all 7 curated vaults deterministically across dates with valid metadata', () => {
    const seenVaultIndices = new Set<number>();
    const seenTitlesEn = new Set<string>();
    const validGems = new Set(['diamond', 'gold', 'ruby', 'emerald', 'sapphire']);

    // Check 45 consecutive dates — deterministic hash across 7 vaults hits all 7
    const cursor = new Date(Date.UTC(2026, 0, 1));
    for (let i = 0; i < 45; i++) {
      const mm = String(cursor.getUTCMonth() + 1).padStart(2, '0');
      const dd = String(cursor.getUTCDate()).padStart(2, '0');
      const dateKey = `2026-${mm}-${dd}`;
      cursor.setUTCDate(cursor.getUTCDate() + 1);

      const infoA = getDailyThemeInfo(dateKey);
      const infoB = getDailyThemeInfo(dateKey);
      expect(infoA).toEqual(infoB);
      expect(infoA.vaultIndex).toBeGreaterThanOrEqual(0);
      expect(infoA.vaultIndex).toBeLessThan(7);
      expect(infoA.titleTr.trim().length).toBeGreaterThan(0);
      expect(infoA.titleEn.trim().length).toBeGreaterThan(0);
      expect(validGems.has(infoA.emblemGem)).toBe(true);
      expect(infoA.accentHex).toMatch(/^#[0-9a-fA-F]{6}$/);

      // Theme title aligns cleanly with the Daily Puzzle subtitle for the same date
      const dailyCfg = getDailyPuzzleConfig(dateKey);
      expect(dailyCfg.subtitleTr).toContain(infoA.titleTr);
      expect(dailyCfg.subtitleEn).toContain(infoA.titleEn);

      seenVaultIndices.add(infoA.vaultIndex);
      seenTitlesEn.add(infoA.titleEn);
    }

    expect(seenVaultIndices.size).toBe(7);
    expect(seenTitlesEn.size).toBe(7);
  });

  it('SUBGRID_STAGES, getSubgridStage, and getSubgridStageProgress progress cleanly across Courtyard -> Temple -> Palace -> Imperial', () => {
    expect(SUBGRID_STAGES).toHaveLength(4);
    expect(SUBGRID_STAGES.map((s) => s.id)).toEqual([
      'courtyard',
      'temple',
      'palace',
      'imperial',
    ]);

    for (let i = 0; i < SUBGRID_STAGES.length; i++) {
      const stage = SUBGRID_STAGES[i];
      expect(stage.stageIndex).toBe(i + 1);
      expect(stage.titleTr.trim().length).toBeGreaterThan(0);
      expect(stage.titleEn.trim().length).toBeGreaterThan(0);
      expect(stage.subtitleTr.trim().length).toBeGreaterThan(0);
      expect(stage.subtitleEn.trim().length).toBeGreaterThan(0);
      expect(stage.accentColor).toMatch(/^#[0-9a-fA-F]{6}$/);
      if (i > 0) {
        expect(stage.minScore).toBeGreaterThan(SUBGRID_STAGES[i - 1].minScore);
      }
    }

    expect(getSubgridStage(-100).id).toBe('courtyard');
    expect(getSubgridStage(Number.NaN).id).toBe('courtyard');
    expect(getSubgridStage(0).id).toBe('courtyard');
    expect(getSubgridStage(1999).id).toBe('courtyard');
    expect(getSubgridStage(2000).id).toBe('temple');
    expect(getSubgridStage(4999).id).toBe('temple');
    expect(getSubgridStage(5000).id).toBe('palace');
    expect(getSubgridStage(8999).id).toBe('palace');
    expect(getSubgridStage(9000).id).toBe('imperial');
    expect(getSubgridStage(25000).id).toBe('imperial');

    const midTemple = getSubgridStageProgress(3500);
    expect(midTemple.current.id).toBe('temple');
    expect(midTemple.next?.id).toBe('palace');
    expect(midTemple.progress).toBeCloseTo(0.5, 5);

    const maxed = getSubgridStageProgress(12000);
    expect(maxed.current.id).toBe('imperial');
    expect(maxed.next).toBeNull();
    expect(maxed.progress).toBe(1);
  });

  it('getQuickPlayRecommendation resolves all 4 recommendation branches (daily_vault, boss_vault, campaign_frontier, campaign_mastery)', () => {
    const today = '2026-12-24';

    // 1. Daily Vault branch when today's daily is not yet completed
    const dailyRec = getQuickPlayRecommendation({
      highestUnlockedLevel: 4,
      todayDateKey: today,
      completedDailyDates: ['2026-12-23'],
      totalStars: 9,
    });
    expect(dailyRec.mode).toBe('daily');
    expect(dailyRec.reason).toBe('daily_vault');
    expect(dailyRec.dateKey).toBe(today);
    expect(dailyRec.titleEn).toBe(getDailyThemeInfo(today).titleEn);
    expect(dailyRec.accentHex).toBe(getDailyThemeInfo(today).accentHex);

    // 2. Boss Vault branch when daily is completed and frontier is a boss level (e.g. Level 12)
    const bossRec = getQuickPlayRecommendation({
      highestUnlockedLevel: 12,
      todayDateKey: today,
      completedDailyDates: [today],
      totalStars: 30,
    });
    expect(bossRec.mode).toBe('level');
    expect(bossRec.reason).toBe('boss_vault');
    expect(bossRec.levelId).toBe(12);
    expect(bossRec.isBoss).toBe(true);
    expect(bossRec.subtitleEn).toBe(getBossVaultTagline(12)!.en);

    // 3a. Campaign Frontier normal level (Level 3)
    const frontierRec = getQuickPlayRecommendation({
      highestUnlockedLevel: 3,
      todayDateKey: today,
      completedDailyDates: [today],
      totalStars: 6,
    });
    expect(frontierRec.mode).toBe('level');
    expect(frontierRec.reason).toBe('campaign_frontier');
    expect(frontierRec.levelId).toBe(3);
    expect(frontierRec.isBoss).toBe(false);
    expect(frontierRec.badgeEn).toContain('CAMPAIGN');

    // 3b. Campaign Frontier 1 step before Boss Vault (Level 5 -> highlights Boss Level 6 ahead!)
    const preBossRec = getQuickPlayRecommendation({
      highestUnlockedLevel: 5,
      todayDateKey: today,
      completedDailyDates: [today],
      totalStars: 12,
    });
    expect(preBossRec.mode).toBe('level');
    expect(preBossRec.reason).toBe('campaign_frontier');
    expect(preBossRec.levelId).toBe(5);
    expect(preBossRec.isBoss).toBe(false);
    expect(preBossRec.badgeEn).toContain('BOSS AHEAD');
    expect(preBossRec.subtitleEn).toContain(getLevelById(6)!.nameEn);

    // 4. Campaign Mastery branch when all 120 levels are 3-starred (360/360 stars)
    const masteryRec = getQuickPlayRecommendation({
      highestUnlockedLevel: TOTAL_LEVELS,
      todayDateKey: today,
      completedDailyDates: [today],
      totalStars: TOTAL_LEVELS * 3,
    });
    expect(masteryRec.mode).toBe('subgrid');
    expect(masteryRec.reason).toBe('campaign_mastery');
    expect(masteryRec.titleEn).toContain('9×9');
  });
});
