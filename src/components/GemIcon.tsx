import React from 'react';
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

function toSvgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

/* 1. ruby -> Strawberry (Çilek) */
const STRAWBERRY_SEEDS = [
  { cx: 16.8, cy: 22.8, rot: -18 },
  { cx: 24, cy: 21.8, rot: 0 },
  { cx: 31.2, cy: 22.8, rot: 18 },
  { cx: 14.8, cy: 30.2, rot: -22 },
  { cx: 21.2, cy: 30.8, rot: -6 },
  { cx: 28.4, cy: 30.6, rot: 10 },
  { cx: 24, cy: 38.2, rot: 0 },
]
  .map(
    (s) =>
      `<g transform="rotate(${s.rot} ${s.cx} ${s.cy})"><ellipse cx="${s.cx}" cy="${s.cy + 0.5}" rx="1.45" ry="2.25" fill="#7a091b" fill-opacity="0.42"/><ellipse cx="${s.cx}" cy="${s.cy}" rx="1.2" ry="1.95" fill="#ffe878"/><circle cx="${s.cx - 0.25}" cy="${s.cy - 0.55}" r="0.42" fill="#ffffff"/></g>`,
  )
  .join('');

const STRAWBERRY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
<defs>
<radialGradient id="sb" cx="35%" cy="28%" r="74%"><stop offset="0%" stop-color="#ff7a92"/><stop offset="32%" stop-color="#ff3b5c"/><stop offset="76%" stop-color="#c8102e"/><stop offset="100%" stop-color="#85071d"/></radialGradient>
<linearGradient id="sl" x1="12" y1="4" x2="36" y2="17" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#86ff9c"/><stop offset="50%" stop-color="#26c95b"/><stop offset="100%" stop-color="#0d7a36"/></linearGradient>
<linearGradient id="sg" x1="10" y1="14" x2="22" y2="29" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.86"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0.08"/></linearGradient>
</defs>
<path d="M24 11.5 C34.5 10.5 42.5 17 41.2 26.5 C39.9 35.2 31.2 44.5 24 46 C16.8 44.5 8.1 35.2 6.8 26.5 C5.5 17 13.5 10.5 24 11.5 Z" fill="url(#sb)" stroke="#78071b" stroke-width="1.35" stroke-linejoin="round"/>
<path d="M11.8 21.5 C12.4 16.2 17 13.6 21.5 14.4 C17.6 16.2 15.2 19.8 14.8 24.8 C13.1 24.7 11.5 23.4 11.8 21.5 Z" fill="url(#sg)"/>
<ellipse cx="13.2" cy="28" rx="1.35" ry="2.2" transform="rotate(-14 13.2 28)" fill="#ffffff" fill-opacity="0.58"/>
<g>${STRAWBERRY_SEEDS}</g>
<path d="M24 3.2 C24.6 5.5 24.4 7.8 24 10" stroke="#147032" stroke-width="2.6" stroke-linecap="round"/>
<path d="M23.5 3.6 C24 5.5 23.9 7.2 23.6 9" stroke="#6ef088" stroke-width="0.9" stroke-linecap="round"/>
<path d="M24 9 C20.5 6.8 14.8 7.5 11.2 11.6 C14.6 12.6 17 12.8 18.8 12.4 C16.6 14.6 15.8 16.5 16.2 18.2 C19.2 16.8 21.4 15.2 22.8 13.8 C23.2 16 23.6 17.8 24 19.2 C24.4 17.8 24.8 16 25.2 13.8 C26.6 15.2 28.8 16.8 31.8 18.2 C32.2 16.5 31.4 14.6 29.2 12.4 C31 12.8 33.4 12.6 36.8 11.6 C33.2 7.5 27.5 6.8 24 9 Z" fill="url(#sl)" stroke="#0a5223" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M15.2 10.6 C18 9.2 21 9.6 23.2 11.2" stroke="#baffc5" stroke-opacity="0.72" stroke-width="1" stroke-linecap="round"/>
</svg>`;

/* 2. emerald -> Pear (Armut) */
const PEAR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
<defs>
<radialGradient id="pb" cx="36%" cy="32%" r="72%"><stop offset="0%" stop-color="#dbff85"/><stop offset="32%" stop-color="#a8f04a"/><stop offset="76%" stop-color="#4ab826"/><stop offset="100%" stop-color="#206b10"/></radialGradient>
<radialGradient id="pbl" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffe86b" stop-opacity="0.76"/><stop offset="100%" stop-color="#ffe86b" stop-opacity="0"/></radialGradient>
<linearGradient id="pl" x1="25" y1="4" x2="40" y2="12" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#8bff9a"/><stop offset="52%" stop-color="#26c453"/><stop offset="100%" stop-color="#0f702d"/></linearGradient>
<linearGradient id="pg" x1="12" y1="26" x2="19" y2="41" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.9"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0.14"/></linearGradient>
</defs>
<path d="M23.2 12 C23 8 24.8 4.6 27.6 3" stroke="#5c2f0e" stroke-width="3" stroke-linecap="round"/>
<path d="M23.2 11.4 C23.1 8 24.7 4.9 27.1 3.5" stroke="#a86330" stroke-width="1.1" stroke-linecap="round"/>
<path d="M25.2 8.8 C29 4 36.6 4.2 39.8 8.6 C36.2 12.6 29.6 12.6 25.2 8.8 Z" fill="url(#pl)" stroke="#0b5221" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M26.6 8.8 C30.5 7.8 34.4 7.8 37.6 8.6" stroke="#c7ffd1" stroke-opacity="0.75" stroke-width="1" stroke-linecap="round"/>
<path d="M23.5 11.2 C28.2 11.2 30.2 15.2 31.6 20.4 C33.4 25.6 39.6 29.8 39.2 36.8 C38.8 42.8 32.8 46 24 46 C15.2 46 9.2 42.8 8.8 36.8 C8.4 29.8 14.6 25.6 16.4 20.4 C17.8 15.2 18.8 11.2 23.5 11.2 Z" fill="url(#pb)" stroke="#19590b" stroke-width="1.35" stroke-linejoin="round"/>
<ellipse cx="30.5" cy="36.2" rx="7.8" ry="7.2" fill="url(#pbl)"/>
<path d="M14.2 30.8 C12.4 34.5 13 39 16.4 41.2 C14.9 38.2 15.2 34.2 17 31.3 C16.3 30.2 14.8 30 14.2 30.8 Z" fill="url(#pg)"/>
<ellipse cx="19.2" cy="18.2" rx="1.6" ry="3.1" transform="rotate(14 19.2 18.2)" fill="#ffffff" fill-opacity="0.65"/>
<circle cx="16.2" cy="26.2" r="1.4" fill="#ffffff" fill-opacity="0.78"/>
</svg>`;

/* 3. gold -> Orange (Portakal) */
const ORANGE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
<defs>
<radialGradient id="ob" cx="35%" cy="28%" r="74%"><stop offset="0%" stop-color="#ffe580"/><stop offset="28%" stop-color="#ffc247"/><stop offset="68%" stop-color="#ff7b00"/><stop offset="100%" stop-color="#c94c00"/></radialGradient>
<linearGradient id="ol" x1="25" y1="3" x2="41" y2="12" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#8eff9b"/><stop offset="55%" stop-color="#24c756"/><stop offset="100%" stop-color="#0d752e"/></linearGradient>
<linearGradient id="og" x1="10" y1="12" x2="24" y2="25" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.9"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0.1"/></linearGradient>
</defs>
<ellipse cx="24" cy="27.8" rx="18.4" ry="17.6" fill="url(#ob)" stroke="#8c3000" stroke-width="1.35"/>
<path d="M12.5 39.2 C16.8 43.2 31.2 43.2 35.5 39.2" stroke="#ffd06b" stroke-opacity="0.42" stroke-width="1.6" stroke-linecap="round"/>
<path d="M11.2 22.8 C12 16 17.6 12.2 24.4 12.4 C18.8 14.8 15.2 19 14.3 24.6 C12.8 24.8 11 24.1 11.2 22.8 Z" fill="url(#og)"/>
<circle cx="11.8" cy="28" r="1.6" fill="#ffffff" fill-opacity="0.72"/>
<g>
<circle cx="32.5" cy="21" r="1" fill="#ffe69e" fill-opacity="0.78"/>
<circle cx="36" cy="26.5" r="0.95" fill="#ffe69e" fill-opacity="0.7"/>
<circle cx="33.2" cy="32.5" r="1.05" fill="#9c3200" fill-opacity="0.45"/>
<circle cx="28.2" cy="36.2" r="0.95" fill="#9c3200" fill-opacity="0.42"/>
<circle cx="36.5" cy="32" r="0.85" fill="#9c3200" fill-opacity="0.38"/>
<circle cx="22.5" cy="37.8" r="0.9" fill="#ffe69e" fill-opacity="0.58"/>
<circle cx="28.6" cy="27.5" r="0.9" fill="#ffe69e" fill-opacity="0.64"/>
</g>
<ellipse cx="24" cy="11.2" rx="3.4" ry="1.4" fill="#187834"/>
<path d="M24 10.8 C24 7.4 25.2 4.8 27 3.2" stroke="#5c3210" stroke-width="2.6" stroke-linecap="round"/>
<path d="M24 10.4 C24.1 7.4 25.1 5.1 26.6 3.7" stroke="#9e622c" stroke-width="0.95" stroke-linecap="round"/>
<path d="M25.4 8.6 C29.8 3 38 3.4 41.2 8.4 C37.2 12.6 30 12.6 25.4 8.6 Z" fill="url(#ol)" stroke="#0a5222" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M27.2 8.5 C31.2 7.4 35.2 7.4 38.6 8.3" stroke="#c8ffd1" stroke-opacity="0.78" stroke-width="1" stroke-linecap="round"/>
</svg>`;

/* 4. diamond -> Pineapple (Ananas) */
const PINEAPPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
<defs>
<radialGradient id="anb" cx="36%" cy="30%" r="74%"><stop offset="0%" stop-color="#fff8a8"/><stop offset="30%" stop-color="#fff078"/><stop offset="68%" stop-color="#f5b81d"/><stop offset="100%" stop-color="#c47a0a"/></radialGradient>
<linearGradient id="ancb" x1="12" y1="4" x2="36" y2="19" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#2dd4bf"/><stop offset="100%" stop-color="#0f766e"/></linearGradient>
<linearGradient id="ancf" x1="14" y1="2" x2="34" y2="20" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#6effb8"/><stop offset="52%" stop-color="#10b981"/><stop offset="100%" stop-color="#046c4e"/></linearGradient>
<linearGradient id="ang" x1="11" y1="19" x2="21" y2="35" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.82"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0.06"/></linearGradient>
<clipPath id="ancl"><ellipse cx="24" cy="31.8" rx="14.2" ry="13.9"/></clipPath>
</defs>
<path d="M21 18 C17 12.5 11.5 9.2 8.2 10.5 C10.4 14.2 13.8 17.5 18.2 20 Z" fill="url(#ancb)" stroke="#064e44" stroke-width="1.15" stroke-linejoin="round"/>
<path d="M27 18 C31 12.5 36.5 9.2 39.8 10.5 C37.6 14.2 34.2 17.5 29.8 20 Z" fill="url(#ancb)" stroke="#064e44" stroke-width="1.15" stroke-linejoin="round"/>
<path d="M24 19 C21.5 13 17.5 7 13.8 5.2 C15.2 10.5 17.6 15.8 20.6 19.6 Z" fill="url(#ancf)" stroke="#054f39" stroke-width="1.15" stroke-linejoin="round"/>
<path d="M24 19 C26.5 13 30.5 7 34.2 5.2 C32.8 10.5 30.4 15.8 27.4 19.6 Z" fill="url(#ancf)" stroke="#054f39" stroke-width="1.15" stroke-linejoin="round"/>
<path d="M24 2.4 C21 8.5 20.5 14.5 21.8 19.6 L26.2 19.6 C27.5 14.5 27 8.5 24 2.4 Z" fill="url(#ancf)" stroke="#054f39" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M24 4.8 V16.2" stroke="#b8ffdd" stroke-opacity="0.72" stroke-width="1" stroke-linecap="round"/>
<ellipse cx="24" cy="31.8" rx="14.5" ry="14.2" fill="url(#anb)" stroke="#854b04" stroke-width="1.35"/>
<g clip-path="url(#ancl)">
<g stroke="#9a5905" stroke-opacity="0.48" stroke-width="1.2">
<line x1="8" y1="24" x2="28" y2="46"/><line x1="12" y1="18" x2="36" y2="44"/><line x1="20" y1="16" x2="41" y2="39"/><line x1="28" y1="16" x2="42" y2="31"/>
<line x1="40" y1="24" x2="20" y2="46"/><line x1="36" y1="18" x2="12" y2="44"/><line x1="28" y1="16" x2="7" y2="39"/><line x1="20" y1="16" x2="6" y2="31"/>
</g>
<g fill="#fffbe0" fill-opacity="0.62">
<circle cx="24" cy="25.2" r="1.05"/><circle cx="18.2" cy="31.2" r="1.05"/><circle cx="29.8" cy="31.2" r="1.05"/><circle cx="24" cy="37.2" r="1.05"/>
</g>
</g>
<path d="M13 28.4 C13.5 23.2 17.2 19.6 21.8 19.4 C18.2 21.8 16.2 25.5 15.8 30.8 C14.3 30.8 12.9 29.8 13 28.4 Z" fill="url(#ang)"/>
<circle cx="14.2" cy="34.2" r="1.35" fill="#ffffff" fill-opacity="0.72"/>
</svg>`;

/* 5. sapphire -> Grape (Üzüm) */
const GRAPE_BERRIES = [
  { cx: 18.6, cy: 17.2, r: 6.1 },
  { cx: 29.4, cy: 17.2, r: 6.1 },
  { cx: 13.4, cy: 25.4, r: 6.2 },
  { cx: 34.6, cy: 25.4, r: 6.2 },
  { cx: 24, cy: 25.6, r: 6.4 },
  { cx: 18.7, cy: 33.6, r: 6.1 },
  { cx: 29.3, cy: 33.6, r: 6.1 },
  { cx: 24, cy: 40.4, r: 6.0 },
]
  .map((b) => {
    const gx = Number((b.cx - b.r * 0.34).toFixed(2));
    const gy = Number((b.cy - b.r * 0.34).toFixed(2));
    const rx = Number((b.r * 0.28).toFixed(2));
    const ry = Number((b.r * 0.19).toFixed(2));
    return `<g><circle cx="${b.cx}" cy="${b.cy}" r="${b.r}" fill="url(#gb)" stroke="#2f0c73" stroke-width="1.25"/><ellipse cx="${gx}" cy="${gy}" rx="${rx}" ry="${ry}" transform="rotate(-32 ${gx} ${gy})" fill="#ffffff" fill-opacity="0.88"/></g>`;
  })
  .join('');

const GRAPE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
<defs>
<radialGradient id="gb" cx="34%" cy="28%" r="74%"><stop offset="0%" stop-color="#e5c7ff"/><stop offset="28%" stop-color="#c792ff"/><stop offset="68%" stop-color="#7e3ff2"/><stop offset="100%" stop-color="#45189e"/></radialGradient>
<linearGradient id="gl" x1="8" y1="4" x2="24" y2="14" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#92ffa3"/><stop offset="52%" stop-color="#26c758"/><stop offset="100%" stop-color="#0c722d"/></linearGradient>
</defs>
<path d="M24 12.2 C24 7.4 26.2 4.2 30.2 3.2" stroke="#5c3010" stroke-width="2.8" stroke-linecap="round"/>
<path d="M24 11.6 C24.1 7.6 26 4.8 29.6 3.8" stroke="#a36230" stroke-width="1" stroke-linecap="round"/>
<path d="M28.8 5.2 C32.6 4.6 34.8 7.2 33 9.4 C31.8 10.8 29.6 10.2 30 8.6" stroke="#2bc258" stroke-width="1.35" stroke-linecap="round" fill="none"/>
<path d="M23.2 9.4 C19.2 4.2 11.6 4.6 8.8 9.6 C12.4 13.4 18.8 13.4 23.2 9.4 Z" fill="url(#gl)" stroke="#0a5222" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M21.4 9.3 C17.8 8.2 14.2 8.2 11.2 9.4" stroke="#caffd4" stroke-opacity="0.78" stroke-width="1" stroke-linecap="round"/>
${GRAPE_BERRIES}
</svg>`;

/**
 * 5 pre-encoded SVG data URIs shared across all board cells, tray pieces, and HUD icons.
 * Android WebView (Skia) caches each URI once as a single GPU texture instead of creating
 * 30+ inline SVG DOM subtrees & 120+ unique gradient <defs> per board!
 */
const FRUIT_SVG_DATA_URI: Record<GemType, string> = {
  ruby: toSvgDataUri(STRAWBERRY_SVG),
  emerald: toSvgDataUri(PEAR_SVG),
  gold: toSvgDataUri(ORANGE_SVG),
  diamond: toSvgDataUri(PINEAPPLE_SVG),
  sapphire: toSvgDataUri(GRAPE_SVG),
};

export const GemIcon: React.FC<GemIconProps> = React.memo(function GemIcon({
  gem,
  size,
  className = '',
  showSymbolBadge = false,
  glow = false,
}) {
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
      <img
        src={FRUIT_SVG_DATA_URI[gem]}
        alt=""
        aria-hidden="true"
        draggable={false}
        decoding="sync"
        className="aurelia-gem-icon__svg"
      />

      {showSymbolBadge && (
        <span className="aurelia-gem-icon__badge" aria-hidden="true">
          {GEM_ACCESSIBILITY_SYMBOLS[gem]}
        </span>
      )}
    </span>
  );
});
