import { describe, expect, it } from 'vitest';
import {
  applyPlacement,
  createInitialGameState,
  undoLastMove,
} from '../engine/boardEngine';
import { PIECE_BY_ID } from '../engine/pieceLibrary';
import { createTrayPieceFromTemplate } from '../engine/pieceSpawner';
import { soundEngine } from '../audio/soundEngine';
import { haptics } from '../audio/haptics';
import { vfxEngine } from '../vfx/vfxEngine';
import { getDragLiftOffset } from '../hooks/useDragController';
import type { BlockColor, PieceShapeId, PresetCellSpec, TrayPiece } from '../types/game';

const COLORS: BlockColor[] = ['amber', 'crimson', 'emerald', 'sapphire', 'amethyst', 'cyan'];

function makePiece(shapeId: PieceShapeId, uid: string, color: BlockColor = 'sapphire'): TrayPiece {
  return createTrayPieceFromTemplate(PIECE_BY_ID[shapeId], uid, { color });
}

function dummyRefill(shapes: PieceShapeId[]) {
  let seq = 0;
  return () =>
    shapes.map((shape) => {
      seq += 1;
      return makePiece(shape, `refill-${seq}`);
    });
}

describe('Block Blast! Game Feel & Forgiving 3-Move Combo Chain', () => {
  it('keeps comboChain alive across up to 2 non-clearing setup moves and escalates combo on the 3rd move', () => {
    const presets: PresetCellSpec[] = [];
    // Row 0 has 7 cells filled (col 0..6) -> placing DOT1 at (0,7) clears Row 0
    for (let c = 0; c < 7; c += 1) {
      presets.push({ row: 0, col: c, color: COLORS[c % COLORS.length] });
    }
    // Row 1 has 7 cells filled (col 0..6) -> placing DOT1 at (1,7) clears Row 1
    for (let c = 0; c < 7; c += 1) {
      presets.push({ row: 1, col: c, color: COLORS[(c + 2) % COLORS.length] });
    }

    const state = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [
        makePiece('DOT1', 'p1', 'cyan'),
        makePiece('DOT1', 'p2', 'amber'),
        makePiece('DOT1', 'p3', 'emerald'),
      ],
      endlessPresetCells: presets,
    });

    // Move 1: Clear Row 0 -> comboChain = 1, comboGraceMoves = 3
    const m1 = applyPlacement(state, 'p1', 0, 7, dummyRefill(['DOT1', 'DOT1', 'DOT1']));
    expect(m1.result.linesCleared).toBe(1);
    expect(m1.result.comboChain).toBe(1);
    expect(m1.result.comboGraceMoves).toBe(3);
    expect(m1.nextState.comboChain).toBe(1);
    expect(m1.nextState.comboGraceMoves).toBe(3);

    // Move 2: Setup move (no clear) -> strict streak resets to 0, but Block Blast comboChain stays 1 (grace 2)
    const m2 = applyPlacement(m1.nextState, 'p2', 5, 5, dummyRefill(['DOT1', 'DOT1', 'DOT1']));
    expect(m2.result.linesCleared).toBe(0);
    expect(m2.result.streakCount).toBe(0);
    expect(m2.result.comboChain).toBe(1);
    expect(m2.result.comboGraceMoves).toBe(2);

    // Move 3: Second setup move (no clear) -> comboChain still alive at 1 (grace 1)
    const m3 = applyPlacement(m2.nextState, 'p3', 6, 6, dummyRefill(['DOT1', 'DOT1', 'DOT1']));
    expect(m3.result.linesCleared).toBe(0);
    expect(m3.result.comboChain).toBe(1);
    expect(m3.result.comboGraceMoves).toBe(1);
    expect(m3.result.trayRefilled).toBe(true);

    // Move 4: Clear Row 1 within the 3-move window -> comboChain jumps to 2 and grace resets to 3!
    const m4 = applyPlacement(
      m3.nextState,
      m3.nextState.tray[0].uid,
      1,
      7,
      dummyRefill(['DOT1', 'DOT1', 'DOT1']),
    );
    expect(m4.result.linesCleared).toBe(1);
    expect(m4.result.comboChain).toBe(2);
    expect(m4.result.comboGraceMoves).toBe(3);
    expect(m4.nextState.comboChain).toBe(2);
    expect(m4.nextState.maxComboChain).toBe(2);
  });

  it('resets comboChain to 0 after 3 consecutive non-clearing placements and restores cleanly via Undo', () => {
    const presets: PresetCellSpec[] = [];
    for (let c = 0; c < 7; c += 1) {
      presets.push({ row: 0, col: c, color: COLORS[c % COLORS.length] });
    }

    const state = createInitialGameState({
      mode: 'endless',
      level: null,
      initialTray: [
        makePiece('DOT1', 'p1', 'cyan'),
        makePiece('DOT1', 'p2', 'amber'),
        makePiece('DOT1', 'p3', 'emerald'),
      ],
      endlessPresetCells: presets,
    });

    const m1 = applyPlacement(state, 'p1', 0, 7, dummyRefill(['DOT1', 'DOT1', 'DOT1']));
    expect(m1.nextState.comboChain).toBe(1);
    expect(m1.nextState.comboGraceMoves).toBe(3);

    const m2 = applyPlacement(m1.nextState, 'p2', 3, 3, dummyRefill(['DOT1', 'DOT1', 'DOT1']));
    expect(m2.nextState.comboChain).toBe(1);
    expect(m2.nextState.comboGraceMoves).toBe(2);

    const m3 = applyPlacement(m2.nextState, 'p3', 4, 4, dummyRefill(['DOT1', 'DOT1', 'DOT1']));
    expect(m3.nextState.comboChain).toBe(1);
    expect(m3.nextState.comboGraceMoves).toBe(1);

    const m4 = applyPlacement(
      m3.nextState,
      m3.nextState.tray[0].uid,
      5,
      5,
      dummyRefill(['DOT1', 'DOT1', 'DOT1']),
    );
    expect(m4.nextState.comboChain).toBe(0);
    expect(m4.nextState.comboGraceMoves).toBe(0);

    // Undo restores grace=1 and comboChain=1
    const undone = undoLastMove(m4.nextState);
    expect(undone.undone).toBe(true);
    expect(undone.nextState.comboChain).toBe(1);
    expect(undone.nextState.comboGraceMoves).toBe(1);
  });

  it('exposes Block Blast hover tick, tray deal audio, domino shatter delay, and elevated touch lift safely', () => {
    expect(getDragLiftOffset('touch')).toBe(86);
    expect(() => soundEngine.playHoverTick(false)).not.toThrow();
    expect(() => soundEngine.playHoverTick(true)).not.toThrow();
    expect(() => soundEngine.playTrayDeal()).not.toThrow();
    expect(() => haptics.hoverSnap(false)).not.toThrow();
    expect(() => haptics.hoverSnap(true)).not.toThrow();
    expect(() =>
      vfxEngine.emitCellShatter({ x: 120, y: 200 }, 'sapphire', false, 0.088),
    ).not.toThrow();
  });
});
