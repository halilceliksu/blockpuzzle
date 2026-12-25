import React, { useId } from 'react';

export interface RankBadgeProps {
  level: number;
  colorHex?: string;
  size?: number;
  className?: string;
}

type RankTier = 'bronze' | 'silver' | 'gold' | 'emerald' | 'ruby' | 'imperial';

interface TierPalette {
  tier: RankTier;
  rimLight: string;
  rimMid: string;
  rimDark: string;
  fieldTop: string;
  fieldMid: string;
  fieldBottom: string;
  gemColor: string;
  textColor: string;
  glowColor: string;
  hasCrown: boolean;
  hasWings: boolean;
  hasLaurels: boolean;
}

function getTierPalette(level: number, colorHex?: string): TierPalette {
  if (level >= 9) {
    return {
      tier: 'imperial',
      rimLight: '#fffbe0',
      rimMid: '#f6d26b',
      rimDark: '#9e6810',
      fieldTop: colorHex ?? '#64ecff',
      fieldMid: '#1c78c8',
      fieldBottom: '#0b2259',
      gemColor: '#d9fdff',
      textColor: '#ffffff',
      glowColor: 'rgba(116, 235, 255, 0.55)',
      hasCrown: true,
      hasWings: true,
      hasLaurels: true,
    };
  }
  if (level === 8) {
    return {
      tier: 'ruby',
      rimLight: '#fff5c8',
      rimMid: '#f0c14b',
      rimDark: '#8f590d',
      fieldTop: colorHex ?? '#ff5e84',
      fieldMid: '#b5123b',
      fieldBottom: '#4f0418',
      gemColor: '#ff96b0',
      textColor: '#fff8ea',
      glowColor: 'rgba(255, 92, 132, 0.45)',
      hasCrown: true,
      hasWings: true,
      hasLaurels: false,
    };
  }
  if (level === 7) {
    return {
      tier: 'emerald',
      rimLight: '#fff5c8',
      rimMid: '#f0c14b',
      rimDark: '#8f590d',
      fieldTop: colorHex ?? '#4df0a8',
      fieldMid: '#0e8a58',
      fieldBottom: '#053b25',
      gemColor: '#9effd4',
      textColor: '#f5fff9',
      glowColor: 'rgba(72, 235, 162, 0.42)',
      hasCrown: true,
      hasWings: true,
      hasLaurels: false,
    };
  }
  if (level >= 5) {
    return {
      tier: 'gold',
      rimLight: '#fff9d6',
      rimMid: '#f3c652',
      rimDark: '#9c630c',
      fieldTop: colorHex ?? '#6a4610',
      fieldMid: '#3d2506',
      fieldBottom: '#1c1002',
      gemColor: '#fff0ad',
      textColor: '#ffefba',
      glowColor: 'rgba(243, 198, 82, 0.4)',
      hasCrown: true,
      hasWings: false,
      hasLaurels: false,
    };
  }
  if (level >= 3) {
    return {
      tier: 'silver',
      rimLight: '#ffffff',
      rimMid: '#c9d6e8',
      rimDark: '#62738f',
      fieldTop: colorHex ?? '#45546e',
      fieldMid: '#242f42',
      fieldBottom: '#121824',
      gemColor: '#e6f1ff',
      textColor: '#f4f8ff',
      glowColor: 'rgba(196, 214, 240, 0.34)',
      hasCrown: false,
      hasWings: false,
      hasLaurels: false,
    };
  }
  return {
    tier: 'bronze',
    rimLight: '#f6cca4',
    rimMid: '#c4793c',
    rimDark: '#693610',
    fieldTop: colorHex ?? '#522e16',
    fieldMid: '#301a0b',
    fieldBottom: '#190c04',
    gemColor: '#f5c490',
    textColor: '#fdebd6',
    glowColor: 'rgba(204, 126, 62, 0.3)',
    hasCrown: false,
    hasWings: false,
    hasLaurels: false,
  };
}

export const RankBadge: React.FC<RankBadgeProps> = React.memo(function RankBadge({
  level,
  colorHex,
  size = 40,
  className = '',
}) {
  const uid = useId().replace(/:/g, '');
  const safeLevel = Math.max(1, Math.floor(level));
  const palette = getTierPalette(safeLevel, colorHex);
  const labelText = String(safeLevel);
  const fontSize = labelText.length >= 2 ? 17 : 20;

  const classes = [
    'aurelia-rank-badge',
    `aurelia-rank-badge--${palette.tier}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      className={classes}
      style={{
        width: size,
        height: size,
        filter: `drop-shadow(0 2px 6px ${palette.glowColor})`,
      }}
      role="img"
      aria-label={`Rank ${safeLevel}`}
      data-rank-level={safeLevel}
      data-rank-tier={palette.tier}
    >
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        className="aurelia-rank-badge__svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-rim`} x1="10" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={palette.rimLight} />
            <stop offset="45%" stopColor={palette.rimMid} />
            <stop offset="100%" stopColor={palette.rimDark} />
          </linearGradient>
          <linearGradient id={`${uid}-field`} x1="16" y1="16" x2="48" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={palette.fieldTop} />
            <stop offset="52%" stopColor={palette.fieldMid} />
            <stop offset="100%" stopColor={palette.fieldBottom} />
          </linearGradient>
          <linearGradient id={`${uid}-sheen`} x1="14" y1="16" x2="44" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
            <stop offset="48%" stopColor="#ffffff" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${uid}-laurel`} x1="6" y1="22" x2="58" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fff7cc" />
            <stop offset="50%" stopColor="#f2c452" />
            <stop offset="100%" stopColor="#9c6410" />
          </linearGradient>
        </defs>

        {/* Imperial Tier (9-10+): Sweeping Twin Golden Laurels */}
        {palette.hasLaurels && (
          <g stroke={`url(#${uid}-laurel)`} fill={`url(#${uid}-laurel)`}>
            {/* Left Laurel Branch */}
            <path
              d="M15 52 C7 45, 5 33, 9 21"
              fill="none"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <ellipse cx="7.2" cy="25" rx="3.4" ry="1.7" transform="rotate(-38 7.2 25)" />
            <ellipse cx="6.2" cy="32.5" rx="3.6" ry="1.7" transform="rotate(-14 6.2 32.5)" />
            <ellipse cx="7.4" cy="40" rx="3.6" ry="1.7" transform="rotate(14 7.4 40)" />
            <ellipse cx="11.4" cy="47.2" rx="3.6" ry="1.7" transform="rotate(36 11.4 47.2)" />
            {/* Right Laurel Branch */}
            <path
              d="M49 52 C57 45, 59 33, 55 21"
              fill="none"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <ellipse cx="56.8" cy="25" rx="3.4" ry="1.7" transform="rotate(38 56.8 25)" />
            <ellipse cx="57.8" cy="32.5" rx="3.6" ry="1.7" transform="rotate(14 57.8 32.5)" />
            <ellipse cx="56.6" cy="40" rx="3.6" ry="1.7" transform="rotate(-14 56.6 40)" />
            <ellipse cx="52.6" cy="47.2" rx="3.6" ry="1.7" transform="rotate(-36 52.6 47.2)" />
          </g>
        )}

        {/* Tier 4-5: Flanking Heraldic Filigree Wings */}
        {palette.hasWings && !palette.hasLaurels && (
          <g fill={`url(#${uid}-rim)`} opacity="0.92">
            <path d="M13 24 L4 21 L9 29 L5 34 L14 35 Z" />
            <path d="M51 24 L60 21 L55 29 L59 34 L50 35 Z" />
          </g>
        )}

        {/* Crown / Coronet Crest (Levels 5+) */}
        {palette.hasCrown ? (
          palette.hasLaurels ? (
            /* 5-Point Imperial Diamond Crown */
            <g>
              <path
                d="M18 18 L15 8.5 L23 13 L32 4.5 L41 13 L49 8.5 L46 18 Z"
                fill={`url(#${uid}-rim)`}
                stroke="#4a2b04"
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
              {/* Gleaming central imperial diamond */}
              <polygon
                points="32,6.5 35.2,11.5 32,16 28.8,11.5"
                fill={palette.gemColor}
                stroke="#ffffff"
                strokeWidth="0.9"
              />
              <circle cx="15" cy="8.2" r="1.7" fill="#fffbe0" />
              <circle cx="49" cy="8.2" r="1.7" fill="#fffbe0" />
              <circle cx="32" cy="4.2" r="1.9" fill="#ffffff" />
            </g>
          ) : (
            /* 3-Point Sovereign Royal Coronet */
            <g>
              <path
                d="M20 18 L18 9.5 L26 13.5 L32 6 L38 13.5 L46 9.5 L44 18 Z"
                fill={`url(#${uid}-rim)`}
                stroke="#3d2204"
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
              <circle cx="32" cy="12.5" r="2.2" fill={palette.gemColor} />
              <circle cx="18" cy="9.2" r="1.4" fill={palette.rimLight} />
              <circle cx="46" cy="9.2" r="1.4" fill={palette.rimLight} />
            </g>
          )
        ) : (
          /* Tier 1-2 Sculpted Shield Crest Top Finial */
          <path
            d="M25 16 L32 10 L39 16 Z"
            fill={`url(#${uid}-rim)`}
            stroke={palette.rimDark}
            strokeWidth="1"
            strokeLinejoin="round"
          />
        )}

        {/* Main Heraldic Heater Shield Outer Bevel */}
        <path
          d="M14 17.5 C19.5 16 26 15.2 32 15.2 C38 15.2 44.5 16 50 17.5 L49.2 35.5 C48.8 46.2 41.2 54.4 32 59 C22.8 54.4 15.2 46.2 14.8 35.5 Z"
          fill={`url(#${uid}-rim)`}
          stroke={palette.rimDark}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        {/* Inner Enameled Field */}
        <path
          d="M17.5 20.5 C22 19.3 27 18.7 32 18.7 C37 18.7 42 19.3 46.5 20.5 L45.9 35.2 C45.5 44 39.4 50.8 32 54.8 C24.6 50.8 18.5 44 18.1 35.2 Z"
          fill={`url(#${uid}-field)`}
          stroke={palette.rimLight}
          strokeOpacity="0.65"
          strokeWidth="1"
          strokeLinejoin="round"
        />

        {/* Heraldic Diagonal Glass Specular Sheen */}
        <path
          d="M17.5 20.5 C22 19.3 27 18.7 32 18.7 L32 54.8 C24.6 50.8 18.5 44 18.1 35.2 Z"
          fill={`url(#${uid}-sheen)`}
        />

        {/* Silver / Bronze Heraldic Shoulder Studs */}
        {!palette.hasCrown && (
          <>
            <circle cx="21" cy="22.5" r="1.2" fill={palette.rimLight} fillOpacity="0.85" />
            <circle cx="43" cy="22.5" r="1.2" fill={palette.rimLight} fillOpacity="0.85" />
          </>
        )}

        {/* Imperial Starlight Sparkles */}
        {palette.hasLaurels && (
          <>
            <path
              d="M11 13 L12 15.4 L14.4 16.4 L12 17.4 L11 19.8 L10 17.4 L7.6 16.4 L10 15.4 Z"
              fill="#ffffff"
            />
            <path
              d="M53 13 L54 15.4 L56.4 16.4 L54 17.4 L53 19.8 L52 17.4 L49.6 16.4 L52 15.4 Z"
              fill="#fff7cc"
            />
          </>
        )}

        {/* Crisp Centered Rank Numeral */}
        <text
          x="32"
          y="42.5"
          textAnchor="middle"
          fill={palette.textColor}
          stroke="rgba(10, 8, 16, 0.72)"
          strokeWidth="2.8"
          paintOrder="stroke"
          fontFamily="Cinzel, Georgia, serif"
          fontWeight="800"
          fontSize={fontSize}
        >
          {labelText}
        </text>
      </svg>
    </span>
  );
});
