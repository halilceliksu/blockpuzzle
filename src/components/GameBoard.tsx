import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  BlockColor,
  BoardGrid,
  BoosterType,
  ClearPreview,
  GemType,
  HintMove,
  SpecialTileType,
  TrayPiece,
} from '../types/game';

type BoardCell = BoardGrid[number][number];
import { BLOCK_COLOR_PALETTE } from '../vfx/vfxEngine';
import { BlockCell } from './BlockCell';

export type ShakeTier = 0 | 1 | 2 | 3;

export interface GameBoardProps {
  grid: BoardGrid;
  boardSize: number;
  enableSubgridClear?: boolean;
  boardRef?: React.RefObject<HTMLDivElement | null>;
  gridRef?: React.RefObject<HTMLDivElement | null>;
  clearPreview: ClearPreview | null;
  previewColor: BlockColor | null;
  hintMove?: HintMove | null;
  hintPiece?: TrayPiece | null;
  clutchCells?: ReadonlySet<string>;
  showPlacementHints: boolean;
  justPlacedKeys: ReadonlySet<string>;
  justAwakenedKeys?: ReadonlySet<string>;
  bombHopDeltas?: ReadonlyMap<string, { dx: number; dy: number }>;
  activeBooster: BoosterType | null;
  hasSelectedPiece: boolean;
  feverActive?: boolean;
  boardDanger?: boolean;
  comboLevel?: number;
  isDraggingPiece?: boolean;
  targetColors?: ReadonlySet<BlockColor>;
  boardPurgeColor?: BlockColor | null;
  colorblindMode: boolean;
  reducedMotion: boolean;
  boardAriaLabel?: string;
  shakeTier: ShakeTier;
  shakeKey: number;
  onCellHover?: (row: number, col: number) => void;
  onBoardLeave?: () => void;
  onCellClick?: (row: number, col: number) => void;
  onBoosterCellClick?: (row: number, col: number) => void;
  onBoardContextMenu?: (event: React.MouseEvent<HTMLDivElement>) => void;
  children?: React.ReactNode;
}

export interface ScreenPoint {
  x: number;
  y: number;
}

export interface ScreenRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function getBoardCellCenter(
  gridEl: HTMLElement | null,
  row: number,
  col: number,
): ScreenPoint | null {
  if (!gridEl) return null;
  const cellEl = gridEl.querySelector<HTMLElement>(
    `[data-row="${row}"][data-col="${col}"]`,
  );
  if (!cellEl) return null;
  const rect = cellEl.getBoundingClientRect();
  return {
    x: rect.left + rect.width * 0.5,
    y: rect.top + rect.height * 0.5,
  };
}

export function getBoardGridRect(gridEl: HTMLElement | null): ScreenRect | null {
  if (!gridEl) return null;
  const rect = gridEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  return {
    x: rect.left,
    y: rect.top,
    width: rect.width,
    height: rect.height,
  };
}

export function getBoardSubgridRect(
  gridEl: HTMLElement | null,
  boxRow: number,
  boxCol: number,
): ScreenRect | null {
  if (!gridEl) return null;
  const rStart = boxRow * 3;
  const cStart = boxCol * 3;
  const topLeft = gridEl.querySelector<HTMLElement>(
    `[data-row="${rStart}"][data-col="${cStart}"]`,
  );
  const bottomRight = gridEl.querySelector<HTMLElement>(
    `[data-row="${rStart + 2}"][data-col="${cStart + 2}"]`,
  );
  if (!topLeft || !bottomRight) return null;
  const tl = topLeft.getBoundingClientRect();
  const br = bottomRight.getBoundingClientRect();
  return {
    x: tl.left,
    y: tl.top,
    width: Math.max(1, br.right - tl.left),
    height: Math.max(1, br.bottom - tl.top),
  };
}

export function getBoardLineEndpoints(
  gridEl: HTMLElement | null,
  orientation: 'row' | 'col',
  index: number,
  boardSize: number,
  grid?: BoardGrid,
): { start: ScreenPoint; end: ScreenPoint } | null {
  if (!gridEl || boardSize <= 0) return null;

  let startCell: HTMLElement | null = null;
  let endCell: HTMLElement | null = null;

  for (let i = 0; i < boardSize; i += 1) {
    const r = orientation === 'row' ? index : i;
    const c = orientation === 'row' ? i : index;
    if (grid?.[r]?.[c]?.blocked) {
      continue;
    }
    const cellEl = gridEl.querySelector<HTMLElement>(
      `[data-row="${r}"][data-col="${c}"]`,
    );
    if (!cellEl || cellEl.dataset.blocked === 'true') {
      continue;
    }
    if (!startCell) {
      startCell = cellEl;
    }
    endCell = cellEl;
  }

  if (!startCell || !endCell) return null;

  const sRect = startCell.getBoundingClientRect();
  const eRect = endCell.getBoundingClientRect();

  if (orientation === 'row') {
    const cy = sRect.top + sRect.height * 0.5;
    return {
      start: { x: sRect.left, y: cy },
      end: { x: eRect.right, y: cy },
    };
  }

  const cx = sRect.left + sRect.width * 0.5;
  return {
    start: { x: cx, y: sRect.top },
    end: { x: cx, y: eRect.bottom },
  };
}

const BOARD_EFFECT_STYLES = `
@keyframes aureliaBoardShake1A {
  0%, 100% { transform: translate3d(0, 0, 0); }
  25% { transform: translate3d(-2px, 1px, 0); }
  55% { transform: translate3d(2px, -1px, 0); }
  80% { transform: translate3d(-1px, 0, 0); }
}

@keyframes aureliaBoardShake1B {
  0%, 100% { transform: translate3d(0, 0, 0); }
  25% { transform: translate3d(-2px, 1px, 0); }
  55% { transform: translate3d(2px, -1px, 0); }
  80% { transform: translate3d(-1px, 0, 0); }
}

@keyframes aureliaBoardShake2A {
  0%, 100% { transform: translate3d(0, 0, 0); }
  18% { transform: translate3d(-4px, 2px, 0); }
  36% { transform: translate3d(4px, -2px, 0); }
  54% { transform: translate3d(-3px, -1.5px, 0); }
  72% { transform: translate3d(2.5px, 1.5px, 0); }
  88% { transform: translate3d(-1px, 0, 0); }
}

@keyframes aureliaBoardShake2B {
  0%, 100% { transform: translate3d(0, 0, 0); }
  18% { transform: translate3d(-4px, 2px, 0); }
  36% { transform: translate3d(4px, -2px, 0); }
  54% { transform: translate3d(-3px, -1.5px, 0); }
  72% { transform: translate3d(2.5px, 1.5px, 0); }
  88% { transform: translate3d(-1px, 0, 0); }
}

@keyframes aureliaBoardShake3A {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  14% { transform: translate3d(-6px, 3px, 0) scale(1.006); }
  28% { transform: translate3d(6px, -3.5px, 0) scale(1.006); }
  44% { transform: translate3d(-4.5px, -2.5px, 0); }
  60% { transform: translate3d(4.5px, 2px, 0); }
  76% { transform: translate3d(-2.5px, 1px, 0); }
  90% { transform: translate3d(1.5px, -0.5px, 0); }
}

@keyframes aureliaBoardShake3B {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  14% { transform: translate3d(-6px, 3px, 0) scale(1.006); }
  28% { transform: translate3d(6px, -3.5px, 0) scale(1.006); }
  44% { transform: translate3d(-4.5px, -2.5px, 0); }
  60% { transform: translate3d(4.5px, 2px, 0); }
  76% { transform: translate3d(-2.5px, 1px, 0); }
  90% { transform: translate3d(1.5px, -0.5px, 0); }
}

@keyframes aureliaGemCollectPreviewPulse {
  0%, 100% {
    opacity: 0.78;
    transform: scale(1);
  }
  50% {
    opacity: 1;
    transform: scale(1.04);
  }
}

@keyframes aureliaBoosterReticlePulse {
  0%, 100% {
    opacity: 0.78;
    transform: scale(0.94);
  }
  50% {
    opacity: 1;
    transform: scale(1.03);
  }
}

.board-frame--shake-1a {
  animation: aureliaBoardShake1A 200ms cubic-bezier(0.22, 1, 0.36, 1);
}
.board-frame--shake-1b {
  animation: aureliaBoardShake1B 200ms cubic-bezier(0.22, 1, 0.36, 1);
}
.board-frame--shake-2a {
  animation: aureliaBoardShake2A 280ms cubic-bezier(0.22, 1, 0.36, 1);
}
.board-frame--shake-2b {
  animation: aureliaBoardShake2B 280ms cubic-bezier(0.22, 1, 0.36, 1);
}
.board-frame--shake-3a {
  animation: aureliaBoardShake3A 360ms cubic-bezier(0.22, 1, 0.36, 1);
}
.board-frame--shake-3b {
  animation: aureliaBoardShake3B 360ms cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes aureliaPrismaticRim {
  0%, 100% {
    border-color: #ffd13b;
    box-shadow:
      0 20px 52px rgba(0, 0, 0, 0.48),
      0 0 28px rgba(255, 209, 59, 0.52),
      0 0 46px rgba(255, 92, 138, 0.28);
  }
  33% {
    border-color: #3ef0f5;
    box-shadow:
      0 20px 52px rgba(0, 0, 0, 0.48),
      0 0 30px rgba(62, 240, 245, 0.54),
      0 0 48px rgba(62, 227, 135, 0.3);
  }
  66% {
    border-color: #e07dff;
    box-shadow:
      0 20px 52px rgba(0, 0, 0, 0.48),
      0 0 30px rgba(224, 125, 255, 0.54),
      0 0 48px rgba(255, 209, 59, 0.3);
  }
}

@keyframes aureliaLandColorRing {
  0% {
    opacity: 0.92;
    transform: scale(0.86);
  }
  100% {
    opacity: 0;
    transform: scale(1.26);
  }
}

/* Proposal #4 — Combo-Responsive Living Board Rim Glow */
.board-frame {
  transition: border-color 260ms ease, box-shadow 280ms ease;
}

.board-frame[data-combo-tier='2'] {
  border-color: rgba(62, 227, 135, 0.85);
  box-shadow:
    0 18px 46px rgba(0, 0, 0, 0.44),
    0 0 24px rgba(62, 227, 135, 0.38),
    inset 0 1px 0 rgba(190, 255, 220, 0.35);
}

.board-frame[data-combo-tier='3'] {
  border-color: rgba(62, 240, 245, 0.9);
  box-shadow:
    0 18px 48px rgba(0, 0, 0, 0.46),
    0 0 28px rgba(62, 240, 245, 0.46),
    inset 0 1px 0 rgba(204, 252, 255, 0.42);
}

.board-frame[data-combo-tier='4'] {
  border-color: rgba(255, 209, 59, 0.95);
  box-shadow:
    0 20px 52px rgba(0, 0, 0, 0.48),
    0 0 34px rgba(255, 209, 59, 0.56),
    inset 0 1px 0 rgba(255, 248, 204, 0.52);
}

.board-frame[data-combo-tier='5'] {
  animation: aureliaPrismaticRim 2.4s ease-in-out infinite;
}

.reduced-motion .board-frame[data-combo-tier='5'] {
  animation: none;
  border-color: #ffd13b;
  box-shadow:
    0 20px 50px rgba(0, 0, 0, 0.46),
    0 0 26px rgba(255, 209, 59, 0.46);
}

/* Proposal #7 — Drag-Focus Contrast + Color-Matched Hover Halo & Landing Wave */
.board-frame[data-dragging='true'] .board-cell-slot:not(.board-cell-slot--filled):not(.board-cell-slot--ghost-active):not(.board-cell-slot--clear-lane) {
  filter: brightness(0.88);
  transition: filter 140ms ease;
}

.board-cell-slot--ghost-active {
  z-index: 6;
  border-color: var(--preview-glow-hex, #ffe08a);
  box-shadow:
    inset 0 0 10px color-mix(in srgb, var(--preview-glow-hex, #ffe08a) 38%, transparent),
    0 0 11px color-mix(in srgb, var(--preview-glow-hex, #ffe08a) 54%, transparent);
}

.board-cell-slot--just-landed::after {
  content: '';
  position: absolute;
  inset: -2px;
  border-radius: 7px;
  border: 2px solid var(--preview-glow-hex, #ffe08a);
  pointer-events: none;
  z-index: 8;
  animation: aureliaLandColorRing 340ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.reduced-motion .board-cell-slot--just-landed::after {
  animation: none;
  opacity: 0;
}

.board-frame--booster-active {
  border-color: var(--gold-primary);
  box-shadow:
    0 20px 52px rgba(0, 0, 0, 0.56),
    0 0 32px rgba(242, 201, 107, 0.34),
    inset 0 1px 0 rgba(255, 244, 198, 0.32);
}

.board-cell-slot--tap-ready {
  cursor: pointer;
}

.board-cell-slot--clear-lane {
  border-color: rgba(255, 230, 156, 0.72);
  box-shadow:
    inset 0 0 10px rgba(242, 201, 107, 0.25),
    0 0 8px rgba(242, 201, 107, 0.22);
}

.board-cell-slot--gem-will-collect {
  z-index: 7;
}

.board-cell-slot--gem-will-collect::after {
  content: '';
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 246, 196, 0.42) 0%, rgba(255, 230, 156, 0) 70%);
  pointer-events: none;
  z-index: 1;
  animation: aureliaGemCollectPreviewPulse 780ms ease-in-out infinite;
}

.board-cell-slot__invalid-conflict {
  position: absolute;
  inset: 0;
  z-index: 7;
  border-radius: inherit;
  background: rgba(244, 93, 114, 0.48);
  border: 2px solid rgba(255, 194, 204, 0.92);
  box-shadow: inset 0 0 12px rgba(244, 93, 114, 0.7);
  pointer-events: none;
}

.board-cell-slot--bomb-zone {
  cursor: crosshair;
  z-index: 6;
  border-color: rgba(255, 134, 92, 0.92);
  box-shadow:
    inset 0 0 14px rgba(255, 114, 78, 0.42),
    0 0 14px rgba(255, 120, 74, 0.45);
}

.board-cell-slot--bomb-center {
  z-index: 7;
  border-color: #fff0b8;
  box-shadow:
    inset 0 0 16px rgba(255, 214, 112, 0.55),
    0 0 18px rgba(255, 102, 82, 0.7);
}

.board-cell-slot__booster-overlay {
  position: absolute;
  inset: 2px;
  z-index: 9;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: aureliaBoosterReticlePulse 1.1s ease-in-out infinite;
}
`;

const HammerReticle: React.FC<{ active: boolean }> = ({ active }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    style={{
      width: '88%',
      height: '88%',
      filter: active
        ? 'drop-shadow(0 0 6px rgba(255, 234, 162, 0.95))'
        : 'drop-shadow(0 0 3px rgba(242, 201, 107, 0.65))',
    }}
    aria-hidden="true"
  >
    <circle
      cx="18"
      cy="18"
      r="12"
      stroke={active ? '#fff6d1' : '#f2c96b'}
      strokeWidth={active ? '2.2' : '1.6'}
      strokeDasharray="4 3"
    />
    <path
      d="M18 3 V9 M18 27 V33 M3 18 H9 M27 18 H33"
      stroke={active ? '#ffffff' : '#ffe69c'}
      strokeWidth={active ? '2.2' : '1.6'}
      strokeLinecap="round"
    />
    {active && <circle cx="18" cy="18" r="2.6" fill="#fff8dc" />}
  </svg>
);

const BombReticle: React.FC<{ isCenter: boolean }> = ({ isCenter }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    style={{
      width: isCenter ? '92%' : '82%',
      height: isCenter ? '92%' : '82%',
      filter: isCenter
        ? 'drop-shadow(0 0 8px rgba(255, 130, 86, 0.95))'
        : 'drop-shadow(0 0 4px rgba(255, 130, 86, 0.55))',
    }}
    aria-hidden="true"
  >
    {isCenter ? (
      <>
        <circle cx="18" cy="18" r="11" stroke="#fff2c2" strokeWidth="2.2" />
        <path
          d="M18 4 V11 M18 25 V32 M4 18 H11 M25 18 H32"
          stroke="#ff8b66"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="18" cy="18" r="3.4" fill="#ffe499" />
      </>
    ) : (
      <path
        d="M5 12 V6 H11 M25 6 H31 V12 M31 24 V30 H25 M11 30 H5 V24"
        stroke="#ffb085"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
  </svg>
);

const BoardStaticStyles: React.FC = React.memo(function BoardStaticStyles() {
  return <style>{BOARD_EFFECT_STYLES}</style>;
});

interface BoardCellSlotProps {
  row: number;
  col: number;
  cell: BoardCell;
  isBoxAlt: boolean;
  isBoxRight: boolean;
  isBoxBottom: boolean;
  isValidGhost: boolean;
  isInvalidGhost: boolean;
  ghostGem: GemType | null;
  ghostSpecial: SpecialTileType | null;
  hintColor: BlockColor | null;
  hintGem: GemType | null;
  hintSpecial: SpecialTileType | null;
  isInSubgridPreview: boolean;
  isInClearLane: boolean;
  willCollectGem: boolean;
  isJustPlaced: boolean;
  isJustAwakened: boolean;
  bombHopDelta: { dx: number; dy: number } | null;
  isClutchCell: boolean;
  isHammerTarget: boolean;
  isHammerHovered: boolean;
  isBombHoverZone: boolean;
  isBombCenter: boolean;
  isBombPassiveHint: boolean;
  hasSelectedPiece: boolean;
  isBoardBoosterArmed: boolean;
  resolvedPreviewColor: BlockColor;
  preserveCellColor: boolean;
  preservePreviewColor: boolean;
  preserveHintColor: boolean;
  isPurgeRelic: boolean;
  colorblindMode: boolean;
  onSlotEnter: (row: number, col: number) => void;
  onSlotClick: (row: number, col: number) => void;
}

const BoardCellSlot: React.FC<BoardCellSlotProps> = React.memo(function BoardCellSlot({
  row,
  col,
  cell,
  isBoxAlt,
  isBoxRight,
  isBoxBottom,
  isValidGhost,
  isInvalidGhost,
  ghostGem,
  ghostSpecial,
  hintColor,
  hintGem,
  hintSpecial,
  isInSubgridPreview,
  isInClearLane,
  willCollectGem,
  isJustPlaced,
  isJustAwakened,
  bombHopDelta,
  isClutchCell,
  isHammerTarget,
  isHammerHovered,
  isBombHoverZone,
  isBombCenter,
  isBombPassiveHint,
  hasSelectedPiece,
  isBoardBoosterArmed,
  resolvedPreviewColor,
  preserveCellColor,
  preservePreviewColor,
  preserveHintColor,
  isPurgeRelic,
  colorblindMode,
  onSlotEnter,
  onSlotClick,
}) {
  if (cell.blocked === true) {
    return (
      <div
        className="board-cell-slot board-cell-slot--blocked"
        data-row={row}
        data-col={col}
        data-blocked="true"
        role="gridcell"
        aria-disabled="true"
      />
    );
  }

  const slotClasses = [
    'board-cell-slot',
    (row + col) % 2 === 1 ? 'board-cell-slot--alt' : '',
    isBoxAlt ? 'board-cell-slot--box-alt' : '',
    isBoxRight ? 'board-cell-slot--box-right' : '',
    isBoxBottom ? 'board-cell-slot--box-bottom' : '',
    !cell.filled && isValidGhost ? 'board-cell-slot--target-valid' : '',
    isClutchCell ? 'board-cell-slot--clutch-hint' : '',
    isInSubgridPreview ? 'board-cell-slot--subgrid-preview' : '',
    cell.filled ? 'board-cell-slot--filled' : '',
    isValidGhost ? 'board-cell-slot--ghost-active' : '',
    isJustPlaced ? 'board-cell-slot--just-landed' : '',
    isInClearLane ? 'board-cell-slot--clear-lane' : '',
    willCollectGem ? 'board-cell-slot--gem-will-collect' : '',
    cell.filled && (cell.special != null || cell.gem != null)
      ? 'board-cell-slot--cute-bomb'
      : '',
    !cell.filled && isValidGhost && (ghostSpecial != null || ghostGem != null)
      ? 'board-cell-slot--cute-bomb'
      : '',
    hasSelectedPiece && !isBoardBoosterArmed ? 'board-cell-slot--tap-ready' : '',
    isHammerTarget || isBombPassiveHint ? 'board-cell-slot--booster-target' : '',
    isBombHoverZone ? 'board-cell-slot--bomb-zone' : '',
    isBombCenter ? 'board-cell-slot--bomb-center' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={slotClasses}
      data-row={row}
      data-col={col}
      role="gridcell"
      onPointerEnter={
        isBoardBoosterArmed || hasSelectedPiece
          ? () => onSlotEnter(row, col)
          : undefined
      }
      onClick={
        isBoardBoosterArmed || hasSelectedPiece
          ? () => onSlotClick(row, col)
          : undefined
      }
    >
      {/* Existing Filled Carved Architectural Block / Living Character */}
      {cell.filled && (
        <BlockCell
          color={cell.color ?? 'amber'}
          gem={cell.gem}
          special={cell.special ?? null}
          iceLayers={cell.iceLayers}
          locked={cell.locked}
          dewShell={Boolean(cell.dewShell)}
          isJustAwakened={isJustAwakened}
          isClearPreview={isInClearLane}
          clearPreviewColor={isInClearLane ? resolvedPreviewColor : null}
          isPurgeRelic={isPurgeRelic}
          isJustPlaced={isJustPlaced}
          bombHopDelta={bombHopDelta}
          preserveColorFace={preserveCellColor}
          colorblindMode={colorblindMode}
          phaseDelaySec={-(((row * 7 + col * 11) % 9) * 0.24)}
        />
      )}

      {/* Empty Slot Valid or Invalid Ghost Preview */}
      {!cell.filled && isValidGhost && (
        <BlockCell
          color={resolvedPreviewColor}
          gem={ghostGem}
          special={ghostSpecial}
          isGhost
          isClearPreview={isInClearLane}
          preserveColorFace={preservePreviewColor}
          colorblindMode={colorblindMode}
        />
      )}

      {!cell.filled && isInvalidGhost && (
        <BlockCell
          color={resolvedPreviewColor}
          gem={ghostGem}
          special={ghostSpecial}
          isInvalidGhost
          preserveColorFace={preservePreviewColor}
          colorblindMode={colorblindMode}
        />
      )}

      {/* Smart Best-Move Hint Beacon Ghost */}
      {!cell.filled && !isValidGhost && !isInvalidGhost && hintColor && (
        <BlockCell
          color={hintColor}
          gem={hintGem}
          special={hintSpecial}
          isHintGhost
          preserveColorFace={preserveHintColor}
          colorblindMode={colorblindMode}
        />
      )}

      {/* Invalid overlap indicator when dragging over an already filled cell */}
      {cell.filled && isInvalidGhost && (
        <span
          className="board-cell-slot__invalid-conflict"
          aria-hidden="true"
        />
      )}

      {/* Booster Crosshair / Blast Zone Overlay */}
      {isHammerTarget && (
        <span
          className="board-cell-slot__booster-overlay"
          aria-hidden="true"
        >
          <HammerReticle active={isHammerHovered} />
        </span>
      )}

      {isBombHoverZone && (
        <span
          className="board-cell-slot__booster-overlay"
          aria-hidden="true"
        >
          <BombReticle isCenter={isBombCenter} />
        </span>
      )}
    </div>
  );
});

export const GameBoard: React.FC<GameBoardProps> = React.memo(function GameBoard({
  grid,
  boardSize,
  enableSubgridClear = false,
  boardRef,
  gridRef,
  clearPreview,
  previewColor,
  hintMove = null,
  hintPiece = null,
  clutchCells,
  showPlacementHints,
  justPlacedKeys,
  justAwakenedKeys,
  bombHopDeltas,
  activeBooster,
  hasSelectedPiece,
  feverActive = false,
  boardDanger = false,
  comboLevel = 0,
  isDraggingPiece = false,
  targetColors,
  boardPurgeColor = null,
  colorblindMode,
  reducedMotion,
  boardAriaLabel = 'Game Board',
  shakeTier,
  shakeKey,
  onCellHover,
  onBoardLeave,
  onCellClick,
  onBoosterCellClick,
  onBoardContextMenu,
  children,
}) {
  const [boosterHover, setBoosterHover] = useState<{ row: number; col: number } | null>(
    null,
  );

  const isBoardBoosterArmed = activeBooster === 'hammer' || activeBooster === 'bomb';
  const showSubgridRegions = enableSubgridClear && boardSize === 9;

  useEffect(() => {
    if (!isBoardBoosterArmed) {
      setBoosterHover(null);
    }
  }, [isBoardBoosterArmed]);

  // Build O(1) lookup maps for ghost cells, clear preview lines, 3x3 subgrids, and gems
  const previewLookups = useMemo(() => {
    const ghostMap = new Map<
      string,
      { gem: GemType | null; special: SpecialTileType | null }
    >();
    const clearRowSet = new Set<number>();
    const clearColSet = new Set<number>();
    const clearSubgridSet = new Set<string>();
    const bombBlastSet = new Set<string>();
    const collectGemSet = new Set<string>();

    if (clearPreview && clearPreview.valid) {
      for (const cell of clearPreview.cells) {
        ghostMap.set(`${cell.row},${cell.col}`, {
          gem: cell.gem,
          special: cell.special ?? null,
        });
      }
      if (showPlacementHints) {
        for (const r of clearPreview.willClearRows) {
          clearRowSet.add(r);
        }
        for (const c of clearPreview.willClearCols) {
          clearColSet.add(c);
        }
        if (clearPreview.willClearSubgrids) {
          for (const box of clearPreview.willClearSubgrids) {
            clearSubgridSet.add(`${box.boxRow},${box.boxCol}`);
          }
        }
        if (clearPreview.willBombBlastCells) {
          for (const bCell of clearPreview.willBombBlastCells) {
            bombBlastSet.add(`${bCell.row},${bCell.col}`);
          }
        }
        for (const g of clearPreview.willCollectGems) {
          collectGemSet.add(`${g.row},${g.col}`);
        }
      }
    }

    return {
      ghostMap,
      clearRowSet,
      clearColSet,
      clearSubgridSet,
      bombBlastSet,
      collectGemSet,
    };
  }, [clearPreview, showPlacementHints]);

  // Smart Best-Move Hint lookup map
  const hintCellMap = useMemo(() => {
    const map = new Map<
      string,
      { gem: GemType | null; special: SpecialTileType | null }
    >();
    if (!hintMove || !hintPiece || hintPiece.placed) {
      return map;
    }
    for (const offset of hintPiece.cells) {
      const r = hintMove.originRow + offset.dr;
      const c = hintMove.originCol + offset.dc;
      map.set(`${r},${c}`, {
        gem: offset.gem ?? null,
        special: offset.special ?? null,
      });
    }
    return map;
  }, [hintMove, hintPiece]);

  const resolvedPreviewColor: BlockColor = previewColor ?? 'amber';
  const shakeParity = shakeKey % 2 === 0 ? 'a' : 'b';

  const frameClasses = [
    'board-frame',
    feverActive ? 'board-frame--fever' : boardDanger ? 'board-frame--danger' : '',
    isBoardBoosterArmed ? 'board-frame--booster-active' : '',
    !reducedMotion && shakeTier > 0 ? `board-frame--shake-${shakeTier}${shakeParity}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const gridStyle = useMemo(
    () =>
      ({
        '--board-size': boardSize,
      }) as React.CSSProperties,
    [boardSize],
  );

  const handleGridPointerLeave = useCallback(() => {
    setBoosterHover((prev) => (prev !== null ? null : prev));
    onBoardLeave?.();
  }, [onBoardLeave]);

  const handleSlotEnter = useCallback(
    (r: number, c: number) => {
      if (isBoardBoosterArmed) {
        setBoosterHover((prev) =>
          prev?.row === r && prev?.col === c ? prev : { row: r, col: c },
        );
      } else if (hasSelectedPiece) {
        onCellHover?.(r, c);
      }
    },
    [hasSelectedPiece, isBoardBoosterArmed, onCellHover],
  );

  const handleSlotClick = useCallback(
    (r: number, c: number) => {
      if (isBoardBoosterArmed) {
        onBoosterCellClick?.(r, c);
      } else if (hasSelectedPiece) {
        onCellClick?.(r, c);
      }
    },
    [hasSelectedPiece, isBoardBoosterArmed, onBoosterCellClick, onCellClick],
  );

  const preservePreviewColor = Boolean(targetColors?.has(resolvedPreviewColor));
  const preserveHintColor = Boolean(hintPiece && targetColors?.has(hintPiece.color));
  const comboTier =
    comboLevel >= 5 ? 5 : comboLevel >= 4 ? 4 : comboLevel >= 3 ? 3 : comboLevel >= 2 ? 2 : 0;
  const previewGlowHex =
    (BLOCK_COLOR_PALETTE[resolvedPreviewColor] ?? BLOCK_COLOR_PALETTE.amber).glow;
  const frameStyle = useMemo(
    () =>
      ({
        '--preview-glow-hex': previewGlowHex,
      }) as React.CSSProperties,
    [previewGlowHex],
  );

  return (
    <div
      ref={boardRef}
      dir="ltr"
      className={frameClasses}
      style={frameStyle}
      data-testid="aurelia-game-board"
      data-board-size={boardSize}
      data-fever={feverActive ? 'true' : undefined}
      data-combo-tier={comboTier > 0 ? String(comboTier) : undefined}
      data-dragging={isDraggingPiece ? 'true' : undefined}
    >
      <BoardStaticStyles />

      <div
        ref={gridRef}
        dir="ltr"
        className="board-grid"
        style={gridStyle}
        role="grid"
        aria-label={boardAriaLabel}
        onPointerLeave={handleGridPointerLeave}
        onContextMenu={onBoardContextMenu}
      >
        {grid.map((rowCells, r) =>
          rowCells.map((cell, c) => {
            const coordKey = `${r},${c}`;
            const ghostEntry = previewLookups.ghostMap.get(coordKey);
            const hasGhost = ghostEntry !== undefined;
            const isValidGhost = hasGhost && clearPreview?.valid === true;
            const isInvalidGhost = hasGhost && clearPreview?.valid === false;

            const boxRow = Math.floor(r / 3);
            const boxCol = Math.floor(c / 3);
            const isBoxAlt = showSubgridRegions && (boxRow + boxCol) % 2 === 1;
            const isBoxRight = showSubgridRegions && (c === 2 || c === 5);
            const isBoxBottom = showSubgridRegions && (r === 2 || r === 5);
            const isInSubgridPreview =
              showSubgridRegions &&
              showPlacementHints &&
              clearPreview?.valid === true &&
              previewLookups.clearSubgridSet.has(`${boxRow},${boxCol}`);

            const isInClearLane =
              showPlacementHints &&
              clearPreview?.valid === true &&
              (previewLookups.clearRowSet.has(r) ||
                previewLookups.clearColSet.has(c) ||
                isInSubgridPreview ||
                previewLookups.bombBlastSet.has(coordKey));

            const willCollectGem = previewLookups.collectGemSet.has(coordKey);
            const isJustPlaced = justPlacedKeys.has(coordKey);
            const isJustAwakened = Boolean(justAwakenedKeys?.has(coordKey));
            const hintEntry = !hasGhost ? hintCellMap.get(coordKey) : undefined;
            const isClutchCell =
              !cell.filled &&
              !hasGhost &&
              !hintEntry &&
              Boolean(clutchCells?.has(coordKey));

            const isHammerTarget = activeBooster === 'hammer' && cell.filled;
            const isHammerHovered =
              isHammerTarget && boosterHover?.row === r && boosterHover?.col === c;

            const isBombHoverZone =
              activeBooster === 'bomb' &&
              boosterHover !== null &&
              Math.abs(r - boosterHover.row) <= 1 &&
              Math.abs(c - boosterHover.col) <= 1;
            const isBombCenter =
              activeBooster === 'bomb' &&
              boosterHover?.row === r &&
              boosterHover?.col === c;
            const isBombPassiveHint =
              activeBooster === 'bomb' && boosterHover === null && cell.filled;

            return (
              <BoardCellSlot
                key={coordKey}
                row={r}
                col={c}
                cell={cell}
                isBoxAlt={isBoxAlt}
                isBoxRight={isBoxRight}
                isBoxBottom={isBoxBottom}
                isValidGhost={isValidGhost}
                isInvalidGhost={isInvalidGhost}
                ghostGem={ghostEntry?.gem ?? null}
                ghostSpecial={ghostEntry?.special ?? null}
                hintColor={hintEntry && hintPiece ? hintPiece.color : null}
                hintGem={hintEntry?.gem ?? null}
                hintSpecial={hintEntry?.special ?? null}
                isInSubgridPreview={isInSubgridPreview}
                isInClearLane={isInClearLane}
                willCollectGem={willCollectGem}
                isJustPlaced={isJustPlaced}
                isJustAwakened={isJustAwakened}
                bombHopDelta={bombHopDeltas?.get(coordKey) ?? null}
                isClutchCell={isClutchCell}
                isHammerTarget={isHammerTarget}
                isHammerHovered={isHammerHovered}
                isBombHoverZone={isBombHoverZone}
                isBombCenter={isBombCenter}
                isBombPassiveHint={isBombPassiveHint}
                hasSelectedPiece={hasSelectedPiece}
                isBoardBoosterArmed={isBoardBoosterArmed}
                resolvedPreviewColor={resolvedPreviewColor}
                preserveCellColor={Boolean(
                  cell.filled && targetColors?.has(cell.color ?? 'amber'),
                )}
                preservePreviewColor={preservePreviewColor}
                preserveHintColor={preserveHintColor}
                isPurgeRelic={Boolean(
                  boardPurgeColor &&
                    cell.filled &&
                    cell.originPreset &&
                    cell.color === boardPurgeColor &&
                    !cell.special &&
                    !cell.gem,
                )}
                colorblindMode={colorblindMode}
                onSlotEnter={handleSlotEnter}
                onSlotClick={handleSlotClick}
              />
            );
          }),
        )}
      </div>

      {/* Board-centered overlay slot (e.g. ComboBanner) */}
      {children}
    </div>
  );
});
