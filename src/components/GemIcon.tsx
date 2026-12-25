import React, { useId } from 'react';
import type { GemType } from '../types/game';

export interface GemIconProps {
  gem: GemType;
  size?: number;
  className?: string;
  showSymbolBadge?: boolean;
  glow?: boolean;
}

export const GEM_ACCESSIBILITY_SYMBOLS: Record<GemType, string> = {
  diamond: '◆',
  gold: '★',
  ruby: '♦',
  emerald: '⬢',
  sapphire: '▲',
};

const GEM_ARIA_LABELS: Record<GemType, string> = {
  diamond: 'Pineapple',
  gold: 'Orange',
  ruby: 'Strawberry',
  emerald: 'Pear',
  sapphire: 'Grape',
};

export const GemIcon: React.FC<GemIconProps> = React.memo(function GemIcon({
  gem,
  size,
  className = '',
  showSymbolBadge = false,
  glow = false,
}) {
  const uid = useId().replace(/:/g, '');
  const style: React.CSSProperties | undefined =
    size !== undefined ? { width: size, height: size } : undefined;

  const classes = [
    'aurelia-gem-icon',
    `aurelia-gem-icon--${gem}`,
    glow ? 'aurelia-gem-icon--glow' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      className={classes}
      style={style}
      role="img"
      aria-label={GEM_ARIA_LABELS[gem]}
      data-gem-icon={gem}
    >
      {gem === 'ruby' && <StrawberrySvg uid={uid} />}
      {gem === 'emerald' && <PearSvg uid={uid} />}
      {gem === 'gold' && <OrangeSvg uid={uid} />}
      {gem === 'diamond' && <PineappleSvg uid={uid} />}
      {gem === 'sapphire' && <GrapeSvg uid={uid} />}

      {showSymbolBadge && (
        <span className="aurelia-gem-icon__badge" aria-hidden="true">
          {GEM_ACCESSIBILITY_SYMBOLS[gem]}
        </span>
      )}
    </span>
  );
});

/* 1. ruby -> 🍓 Strawberry (Çilek) */
const StrawberrySvg: React.FC<{ uid: string }> = ({ uid }) => (
  <svg viewBox="0 0 48 48" fill="none" className="aurelia-gem-icon__svg" aria-hidden="true">
    <defs>
      <radialGradient id={`${uid}-straw-body`} cx="35%" cy="28%" r="74%">
        <stop offset="0%" stopColor="#ff7a92" />
        <stop offset="32%" stopColor="#ff3b5c" />
        <stop offset="76%" stopColor="#c8102e" />
        <stop offset="100%" stopColor="#85071d" />
      </radialGradient>
      <linearGradient id={`${uid}-straw-leaf`} x1="12" y1="4" x2="36" y2="17" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#86ff9c" />
        <stop offset="50%" stopColor="#26c95b" />
        <stop offset="100%" stopColor="#0d7a36" />
      </linearGradient>
      <linearGradient id={`${uid}-straw-gloss`} x1="10" y1="14" x2="22" y2="29" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.86" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0.08" />
      </linearGradient>
    </defs>

    {/* Plump crimson heart berry */}
    <path
      d="M24 11.5 C34.5 10.5 42.5 17 41.2 26.5 C39.9 35.2 31.2 44.5 24 46 C16.8 44.5 8.1 35.2 6.8 26.5 C5.5 17 13.5 10.5 24 11.5 Z"
      fill={`url(#${uid}-straw-body)`}
      stroke="#78071b"
      strokeWidth="1.35"
      strokeLinejoin="round"
    />

    {/* Warm glossy specular shine crescent */}
    <path
      d="M11.8 21.5 C12.4 16.2 17 13.6 21.5 14.4 C17.6 16.2 15.2 19.8 14.8 24.8 C13.1 24.7 11.5 23.4 11.8 21.5 Z"
      fill={`url(#${uid}-straw-gloss)`}
    />
    <ellipse
      cx="13.2"
      cy="28"
      rx="1.35"
      ry="2.2"
      transform="rotate(-14 13.2 28)"
      fill="#ffffff"
      fillOpacity="0.58"
    />

    {/* 7 cute golden-yellow seed flecks with soft recessed shadow */}
    <g>
      {[
        { cx: 16.8, cy: 22.8, rot: -18 },
        { cx: 24, cy: 21.8, rot: 0 },
        { cx: 31.2, cy: 22.8, rot: 18 },
        { cx: 14.8, cy: 30.2, rot: -22 },
        { cx: 21.2, cy: 30.8, rot: -6 },
        { cx: 28.4, cy: 30.6, rot: 10 },
        { cx: 24, cy: 38.2, rot: 0 },
      ].map((seed, idx) => (
        <g key={idx} transform={`rotate(${seed.rot} ${seed.cx} ${seed.cy})`}>
          <ellipse cx={seed.cx} cy={seed.cy + 0.5} rx="1.45" ry="2.25" fill="#7a091b" fillOpacity="0.42" />
          <ellipse cx={seed.cx} cy={seed.cy} rx="1.2" ry="1.95" fill="#ffe878" />
          <circle cx={seed.cx - 0.25} cy={seed.cy - 0.55} r="0.42" fill="#ffffff" />
        </g>
      ))}
    </g>

    {/* Short stem */}
    <path
      d="M24 3.2 C24.6 5.5 24.4 7.8 24 10"
      stroke="#147032"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <path
      d="M23.5 3.6 C24 5.5 23.9 7.2 23.6 9"
      stroke="#6ef088"
      strokeWidth="0.9"
      strokeLinecap="round"
    />

    {/* Crisp 5-point bright emerald leafy calyx crown */}
    <path
      d="M24 9 C20.5 6.8 14.8 7.5 11.2 11.6 C14.6 12.6 17 12.8 18.8 12.4 C16.6 14.6 15.8 16.5 16.2 18.2 C19.2 16.8 21.4 15.2 22.8 13.8 C23.2 16 23.6 17.8 24 19.2 C24.4 17.8 24.8 16 25.2 13.8 C26.6 15.2 28.8 16.8 31.8 18.2 C32.2 16.5 31.4 14.6 29.2 12.4 C31 12.8 33.4 12.6 36.8 11.6 C33.2 7.5 27.5 6.8 24 9 Z"
      fill={`url(#${uid}-straw-leaf)`}
      stroke="#0a5223"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path
      d="M15.2 10.6 C18 9.2 21 9.6 23.2 11.2"
      stroke="#baffc5"
      strokeOpacity="0.72"
      strokeWidth="1"
      strokeLinecap="round"
    />
  </svg>
);

/* 2. emerald -> 🍐 Pear (Armut) */
const PearSvg: React.FC<{ uid: string }> = ({ uid }) => (
  <svg viewBox="0 0 48 48" fill="none" className="aurelia-gem-icon__svg" aria-hidden="true">
    <defs>
      <radialGradient id={`${uid}-pear-body`} cx="36%" cy="32%" r="72%">
        <stop offset="0%" stopColor="#dbff85" />
        <stop offset="32%" stopColor="#a8f04a" />
        <stop offset="76%" stopColor="#4ab826" />
        <stop offset="100%" stopColor="#206b10" />
      </radialGradient>
      <radialGradient id={`${uid}-pear-blush`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffe86b" stopOpacity="0.76" />
        <stop offset="100%" stopColor="#ffe86b" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${uid}-pear-leaf`} x1="25" y1="4" x2="40" y2="12" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#8bff9a" />
        <stop offset="52%" stopColor="#26c453" />
        <stop offset="100%" stopColor="#0f702d" />
      </linearGradient>
      <linearGradient id={`${uid}-pear-gloss`} x1="12" y1="26" x2="19" y2="41" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0.14" />
      </linearGradient>
    </defs>

    {/* Curved dark-brown woody stem */}
    <path
      d="M23.2 12 C23 8 24.8 4.6 27.6 3"
      stroke="#5c2f0e"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M23.2 11.4 C23.1 8 24.7 4.9 27.1 3.5"
      stroke="#a86330"
      strokeWidth="1.1"
      strokeLinecap="round"
    />

    {/* Crisp emerald orchard leaf */}
    <path
      d="M25.2 8.8 C29 4 36.6 4.2 39.8 8.6 C36.2 12.6 29.6 12.6 25.2 8.8 Z"
      fill={`url(#${uid}-pear-leaf)`}
      stroke="#0b5221"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path
      d="M26.6 8.8 C30.5 7.8 34.4 7.8 37.6 8.6"
      stroke="#c7ffd1"
      strokeOpacity="0.75"
      strokeWidth="1"
      strokeLinecap="round"
    />

    {/* Sculpted curved teardrop pear body */}
    <path
      d="M23.5 11.2 C28.2 11.2 30.2 15.2 31.6 20.4 C33.4 25.6 39.6 29.8 39.2 36.8 C38.8 42.8 32.8 46 24 46 C15.2 46 9.2 42.8 8.8 36.8 C8.4 29.8 14.6 25.6 16.4 20.4 C17.8 15.2 18.8 11.2 23.5 11.2 Z"
      fill={`url(#${uid}-pear-body)`}
      stroke="#19590b"
      strokeWidth="1.35"
      strokeLinejoin="round"
    />

    {/* Subtle sunny yellow blush */}
    <ellipse cx="30.5" cy="36.2" rx="7.8" ry="7.2" fill={`url(#${uid}-pear-blush)`} />

    {/* Glossy white specular drop on belly + neck highlight */}
    <path
      d="M14.2 30.8 C12.4 34.5 13 39 16.4 41.2 C14.9 38.2 15.2 34.2 17 31.3 C16.3 30.2 14.8 30 14.2 30.8 Z"
      fill={`url(#${uid}-pear-gloss)`}
    />
    <ellipse
      cx="19.2"
      cy="18.2"
      rx="1.6"
      ry="3.1"
      transform="rotate(14 19.2 18.2)"
      fill="#ffffff"
      fillOpacity="0.65"
    />
    <circle cx="16.2" cy="26.2" r="1.4" fill="#ffffff" fillOpacity="0.78" />
  </svg>
);

/* 3. gold -> 🍊 Orange (Portakal) */
const OrangeSvg: React.FC<{ uid: string }> = ({ uid }) => (
  <svg viewBox="0 0 48 48" fill="none" className="aurelia-gem-icon__svg" aria-hidden="true">
    <defs>
      <radialGradient id={`${uid}-org-body`} cx="35%" cy="28%" r="74%">
        <stop offset="0%" stopColor="#ffe580" />
        <stop offset="28%" stopColor="#ffc247" />
        <stop offset="68%" stopColor="#ff7b00" />
        <stop offset="100%" stopColor="#c94c00" />
      </radialGradient>
      <linearGradient id={`${uid}-org-leaf`} x1="25" y1="3" x2="41" y2="12" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#8eff9b" />
        <stop offset="55%" stopColor="#24c756" />
        <stop offset="100%" stopColor="#0d752e" />
      </linearGradient>
      <linearGradient id={`${uid}-org-gloss`} x1="10" y1="12" x2="24" y2="25" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0.1" />
      </linearGradient>
    </defs>

    {/* Plump radiant tangerine-orange citrus sphere */}
    <ellipse
      cx="24"
      cy="27.8"
      rx="18.4"
      ry="17.6"
      fill={`url(#${uid}-org-body)`}
      stroke="#8c3000"
      strokeWidth="1.35"
    />

    {/* Subtle warm inner bottom rim bounce */}
    <path
      d="M12.5 39.2 C16.8 43.2 31.2 43.2 35.5 39.2"
      stroke="#ffd06b"
      strokeOpacity="0.42"
      strokeWidth="1.6"
      strokeLinecap="round"
    />

    {/* Glossy top-left light crescent */}
    <path
      d="M11.2 22.8 C12 16 17.6 12.2 24.4 12.4 C18.8 14.8 15.2 19 14.3 24.6 C12.8 24.8 11 24.1 11.2 22.8 Z"
      fill={`url(#${uid}-org-gloss)`}
    />
    <circle cx="11.8" cy="28" r="1.6" fill="#ffffff" fillOpacity="0.72" />

    {/* Tiny orange-peel sparkle dots & citrus dimples */}
    <g>
      <circle cx="32.5" cy="21" r="1" fill="#ffe69e" fillOpacity="0.78" />
      <circle cx="36" cy="26.5" r="0.95" fill="#ffe69e" fillOpacity="0.7" />
      <circle cx="33.2" cy="32.5" r="1.05" fill="#9c3200" fillOpacity="0.45" />
      <circle cx="28.2" cy="36.2" r="0.95" fill="#9c3200" fillOpacity="0.42" />
      <circle cx="36.5" cy="32" r="0.85" fill="#9c3200" fillOpacity="0.38" />
      <circle cx="22.5" cy="37.8" r="0.9" fill="#ffe69e" fillOpacity="0.58" />
      <circle cx="28.6" cy="27.5" r="0.9" fill="#ffe69e" fillOpacity="0.64" />
    </g>

    {/* Top citrus calyx dimple & small stem */}
    <ellipse cx="24" cy="11.2" rx="3.4" ry="1.4" fill="#187834" />
    <path
      d="M24 10.8 C24 7.4 25.2 4.8 27 3.2"
      stroke="#5c3210"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <path
      d="M24 10.4 C24.1 7.4 25.1 5.1 26.6 3.7"
      stroke="#9e622c"
      strokeWidth="0.95"
      strokeLinecap="round"
    />

    {/* Bright green citrus leaf */}
    <path
      d="M25.4 8.6 C29.8 3 38 3.4 41.2 8.4 C37.2 12.6 30 12.6 25.4 8.6 Z"
      fill={`url(#${uid}-org-leaf)`}
      stroke="#0a5222"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path
      d="M27.2 8.5 C31.2 7.4 35.2 7.4 38.6 8.3"
      stroke="#c8ffd1"
      strokeOpacity="0.78"
      strokeWidth="1"
      strokeLinecap="round"
    />
  </svg>
);

/* 4. diamond -> 🍍 Pineapple (Ananas) */
const PineappleSvg: React.FC<{ uid: string }> = ({ uid }) => (
  <svg viewBox="0 0 48 48" fill="none" className="aurelia-gem-icon__svg" aria-hidden="true">
    <defs>
      <radialGradient id={`${uid}-pine-body`} cx="36%" cy="30%" r="74%">
        <stop offset="0%" stopColor="#fff8a8" />
        <stop offset="30%" stopColor="#fff078" />
        <stop offset="68%" stopColor="#f5b81d" />
        <stop offset="100%" stopColor="#c47a0a" />
      </radialGradient>
      <linearGradient id={`${uid}-pine-crown-back`} x1="12" y1="4" x2="36" y2="19" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2dd4bf" />
        <stop offset="100%" stopColor="#0f766e" />
      </linearGradient>
      <linearGradient id={`${uid}-pine-crown-front`} x1="14" y1="2" x2="34" y2="20" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6effb8" />
        <stop offset="52%" stopColor="#10b981" />
        <stop offset="100%" stopColor="#046c4e" />
      </linearGradient>
      <linearGradient id={`${uid}-pine-gloss`} x1="11" y1="19" x2="21" y2="35" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.82" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
      </linearGradient>
      <clipPath id={`${uid}-pine-clip`}>
        <ellipse cx="24" cy="31.8" rx="14.2" ry="13.9" />
      </clipPath>
    </defs>

    {/* 5-leaf vibrant emerald-teal tropical crown */}
    {/* Back outer pair */}
    <path
      d="M21 18 C17 12.5 11.5 9.2 8.2 10.5 C10.4 14.2 13.8 17.5 18.2 20 Z"
      fill={`url(#${uid}-pine-crown-back)`}
      stroke="#064e44"
      strokeWidth="1.15"
      strokeLinejoin="round"
    />
    <path
      d="M27 18 C31 12.5 36.5 9.2 39.8 10.5 C37.6 14.2 34.2 17.5 29.8 20 Z"
      fill={`url(#${uid}-pine-crown-back)`}
      stroke="#064e44"
      strokeWidth="1.15"
      strokeLinejoin="round"
    />
    {/* Front 3-spear lush emerald crown */}
    <path
      d="M24 19 C21.5 13 17.5 7 13.8 5.2 C15.2 10.5 17.6 15.8 20.6 19.6 Z"
      fill={`url(#${uid}-pine-crown-front)`}
      stroke="#054f39"
      strokeWidth="1.15"
      strokeLinejoin="round"
    />
    <path
      d="M24 19 C26.5 13 30.5 7 34.2 5.2 C32.8 10.5 30.4 15.8 27.4 19.6 Z"
      fill={`url(#${uid}-pine-crown-front)`}
      stroke="#054f39"
      strokeWidth="1.15"
      strokeLinejoin="round"
    />
    <path
      d="M24 2.4 C21 8.5 20.5 14.5 21.8 19.6 L26.2 19.6 C27.5 14.5 27 8.5 24 2.4 Z"
      fill={`url(#${uid}-pine-crown-front)`}
      stroke="#054f39"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path
      d="M24 4.8 V16.2"
      stroke="#b8ffdd"
      strokeOpacity="0.72"
      strokeWidth="1"
      strokeLinecap="round"
    />

    {/* Sunny golden-yellow oval pineapple body */}
    <ellipse
      cx="24"
      cy="31.8"
      rx="14.5"
      ry="14.2"
      fill={`url(#${uid}-pine-body)`}
      stroke="#854b04"
      strokeWidth="1.35"
    />

    {/* Crisp subtle crisscross diamond-scale pattern */}
    <g clipPath={`url(#${uid}-pine-clip)`}>
      <g stroke="#9a5905" strokeOpacity="0.48" strokeWidth="1.2">
        <line x1="8" y1="24" x2="28" y2="46" />
        <line x1="12" y1="18" x2="36" y2="44" />
        <line x1="20" y1="16" x2="41" y2="39" />
        <line x1="28" y1="16" x2="42" y2="31" />
        <line x1="40" y1="24" x2="20" y2="46" />
        <line x1="36" y1="18" x2="12" y2="44" />
        <line x1="28" y1="16" x2="7" y2="39" />
        <line x1="20" y1="16" x2="6" y2="31" />
      </g>
      {/* Subtle sunlit scale glints */}
      <g fill="#fffbe0" fillOpacity="0.62">
        <circle cx="24" cy="25.2" r="1.05" />
        <circle cx="18.2" cy="31.2" r="1.05" />
        <circle cx="29.8" cy="31.2" r="1.05" />
        <circle cx="24" cy="37.2" r="1.05" />
      </g>
    </g>

    {/* Glossy left-side specular sheen crescent */}
    <path
      d="M13 28.4 C13.5 23.2 17.2 19.6 21.8 19.4 C18.2 21.8 16.2 25.5 15.8 30.8 C14.3 30.8 12.9 29.8 13 28.4 Z"
      fill={`url(#${uid}-pine-gloss)`}
    />
    <circle cx="14.2" cy="34.2" r="1.35" fill="#ffffff" fillOpacity="0.72" />
  </svg>
);

/* 5. sapphire -> 🍇 Grape (Üzüm) */
const GrapeSvg: React.FC<{ uid: string }> = ({ uid }) => {
  // Lush symmetrical cluster of 8 plump glossy berries (2 + 3 + 2 + 1)
  const berries = [
    { cx: 18.6, cy: 17.2, r: 6.1 },
    { cx: 29.4, cy: 17.2, r: 6.1 },
    { cx: 13.4, cy: 25.4, r: 6.2 },
    { cx: 34.6, cy: 25.4, r: 6.2 },
    { cx: 24, cy: 25.6, r: 6.4 },
    { cx: 18.7, cy: 33.6, r: 6.1 },
    { cx: 29.3, cy: 33.6, r: 6.1 },
    { cx: 24, cy: 40.4, r: 6.0 },
  ];

  return (
    <svg viewBox="0 0 48 48" fill="none" className="aurelia-gem-icon__svg" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-grape-berry`} cx="34%" cy="28%" r="74%">
          <stop offset="0%" stopColor="#e5c7ff" />
          <stop offset="28%" stopColor="#c792ff" />
          <stop offset="68%" stopColor="#7e3ff2" />
          <stop offset="100%" stopColor="#45189e" />
        </radialGradient>
        <linearGradient id={`${uid}-grape-leaf`} x1="8" y1="4" x2="24" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#92ffa3" />
          <stop offset="52%" stopColor="#26c758" />
          <stop offset="100%" stopColor="#0c722d" />
        </linearGradient>
      </defs>

      {/* Woody vine stem & delicate tendril */}
      <path
        d="M24 12.2 C24 7.4 26.2 4.2 30.2 3.2"
        stroke="#5c3010"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M24 11.6 C24.1 7.6 26 4.8 29.6 3.8"
        stroke="#a36230"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M28.8 5.2 C32.6 4.6 34.8 7.2 33 9.4 C31.8 10.8 29.6 10.2 30 8.6"
        stroke="#2bc258"
        strokeWidth="1.35"
        strokeLinecap="round"
        fill="none"
      />

      {/* Curled bright green grape leaf */}
      <path
        d="M23.2 9.4 C19.2 4.2 11.6 4.6 8.8 9.6 C12.4 13.4 18.8 13.4 23.2 9.4 Z"
        fill={`url(#${uid}-grape-leaf)`}
        stroke="#0a5222"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M21.4 9.3 C17.8 8.2 14.2 8.2 11.2 9.4"
        stroke="#caffd4"
        strokeOpacity="0.78"
        strokeWidth="1"
        strokeLinecap="round"
      />

      {/* 8 Plump glossy royal purple-violet berries, each with crisp specular white glint */}
      {berries.map((b, idx) => (
        <g key={idx}>
          <circle
            cx={b.cx}
            cy={b.cy}
            r={b.r}
            fill={`url(#${uid}-grape-berry)`}
            stroke="#2f0c73"
            strokeWidth="1.25"
          />
          <ellipse
            cx={b.cx - b.r * 0.34}
            cy={b.cy - b.r * 0.34}
            rx={b.r * 0.28}
            ry={b.r * 0.19}
            transform={`rotate(-32 ${b.cx - b.r * 0.34} ${b.cy - b.r * 0.34})`}
            fill="#ffffff"
            fillOpacity="0.88"
          />
        </g>
      ))}
    </svg>
  );
};
