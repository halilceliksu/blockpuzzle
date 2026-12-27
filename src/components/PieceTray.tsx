import React, { useEffect, useRef, useState } from 'react';
import { Lightbulb, Lock, RotateCw } from 'lucide-react';
import type { BlockColor, Language, TrayPiece } from '../types/game';
import { t } from '../data/i18n';
import {
  canPieceMeaningfullyRotate,
  getPieceLocalizedName,
} from '../engine/pieceLibrary';
import { PiecePreview } from './PiecePreview';

export interface PieceTrayProps {
  tray: TrayPiece[];
  dealIndex: number;
  heldPiece?: TrayPiece | null;
  holdUsedThisDeal?: boolean;
  isHoldDropTarget?: boolean;
  draggingPieceUid: string | null;
  selectedPieceUid: string | null;
  hintPieceUid?: string | null;
  rotateModeActive?: boolean;
  invalidFlashPieceUid: string | null;
  disabled: boolean;
  targetColors?: ReadonlySet<BlockColor>;
  colorblindMode: boolean;
  reducedMotion: boolean;
  showKeyboardHints?: boolean;
  language: Language;
  trayRef?: React.RefObject<HTMLDivElement | null>;
  holdSlotRef?: React.RefObject<HTMLButtonElement | null>;
  onPiecePointerDown: (
    piece: TrayPiece,
    event: React.PointerEvent<HTMLElement>,
  ) => void;
  onPieceKeyboardSelect?: (piece: TrayPiece) => void;
  onHoldClick?: (pieceUid?: string) => void;
  onPieceRotateClick?: (piece: TrayPiece, slotEl: HTMLElement | null) => void;
  onPieceContextMenu?: (
    piece: TrayPiece,
    slotEl: HTMLElement | null,
    event: React.MouseEvent<HTMLElement>,
  ) => void;
}

const ZEN_TRAY_STYLES = `
@keyframes aureliaTrayDealIn {
  0% {
    opacity: 0;
    transform: translateY(18px) scale(0.58);
  }
  62% {
    opacity: 1;
    transform: translateY(-4px) scale(1.08);
  }
  82% {
    opacity: 1;
    transform: translateY(1px) scale(0.97);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes aureliaTrayInvalidShake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  40% { transform: translateX(6px); }
  60% { transform: translateX(-4px); }
  80% { transform: translateX(4px); }
}

@keyframes aureliaZenHintFloat {
  0%, 100% {
    transform: translate3d(0, 0, 0) scale(1.03);
  }
  50% {
    transform: translate3d(0, -4px, 0) scale(1.07);
  }
}

/* Completely open, containerless 3-column floating piece area */
.zen-tray {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: center;
  justify-items: center;
  gap: 8px;
  padding: 6px 4px;
  background: transparent;
  border: none;
  box-shadow: none;
}

.zen-tray__slot {
  position: relative;
  width: 100%;
  min-height: 106px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-radius: 16px;
  touch-action: none;
  cursor: grab;
  transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease;
}

.zen-tray__slot:active:not(.zen-tray__slot--empty):not(.zen-tray__slot--disabled) {
  cursor: grabbing;
}

.zen-tray__slot--empty,
.zen-tray__slot--disabled {
  cursor: default;
}

.zen-tray__slot--rotate-target {
  cursor: pointer !important;
  filter: drop-shadow(0 0 14px rgba(110, 245, 180, 0.62));
}

.zen-tray__slot--rotate-locked {
  cursor: not-allowed !important;
  opacity: 0.35;
}

.zen-tray__slot--invalid-flash {
  animation: aureliaTrayInvalidShake 360ms cubic-bezier(0.36, 0.07, 0.19, 0.97);
}

.zen-tray__piece-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 140ms ease, transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
}

.zen-tray__piece-wrap .aurelia-block-cell {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.24);
}

.zen-tray__piece-wrap--dealing {
  animation: aureliaTrayDealIn 320ms cubic-bezier(0.22, 1, 0.36, 1) backwards;
}

.zen-tray__piece-wrap--dragging {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: none;
}

.zen-tray__piece-wrap--hint {
  animation: aureliaZenHintFloat 1.2s ease-in-out infinite;
}

.zen-tray__micro-badge {
  position: absolute;
  top: 2px;
  right: 12%;
  z-index: 4;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 999px;
  pointer-events: none;
}

.zen-tray__micro-badge--hint {
  background: rgba(14, 42, 32, 0.92);
  border: 1px solid #6ef5b4;
  color: #84ffca;
}

.zen-tray__micro-badge--rotate {
  background: rgba(12, 32, 28, 0.92);
  border: 1px solid #6ef5b4;
  color: #a6ffdb;
}

.zen-tray__micro-badge--locked {
  background: rgba(20, 12, 18, 0.85);
  border: 1px solid rgba(244, 93, 114, 0.65);
  color: #ff9eab;
}

@media (max-height: 700px) {
  .zen-tray__slot {
    min-height: 84px;
  }
}

@media (min-width: 768px) {
  .zen-tray__slot {
    min-height: 112px;
  }
}
`;

const ZenTrayStaticStyles: React.FC = React.memo(function ZenTrayStaticStyles() {
  return <style>{ZEN_TRAY_STYLES}</style>;
});

function computePieceCellSize(
  piece: TrayPiece,
  slotWidth: number,
  slotHeight: number,
  maxCap = 30,
): number {
  const usableW = Math.max(58, slotWidth - 10);
  const usableH = Math.max(54, slotHeight - 10);
  const gap = 1.5;

  const maxFromWidth = Math.floor((usableW - (piece.width - 1) * gap) / piece.width);
  const maxFromHeight = Math.floor((usableH - (piece.height - 1) * gap) / piece.height);

  return Math.max(13, Math.min(maxCap, maxFromWidth, maxFromHeight));
}

export const PieceTray: React.FC<PieceTrayProps> = React.memo(function PieceTray({
  tray,
  dealIndex,
  draggingPieceUid,
  selectedPieceUid,
  hintPieceUid = null,
  rotateModeActive = false,
  invalidFlashPieceUid,
  disabled,
  targetColors,
  colorblindMode,
  reducedMotion,
  language,
  trayRef,
  onPiecePointerDown,
  onPieceKeyboardSelect,
  onPieceRotateClick,
  onPieceContextMenu,
}) {
  const internalDockRef = useRef<HTMLDivElement | null>(null);
  const [slotMetrics, setSlotMetrics] = useState<{
    width: number;
    height: number;
  }>({
    width: 116,
    height: 106,
  });

  const setCombinedRef = (node: HTMLDivElement | null) => {
    internalDockRef.current = node;
    if (trayRef) {
      trayRef.current = node;
    }
  };

  useEffect(() => {
    const dockEl = internalDockRef.current;
    if (!dockEl) return;

    const measure = () => {
      const slotEl = dockEl.querySelector<HTMLElement>('.zen-tray__slot');
      if (slotEl) {
        const rect = slotEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setSlotMetrics((prev) =>
            Math.abs(prev.width - rect.width) > 2 ||
            Math.abs(prev.height - rect.height) > 2
              ? { width: rect.width, height: rect.height }
              : prev,
          );
          return;
        }
      }
      const dockRect = dockEl.getBoundingClientRect();
      if (dockRect.width > 0) {
        setSlotMetrics({
          width: (dockRect.width - 24) / 3,
          height: Math.max(82, dockRect.height - 12),
        });
      }
    };

    measure();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(dockEl);
      return () => ro.disconnect();
    }

    window.addEventListener('resize', measure, { passive: true });
    return () => window.removeEventListener('resize', measure);
  }, []);

  const noFitText = t(language, 'noFitBadge');

  return (
    <div
      ref={setCombinedRef}
      dir="ltr"
      className="zen-tray"
      role="region"
      aria-label={t(language, 'pieceTray')}
      data-testid="aurelia-piece-tray"
    >
      <ZenTrayStaticStyles />

      {tray.map((piece, slotIdx) => {
        const isEmpty = piece.placed;
        const cannotFit = !piece.placed && !piece.canFit;
        const isDragging = !isEmpty && draggingPieceUid === piece.uid;
        const isSelected = !isEmpty && selectedPieceUid === piece.uid;
        const isHinted = !isEmpty && hintPieceUid === piece.uid;
        const isInvalidFlash = !isEmpty && invalidFlashPieceUid === piece.uid;

        const canRotate = !isEmpty && canPieceMeaningfullyRotate(piece);
        const isRotateCandidate = rotateModeActive && canRotate;
        const isRotateSymmetric = rotateModeActive && !isEmpty && !canRotate;
        const localizedName = getPieceLocalizedName(piece.shapeId, language);

        const isInteractive = !isEmpty && (!disabled || rotateModeActive);

        const slotClasses = [
          'zen-tray__slot',
          isEmpty ? 'zen-tray__slot--empty' : '',
          cannotFit && !rotateModeActive ? 'zen-tray__slot--disabled' : '',
          isRotateCandidate ? 'zen-tray__slot--rotate-target' : '',
          isRotateSymmetric ? 'zen-tray__slot--rotate-locked' : '',
          isInvalidFlash && !reducedMotion ? 'zen-tray__slot--invalid-flash' : '',
        ]
          .filter(Boolean)
          .join(' ');

        const cellSize = computePieceCellSize(
          piece,
          slotMetrics.width,
          slotMetrics.height,
        );

        const handleSlotKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
          if (!isInteractive) return;
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            if (rotateModeActive) {
              onPieceRotateClick?.(piece, event.currentTarget);
            } else if (!cannotFit) {
              onPieceKeyboardSelect?.(piece);
            }
          }
        };

        const handleSlotClick = (event: React.MouseEvent<HTMLDivElement>) => {
          if (rotateModeActive && !isEmpty) {
            event.preventDefault();
            onPieceRotateClick?.(piece, event.currentTarget);
          }
        };

        return (
          <div
            key={`${slotIdx}-${piece.uid}`}
            className={slotClasses}
            data-slot-index={slotIdx}
            data-piece-uid={piece.uid}
            data-can-fit={piece.canFit ? 'true' : 'false'}
            data-hint-piece={isHinted ? 'true' : undefined}
            role={isEmpty ? undefined : 'button'}
            tabIndex={isInteractive && (rotateModeActive || !cannotFit) ? 0 : -1}
            aria-disabled={
              isEmpty || (!rotateModeActive && (cannotFit || disabled))
                ? true
                : undefined
            }
            aria-pressed={isSelected ? true : undefined}
            aria-label={
              isEmpty
                ? undefined
                : `${localizedName}${cannotFit ? ` (${noFitText})` : ''}`
            }
            title={isEmpty ? undefined : localizedName}
            onPointerDown={
              isInteractive && !rotateModeActive
                ? (event) => onPiecePointerDown(piece, event)
                : undefined
            }
            onClick={rotateModeActive ? handleSlotClick : undefined}
            onContextMenu={
              !isEmpty && onPieceContextMenu
                ? (event) => {
                    event.preventDefault();
                    onPieceContextMenu(piece, event.currentTarget, event);
                  }
                : undefined
            }
            onKeyDown={handleSlotKeyDown}
          >
            {!isEmpty && (
              <>
                {isHinted && !isDragging && !rotateModeActive && (
                  <span
                    className="zen-tray__micro-badge zen-tray__micro-badge--hint"
                    aria-hidden="true"
                  >
                    <Lightbulb size={11} strokeWidth={2.5} />
                  </span>
                )}

                {isRotateCandidate && !isDragging && (
                  <span
                    className="zen-tray__micro-badge zen-tray__micro-badge--rotate"
                    aria-hidden="true"
                  >
                    <RotateCw size={11} strokeWidth={2.6} />
                  </span>
                )}

                {cannotFit && !isDragging && !rotateModeActive && (
                  <span
                    className="zen-tray__micro-badge zen-tray__micro-badge--locked"
                    aria-hidden="true"
                  >
                    <Lock size={10} strokeWidth={2.5} />
                  </span>
                )}

                <div
                  key={`deal-${dealIndex}-${piece.uid}-${piece.rotationSteps ?? 0}`}
                  className={[
                    'zen-tray__piece-wrap',
                    !reducedMotion ? 'zen-tray__piece-wrap--dealing' : '',
                    isDragging ? 'zen-tray__piece-wrap--dragging' : '',
                    isHinted && !isDragging && !rotateModeActive && !reducedMotion
                      ? 'zen-tray__piece-wrap--hint'
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={
                    !reducedMotion
                      ? { animationDelay: `${slotIdx * 60}ms` }
                      : undefined
                  }
                >
                  <PiecePreview
                    piece={piece}
                    cellSize={cellSize}
                    preserveColorFace={Boolean(targetColors?.has(piece.color))}
                    colorblindMode={colorblindMode}
                    dimmed={cannotFit && !rotateModeActive}
                    selected={isSelected && !rotateModeActive}
                  />
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
});
