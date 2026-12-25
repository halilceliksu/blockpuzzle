import React, { useMemo } from 'react';
import type { BlockColor, GemType, LevelConfig, PresetCellSpec } from '../types/game';

export interface LevelMiniPreviewProps {
  level: Pick<LevelConfig, 'boardSize' | 'presetCells' | 'blockedCells'>;
  size?: number;
  className?: string;
}

const MINI_BLOCK_COLORS: Record<BlockColor, { fill: string; highlight: string }> = {
  amber: { fill: '#ebb034', highlight: '#fff0b2' },
  crimson: { fill: '#e02952', highlight: '#ffa8bc' },
  emerald: { fill: '#19b677', highlight: '#9effd4' },
  sapphire: { fill: '#2c77f0', highlight: '#a8d8ff' },
  amethyst: { fill: '#9444ea', highlight: '#e3bdff' },
  cyan: { fill: '#1dc2db', highlight: '#b8fbff' },
  rose: { fill: '#e24f9b', highlight: '#ffc4e2' },
  obsidian: { fill: '#3c4761', highlight: '#c9b37e' },
};

const MINI_GEM_COLORS: Record<GemType, { core: string; stroke: string }> = {
  diamond: { core: '#ffe052', stroke: '#9c6200' }, // Ananas / Pineapple
  gold: { core: '#ff9924', stroke: '#9e4100' },    // Portakal / Orange
  ruby: { core: '#ff3b5c', stroke: '#8c0723' },    // Çilek / Strawberry
  emerald: { core: '#92eb44', stroke: '#2c6b0a' }, // Armut / Pear
  sapphire: { core: '#a86bff', stroke: '#45128c' }, // Üzüm / Grape
};

export const LevelMiniPreview: React.FC<LevelMiniPreviewProps> = React.memo(
  function LevelMiniPreview({ level, size = 44, className = '' }) {
    const boardSize = Math.max(4, Math.min(12, Math.floor(level.boardSize || 9)));

    const blockedSet = useMemo(() => {
      const set = new Set<string>();
      for (const cell of level.blockedCells ?? []) {
        if (
          cell.row >= 0 &&
          cell.row < boardSize &&
          cell.col >= 0 &&
          cell.col < boardSize
        ) {
          set.add(`${cell.row},${cell.col}`);
        }
      }
      return set;
    }, [level.blockedCells, boardSize]);

    const presetMap = useMemo(() => {
      const map = new Map<string, PresetCellSpec>();
      for (const cell of level.presetCells) {
        const key = `${cell.row},${cell.col}`;
        if (
          cell.row >= 0 &&
          cell.row < boardSize &&
          cell.col >= 0 &&
          cell.col < boardSize &&
          !blockedSet.has(key)
        ) {
          map.set(key, cell);
        }
      }
      return map;
    }, [level.presetCells, boardSize, blockedSet]);

    const hasCarvedWalls = blockedSet.size > 0;
    const pad = 6;
    const gap = boardSize >= 9 ? 1.35 : 1.7;
    const innerSpan = 100 - pad * 2;
    const cellSize = (innerSpan - gap * (boardSize - 1)) / boardSize;
    const cellRadius = Math.max(1.1, cellSize * 0.22);

    const cells: React.ReactNode[] = [];

    for (let r = 0; r < boardSize; r++) {
      for (let c = 0; c < boardSize; c++) {
        const coordKey = `${r},${c}`;
        const x = pad + c * (cellSize + gap);
        const y = pad + r * (cellSize + gap);

        // Carved architectural wall cell: leave deeply recessed so chamber silhouette pops
        if (blockedSet.has(coordKey)) {
          cells.push(
            <rect
              key={`b-${r}-${c}`}
              x={x}
              y={y}
              width={cellSize}
              height={cellSize}
              rx={cellRadius}
              fill="var(--board-frame)"
              opacity={0.16}
            />,
          );
          continue;
        }

        const preset = presetMap.get(coordKey);

        if (!preset) {
          cells.push(
            <rect
              key={`e-${r}-${c}`}
              x={x}
              y={y}
              width={cellSize}
              height={cellSize}
              rx={cellRadius}
              fill={(r + c) % 2 === 1 ? 'var(--cell-empty-alt)' : 'var(--cell-empty)'}
              stroke={hasCarvedWalls ? 'var(--border-gold)' : undefined}
              strokeOpacity={hasCarvedWalls ? 0.24 : undefined}
              strokeWidth={hasCarvedWalls ? 0.55 : undefined}
              opacity={hasCarvedWalls ? 0.98 : 0.92}
            />,
          );
          continue;
        }

        const palette = MINI_BLOCK_COLORS[preset.color] ?? MINI_BLOCK_COLORS.amber;
        const cx = x + cellSize * 0.5;
        const cy = y + cellSize * 0.5;
        const iceLayers = preset.iceLayers ?? 0;

        cells.push(
          <g key={`p-${r}-${c}`}>
            {/* Jewel-colored tile body */}
            <rect
              x={x}
              y={y}
              width={cellSize}
              height={cellSize}
              rx={cellRadius}
              fill={palette.fill}
            />
            {/* Top-left micro specular bevel */}
            <path
              d={`M ${x + cellRadius * 0.6} ${y + cellSize * 0.42} L ${x + cellRadius * 0.6} ${y + cellRadius * 0.6} L ${x + cellSize * 0.56} ${y + cellRadius * 0.6}`}
              stroke={palette.highlight}
              strokeWidth={Math.max(0.7, cellSize * 0.11)}
              strokeLinecap="round"
              strokeOpacity={0.78}
              fill="none"
            />

            {/* Sparkling micro-gem marker */}
            {preset.gem && (() => {
              const gemColor = MINI_GEM_COLORS[preset.gem];
              const gr = cellSize * 0.29;
              if (preset.gem === 'gold') {
                return (
                  <g>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={gr}
                      fill={gemColor.core}
                      stroke={gemColor.stroke}
                      strokeWidth={0.7}
                    />
                    <circle cx={cx - gr * 0.28} cy={cy - gr * 0.28} r={gr * 0.28} fill="#ffffff" />
                  </g>
                );
              }
              if (preset.gem === 'emerald') {
                const s = gr * 1.55;
                return (
                  <g>
                    <rect
                      x={cx - s * 0.5}
                      y={cy - s * 0.5}
                      width={s}
                      height={s}
                      rx={gr * 0.35}
                      fill={gemColor.core}
                      stroke={gemColor.stroke}
                      strokeWidth={0.7}
                    />
                    <circle cx={cx - s * 0.18} cy={cy - s * 0.18} r={gr * 0.26} fill="#ffffff" />
                  </g>
                );
              }
              return (
                <g>
                  <polygon
                    points={`${cx},${cy - gr * 1.18} ${cx + gr * 1.08},${cy} ${cx},${cy + gr * 1.18} ${cx - gr * 1.08},${cy}`}
                    fill={gemColor.core}
                    stroke={gemColor.stroke}
                    strokeWidth={0.65}
                  />
                  <circle cx={cx - gr * 0.2} cy={cy - gr * 0.28} r={gr * 0.26} fill="#ffffff" />
                </g>
              );
            })()}

            {/* Special tile micro-spark */}
            {!preset.gem && preset.special && (
              <circle
                cx={cx}
                cy={cy}
                r={cellSize * 0.22}
                fill="#fff6cc"
                stroke="#2a1504"
                strokeWidth={0.55}
              />
            )}

            {/* Frost crystalline glaze tint */}
            {iceLayers > 0 && (
              <rect
                x={x + 0.3}
                y={y + 0.3}
                width={cellSize - 0.6}
                height={cellSize - 0.6}
                rx={cellRadius}
                fill="#c2f4ff"
                fillOpacity={iceLayers >= 2 ? 0.52 : 0.34}
                stroke="#ecfcff"
                strokeWidth={iceLayers >= 2 ? 1 : 0.65}
                strokeOpacity={iceLayers >= 2 ? 0.92 : 0.72}
              />
            )}

            {/* Golden cage / lock micro-dot */}
            {preset.locked && (
              <g>
                <line
                  x1={x + 1.1}
                  y1={y + 1.1}
                  x2={x + cellSize - 1.1}
                  y2={y + cellSize - 1.1}
                  stroke="#ffe69c"
                  strokeOpacity={0.78}
                  strokeWidth={0.75}
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={Math.max(1.25, cellSize * 0.21)}
                  fill="#f8d264"
                  stroke="#3b2004"
                  strokeWidth={0.65}
                />
              </g>
            )}
          </g>,
        );
      }
    }

    const classes = ['aurelia-level-mini-preview', className].filter(Boolean).join(' ');

    return (
      <span
        className={classes}
        style={{ width: size, height: size }}
        aria-hidden="true"
        data-board-size={boardSize}
        data-preset-count={level.presetCells.length}
        data-blocked-count={blockedSet.size}
      >
        <svg
          viewBox="0 0 100 100"
          width={size}
          height={size}
          fill="none"
          className="aurelia-level-mini-preview__svg"
        >
          {/* Recessed luxury mosaic frame */}
          <rect
            x="1.5"
            y="1.5"
            width="97"
            height="97"
            rx="14"
            fill="var(--board-well)"
            stroke="var(--border-gold)"
            strokeWidth="2.5"
          />
          <rect
            x="3.5"
            y="3.5"
            width="93"
            height="93"
            rx="12"
            fill="none"
            stroke="rgba(255, 240, 196, 0.16)"
            strokeWidth="1"
          />
          {cells}
        </svg>
      </span>
    );
  },
);
