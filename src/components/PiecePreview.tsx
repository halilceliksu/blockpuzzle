import React from 'react';
import type { TrayPiece } from '../types/game';
import { BlockCell } from './BlockCell';

export interface PiecePreviewProps {
  piece: TrayPiece;
  cellSize?: number;
  preserveColorFace?: boolean;
  colorblindMode?: boolean;
  dimmed?: boolean;
  selected?: boolean;
  floating?: boolean;
  className?: string;
}

export const PiecePreview: React.FC<PiecePreviewProps> = React.memo(function PiecePreview({
  piece,
  cellSize = 26,
  preserveColorFace = false,
  colorblindMode = false,
  dimmed = false,
  selected = false,
  floating = false,
  className = '',
}) {
  const gap = cellSize >= 28 ? 1.5 : 1;

  const classes = [
    'aurelia-piece-preview',
    dimmed ? 'aurelia-piece-preview--dimmed' : '',
    selected ? 'aurelia-piece-preview--selected' : '',
    floating ? 'aurelia-piece-preview--floating' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const gridStyle: React.CSSProperties = {
    gridTemplateColumns: `repeat(${piece.width}, ${cellSize}px)`,
    gridTemplateRows: `repeat(${piece.height}, ${cellSize}px)`,
    gap: `${gap}px`,
  };

  return (
    <div
      dir="ltr"
      className={classes}
      style={gridStyle}
      data-piece-shape={piece.shapeId}
      data-piece-uid={piece.uid}
    >
      {piece.cells.map((cell, idx) => (
        <div
          key={`${cell.dr}-${cell.dc}`}
          className="aurelia-piece-preview__cell"
          style={{
            gridRow: cell.dr + 1,
            gridColumn: cell.dc + 1,
          }}
        >
          <BlockCell
            color={piece.color}
            gem={cell.gem ?? null}
            special={cell.special ?? null}
            preserveColorFace={preserveColorFace}
            colorblindMode={colorblindMode}
            phaseDelaySec={-(((idx * 5 + cell.dr * 3 + cell.dc * 7) % 7) * 0.25)}
            size={cellSize}
          />
        </div>
      ))}
    </div>
  );
});
