import { describe, expect, it } from 'vitest';
import { createEmptyGrid, updateTrayFitStatus } from '../engine/boardEngine';
import { recommendRescueBooster } from '../engine/boosters';
import { getPieceTemplate } from '../engine/pieceLibrary';
import type { BoardGrid, PieceShapeId, TrayPiece } from '../types/game';

function makePiece(shapeId: PieceShapeId, uid = `p-${shapeId}`): TrayPiece {
  const tpl = getPieceTemplate(shapeId);
  return {
    uid,
    shapeId,
    name: tpl.name,
    category: tpl.category,
    color: tpl.defaultColor,
    cells: tpl.cells.map((c) => ({ dr: c.dr, dc: c.dc, gem: null })),
    width: tpl.width,
    height: tpl.height,
    placed: false,
    canFit: true,
  };
}

function fillAllExcept(
  size: number,
  emptyCoords: Array<[number, number]>,
): BoardGrid {
  const grid = createEmptyGrid(size);
  const emptySet = new Set(emptyCoords.map(([r, c]) => `${r},${c}`));
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (!emptySet.has(`${r},${c}`)) {
        grid[r][c].filled = true;
        grid[r][c].color = 'amber';
      }
    }
  }
  return grid;
}

describe('Smart 3-Button Rescue Booster Recommendation (No-Move & Tight Squeeze)', () => {
  it('returns no recommendation during normal spacious gameplay', () => {
    const grid = createEmptyGrid(8);
    const tray = updateTrayFitStatus(grid, [
      makePiece('DOM2_H', 'p1'),
      makePiece('O4', 'p2'),
      makePiece('I4_V', 'p3'),
    ]);
    const advice = recommendRescueBooster(
      grid,
      tray,
      { rotate: 3, hammer: 2, shuffle: 1 },
      50,
    );
    expect(advice.recommended).toBeNull();
    expect(advice.noMovesLeft).toBe(false);
    expect(advice.reason).toBe('none');
  });

  it('recommends ROTATE when a vertical piece is stuck but fits horizontally after 90° rotation', () => {
    // Only a horizontal 1×4 gap is open -> I4_V does NOT fit, but rotating I4_V -> I4_H fits!
    const grid = fillAllExcept(8, [
      [0, 0],
      [0, 1],
      [0, 2],
      [0, 3],
    ]);
    const tray = updateTrayFitStatus(grid, [makePiece('I4_V', 'p-bar')]);
    expect(tray[0].canFit).toBe(false);

    const advice = recommendRescueBooster(
      grid,
      tray,
      { rotate: 2, hammer: 2, shuffle: 1 },
      0,
    );
    expect(advice.noMovesLeft).toBe(true);
    expect(advice.canRescueWithOwnedBooster).toBe(true);
    expect(advice.recommended).toBe('rotate');
    expect(advice.reason).toBe('rotate_fits');
  });

  it('recommends HAMMER when breaking 1 single cell unlocks an unplaceable symmetric O4 piece', () => {
    // 3 of 4 cells in a 2×2 corner are empty; 1 filled cell at (1,1) blocks O4!
    const grid = fillAllExcept(8, [
      [0, 0],
      [0, 1],
      [1, 0],
    ]);
    const tray = updateTrayFitStatus(grid, [makePiece('O4', 'p-sq')]);
    expect(tray[0].canFit).toBe(false);

    const advice = recommendRescueBooster(
      grid,
      tray,
      { rotate: 3, hammer: 2, shuffle: 1 },
      0,
    );
    expect(advice.noMovesLeft).toBe(true);
    expect(advice.canRescueWithOwnedBooster).toBe(true);
    expect(advice.recommended).toBe('hammer');
    expect(advice.reason).toBe('hammer_opens');
  });

  it('recommends SHUFFLE when neither rotation nor a single hammer hit can fit a grand 3×3 block', () => {
    // Only 2 scattered single cells empty -> SQ3X3 cannot fit via rotate or 1 hammer smash
    const grid = fillAllExcept(8, [
      [0, 0],
      [7, 7],
    ]);
    const tray = updateTrayFitStatus(grid, [makePiece('SQ3X3', 'p-big')]);
    expect(tray[0].canFit).toBe(false);

    const advice = recommendRescueBooster(
      grid,
      tray,
      { rotate: 3, hammer: 2, shuffle: 1 },
      0,
    );
    expect(advice.noMovesLeft).toBe(true);
    expect(advice.canRescueWithOwnedBooster).toBe(true);
    expect(advice.recommended).toBe('shuffle');
    expect(advice.reason).toBe('shuffle_refreshes');
  });

  it('falls back to owned Shuffle when Rotate would fit but player has 0 Rotate charges', () => {
    const grid = fillAllExcept(8, [
      [0, 0],
      [0, 1],
      [0, 2],
      [0, 3],
    ]);
    const tray = updateTrayFitStatus(grid, [makePiece('I4_V', 'p-bar')]);

    const advice = recommendRescueBooster(
      grid,
      tray,
      { rotate: 0, hammer: 0, shuffle: 2 },
      0,
    );
    expect(advice.canRescueWithOwnedBooster).toBe(true);
    expect(advice.recommended).toBe('shuffle');
  });

  it('reports canRescueWithOwnedBooster = false when player owns zero usable boosters', () => {
    const grid = fillAllExcept(8, [[0, 0]]);
    const tray = updateTrayFitStatus(grid, [makePiece('SQ3X3', 'p-big')]);

    const advice = recommendRescueBooster(
      grid,
      tray,
      { rotate: 0, hammer: 0, shuffle: 0 },
      0,
    );
    expect(advice.noMovesLeft).toBe(true);
    expect(advice.canRescueWithOwnedBooster).toBe(false);
  });
});
