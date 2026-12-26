import React, { useId } from 'react';
import type { BlockColor, GemType, SpecialTileType } from '../types/game';
import { GemIcon } from './GemIcon';
import { LivingFruitCharacter } from './LivingFruitCharacter';

/**
 * Living, borderless Block Boom mascot character!
 * Floats freely with ZERO square tile background or border:
 * - Constantly bops & sways inside the 1-cell space
 * - Eyes glance left/right/up and blink naturally
 * - Cycles between 3 cute expressions (big happy grin, excited "O", cheerful giggle)
 * - Two cute cartoon hands wave & cheer playfully outside the body
 */
const CuteBombCharacter: React.FC<{ uid: string }> = React.memo(function CuteBombCharacter({
  uid,
}) {
  return (
    <svg
      viewBox="-12 -12 72 72"
      fill="none"
      className="aurelia-cute-bomb-svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-cb-body`} x1="8" y1="12" x2="40" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff943d" />
          <stop offset="44%" stopColor="#f23e22" />
          <stop offset="100%" stopColor="#a61114" />
        </linearGradient>
        <linearGradient id={`${uid}-cb-top`} x1="10" y1="11" x2="38" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffd075" />
          <stop offset="100%" stopColor="#ff6529" />
        </linearGradient>
        <linearGradient id={`${uid}-cb-crown`} x1="6" y1="2" x2="22" y2="15" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff6b8" />
          <stop offset="52%" stopColor="#f7be2e" />
          <stop offset="100%" stopColor="#b56b06" />
        </linearGradient>
        <radialGradient id={`${uid}-cb-spark`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#ffe86b" />
          <stop offset="100%" stopColor="#ff6a00" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft grounded shadow beneath the bouncing bomb */}
      <ellipse className="cb-shadow" cx="24" cy="47.5" rx="13.5" ry="3.2" fill="#180a0a" fillOpacity="0.32" />

      {/* Main continuously bouncing, squishing & swaying character group */}
      <g className="cb-body">
        {/* Left Cute Cartoon Waving Arm & Gloved Hand */}
        <g className="cb-hand-left">
          <path
            d="M11 29 C5.5 29.5 1.8 25.2 -0.8 20.4"
            stroke="#70120e"
            strokeWidth="4.4"
            strokeLinecap="round"
          />
          <path
            d="M11 29 C5.5 29.5 1.8 25.2 -0.8 20.4"
            stroke="#ff6a33"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          {/* Plump cartoon mitten hand waving */}
          <circle cx="-1.8" cy="18.2" r="4.1" fill="#fff7ec" stroke="#5c100c" strokeWidth="1.45" />
          <circle cx="1.6" cy="16.3" r="1.75" fill="#fff7ec" stroke="#5c100c" strokeWidth="1.2" />
          <circle cx="-3.1" cy="16.8" r="1.15" fill="#ffffff" />
        </g>

        {/* Right Cute Cartoon Waving / Cheering Arm & Gloved Hand */}
        <g className="cb-hand-right">
          <path
            d="M37 29 C42.5 29.5 46.2 25.2 48.8 20.4"
            stroke="#70120e"
            strokeWidth="4.4"
            strokeLinecap="round"
          />
          <path
            d="M37 29 C42.5 29.5 46.2 25.2 48.8 20.4"
            stroke="#ff6a33"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          {/* Plump cartoon mitten hand cheering */}
          <circle cx="49.8" cy="18.2" r="4.1" fill="#fff7ec" stroke="#5c100c" strokeWidth="1.45" />
          <circle cx="46.4" cy="16.3" r="1.75" fill="#fff7ec" stroke="#5c100c" strokeWidth="1.2" />
          <circle cx="50.9" cy="16.8" r="1.15" fill="#ffffff" />
        </g>

        {/* Woven Lit Fuse & Sparkling Animated Starburst Tip */}
        <path
          d="M25.8 11.8 C27.2 6.6 31.8 3.6 36.8 4.8"
          stroke="#753d12"
          strokeWidth="3.1"
          strokeLinecap="round"
        />
        <path
          d="M25.8 11.4 C27.3 6.9 31.6 4.2 36.2 5.0"
          stroke="#f5ce87"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeDasharray="2 2.2"
        />
        <g className="cb-fuse-spark">
          <circle cx="38.2" cy="5.2" r="7.2" fill={`url(#${uid}-cb-spark)`} />
          <path
            d="M38.2 -0.5 L39.7 3.6 L43.9 5.2 L39.7 6.8 L38.2 10.9 L36.7 6.8 L32.5 5.2 L36.7 3.6 Z"
            fill="#fffde6"
          />
        </g>

        {/* Fuse Cap Collar */}
        <ellipse cx="25.5" cy="12.6" rx="4.6" ry="2.5" fill="#d9301a" stroke="#5e0c0a" strokeWidth="1.25" />

        {/* Plump Red-Orange 3D Brick-Cube Body (no outer square tile!) */}
        <rect
          x="8.2"
          y="12.8"
          width="31.6"
          height="30.2"
          rx="8.5"
          fill={`url(#${uid}-cb-body)`}
          stroke="#590909"
          strokeWidth="1.8"
        />
        {/* Brick block seams */}
        <path
          d="M10.8 19.8 H37.2 M10.8 35.4 H37.2 M18.8 14 V19.8 M29.4 14 V19.8 M24 35.4 V42"
          stroke="#7d100c"
          strokeOpacity="0.45"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
        {/* Warm glossy top crown-bevel highlight */}
        <rect
          x="10.4"
          y="14.4"
          width="27.2"
          height="5.2"
          rx="2.8"
          fill={`url(#${uid}-cb-top)`}
          fillOpacity="0.76"
        />

        {/* Tilted Miniature Golden Crown */}
        <g transform="rotate(-17 14 11)">
          <path
            d="M6.8 14.5 L5.6 6.2 L10.8 10.0 L14.2 4.6 L17.6 10.0 L22.8 6.2 L21.6 14.5 Z"
            fill={`url(#${uid}-cb-crown)`}
            stroke="#693804"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <circle cx="5.6" cy="5.8" r="1.45" fill="#fff6bd" stroke="#693804" strokeWidth="0.75" />
          <circle cx="14.2" cy="4.2" r="1.6" fill="#fff6bd" stroke="#693804" strokeWidth="0.75" />
          <circle cx="22.8" cy="5.8" r="1.45" fill="#fff6bd" stroke="#693804" strokeWidth="0.75" />
        </g>

        {/* Soft Rosy Cartoon Cheeks */}
        <ellipse cx="13.2" cy="30.6" rx="2.7" ry="1.55" fill="#ff9eb5" fillOpacity="0.65" />
        <ellipse cx="34.8" cy="30.6" rx="2.7" ry="1.55" fill="#ff9eb5" fillOpacity="0.65" />

        {/* Expressive Eyes that Blink + Pupils that Look Left & Right */}
        <g className="cb-eyes">
          <ellipse cx="18.4" cy="25.6" rx="4.5" ry="5.2" fill="#ffffff" stroke="#360908" strokeWidth="1.55" />
          <ellipse cx="29.6" cy="25.6" rx="4.5" ry="5.2" fill="#ffffff" stroke="#360908" strokeWidth="1.55" />
          <g className="cb-pupils">
            <circle cx="18.6" cy="26.0" r="2.25" fill="#1a0b0e" />
            <circle cx="29.4" cy="26.0" r="2.25" fill="#1a0b0e" />
            <circle cx="17.8" cy="24.5" r="0.95" fill="#ffffff" />
            <circle cx="28.6" cy="24.5" r="0.95" fill="#ffffff" />
          </g>
        </g>

        {/* Expressive Brows */}
        <g className="cb-brows">
          <path d="M13.6 20.2 Q17.6 18.2 21.8 20.6" stroke="#360908" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M34.4 20.2 Q30.4 18.2 26.2 20.6" stroke="#360908" strokeWidth="1.75" strokeLinecap="round" />
        </g>

        {/* Expression 1: Big Happy Grin */}
        <g className="cb-face-1">
          <path
            d="M15.8 32.4 Q24 39.8 32.2 32.4 Q24 34.4 15.8 32.4 Z"
            fill="#4f0a0e"
            stroke="#360908"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M17.2 32.9 Q24 35.1 30.8 32.9 Q24 34.0 17.2 32.9 Z" fill="#ffffff" />
          <ellipse cx="24" cy="36.1" rx="3.7" ry="1.65" fill="#ff7385" />
        </g>

        {/* Expression 2: Excited / Surprised "O" Mouth */}
        <g className="cb-face-2">
          <ellipse cx="24" cy="34.8" rx="3.5" ry="4.1" fill="#4f0a0e" stroke="#360908" strokeWidth="1.4" />
          <ellipse cx="24" cy="36.8" rx="2.1" ry="1.25" fill="#ff7a8a" />
          <circle cx="22.8" cy="33.1" r="0.85" fill="#ffffff" fillOpacity="0.7" />
        </g>

        {/* Expression 3: Playful Cheeky Smile & Tongue Out */}
        <g className="cb-face-3">
          <path
            d="M16.4 33.0 Q24 38.0 31.6 32.6"
            stroke="#360908"
            strokeWidth="2.1"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M22.2 35.4 Q25.2 40.2 28.0 34.7 Z"
            fill="#ff7385"
            stroke="#360908"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  );
});

/**
 * Living, borderless ↔ Row-Blast / ↕ Col-Blast arrow character!
 * Same zero-background floating mascot charm as CuteBombCharacter:
 * - Unmistakable ↔ (ruby-gold) or ↕ (cyan-azure) double-arrow silhouette
 * - Constantly bops & wiggles inside the 1-cell region
 * - Eyes glance left/right & blink, 3 cute facial expressions cycle smoothly
 * - Two cute white-gloved cartoon hands wave & cheer freely outside the square
 */
const LivingArrowCharacter: React.FC<{
  uid: string;
  orientation: 'row' | 'col';
}> = React.memo(function LivingArrowCharacter({ uid, orientation }) {
  const isRow = orientation === 'row';
  const strokeDark = isRow ? '#4d0618' : '#06244f';
  const armFill = isRow ? '#ff577b' : '#33b5ff';
  const bodyGradId = `${uid}-la-${orientation}-body`;
  const hiGradId = `${uid}-la-${orientation}-hi`;
  const tipGradId = `${uid}-la-${orientation}-tip`;

  return (
    <svg
      viewBox="-12 -12 72 72"
      fill="none"
      className={`aurelia-cute-bomb-svg aurelia-living-arrow-svg aurelia-living-arrow-svg--${orientation}`}
      aria-hidden="true"
    >
      <defs>
        {isRow ? (
          <>
            <linearGradient id={bodyGradId} x1="4" y1="10" x2="44" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ff96ad" />
              <stop offset="45%" stopColor="#ef2b57" />
              <stop offset="100%" stopColor="#990b2c" />
            </linearGradient>
            <linearGradient id={tipGradId} x1="0" y1="12" x2="48" y2="36" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fff4b8" />
              <stop offset="48%" stopColor="#ffbe42" />
              <stop offset="100%" stopColor="#e82b54" />
            </linearGradient>
            <linearGradient id={hiGradId} x1="12" y1="12" x2="36" y2="23" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#ffd1dc" stopOpacity="0.06" />
            </linearGradient>
          </>
        ) : (
          <>
            <linearGradient id={bodyGradId} x1="10" y1="4" x2="38" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#9ef5ff" />
              <stop offset="45%" stopColor="#1fa0f7" />
              <stop offset="100%" stopColor="#0d4a9e" />
            </linearGradient>
            <linearGradient id={tipGradId} x1="12" y1="0" x2="36" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="48%" stopColor="#5ce6ff" />
              <stop offset="100%" stopColor="#1f7ae0" />
            </linearGradient>
            <linearGradient id={hiGradId} x1="12" y1="12" x2="36" y2="23" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.76" />
              <stop offset="100%" stopColor="#b8f2ff" stopOpacity="0.06" />
            </linearGradient>
          </>
        )}
      </defs>

      {/* Soft grounded shadow beneath the bouncing arrow character */}
      <ellipse
        className="cb-shadow"
        cx="24"
        cy={isRow ? '45.5' : '50.5'}
        rx={isRow ? '15.5' : '11.5'}
        ry="3.0"
        fill="#100a18"
        fillOpacity="0.3"
      />

      <g className={`cb-body la-body--${orientation}`}>
        {/* Left Cute Cartoon Waving Arm & Gloved Hand */}
        <g className={isRow ? 'la-row-hand-left' : 'cb-hand-left'}>
          <path
            d={isRow ? 'M14 31.5 C9.5 36.5 6.0 39.5 2.5 37.0' : 'M12 26.5 C6.2 27.0 2.0 23.0 -0.6 18.2'}
            stroke={strokeDark}
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d={isRow ? 'M14 31.5 C9.5 36.5 6.0 39.5 2.5 37.0' : 'M12 26.5 C6.2 27.0 2.0 23.0 -0.6 18.2'}
            stroke={armFill}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle
            cx={isRow ? '1.2' : '-1.6'}
            cy={isRow ? '36.2' : '16.2'}
            r="3.8"
            fill="#fff8ee"
            stroke={strokeDark}
            strokeWidth="1.4"
          />
          <circle
            cx={isRow ? '4.4' : '1.6'}
            cy={isRow ? '34.6' : '14.5'}
            r="1.6"
            fill="#fff8ee"
            stroke={strokeDark}
            strokeWidth="1.1"
          />
          <circle
            cx={isRow ? '0.1' : '-2.8'}
            cy={isRow ? '35.0' : '15.0'}
            r="1.05"
            fill="#ffffff"
          />
        </g>

        {/* Right Cute Cartoon Waving / Cheering Arm & Gloved Hand */}
        <g className={isRow ? 'la-row-hand-right' : 'cb-hand-right'}>
          <path
            d={isRow ? 'M34 31.5 C38.5 36.5 42.0 39.5 45.5 37.0' : 'M36 26.5 C41.8 27.0 46.0 23.0 48.6 18.2'}
            stroke={strokeDark}
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d={isRow ? 'M34 31.5 C38.5 36.5 42.0 39.5 45.5 37.0' : 'M36 26.5 C41.8 27.0 46.0 23.0 48.6 18.2'}
            stroke={armFill}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle
            cx={isRow ? '46.8' : '49.6'}
            cy={isRow ? '36.2' : '16.2'}
            r="3.8"
            fill="#fff8ee"
            stroke={strokeDark}
            strokeWidth="1.4"
          />
          <circle
            cx={isRow ? '43.6' : '46.4'}
            cy={isRow ? '34.6' : '14.5'}
            r="1.6"
            fill="#fff8ee"
            stroke={strokeDark}
            strokeWidth="1.1"
          />
          <circle
            cx={isRow ? '47.9' : '50.8'}
            cy={isRow ? '35.0' : '15.0'}
            r="1.05"
            fill="#ffffff"
          />
        </g>

        {/* Sculpted Twin Arrow Symbol (↔ for row_blast, ↕ for col_blast) */}
        {isRow ? (
          <>
            {/* Left & Right Glowing Gold-Ruby Arrowheads */}
            <path
              d="M-3.5 24 L13 10.5 L12 18.2 L36 18.2 L35 10.5 L51.5 24 L35 37.5 L36 29.8 L12 29.8 L13 37.5 Z"
              fill={`url(#${tipGradId})`}
              stroke={strokeDark}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            {/* Inner Arrow Chevron Shine */}
            <path d="M1.2 24 L9.5 16.8 L8.8 24 L9.5 31.2 Z" fill="#fff7d1" fillOpacity="0.6" />
            <path d="M46.8 24 L38.5 16.8 L39.2 24 L38.5 31.2 Z" fill="#fff7d1" fillOpacity="0.6" />
          </>
        ) : (
          <>
            {/* Top & Bottom Glowing Cyan-Azure Arrowheads */}
            <path
              d="M24 -3.5 L37.5 13 L29.8 12 L29.8 36 L37.5 35 L24 51.5 L10.5 35 L18.2 36 L18.2 12 L10.5 13 Z"
              fill={`url(#${tipGradId})`}
              stroke={strokeDark}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            {/* Inner Arrow Chevron Shine */}
            <path d="M24 1.2 L31.2 9.5 L24 8.8 L16.8 9.5 Z" fill="#ffffff" fillOpacity="0.65" />
            <path d="M24 46.8 L31.2 38.5 L24 39.2 L16.8 38.5 Z" fill="#ffffff" fillOpacity="0.65" />
          </>
        )}

        {/* Plump Rounded Central Character Belly Holding the Expressive Face */}
        <rect
          x="10.2"
          y="11.2"
          width="27.6"
          height="25.6"
          rx="10.5"
          fill={`url(#${bodyGradId})`}
          stroke={strokeDark}
          strokeWidth="1.8"
        />
        <ellipse cx="24" cy="15.5" rx="9.5" ry="3.4" fill={`url(#${hiGradId})`} />

        {/* Twinkling Sparkles at the Two Arrow Tips */}
        <g className="cb-tip-spark">
          {isRow ? (
            <>
              <path d="M-3.5 16.5 L-2.6 19.1 L0 20 L-2.6 20.9 L-3.5 23.5 L-4.4 20.9 L-7 20 L-4.4 19.1 Z" fill="#fff9d6" />
              <path d="M51.5 24.5 L52.4 27.1 L55 28 L52.4 28.9 L51.5 31.5 L50.6 28.9 L48 28 L50.6 27.1 Z" fill="#fff9d6" />
            </>
          ) : (
            <>
              <path d="M31.5 -3.5 L32.4 -0.9 L35 0 L32.4 0.9 L31.5 3.5 L30.6 0.9 L28 0 L30.6 -0.9 Z" fill="#e8fdff" />
              <path d="M16.5 44.5 L17.4 47.1 L20 48 L17.4 48.9 L16.5 51.5 L15.6 48.9 L13 48 L15.6 47.1 Z" fill="#e8fdff" />
            </>
          )}
        </g>

        {/* Soft Rosy Cartoon Cheeks */}
        <ellipse cx="14.2" cy="27.8" rx="2.4" ry="1.4" fill="#ffb0c4" fillOpacity="0.72" />
        <ellipse cx="33.8" cy="27.8" rx="2.4" ry="1.4" fill="#ffb0c4" fillOpacity="0.72" />

        {/* Expressive Cartoon Eyes Looking Left & Right + Natural Blink */}
        <g className="cb-eyes">
          <ellipse cx="18.8" cy="22.8" rx="4.1" ry="4.8" fill="#ffffff" stroke={strokeDark} strokeWidth="1.45" />
          <ellipse cx="29.2" cy="22.8" rx="4.1" ry="4.8" fill="#ffffff" stroke={strokeDark} strokeWidth="1.45" />
          <g className="cb-pupils">
            <circle cx="19.0" cy="23.2" r="2.05" fill="#140c18" />
            <circle cx="29.0" cy="23.2" r="2.05" fill="#140c18" />
            <circle cx="18.2" cy="21.9" r="0.88" fill="#ffffff" />
            <circle cx="28.2" cy="21.9" r="0.88" fill="#ffffff" />
          </g>
        </g>

        {/* Expressive Animated Brows */}
        <g className="cb-brows">
          <path d="M14.6 17.6 Q18.2 15.8 22.0 18.0" stroke={strokeDark} strokeWidth="1.65" strokeLinecap="round" />
          <path d="M33.4 17.6 Q29.8 15.8 26.0 18.0" stroke={strokeDark} strokeWidth="1.65" strokeLinecap="round" />
        </g>

        {/* Expression 1: Big Happy Grin */}
        <g className="cb-face-1">
          <path
            d="M16.6 29.0 Q24 35.8 31.4 29.0 Q24 30.8 16.6 29.0 Z"
            fill="#470914"
            stroke={strokeDark}
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path d="M17.8 29.4 Q24 31.4 30.2 29.4 Q24 30.4 17.8 29.4 Z" fill="#ffffff" />
          <ellipse cx="24" cy="32.4" rx="3.2" ry="1.45" fill="#ff758a" />
        </g>

        {/* Expression 2: Excited / Surprised "O" Mouth */}
        <g className="cb-face-2">
          <ellipse cx="24" cy="31.2" rx="3.2" ry="3.7" fill="#470914" stroke={strokeDark} strokeWidth="1.35" />
          <ellipse cx="24" cy="33.0" rx="1.9" ry="1.15" fill="#ff7a8c" />
          <circle cx="22.9" cy="29.7" r="0.78" fill="#ffffff" fillOpacity="0.72" />
        </g>

        {/* Expression 3: Playful Cheeky Smile & Tongue Out */}
        <g className="cb-face-3">
          <path
            d="M17.2 29.6 Q24 34.2 30.8 29.2"
            stroke={strokeDark}
            strokeWidth="1.95"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M22.2 31.8 Q25.0 36.2 27.6 31.2 Z"
            fill="#ff758a"
            stroke={strokeDark}
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  );
});

/**
 * Living, borderless Rainbow Prism Star-Diamond character!
 * Same zero-background floating mascot charm:
 * - Faceted iridescent rainbow diamond crystal floating & gently bobbing
 * - Sparkling starlight tips, glancing/blinking eyes, 3 cute cycling expressions
 * - Two cute white-gloved cartoon hands waving outside the square
 */
const LivingPrismCharacter: React.FC<{ uid: string }> = React.memo(function LivingPrismCharacter({
  uid,
}) {
  return (
    <svg
      viewBox="-12 -12 72 72"
      fill="none"
      className="aurelia-cute-bomb-svg aurelia-living-prism-svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-lp-body`} x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff88e8" />
          <stop offset="28%" stopColor="#ffe878" />
          <stop offset="56%" stopColor="#6bffc2" />
          <stop offset="82%" stopColor="#5ee2ff" />
          <stop offset="100%" stopColor="#b885ff" />
        </linearGradient>
        <linearGradient id={`${uid}-lp-facet`} x1="12" y1="7" x2="36" y2="39" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.86" />
          <stop offset="48%" stopColor="#d1f9ff" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#ffa6ec" stopOpacity="0.46" />
        </linearGradient>
      </defs>

      {/* Grounded soft bounce shadow */}
      <ellipse className="cb-shadow" cx="24" cy="49.2" rx="12.5" ry="3.0" fill="#180a2e" fillOpacity="0.3" />

      <g className="cb-body la-body--prism">
        {/* Left Waving Arm & Gloved Hand */}
        <g className="cb-hand-left">
          <path
            d="M11.5 27.5 C5.8 28.0 1.8 24.0 -0.8 19.2"
            stroke="#2b0d59"
            strokeWidth="4.3"
            strokeLinecap="round"
          />
          <path
            d="M11.5 27.5 C5.8 28.0 1.8 24.0 -0.8 19.2"
            stroke="#b580ff"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="-1.8" cy="17.2" r="3.9" fill="#fff9f2" stroke="#2b0d59" strokeWidth="1.4" />
          <circle cx="1.5" cy="15.4" r="1.65" fill="#fff9f2" stroke="#2b0d59" strokeWidth="1.1" />
          <circle cx="-3.0" cy="15.9" r="1.05" fill="#ffffff" />
        </g>

        {/* Right Waving Arm & Gloved Hand */}
        <g className="cb-hand-right">
          <path
            d="M36.5 27.5 C42.2 28.0 46.2 24.0 48.8 19.2"
            stroke="#2b0d59"
            strokeWidth="4.3"
            strokeLinecap="round"
          />
          <path
            d="M36.5 27.5 C42.2 28.0 46.2 24.0 48.8 19.2"
            stroke="#5ce0ff"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="49.8" cy="17.2" r="3.9" fill="#fff9f2" stroke="#2b0d59" strokeWidth="1.4" />
          <circle cx="46.5" cy="15.4" r="1.65" fill="#fff9f2" stroke="#2b0d59" strokeWidth="1.1" />
          <circle cx="51.0" cy="15.9" r="1.05" fill="#ffffff" />
        </g>

        {/* Faceted Rainbow Prismatic Diamond Body */}
        <polygon
          points="24,2.5 43.5,24 24,45.5 4.5,24"
          fill={`url(#${uid}-lp-body)`}
          stroke="#2b0d59"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <polygon
          points="24,7.5 38.2,24 24,40.5 9.8,24"
          fill={`url(#${uid}-lp-facet)`}
          stroke="#ffffff"
          strokeOpacity="0.65"
          strokeWidth="1.05"
          strokeLinejoin="round"
        />
        {/* Crisp prismatic facet gleam lines */}
        <path
          d="M24 3 V14 M24 38 V45 M5.5 24 H11 M37 24 H42.5"
          stroke="#ffffff"
          strokeOpacity="0.72"
          strokeWidth="1.15"
          strokeLinecap="round"
        />

        {/* Twinkling Prismatic Starlight Sparkles around Tips */}
        <g className="cb-tip-spark">
          <path d="M24 -4.5 L25.2 -1.2 L28.5 0 L25.2 1.2 L24 4.5 L22.8 1.2 L19.5 0 L22.8 -1.2 Z" fill="#ffffff" />
          <path d="M44.5 9.5 L45.4 11.9 L47.8 12.8 L45.4 13.7 L44.5 16.1 L43.6 13.7 L41.2 12.8 L43.6 11.9 Z" fill="#fff6bd" />
          <path d="M4.5 32.5 L5.4 34.8 L7.6 35.6 L5.4 36.4 L4.5 38.7 L3.6 36.4 L1.4 35.6 L3.6 34.8 Z" fill="#d9fbff" />
        </g>

        {/* Soft Rosy Cartoon Cheeks */}
        <ellipse cx="14.4" cy="27.8" rx="2.4" ry="1.35" fill="#ff8ec4" fillOpacity="0.76" />
        <ellipse cx="33.6" cy="27.8" rx="2.4" ry="1.35" fill="#ff8ec4" fillOpacity="0.76" />

        {/* Expressive Eyes Looking Left & Right + Natural Blink */}
        <g className="cb-eyes">
          <ellipse cx="18.8" cy="22.8" rx="4.0" ry="4.7" fill="#ffffff" stroke="#260c4d" strokeWidth="1.45" />
          <ellipse cx="29.2" cy="22.8" rx="4.0" ry="4.7" fill="#ffffff" stroke="#260c4d" strokeWidth="1.45" />
          <g className="cb-pupils">
            <circle cx="19.0" cy="23.2" r="2.0" fill="#170a2e" />
            <circle cx="29.0" cy="23.2" r="2.0" fill="#170a2e" />
            <circle cx="18.2" cy="21.9" r="0.88" fill="#ffffff" />
            <circle cx="28.2" cy="21.9" r="0.88" fill="#ffffff" />
          </g>
        </g>

        {/* Expressive Brows */}
        <g className="cb-brows">
          <path d="M14.8 17.6 Q18.4 15.9 22.0 18.0" stroke="#260c4d" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M33.2 17.6 Q29.6 15.9 26.0 18.0" stroke="#260c4d" strokeWidth="1.6" strokeLinecap="round" />
        </g>

        {/* Expression 1: Big Happy Grin */}
        <g className="cb-face-1">
          <path
            d="M16.8 29.0 Q24 35.6 31.2 29.0 Q24 30.8 16.8 29.0 Z"
            fill="#470c38"
            stroke="#260c4d"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path d="M18.0 29.4 Q24 31.3 30.0 29.4 Q24 30.4 18.0 29.4 Z" fill="#ffffff" />
          <ellipse cx="24" cy="32.3" rx="3.1" ry="1.4" fill="#ff73a8" />
        </g>

        {/* Expression 2: Excited / Surprised "O" Mouth */}
        <g className="cb-face-2">
          <ellipse cx="24" cy="31.2" rx="3.1" ry="3.6" fill="#470c38" stroke="#260c4d" strokeWidth="1.3" />
          <ellipse cx="24" cy="33.0" rx="1.85" ry="1.1" fill="#ff7aa8" />
          <circle cx="22.9" cy="29.8" r="0.76" fill="#ffffff" fillOpacity="0.72" />
        </g>

        {/* Expression 3: Playful Cheeky Smile & Tongue Out */}
        <g className="cb-face-3">
          <path
            d="M17.4 29.6 Q24 34.0 30.6 29.2"
            stroke="#260c4d"
            strokeWidth="1.9"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M22.2 31.7 Q25.0 36.0 27.6 31.1 Z"
            fill="#ff73a8"
            stroke="#260c4d"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  );
});

/**
 * Living, borderless Golden 2× Multiplier Coin character!
 * Same zero-background floating mascot charm:
 * - Gleaming 24k gold octagon coin body bouncing happily inside 1 square
 * - Bold royal gold-rimmed "2×" crest proudly mounted on top so "2×" is 100% crisp
 * - Glancing/blinking eyes, 3 cute cycling expressions, and waving gloved hands
 */
const LivingMultiplierCharacter: React.FC<{ uid: string }> = React.memo(
  function LivingMultiplierCharacter({ uid }) {
    return (
      <svg
        viewBox="-12 -12 72 72"
        fill="none"
        className="aurelia-cute-bomb-svg aurelia-living-2x-svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-lm-body`} x1="8" y1="12" x2="40" y2="45" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fff7b8" />
            <stop offset="36%" stopColor="#ffd042" />
            <stop offset="76%" stopColor="#e39012" />
            <stop offset="100%" stopColor="#9e5606" />
          </linearGradient>
          <linearGradient id={`${uid}-lm-rim`} x1="10" y1="-2" x2="38" y2="16" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fffbe0" />
            <stop offset="50%" stopColor="#ffd34d" />
            <stop offset="100%" stopColor="#b56c08" />
          </linearGradient>
          <linearGradient id={`${uid}-lm-hi`} x1="12" y1="14" x2="34" y2="23" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#fff3b0" stopOpacity="0.06" />
          </linearGradient>
        </defs>

        {/* Grounded soft bounce shadow */}
        <ellipse className="cb-shadow" cx="24" cy="48.8" rx="13.5" ry="3.1" fill="#261303" fillOpacity="0.32" />

        <g className="cb-body">
          {/* Left Waving Arm & Gloved Hand */}
          <g className="cb-hand-left">
            <path
              d="M11 30 C5.5 30.5 1.8 26.2 -0.8 21.4"
              stroke="#572c04"
              strokeWidth="4.3"
              strokeLinecap="round"
            />
            <path
              d="M11 30 C5.5 30.5 1.8 26.2 -0.8 21.4"
              stroke="#ffbd38"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="-1.8" cy="19.2" r="3.95" fill="#fff9f0" stroke="#572c04" strokeWidth="1.4" />
            <circle cx="1.5" cy="17.4" r="1.65" fill="#fff9f0" stroke="#572c04" strokeWidth="1.1" />
            <circle cx="-3.0" cy="17.9" r="1.05" fill="#ffffff" />
          </g>

          {/* Right Waving Arm & Gloved Hand */}
          <g className="cb-hand-right">
            <path
              d="M37 30 C42.5 30.5 46.2 26.2 48.8 21.4"
              stroke="#572c04"
              strokeWidth="4.3"
              strokeLinecap="round"
            />
            <path
              d="M37 30 C42.5 30.5 46.2 26.2 48.8 21.4"
              stroke="#ffbd38"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="49.8" cy="19.2" r="3.95" fill="#fff9f0" stroke="#572c04" strokeWidth="1.4" />
            <circle cx="46.5" cy="17.4" r="1.65" fill="#fff9f0" stroke="#572c04" strokeWidth="1.1" />
            <circle cx="51.0" cy="17.9" r="1.05" fill="#ffffff" />
          </g>

          {/* Plump 24k Gold Octagon Coin Mascot Body */}
          <polygon
            points="15.5,12.5 32.5,12.5 41.2,21.2 41.2,35.8 32.5,44.5 15.5,44.5 6.8,35.8 6.8,21.2"
            fill={`url(#${uid}-lm-body)`}
            stroke="#572c04"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <polygon
            points="17.2,15.5 30.8,15.5 38.2,22.8 38.2,34.2 30.8,41.5 17.2,41.5 9.8,34.2 9.8,22.8"
            fill="none"
            stroke="#fff7c4"
            strokeOpacity="0.58"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <ellipse cx="24" cy="18.2" rx="10.2" ry="3.2" fill={`url(#${uid}-lm-hi)`} />

          {/* Proud Royal Gold-Rimmed "2×" Crown-Crest Badge on Top */}
          <g transform="rotate(-4 24 6)">
            <rect
              x="9.5"
              y="-3.2"
              width="29"
              height="16.4"
              rx="6.5"
              fill="#2b1605"
              stroke={`url(#${uid}-lm-rim)`}
              strokeWidth="2.3"
            />
            <text
              x="24"
              y="9.6"
              textAnchor="middle"
              fill="#fff3a8"
              fontFamily="Plus Jakarta Sans, Cinzel, Georgia, sans-serif"
              fontWeight="900"
              fontSize="13.8"
              letterSpacing="-0.5"
            >
              2×
            </text>
          </g>

          {/* Golden Sparkles Flanking the 2× Crest */}
          <g className="cb-tip-spark">
            <path d="M5.5 1.5 L6.4 3.9 L8.8 4.8 L6.4 5.7 L5.5 8.1 L4.6 5.7 L2.2 4.8 L4.6 3.9 Z" fill="#fff9c4" />
            <path d="M43.0 0.5 L43.9 2.9 L46.3 3.8 L43.9 4.7 L43.0 7.1 L42.1 4.7 L39.7 3.8 L42.1 2.9 Z" fill="#fff9c4" />
          </g>

          {/* Soft Rosy Cartoon Cheeks */}
          <ellipse cx="13.4" cy="32.2" rx="2.55" ry="1.45" fill="#ff8f85" fillOpacity="0.68" />
          <ellipse cx="34.6" cy="32.2" rx="2.55" ry="1.45" fill="#ff8f85" fillOpacity="0.68" />

          {/* Expressive Eyes Looking Left & Right + Natural Blink */}
          <g className="cb-eyes">
            <ellipse cx="18.6" cy="27.0" rx="4.2" ry="4.9" fill="#ffffff" stroke="#3b1b04" strokeWidth="1.5" />
            <ellipse cx="29.4" cy="27.0" rx="4.2" ry="4.9" fill="#ffffff" stroke="#3b1b04" strokeWidth="1.5" />
            <g className="cb-pupils">
              <circle cx="18.8" cy="27.4" r="2.1" fill="#1f0e04" />
              <circle cx="29.2" cy="27.4" r="2.1" fill="#1f0e04" />
              <circle cx="18.0" cy="26.0" r="0.9" fill="#ffffff" />
              <circle cx="28.4" cy="26.0" r="0.9" fill="#ffffff" />
            </g>
          </g>

          {/* Expressive Brows */}
          <g className="cb-brows">
            <path d="M14.4 21.8 Q18.0 20.0 21.8 22.2" stroke="#3b1b04" strokeWidth="1.65" strokeLinecap="round" />
            <path d="M33.6 21.8 Q30.0 20.0 26.2 22.2" stroke="#3b1b04" strokeWidth="1.65" strokeLinecap="round" />
          </g>

          {/* Expression 1: Big Happy Grin */}
          <g className="cb-face-1">
            <path
              d="M16.4 33.4 Q24 40.4 31.6 33.4 Q24 35.3 16.4 33.4 Z"
              fill="#4f1407"
              stroke="#3b1b04"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path d="M17.6 33.8 Q24 35.8 30.4 33.8 Q24 34.8 17.6 33.8 Z" fill="#ffffff" />
            <ellipse cx="24" cy="36.8" rx="3.3" ry="1.5" fill="#ff7385" />
          </g>

          {/* Expression 2: Excited / Surprised "O" Mouth */}
          <g className="cb-face-2">
            <ellipse cx="24" cy="35.6" rx="3.2" ry="3.7" fill="#4f1407" stroke="#3b1b04" strokeWidth="1.35" />
            <ellipse cx="24" cy="37.4" rx="1.9" ry="1.15" fill="#ff7a8a" />
            <circle cx="22.9" cy="34.1" r="0.78" fill="#ffffff" fillOpacity="0.72" />
          </g>

          {/* Expression 3: Playful Cheeky Smile & Tongue Out */}
          <g className="cb-face-3">
            <path
              d="M17.0 34.0 Q24 38.6 31.0 33.6"
              stroke="#3b1b04"
              strokeWidth="1.95"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M22.2 36.2 Q25.0 40.6 27.6 35.6 Z"
              fill="#ff7385"
              stroke="#3b1b04"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
          </g>
        </g>
      </svg>
    );
  },
);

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
  phaseDelaySec?: number;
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
  phaseDelaySec = 0,
  size,
  className = '',
}) {
  const uid = useId().replace(/:/g, '');
  const clampedIce = Math.max(0, Math.min(2, Math.floor(iceLayers)));
  const isLivingSpecial = special !== null;
  const isLivingFruit = gem !== null && !isLivingSpecial;
  const isLivingCell = isLivingSpecial || isLivingFruit;
  const isGhostPreview = isGhost || isInvalidGhost || isHintGhost;

  const classes = [
    'aurelia-block-cell',
    `aurelia-block--${color}`,
    gem ? 'aurelia-block-cell--has-gem' : '',
    special ? `aurelia-block-cell--special aurelia-block-cell--special-${special}` : '',
    isLivingCell ? 'aurelia-block-cell--living' : '',
    isLivingFruit ? 'aurelia-block-cell--living-fruit' : '',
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
    size !== undefined || (isLivingCell && phaseDelaySec !== 0)
      ? ({
          ...(size !== undefined
            ? {
                width: size,
                height: size,
                '--tile-bevel': `${Math.max(1.4, Math.min(4.8, Number((size * 0.135).toFixed(2))))}px`,
              }
            : {}),
          ...(isLivingCell && phaseDelaySec !== 0
            ? { '--char-delay': `${phaseDelaySec.toFixed(2)}s` }
            : {}),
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
      {/* 3D Jewel Cut Bevel Table & Specular Gloss (omitted on all borderless living characters!) */}
      {!isLivingCell && (
        <>
          <span className="aurelia-block-cell__bevel" aria-hidden="true" />
          <span className="aurelia-block-cell__sheen" aria-hidden="true" />
        </>
      )}

      {/* Subtle borderless colored ground aura when a living fruit ALSO counts for a Color Goal */}
      {isLivingFruit && preserveColorFace && (
        <span
          className={`aurelia-block-cell__color-aura aurelia-block-cell__color-aura--${color}`}
          aria-hidden="true"
        />
      )}

      {/* Borderless Living Fruit Mascot (zero square tile background!) */}
      {isLivingFruit && gem && (
        <span className="aurelia-block-cell__living-fruit-wrap">
          <LivingFruitCharacter
            gem={gem}
            showSymbolBadge={colorblindMode}
            phaseDelaySec={phaseDelaySec}
            staticPose={isGhostPreview}
          />
        </span>
      )}

      {/* Special Living Power-Tile Mascots (all 5 borderless!) */}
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
          {special === 'multiplier2x' && <LivingMultiplierCharacter uid={uid} />}
          {special === 'row_blast' && <LivingArrowCharacter uid={uid} orientation="row" />}
          {special === 'col_blast' && <LivingArrowCharacter uid={uid} orientation="col" />}
          {special === 'prism' && <LivingPrismCharacter uid={uid} />}
          {special === 'cute_bomb' && <CuteBombCharacter uid={uid} />}
        </span>
      )}

      {/* Rare Dual Cell (Special + Gem): crisp mini fruit charm in corner */}
      {isLivingSpecial && gem && (
        <span className="aurelia-block-cell__dual-gem-badge" aria-hidden="true">
          <GemIcon gem={gem} glow={false} showSymbolBadge={colorblindMode} />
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

      {/* Radiant Clear-Preview Golden Shimmer Ring (omitted on borderless living characters) */}
      {isClearPreview && !isLivingCell && (
        <span className="aurelia-block-cell__clear-ring" aria-hidden="true" />
      )}
    </div>
  );
});
