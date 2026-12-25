import React, { useId } from 'react';
import type { BlockColor } from '../types/game';

export interface ColorTileIconProps {
  color: BlockColor;
  size?: number;
  glow?: boolean;
  showSymbolBadge?: boolean;
  className?: string;
  ariaLabel?: string;
}

export const COLOR_ACCESSIBILITY_SYMBOLS: Record<BlockColor, string> = {
  amber: '●',
  crimson: '◆',
  emerald: '■',
  sapphire: '▲',
  amethyst: '★',
  cyan: '◈',
  rose: '❖',
  obsidian: '⬟',
};

const COLOR_ARIA_LABELS: Record<BlockColor, string> = {
  amber: 'Gold Block',
  crimson: 'Crimson Block',
  emerald: 'Emerald Block',
  sapphire: 'Sapphire Block',
  amethyst: 'Amethyst Block',
  cyan: 'Cyan Block',
  rose: 'Rose Block',
  obsidian: 'Obsidian Block',
};

interface TilePalette {
  rim: string;
  bodyTop: string;
  bodyMid: string;
  bodyBottom: string;
  bevelTop: string;
  bevelLeft: string;
  bevelRight: string;
  bevelBottom: string;
  tableTop: string;
  tableBottom: string;
  innerEdge: string;
}

const TILE_PALETTES: Record<BlockColor, TilePalette> = {
  amber: {
    rim: '#8c5005',
    bodyTop: '#ffea9e',
    bodyMid: '#f2b130',
    bodyBottom: '#b8700a',
    bevelTop: '#fff7c9',
    bevelLeft: '#ffd870',
    bevelRight: '#c97e12',
    bevelBottom: '#7c4304',
    tableTop: '#ffdc75',
    tableBottom: '#d68914',
    innerEdge: '#fff3ba',
  },
  crimson: {
    rim: '#6e061e',
    bodyTop: '#ff8da3',
    bodyMid: '#e32650',
    bodyBottom: '#9e0b2d',
    bevelTop: '#ffc2cf',
    bevelLeft: '#ff6685',
    bevelRight: '#b00f34',
    bevelBottom: '#69051c',
    tableTop: '#ff6b8a',
    tableBottom: '#b80f37',
    innerEdge: '#ffbfd0',
  },
  emerald: {
    rim: '#054d30',
    bodyTop: '#8cf7c8',
    bodyMid: '#18b877',
    bodyBottom: '#0a754a',
    bevelTop: '#c4ffe4',
    bevelLeft: '#59f0b0',
    bevelRight: '#0c8252',
    bevelBottom: '#05472c',
    tableTop: '#54f0ae',
    tableBottom: '#0c8a57',
    innerEdge: '#c2ffe4',
  },
  sapphire: {
    rim: '#0a256e',
    bodyTop: '#96d2ff',
    bodyMid: '#2b76f2',
    bodyBottom: '#1342ab',
    bevelTop: '#cce8ff',
    bevelLeft: '#69b2ff',
    bevelRight: '#164bbf',
    bevelBottom: '#0a2469',
    tableTop: '#66b2ff',
    tableBottom: '#174ec4',
    innerEdge: '#c4e4ff',
  },
  amethyst: {
    rim: '#380b70',
    bodyTop: '#e3b8ff',
    bodyMid: '#9645ec',
    bodyBottom: '#5c1bab',
    bevelTop: '#f2d9ff',
    bevelLeft: '#c280ff',
    bevelRight: '#6a22bd',
    bevelBottom: '#390b70',
    tableTop: '#be7dff',
    tableBottom: '#6c22c2',
    innerEdge: '#edd1ff',
  },
  cyan: {
    rim: '#054e63',
    bodyTop: '#adfcff',
    bodyMid: '#1ec5dd',
    bodyBottom: '#0b7f99',
    bevelTop: '#d9feff',
    bevelLeft: '#6aedff',
    bevelRight: '#0e8ca8',
    bevelBottom: '#064c61',
    tableTop: '#69edff',
    tableBottom: '#0d8fa8',
    innerEdge: '#d4fdff',
  },
  rose: {
    rim: '#6e0c40',
    bodyTop: '#ffc0e1',
    bodyMid: '#e64f9d',
    bodyBottom: '#a61b65',
    bevelTop: '#ffe0f0',
    bevelLeft: '#ff8cc8',
    bevelRight: '#b5216e',
    bevelBottom: '#6b0c3e',
    tableTop: '#ff85c4',
    tableBottom: '#ba1f70',
    innerEdge: '#ffd6eb',
  },
  obsidian: {
    rim: '#e5bc5b',
    bodyTop: '#7d8cad',
    bodyMid: '#343e56',
    bodyBottom: '#161b29',
    bevelTop: '#a9b6d1',
    bevelLeft: '#616e8c',
    bevelRight: '#202738',
    bevelBottom: '#0c101a',
    tableTop: '#566280',
    tableBottom: '#1a2030',
    innerEdge: '#f2cf78',
  },
};

export const ColorTileIcon: React.FC<ColorTileIconProps> = React.memo(function ColorTileIcon({
  color,
  size,
  glow = false,
  showSymbolBadge = false,
  className = '',
  ariaLabel,
}) {
  const uid = useId().replace(/:/g, '');
  const palette = TILE_PALETTES[color] ?? TILE_PALETTES.amber;

  const style: React.CSSProperties | undefined =
    size !== undefined ? { width: size, height: size } : undefined;

  const classes = [
    'aurelia-color-tile-icon',
    `aurelia-color-tile-icon--${color}`,
    glow ? 'aurelia-color-tile-icon--glow' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      className={classes}
      style={style}
      role="img"
      aria-label={ariaLabel ?? COLOR_ARIA_LABELS[color]}
      data-color-tile-icon={color}
    >
      <svg viewBox="0 0 48 48" fill="none" className="aurelia-color-tile-icon__svg" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-ct-base`} x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={palette.bodyTop} />
            <stop offset="48%" stopColor={palette.bodyMid} />
            <stop offset="100%" stopColor={palette.bodyBottom} />
          </linearGradient>
          <linearGradient id={`${uid}-ct-table`} x1="11" y1="11" x2="37" y2="37" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={palette.tableTop} />
            <stop offset="100%" stopColor={palette.tableBottom} />
          </linearGradient>
          <linearGradient id={`${uid}-ct-sheen`} x1="6" y1="5" x2="30" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.68" />
            <stop offset="42%" stopColor="#ffffff" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${uid}-ct-clip`}>
            <rect x="3.5" y="3.5" width="41" height="41" rx="9.5" />
          </clipPath>
        </defs>

        {/* Rounded-square 3D tile base & faceted chamfer edges */}
        <g clipPath={`url(#${uid}-ct-clip)`}>
          <rect x="3.5" y="3.5" width="41" height="41" fill={`url(#${uid}-ct-base)`} />

          {/* 4 sculpted 3D bevel trapezoids */}
          <polygon points="3.5,3.5 44.5,3.5 36.5,11.5 11.5,11.5" fill={palette.bevelTop} fillOpacity="0.72" />
          <polygon points="3.5,3.5 11.5,11.5 11.5,36.5 3.5,44.5" fill={palette.bevelLeft} fillOpacity="0.55" />
          <polygon points="44.5,3.5 44.5,44.5 36.5,36.5 36.5,11.5" fill={palette.bevelRight} fillOpacity="0.62" />
          <polygon points="3.5,44.5 11.5,36.5 36.5,36.5 44.5,44.5" fill={palette.bevelBottom} fillOpacity="0.78" />

          {/* Luminous center jewel-cut table square */}
          <rect
            x="10.8"
            y="10.8"
            width="26.4"
            height="26.4"
            rx="5.2"
            fill={`url(#${uid}-ct-table)`}
            stroke={palette.innerEdge}
            strokeOpacity="0.68"
            strokeWidth="1.15"
          />

          {/* Crisp diagonal specular glass sheen */}
          <path
            d="M4 13 C4 7.5 7.5 4 13 4 H36 L14 34 L4 26 Z"
            fill={`url(#${uid}-ct-sheen)`}
          />
        </g>

        {/* Crisp sculpted outer bezel rim */}
        <rect
          x="3.5"
          y="3.5"
          width="41"
          height="41"
          rx="9.5"
          stroke={palette.rim}
          strokeWidth="1.8"
        />
        {/* Top-left bright edge kiss highlight */}
        <path
          d="M11 5.2 H34 M5.2 11 V30"
          stroke="#ffffff"
          strokeOpacity="0.56"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Subtle 4-point starlight jewel glint */}
        <path
          d="M15.2 9.4 L16.2 12.6 L19.4 13.6 L16.2 14.6 L15.2 17.8 L14.2 14.6 L11 13.6 L14.2 12.6 Z"
          fill="#ffffff"
          fillOpacity="0.94"
        />
      </svg>

      {showSymbolBadge && (
        <span className="aurelia-color-tile-icon__badge" aria-hidden="true">
          {COLOR_ACCESSIBILITY_SYMBOLS[color]}
        </span>
      )}
    </span>
  );
});
