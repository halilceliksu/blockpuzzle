import React, { useId } from 'react';
import type { BlockColor, GemType, SpecialTileType } from '../types/game';
import { GemIcon } from './GemIcon';

export interface BlockCellProps {
  color: BlockColor;
  gem?: GemType | null;
  special?: SpecialTileType | null;
  iceLayers?: number;
  locked?: boolean;
  isGhost?: boolean;
  isInvalidGhost?: boolean;
  isHintGhost?: boolean;
  isClearPreview?: boolean;
  isJustPlaced?: boolean;
  preserveColorFace?: boolean;
  colorblindMode?: boolean;
  size?: number; // optional fixed px for piece previews; fills 100% if omitted
  className?: string;
}

export const BlockCell: React.FC<BlockCellProps> = React.memo(function BlockCell({
  color,
  gem = null,
  special = null,
  iceLayers = 0,
  locked = false,
  isGhost = false,
  isInvalidGhost = false,
  isHintGhost = false,
  isClearPreview = false,
  isJustPlaced = false,
  preserveColorFace = false,
  colorblindMode = false,
  size,
  className = '',
}) {
  const uid = useId().replace(/:/g, '');
  const clampedIce = Math.max(0, Math.min(2, Math.floor(iceLayers)));
  const isLiveGem = Boolean(gem) && !isGhost && !isInvalidGhost && !isHintGhost;

  // Deterministic organic stagger across gem tiles without impure randomness
  let glintDelaySec = 0;
  if (isLiveGem && gem) {
    let hash = 0;
    const seed = `${uid}-${gem}-${color}`;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash * 31 + seed.charCodeAt(i)) % 997;
    }
    glintDelaySec = -((hash % 12) * 0.48);
  }

  const classes = [
    'aurelia-block-cell',
    `aurelia-block--${color}`,
    gem ? 'aurelia-block-cell--has-gem' : '',
    special ? `aurelia-block-cell--special aurelia-block-cell--special-${special}` : '',
    clampedIce > 0 ? `aurelia-block-cell--iced aurelia-block-cell--ice-${clampedIce}` : '',
    locked ? 'aurelia-block-cell--locked' : '',
    isGhost ? 'aurelia-block-cell--ghost' : '',
    isInvalidGhost ? 'aurelia-block-cell--invalid-ghost' : '',
    isHintGhost ? 'aurelia-block-cell--hint-ghost' : '',
    isClearPreview ? 'aurelia-block-cell--clear-preview' : '',
    isJustPlaced ? 'aurelia-block-cell--just-placed' : '',
    preserveColorFace ? 'aurelia-block-cell--preserve-color' : '',
    colorblindMode ? 'aurelia-block-cell--cb' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const style: React.CSSProperties | undefined =
    size !== undefined
      ? ({
          width: size,
          height: size,
          '--tile-bevel': `${Math.max(1.4, Math.min(4.8, Number((size * 0.135).toFixed(2))))}px`,
        } as React.CSSProperties)
      : undefined;

  return (
    <div
      className={classes}
      style={style}
      data-color={color}
      data-gem={gem ?? undefined}
      data-special={special ?? undefined}
      data-ice={clampedIce > 0 ? clampedIce : undefined}
      data-locked={locked ? 'true' : undefined}
      data-hint-ghost={isHintGhost ? 'true' : undefined}
    >
      {/* 3D Jewel Cut Bevel Table & Specular Gloss */}
      <span className="aurelia-block-cell__bevel" aria-hidden="true" />
      <span className="aurelia-block-cell__sheen" aria-hidden="true" />

      {/* Centered Gem Setting Cradle & Faceted Gem Icon */}
      {gem && (
        <span className="aurelia-block-cell__gem-cradle">
          <GemIcon
            gem={gem}
            glow={isLiveGem}
            showSymbolBadge={colorblindMode}
            className="aurelia-block-cell__gem-icon"
          />
          {isLiveGem && (
            <span
              className="aurelia-block-cell__gem-glint"
              style={{ animationDelay: `${glintDelaySec.toFixed(2)}s` }}
              aria-hidden="true"
            />
          )}
        </span>
      )}

      {/* Special Power-Tile Luxury Overlays */}
      {special && (
        <span
          className={[
            'aurelia-block-cell__special',
            `aurelia-block-cell__special--${special}`,
            gem ? 'aurelia-block-cell__special--with-gem' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-hidden="true"
        >
          {special === 'multiplier2x' && (
            <span className="aurelia-special-badge aurelia-special-badge--multiplier2x">
              <svg viewBox="0 0 48 48" fill="none" className="aurelia-block-cell__overlay-svg">
                <defs>
                  <linearGradient id={`${uid}-sp-2x-rim`} x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#fff8d1" />
                    <stop offset="45%" stopColor="#f5c84c" />
                    <stop offset="100%" stopColor="#9c610a" />
                  </linearGradient>
                  <linearGradient id={`${uid}-sp-2x-bg`} x1="10" y1="10" x2="38" y2="38" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#3c2407" stopOpacity="0.92" />
                    <stop offset="100%" stopColor="#160c03" stopOpacity="0.96" />
                  </linearGradient>
                  <linearGradient id={`${uid}-sp-2x-txt`} x1="14" y1="14" x2="34" y2="35" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="42%" stopColor="#ffea99" />
                    <stop offset="100%" stopColor="#eab035" />
                  </linearGradient>
                </defs>
                <polygon
                  points="15,6 33,6 42,15 42,33 33,42 15,42 6,33 6,15"
                  fill={`url(#${uid}-sp-2x-bg)`}
                  stroke={`url(#${uid}-sp-2x-rim)`}
                  strokeWidth="2.6"
                />
                <polygon
                  points="17,10 31,10 38,17 38,31 31,38 17,38 10,31 10,17"
                  fill="none"
                  stroke="#ffe9a6"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                />
                <text
                  x="24"
                  y="29.5"
                  textAnchor="middle"
                  fill={`url(#${uid}-sp-2x-txt)`}
                  fontFamily="Cinzel, Georgia, serif"
                  fontWeight="800"
                  fontSize="17"
                  letterSpacing="-0.5"
                >
                  2×
                </text>
              </svg>
            </span>
          )}

          {special === 'row_blast' && (
            <svg viewBox="0 0 48 48" fill="none" className="aurelia-block-cell__overlay-svg">
              <defs>
                <linearGradient id={`${uid}-sp-row-beam`} x1="4" y1="24" x2="44" y2="24" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#ffe799" />
                  <stop offset="28%" stopColor="#ff4d72" />
                  <stop offset="50%" stopColor="#fff4cf" />
                  <stop offset="72%" stopColor="#ff4d72" />
                  <stop offset="100%" stopColor="#ffe799" />
                </linearGradient>
                <linearGradient id={`${uid}-sp-row-arrow`} x1="4" y1="15" x2="44" y2="33" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#fff6cc" />
                  <stop offset="50%" stopColor="#f8bf42" />
                  <stop offset="100%" stopColor="#d9264c" />
                </linearGradient>
              </defs>
              {/* Soft laser core band */}
              <rect
                x="6"
                y="20.5"
                width="36"
                height="7"
                rx="3.5"
                fill="#ff2b55"
                fillOpacity="0.34"
              />
              <rect
                x="11"
                y="22.2"
                width="26"
                height="3.6"
                rx="1.8"
                fill={`url(#${uid}-sp-row-beam)`}
              />
              {/* Left & right sculpted ruby-gold arrowheads */}
              <polygon
                points="3.5,24 15,14.5 13,24 15,33.5"
                fill={`url(#${uid}-sp-row-arrow)`}
                stroke="#4a0918"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <polygon
                points="44.5,24 33,14.5 35,24 33,33.5"
                fill={`url(#${uid}-sp-row-arrow)`}
                stroke="#4a0918"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              {/* Center ruby-gold diamond node */}
              <polygon
                points="24,17.5 30.5,24 24,30.5 17.5,24"
                fill="#fff4cf"
                stroke="#e01e49"
                strokeWidth="1.6"
              />
            </svg>
          )}

          {special === 'col_blast' && (
            <svg viewBox="0 0 48 48" fill="none" className="aurelia-block-cell__overlay-svg">
              <defs>
                <linearGradient id={`${uid}-sp-col-beam`} x1="24" y1="4" x2="24" y2="44" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#fff1b8" />
                  <stop offset="28%" stopColor="#35e0f5" />
                  <stop offset="50%" stopColor="#ffffff" />
                  <stop offset="72%" stopColor="#35e0f5" />
                  <stop offset="100%" stopColor="#fff1b8" />
                </linearGradient>
                <linearGradient id={`${uid}-sp-col-arrow`} x1="15" y1="4" x2="33" y2="44" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="48%" stopColor="#6beeff" />
                  <stop offset="100%" stopColor="#f2c45a" />
                </linearGradient>
              </defs>
              {/* Soft vertical laser core band */}
              <rect
                x="20.5"
                y="6"
                width="7"
                height="36"
                rx="3.5"
                fill="#19c8e6"
                fillOpacity="0.34"
              />
              <rect
                x="22.2"
                y="11"
                width="3.6"
                height="26"
                rx="1.8"
                fill={`url(#${uid}-sp-col-beam)`}
              />
              {/* Top & bottom sculpted cyan-gold arrowheads */}
              <polygon
                points="24,3.5 33.5,15 24,13 14.5,15"
                fill={`url(#${uid}-sp-col-arrow)`}
                stroke="#07354a"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <polygon
                points="24,44.5 33.5,33 24,35 14.5,33"
                fill={`url(#${uid}-sp-col-arrow)`}
                stroke="#07354a"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              {/* Center crystal-gold diamond node */}
              <polygon
                points="24,17.5 30.5,24 24,30.5 17.5,24"
                fill="#ffffff"
                stroke="#18b7d9"
                strokeWidth="1.6"
              />
            </svg>
          )}

          {special === 'prism' && (
            <>
              <span className="aurelia-special-prism-ring" />
              <svg viewBox="0 0 48 48" fill="none" className="aurelia-block-cell__overlay-svg aurelia-special-prism-svg">
                <defs>
                  <linearGradient id={`${uid}-sp-prism-a`} x1="10" y1="8" x2="38" y2="40" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#ff8ce0" />
                    <stop offset="28%" stopColor="#ffe985" />
                    <stop offset="56%" stopColor="#6bffbe" />
                    <stop offset="82%" stopColor="#68e3ff" />
                    <stop offset="100%" stopColor="#c494ff" />
                  </linearGradient>
                  <linearGradient id={`${uid}-sp-prism-b`} x1="38" y1="10" x2="10" y2="38" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
                    <stop offset="50%" stopColor="#b8f4ff" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#ff9ce6" stopOpacity="0.72" />
                  </linearGradient>
                </defs>
                {/* Faceted prismatic diamond centerpiece */}
                <polygon
                  points="24,8 38,24 24,40 10,24"
                  fill={`url(#${uid}-sp-prism-a)`}
                  stroke="#ffffff"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <polygon
                  points="24,13 33,24 24,35 15,24"
                  fill={`url(#${uid}-sp-prism-b)`}
                />
                <path
                  d="M24 8 V40 M10 24 H38"
                  stroke="#ffffff"
                  strokeOpacity="0.65"
                  strokeWidth="1"
                />
                {/* Brilliant 4-point starlight core */}
                <path
                  d="M24 16 L25.8 22.2 L32 24 L25.8 25.8 L24 32 L22.2 25.8 L16 24 L22.2 22.2 Z"
                  fill="#ffffff"
                />
              </svg>
            </>
          )}
        </span>
      )}

      {/* Translucent Crystalline Frost / Glacial Ice Overlay */}
      {clampedIce > 0 && (
        <span
          className={`aurelia-block-cell__ice aurelia-block-cell__ice--${clampedIce}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 48 48" fill="none" className="aurelia-block-cell__overlay-svg">
            <defs>
              <linearGradient id={`${uid}-ice-glaze`} x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ffffff" stopOpacity={clampedIce === 2 ? '0.68' : '0.46'} />
                <stop offset="45%" stopColor="#b8f2ff" stopOpacity={clampedIce === 2 ? '0.42' : '0.24'} />
                <stop offset="100%" stopColor="#5ec8f0" stopOpacity={clampedIce === 2 ? '0.52' : '0.28'} />
              </linearGradient>
            </defs>

            {/* Ice glaze body */}
            <rect
              x="1.5"
              y="1.5"
              width="45"
              height="45"
              rx="6.5"
              fill={`url(#${uid}-ice-glaze)`}
              stroke="#dff9ff"
              strokeOpacity={clampedIce === 2 ? '0.92' : '0.72'}
              strokeWidth={clampedIce === 2 ? '2.2' : '1.4'}
            />

            {clampedIce === 1 ? (
              <>
                {/* Cracked crystalline frost lines (1 layer remaining) */}
                <path
                  d="M4 13 L14 17 L19 11 L28 15 M32 32 L38 27 L44 30 M10 38 L18 33 L24 37"
                  stroke="#ffffff"
                  strokeOpacity="0.82"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <polygon points="3,3 17,3 3,17" fill="#ffffff" fillOpacity="0.34" />
                <polygon points="45,45 33,45 45,33" fill="#b0eeff" fillOpacity="0.28" />
              </>
            ) : (
              <>
                {/* Thick faceted glacial crystal carapace (2 layers) */}
                <polygon points="3,3 23,3 14,13 3,22" fill="#ffffff" fillOpacity="0.54" />
                <polygon points="45,3 45,20 35,13 28,3" fill="#d9f9ff" fillOpacity="0.4" />
                <polygon points="3,45 18,45 11,36 3,28" fill="#8ce4ff" fillOpacity="0.36" />
                <polygon points="45,45 27,45 36,35 45,26" fill="#59c9f5" fillOpacity="0.44" />
                <path
                  d="M4 22 L14 13 L28 13 L35 20 L35 34 L26 42 L13 42 L6 33 Z"
                  stroke="#ffffff"
                  strokeOpacity="0.72"
                  strokeWidth="1.3"
                  fill="#e4fbff"
                  fillOpacity="0.16"
                />
                <path
                  d="M12 8 L15 11 M36 8 L33 11 M11 39 L15 35"
                  stroke="#ffffff"
                  strokeOpacity="0.85"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </>
            )}
          </svg>
          {clampedIce === 2 && <span className="aurelia-block-cell__ice-badge">2</span>}
        </span>
      )}

      {/* Ornate Golden Diagonal Cage & Miniature Padlock Overlay */}
      {locked && (
        <span className="aurelia-block-cell__lock" aria-hidden="true">
          <svg viewBox="0 0 48 48" fill="none" className="aurelia-block-cell__overlay-svg">
            <defs>
              <linearGradient id={`${uid}-lock-gold`} x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fff4be" />
                <stop offset="35%" stopColor="#f3c653" />
                <stop offset="72%" stopColor="#b97d19" />
                <stop offset="100%" stopColor="#6e4406" />
              </linearGradient>
              <linearGradient id={`${uid}-lock-body`} x1="17" y1="26" x2="31" y2="41" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fff3b5" />
                <stop offset="50%" stopColor="#eab73d" />
                <stop offset="100%" stopColor="#9d640c" />
              </linearGradient>
            </defs>

            {/* Diagonal golden cage bars */}
            <g stroke="#2a1703" strokeOpacity="0.58" strokeWidth="4.2" strokeLinecap="round">
              <line x1="6" y1="16" x2="16" y2="6" />
              <line x1="6" y1="42" x2="42" y2="6" />
              <line x1="32" y1="42" x2="42" y2="32" />
              <line x1="6" y1="6" x2="42" y2="42" />
            </g>
            <g stroke={`url(#${uid}-lock-gold)`} strokeWidth="2.4" strokeLinecap="round">
              <line x1="6" y1="16" x2="16" y2="6" />
              <line x1="6" y1="42" x2="42" y2="6" />
              <line x1="32" y1="42" x2="42" y2="32" />
              <line x1="6" y1="6" x2="42" y2="42" />
            </g>

            {/* Outer gilded cage frame */}
            <rect
              x="2.2"
              y="2.2"
              width="43.6"
              height="43.6"
              rx="6"
              stroke={`url(#${uid}-lock-gold)`}
              strokeWidth="2.2"
              fill="none"
            />

            {/* Miniature embossed golden padlock emblem */}
            <g>
              <path
                d="M19.5 27.5 V23.5 C19.5 20.8 21.5 18.8 24 18.8 C26.5 18.8 28.5 20.8 28.5 23.5 V27.5"
                stroke="#2a1703"
                strokeOpacity="0.72"
                strokeWidth="4.2"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M19.5 27.5 V23.5 C19.5 20.8 21.5 18.8 24 18.8 C26.5 18.8 28.5 20.8 28.5 23.5 V27.5"
                stroke={`url(#${uid}-lock-gold)`}
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
              />
              <rect
                x="16.5"
                y="26.5"
                width="15"
                height="12.8"
                rx="3"
                fill={`url(#${uid}-lock-body)`}
                stroke="#4a2b04"
                strokeWidth="1.2"
              />
              <circle cx="24" cy="31.8" r="1.7" fill="#3a2003" />
              <path d="M24 33 L24 36.2" stroke="#3a2003" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          </svg>
        </span>
      )}

      {/* Smart Hint Emerald-Gold Beacon Ring */}
      {isHintGhost && <span className="aurelia-block-cell__hint-ring" aria-hidden="true" />}

      {/* Radiant Clear-Preview Golden Shimmer Ring */}
      {isClearPreview && <span className="aurelia-block-cell__clear-ring" aria-hidden="true" />}
    </div>
  );
});
