import React from 'react';
import type { GemType } from '../types/game';
import { GEM_ACCESSIBILITY_SYMBOLS } from './GemIcon';

function toSvgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

/* ============================================================================
 * GPU-Cached Rigged Living Fruit Mascots (viewBox="-12 -12 72 72")
 *
 * Designed for rock-solid 60–120 FPS on Android WebView even with 25–30 fruits
 * on an 8×8 board simultaneously:
 * - Zero inline SVG DOM trees or per-cell gradient <defs>
 * - All 5 fruit bodies, waving gloved arms, blinking eyes, glancing pupils,
 *   brows, and 3 cycling mouth expressions are pre-encoded SVG data URIs
 *   rasterized ONCE by Chromium/Skia and composited purely via GPU
 *   `transform` & `opacity` animations!
 * ============================================================================ */

const FRUIT_ARIA_LABELS: Record<GemType, string> = {
  ruby: 'Strawberry',
  emerald: 'Pear',
  gold: 'Orange',
  diamond: 'Pineapple',
  sapphire: 'Grape',
};

const FRUIT_ARM_STYLE: Record<GemType, { fill: string; stroke: string }> = {
  ruby: { fill: '#ff4f70', stroke: '#6e071a' },
  emerald: { fill: '#6bd629', stroke: '#164d09' },
  gold: { fill: '#ff8f1f', stroke: '#7a2900' },
  diamond: { fill: '#f7b71d', stroke: '#6e3b03' },
  sapphire: { fill: '#9e5cff', stroke: '#2c0a6b' },
};

/* Vertical face offset (% of 72-unit box) so eyes/mouth sit naturally on each fruit silhouette */
export const FRUIT_FACE_OFFSET_Y: Record<GemType, string> = {
  ruby: '0.8%',
  emerald: '3.6%',
  gold: '2.4%',
  diamond: '5.2%',
  sapphire: '2.2%',
};

function makeLeftHandSvg(fill: string, stroke: string): string {
  /* Calm, tucked resting left hand (no wild outward flapping!) */
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 72 72" fill="none">
<path d="M12.8 31.2 C8.4 33.4 5.2 31.6 4.4 28.0" stroke="${stroke}" stroke-width="4.0" stroke-linecap="round"/>
<path d="M12.8 31.2 C8.4 33.4 5.2 31.6 4.4 28.0" stroke="${fill}" stroke-width="2.1" stroke-linecap="round"/>
<circle cx="4.0" cy="26.4" r="3.45" fill="#fff8ee" stroke="${stroke}" stroke-width="1.35"/>
<circle cx="6.8" cy="25.2" r="1.45" fill="#fff8ee" stroke="${stroke}" stroke-width="1.05"/>
<circle cx="2.9" cy="25.3" r="0.95" fill="#ffffff"/>
</svg>`;
}

function makeRightHandSvg(fill: string, stroke: string): string {
  /* Calm thoughtful right hand gently resting near cheek/chin */
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 72 72" fill="none">
<path d="M35.2 31.4 C39.6 32.8 42.6 29.8 41.6 25.8" stroke="${stroke}" stroke-width="4.0" stroke-linecap="round"/>
<path d="M35.2 31.4 C39.6 32.8 42.6 29.8 41.6 25.8" stroke="${fill}" stroke-width="2.1" stroke-linecap="round"/>
<circle cx="41.0" cy="24.2" r="3.45" fill="#fff8ee" stroke="${stroke}" stroke-width="1.35"/>
<circle cx="38.2" cy="23.2" r="1.45" fill="#fff8ee" stroke="${stroke}" stroke-width="1.05"/>
<circle cx="42.1" cy="23.1" r="0.95" fill="#ffffff"/>
</svg>`;
}

/* 1. ruby -> Living Strawberry Body (seeds tucked along perimeter so face pops!) */
const STRAWBERRY_BODY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 72 72" fill="none">
<defs>
<radialGradient id="sb" cx="35%" cy="28%" r="74%"><stop offset="0%" stop-color="#ff8aa0"/><stop offset="32%" stop-color="#ff3b5c"/><stop offset="76%" stop-color="#c91030"/><stop offset="100%" stop-color="#80061c"/></radialGradient>
<linearGradient id="sl" x1="11" y1="3" x2="37" y2="17" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#8effa3"/><stop offset="50%" stop-color="#26c95b"/><stop offset="100%" stop-color="#0d7a36"/></linearGradient>
<linearGradient id="sg" x1="9" y1="14" x2="21" y2="29" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.82"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0.06"/></linearGradient>
</defs>
<path d="M24 12.2 C34.8 11.2 42.2 17.8 40.8 27.6 C39.4 36.2 31.2 44.6 24 46.0 C16.8 44.6 8.6 36.2 7.2 27.6 C5.8 17.8 13.2 11.2 24 12.2 Z" fill="url(#sb)" stroke="#6e071a" stroke-width="1.85" stroke-linejoin="round"/>
<path d="M11.6 21.8 C12.2 16.8 16.5 14.2 20.8 14.9 C17.0 16.6 14.8 19.8 14.3 24.4 C12.8 24.4 11.3 23.4 11.6 21.8 Z" fill="url(#sg)"/>
<g>
<ellipse cx="11.4" cy="27.2" rx="1.15" ry="1.85" transform="rotate(-18 11.4 27.2)" fill="#ffe985"/>
<ellipse cx="36.6" cy="27.2" rx="1.15" ry="1.85" transform="rotate(18 36.6 27.2)" fill="#ffe985"/>
<ellipse cx="14.2" cy="36.0" rx="1.15" ry="1.85" transform="rotate(-22 14.2 36.0)" fill="#ffe985"/>
<ellipse cx="33.8" cy="36.0" rx="1.15" ry="1.85" transform="rotate(22 33.8 36.0)" fill="#ffe985"/>
<ellipse cx="24" cy="41.2" rx="1.2" ry="1.85" fill="#ffe985"/>
</g>
<path d="M24 2.8 C24.6 5.4 24.4 7.8 24 10.2" stroke="#11662b" stroke-width="3.0" stroke-linecap="round"/>
<path d="M23.5 3.3 C24 5.4 23.9 7.2 23.6 9.2" stroke="#75f28e" stroke-width="1.0" stroke-linecap="round"/>
<path d="M24 9.0 C20.2 6.6 14.0 7.4 10.2 11.8 C13.8 12.9 16.5 13.0 18.4 12.6 C16.2 14.9 15.4 16.7 15.8 18.2 C19.0 16.9 21.3 15.2 22.8 13.8 C23.2 16.0 23.6 17.6 24 18.8 C24.4 17.6 24.8 16.0 25.2 13.8 C26.7 15.2 29.0 16.9 32.2 18.2 C32.6 16.7 31.8 14.9 29.6 12.6 C31.5 13.0 34.2 12.9 37.8 11.8 C34.0 7.4 27.8 6.6 24 9.0 Z" fill="url(#sl)" stroke="#0a4d20" stroke-width="1.45" stroke-linejoin="round"/>
</svg>`;

/* 2. emerald -> Living Pear Body */
const PEAR_BODY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 72 72" fill="none">
<defs>
<radialGradient id="pb" cx="35%" cy="32%" r="72%"><stop offset="0%" stop-color="#e3ff94"/><stop offset="32%" stop-color="#a8f04a"/><stop offset="76%" stop-color="#45b522"/><stop offset="100%" stop-color="#1d660d"/></radialGradient>
<radialGradient id="pbl" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffec78" stop-opacity="0.72"/><stop offset="100%" stop-color="#ffec78" stop-opacity="0"/></radialGradient>
<linearGradient id="pl" x1="25" y1="3" x2="41" y2="12" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#8eff9d"/><stop offset="52%" stop-color="#26c453"/><stop offset="100%" stop-color="#0f702d"/></linearGradient>
<linearGradient id="pg" x1="12" y1="26" x2="19" y2="41" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.86"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0.1"/></linearGradient>
</defs>
<path d="M23.4 12.2 C23.2 8.0 25.0 4.6 27.8 2.8" stroke="#52290a" stroke-width="3.2" stroke-linecap="round"/>
<path d="M23.4 11.6 C23.3 8.0 24.9 4.9 27.3 3.4" stroke="#ad6832" stroke-width="1.15" stroke-linecap="round"/>
<path d="M25.4 8.6 C29.4 3.4 37.4 3.8 40.6 8.4 C36.8 12.8 30.0 12.8 25.4 8.6 Z" fill="url(#pl)" stroke="#0a4d1f" stroke-width="1.45" stroke-linejoin="round"/>
<path d="M23.8 11.4 C28.8 11.4 30.8 15.4 32.4 20.6 C34.4 25.8 40.2 29.8 39.8 36.8 C39.4 42.8 33.2 46.2 24 46.2 C14.8 46.2 8.6 42.8 8.2 36.8 C7.8 29.8 13.6 25.8 15.6 20.6 C17.2 15.4 18.8 11.4 23.8 11.4 Z" fill="url(#pb)" stroke="#164d09" stroke-width="1.85" stroke-linejoin="round"/>
<ellipse cx="31.0" cy="36.6" rx="7.6" ry="6.8" fill="url(#pbl)"/>
<path d="M13.6 31.2 C12.0 34.8 12.6 39.2 15.8 41.2 C14.4 38.2 14.6 34.4 16.2 31.6 C15.6 30.6 14.2 30.4 13.6 31.2 Z" fill="url(#pg)"/>
<ellipse cx="19.6" cy="17.2" rx="1.6" ry="2.8" transform="rotate(14 19.6 17.2)" fill="#ffffff" fill-opacity="0.65"/>
</svg>`;

/* 3. gold -> Living Orange Body */
const ORANGE_BODY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 72 72" fill="none">
<defs>
<radialGradient id="ob" cx="35%" cy="28%" r="74%"><stop offset="0%" stop-color="#ffeb8c"/><stop offset="28%" stop-color="#ffc247"/><stop offset="68%" stop-color="#ff7800"/><stop offset="100%" stop-color="#bd4500"/></radialGradient>
<linearGradient id="ol" x1="25" y1="2" x2="42" y2="12" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#92ffa0"/><stop offset="55%" stop-color="#24c756"/><stop offset="100%" stop-color="#0d752e"/></linearGradient>
<linearGradient id="og" x1="10" y1="12" x2="23" y2="25" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.86"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0.08"/></linearGradient>
</defs>
<ellipse cx="24" cy="28.4" rx="18.0" ry="17.2" fill="url(#ob)" stroke="#7a2900" stroke-width="1.85"/>
<path d="M12.6 39.6 C16.8 43.4 31.2 43.4 35.4 39.6" stroke="#ffd875" stroke-opacity="0.46" stroke-width="1.7" stroke-linecap="round"/>
<path d="M11.0 23.0 C11.8 16.6 17.4 12.8 24.0 13.0 C18.6 15.2 15.0 19.2 14.1 24.6 C12.6 24.8 10.8 24.2 11.0 23.0 Z" fill="url(#og)"/>
<g>
<circle cx="35.6" cy="22.8" r="1.05" fill="#ffeb9e" fill-opacity="0.72"/>
<circle cx="37.4" cy="28.2" r="1.0" fill="#ffeb9e" fill-opacity="0.65"/>
<circle cx="34.8" cy="34.5" r="1.05" fill="#9c3200" fill-opacity="0.45"/>
<circle cx="11.6" cy="31.5" r="1.05" fill="#ffffff" fill-opacity="0.62"/>
</g>
<ellipse cx="24" cy="11.8" rx="3.4" ry="1.4" fill="#187834"/>
<path d="M24 11.4 C24 7.8 25.2 5.0 27.2 3.2" stroke="#542c0c" stroke-width="3.0" stroke-linecap="round"/>
<path d="M24 11.0 C24.1 7.8 25.1 5.3 26.8 3.7" stroke="#a66830" stroke-width="1.0" stroke-linecap="round"/>
<path d="M25.4 8.6 C30.0 2.6 38.6 3.0 41.8 8.2 C37.6 12.6 30.2 12.6 25.4 8.6 Z" fill="url(#ol)" stroke="#0a4d20" stroke-width="1.45" stroke-linejoin="round"/>
</svg>`;

/* 4. diamond -> Living Pineapple Body */
const PINEAPPLE_BODY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 72 72" fill="none">
<defs>
<radialGradient id="anb" cx="36%" cy="30%" r="74%"><stop offset="0%" stop-color="#fff9b0"/><stop offset="30%" stop-color="#ffed6b"/><stop offset="68%" stop-color="#f5b318"/><stop offset="100%" stop-color="#b86c05"/></radialGradient>
<linearGradient id="ancb" x1="11" y1="3" x2="37" y2="19" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#2dd4bf"/><stop offset="100%" stop-color="#0f766e"/></linearGradient>
<linearGradient id="ancf" x1="13" y1="1" x2="35" y2="20" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#75ffbe"/><stop offset="52%" stop-color="#10b981"/><stop offset="100%" stop-color="#046c4e"/></linearGradient>
<linearGradient id="ang" x1="11" y1="20" x2="21" y2="36" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.78"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0.06"/></linearGradient>
<clipPath id="ancl"><ellipse cx="24" cy="31.8" rx="14.8" ry="14.2"/></clipPath>
</defs>
<path d="M20.8 18.2 C16.6 12.2 10.8 8.8 7.4 10.2 C9.8 14.2 13.4 17.6 18.0 20.2 Z" fill="url(#ancb)" stroke="#05473e" stroke-width="1.35" stroke-linejoin="round"/>
<path d="M27.2 18.2 C31.4 12.2 37.2 8.8 40.6 10.2 C38.2 14.2 34.6 17.6 30.0 20.2 Z" fill="url(#ancb)" stroke="#05473e" stroke-width="1.35" stroke-linejoin="round"/>
<path d="M24 19.2 C21.4 12.8 17.2 6.4 13.2 4.6 C14.8 10.2 17.4 15.6 20.5 19.8 Z" fill="url(#ancf)" stroke="#044733" stroke-width="1.35" stroke-linejoin="round"/>
<path d="M24 19.2 C26.6 12.8 30.8 6.4 34.8 4.6 C33.2 10.2 30.6 15.6 27.5 19.8 Z" fill="url(#ancf)" stroke="#044733" stroke-width="1.35" stroke-linejoin="round"/>
<path d="M24 1.6 C20.8 8.0 20.4 14.4 21.8 19.8 L26.2 19.8 C27.6 14.4 27.2 8.0 24 1.6 Z" fill="url(#ancf)" stroke="#044733" stroke-width="1.4" stroke-linejoin="round"/>
<ellipse cx="24" cy="31.8" rx="15.2" ry="14.4" fill="url(#anb)" stroke="#6e3b03" stroke-width="1.85"/>
<g clip-path="url(#ancl)" stroke="#9a5905" stroke-opacity="0.34" stroke-width="1.15">
<line x1="7" y1="24" x2="27" y2="46"/><line x1="12" y1="18" x2="36" y2="44"/><line x1="21" y1="16" x2="41" y2="39"/><line x1="29" y1="16" x2="42" y2="30"/>
<line x1="41" y1="24" x2="21" y2="46"/><line x1="36" y1="18" x2="12" y2="44"/><line x1="27" y1="16" x2="7" y2="39"/><line x1="19" y1="16" x2="6" y2="30"/>
</g>
<path d="M12.2 28.4 C12.8 23.4 16.6 19.8 21.2 19.6 C17.8 22.0 15.6 25.4 15.2 30.6 C13.6 30.6 12.1 29.8 12.2 28.4 Z" fill="url(#ang)"/>
</svg>`;

/* 5. sapphire -> Living Grape Cluster Body */
const GRAPE_BERRIES_OUTER = [
  { cx: 18.2, cy: 17.0, r: 6.4 },
  { cx: 29.8, cy: 17.0, r: 6.4 },
  { cx: 12.6, cy: 25.4, r: 6.6 },
  { cx: 35.4, cy: 25.4, r: 6.6 },
  { cx: 18.2, cy: 34.4, r: 6.5 },
  { cx: 29.8, cy: 34.4, r: 6.5 },
  { cx: 24.0, cy: 40.8, r: 6.4 },
]
  .map((b) => {
    const gx = Number((b.cx - b.r * 0.34).toFixed(2));
    const gy = Number((b.cy - b.r * 0.34).toFixed(2));
    const rx = Number((b.r * 0.28).toFixed(2));
    const ry = Number((b.r * 0.19).toFixed(2));
    return `<g><circle cx="${b.cx}" cy="${b.cy}" r="${b.r}" fill="url(#gb)" stroke="#2c0a6b" stroke-width="1.55"/><ellipse cx="${gx}" cy="${gy}" rx="${rx}" ry="${ry}" transform="rotate(-32 ${gx} ${gy})" fill="#ffffff" fill-opacity="0.82"/></g>`;
  })
  .join('');

const GRAPE_BODY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 72 72" fill="none">
<defs>
<radialGradient id="gb" cx="34%" cy="28%" r="74%"><stop offset="0%" stop-color="#ebd1ff"/><stop offset="28%" stop-color="#c994ff"/><stop offset="68%" stop-color="#7e3ff2"/><stop offset="100%" stop-color="#421499"/></radialGradient>
<radialGradient id="gbc" cx="38%" cy="32%" r="70%"><stop offset="0%" stop-color="#e3c4ff"/><stop offset="45%" stop-color="#9e5cff"/><stop offset="100%" stop-color="#531db8"/></radialGradient>
<linearGradient id="gl" x1="8" y1="3" x2="24" y2="14" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#96ffa6"/><stop offset="52%" stop-color="#26c758"/><stop offset="100%" stop-color="#0c722d"/></linearGradient>
</defs>
<path d="M24 12.2 C24 7.2 26.2 4.0 30.4 2.8" stroke="#542c0c" stroke-width="3.0" stroke-linecap="round"/>
<path d="M24 11.6 C24.1 7.4 26 4.6 29.8 3.5" stroke="#a66630" stroke-width="1.05" stroke-linecap="round"/>
<path d="M29.0 4.8 C33.0 4.2 35.4 7.0 33.4 9.4 C32.0 10.9 29.8 10.2 30.2 8.6" stroke="#2bc258" stroke-width="1.55" stroke-linecap="round" fill="none"/>
<path d="M23.2 9.4 C19.0 3.8 11.0 4.2 8.2 9.4 C12.0 13.4 18.6 13.4 23.2 9.4 Z" fill="url(#gl)" stroke="#0a4d20" stroke-width="1.4" stroke-linejoin="round"/>
${GRAPE_BERRIES_OUTER}
<ellipse cx="24" cy="27.2" rx="11.6" ry="10.8" fill="url(#gbc)"/>
</svg>`;

/* Shared Face Parts: Soft Cheeks + Eyes + Pupils + Thoughtful -> Gentle Smile Expressions */
const FACE_EYES_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 72 72" fill="none">
<ellipse cx="18.5" cy="25.0" rx="4.25" ry="4.95" fill="#ffffff" stroke="#240812" stroke-width="1.55"/>
<ellipse cx="29.5" cy="25.0" rx="4.25" ry="4.95" fill="#ffffff" stroke="#240812" stroke-width="1.55"/>
</svg>`;

const FACE_PUPILS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 72 72" fill="none">
<circle cx="18.7" cy="25.4" r="2.18" fill="#180a10"/>
<circle cx="29.3" cy="25.4" r="2.18" fill="#180a10"/>
<circle cx="17.9" cy="24.0" r="0.92" fill="#ffffff"/>
<circle cx="28.5" cy="24.0" r="0.92" fill="#ffffff"/>
</svg>`;

const FACE_BROWS_CHEEKS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 72 72" fill="none">
<ellipse cx="13.2" cy="30.0" rx="2.55" ry="1.35" fill="#ff96b4" fill-opacity="0.58"/>
<ellipse cx="34.8" cy="30.0" rx="2.55" ry="1.35" fill="#ff96b4" fill-opacity="0.58"/>
</svg>`;

/* Expression 1 (~4.6s): Thoughtful / Düşünceli — calm curious brow arch + serene pensive "hmm" mouth */
const FACE_MOUTH_1_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 72 72" fill="none">
<path d="M14.4 20.0 Q18.0 19.3 21.4 20.4" stroke="#240812" stroke-width="1.65" stroke-linecap="round"/>
<path d="M26.6 18.8 Q30.2 16.5 33.8 18.6" stroke="#240812" stroke-width="1.65" stroke-linecap="round"/>
<path d="M21.2 33.1 Q24.5 33.4 27.6 32.2" stroke="#240812" stroke-width="1.95" stroke-linecap="round" fill="none"/>
</svg>`;

/* Expression 2 (~4.6s..6.7s): Gentle Warm Smile — lifted relaxed brows + sweet closed smile */
const FACE_MOUTH_2_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 72 72" fill="none">
<ellipse cx="13.2" cy="30.0" rx="2.8" ry="1.5" fill="#ff89ab" fill-opacity="0.45"/>
<ellipse cx="34.8" cy="30.0" rx="2.8" ry="1.5" fill="#ff89ab" fill-opacity="0.45"/>
<path d="M14.4 18.8 Q18.0 17.0 21.6 19.0" stroke="#240812" stroke-width="1.65" stroke-linecap="round"/>
<path d="M33.6 18.8 Q30.0 17.0 26.4 19.0" stroke="#240812" stroke-width="1.65" stroke-linecap="round"/>
<path d="M17.8 31.8 Q24 36.8 30.2 31.8" stroke="#240812" stroke-width="2.05" stroke-linecap="round" fill="none"/>
</svg>`;

/* Expression 3 (brief warm smile peak): Soft Cheerful Open Smile */
const FACE_MOUTH_3_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 72 72" fill="none">
<ellipse cx="13.2" cy="30.0" rx="2.9" ry="1.6" fill="#ff85a8" fill-opacity="0.52"/>
<ellipse cx="34.8" cy="30.0" rx="2.9" ry="1.6" fill="#ff85a8" fill-opacity="0.52"/>
<path d="M14.4 18.6 Q18.0 16.8 21.6 18.8" stroke="#240812" stroke-width="1.65" stroke-linecap="round"/>
<path d="M33.6 18.6 Q30.0 16.8 26.4 18.8" stroke="#240812" stroke-width="1.65" stroke-linecap="round"/>
<path d="M17.6 31.6 Q24 37.6 30.4 31.6 Q24 33.4 17.6 31.6 Z" fill="#4a0912" stroke="#240812" stroke-width="1.3" stroke-linejoin="round"/>
<path d="M18.8 32.1 Q24 33.9 29.2 32.1 Q24 33.0 18.8 32.1 Z" fill="#ffffff"/>
<ellipse cx="24" cy="35.0" rx="3.0" ry="1.35" fill="#ff7388"/>
</svg>`;

/* Sleeping Face (inside 2-stage Morning Dew / Sugar-Glass Fruit Shell) */
const FACE_SLEEPING_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 72 72" fill="none">
<ellipse cx="13.0" cy="30.0" rx="2.8" ry="1.45" fill="#ff94b8" fill-opacity="0.62"/>
<ellipse cx="35.0" cy="30.0" rx="2.8" ry="1.45" fill="#ff94b8" fill-opacity="0.62"/>
<path d="M14.2 25.0 Q18.5 29.0 22.4 25.0" stroke="#240812" stroke-width="2.1" stroke-linecap="round" fill="none"/>
<path d="M25.6 25.0 Q29.5 29.0 33.8 25.0" stroke="#240812" stroke-width="2.1" stroke-linecap="round" fill="none"/>
<path d="M21.2 33.0 Q24 35.0 26.8 33.0" stroke="#240812" stroke-width="1.85" stroke-linecap="round" fill="none"/>
</svg>`;

const FRUIT_BODY_URI: Record<GemType, string> = {
  ruby: toSvgDataUri(STRAWBERRY_BODY_SVG),
  emerald: toSvgDataUri(PEAR_BODY_SVG),
  gold: toSvgDataUri(ORANGE_BODY_SVG),
  diamond: toSvgDataUri(PINEAPPLE_BODY_SVG),
  sapphire: toSvgDataUri(GRAPE_BODY_SVG),
};

const FRUIT_HAND_LEFT_URI: Record<GemType, string> = {
  ruby: toSvgDataUri(makeLeftHandSvg(FRUIT_ARM_STYLE.ruby.fill, FRUIT_ARM_STYLE.ruby.stroke)),
  emerald: toSvgDataUri(makeLeftHandSvg(FRUIT_ARM_STYLE.emerald.fill, FRUIT_ARM_STYLE.emerald.stroke)),
  gold: toSvgDataUri(makeLeftHandSvg(FRUIT_ARM_STYLE.gold.fill, FRUIT_ARM_STYLE.gold.stroke)),
  diamond: toSvgDataUri(makeLeftHandSvg(FRUIT_ARM_STYLE.diamond.fill, FRUIT_ARM_STYLE.diamond.stroke)),
  sapphire: toSvgDataUri(makeLeftHandSvg(FRUIT_ARM_STYLE.sapphire.fill, FRUIT_ARM_STYLE.sapphire.stroke)),
};

const FRUIT_HAND_RIGHT_URI: Record<GemType, string> = {
  ruby: toSvgDataUri(makeRightHandSvg(FRUIT_ARM_STYLE.ruby.fill, FRUIT_ARM_STYLE.ruby.stroke)),
  emerald: toSvgDataUri(makeRightHandSvg(FRUIT_ARM_STYLE.emerald.fill, FRUIT_ARM_STYLE.emerald.stroke)),
  gold: toSvgDataUri(makeRightHandSvg(FRUIT_ARM_STYLE.gold.fill, FRUIT_ARM_STYLE.gold.stroke)),
  diamond: toSvgDataUri(makeRightHandSvg(FRUIT_ARM_STYLE.diamond.fill, FRUIT_ARM_STYLE.diamond.stroke)),
  sapphire: toSvgDataUri(makeRightHandSvg(FRUIT_ARM_STYLE.sapphire.fill, FRUIT_ARM_STYLE.sapphire.stroke)),
};

const FACE_EYES_URI = toSvgDataUri(FACE_EYES_SVG);
const FACE_PUPILS_URI = toSvgDataUri(FACE_PUPILS_SVG);
const FACE_BROWS_CHEEKS_URI = toSvgDataUri(FACE_BROWS_CHEEKS_SVG);
const FACE_MOUTH_1_URI = toSvgDataUri(FACE_MOUTH_1_SVG);
const FACE_MOUTH_2_URI = toSvgDataUri(FACE_MOUTH_2_SVG);
const FACE_MOUTH_3_URI = toSvgDataUri(FACE_MOUTH_3_SVG);
const FACE_SLEEPING_URI = toSvgDataUri(FACE_SLEEPING_SVG);

/* Pre-baked Excited "Pop & Fly" Full Fruit Mascot URIs (hands thrown UP + wide eyes + "O" mouth!)
   Used by vfxEngine.ts to render the ACTUAL swelling & flying living fruit character at 120 FPS! */
function makePopFruitSvg(bodySvg: string, gem: GemType): string {
  const { fill, stroke } = FRUIT_ARM_STYLE[gem];
  const faceDy =
    gem === 'diamond' ? 3.7 : gem === 'emerald' ? 2.6 : gem === 'gold' ? 1.7 : gem === 'sapphire' ? 1.6 : 0.6;
  const inner = bodySvg
    .replace(/^<svg[^>]*>/, '')
    .replace(/<\/svg>$/, '');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 72 72" fill="none">
<path d="M11 26 Q3 20 -2 10" stroke="${stroke}" stroke-width="4.6" stroke-linecap="round"/>
<path d="M11 26 Q3 20 -2 10" stroke="${fill}" stroke-width="2.4" stroke-linecap="round"/>
<circle cx="-2.4" cy="8.6" r="4.2" fill="#fff8ee" stroke="${stroke}" stroke-width="1.45"/>
<path d="M37 26 Q45 20 50 10" stroke="${stroke}" stroke-width="4.6" stroke-linecap="round"/>
<path d="M37 26 Q45 20 50 10" stroke="${fill}" stroke-width="2.4" stroke-linecap="round"/>
<circle cx="50.4" cy="8.6" r="4.2" fill="#fff8ee" stroke="${stroke}" stroke-width="1.45"/>
${inner}
<g transform="translate(0 ${faceDy})">
<ellipse cx="13.0" cy="30.0" rx="2.9" ry="1.7" fill="#ff94b4" fill-opacity="0.78"/>
<ellipse cx="35.0" cy="30.0" rx="2.9" ry="1.7" fill="#ff94b4" fill-opacity="0.78"/>
<ellipse cx="18.4" cy="24.6" rx="4.6" ry="5.3" fill="#ffffff" stroke="#240812" stroke-width="1.55"/>
<ellipse cx="29.6" cy="24.6" rx="4.6" ry="5.3" fill="#ffffff" stroke="#240812" stroke-width="1.55"/>
<circle cx="18.6" cy="24.8" r="2.3" fill="#180a10"/>
<circle cx="29.4" cy="24.8" r="2.3" fill="#180a10"/>
<circle cx="17.7" cy="23.4" r="1.0" fill="#ffffff"/>
<circle cx="28.5" cy="23.4" r="1.0" fill="#ffffff"/>
<ellipse cx="24" cy="33.8" rx="3.9" ry="4.4" fill="#4a0912" stroke="#240812" stroke-width="1.4"/>
<ellipse cx="24" cy="35.9" rx="2.2" ry="1.35" fill="#ff7a8e"/>
</g>
</svg>`;
}

export const LIVING_FRUIT_POP_SVG_URI: Record<GemType, string> = {
  ruby: toSvgDataUri(makePopFruitSvg(STRAWBERRY_BODY_SVG, 'ruby')),
  emerald: toSvgDataUri(makePopFruitSvg(PEAR_BODY_SVG, 'emerald')),
  gold: toSvgDataUri(makePopFruitSvg(ORANGE_BODY_SVG, 'gold')),
  diamond: toSvgDataUri(makePopFruitSvg(PINEAPPLE_BODY_SVG, 'diamond')),
  sapphire: toSvgDataUri(makePopFruitSvg(GRAPE_BODY_SVG, 'sapphire')),
};

export interface LivingFruitCharacterProps {
  gem: GemType;
  showSymbolBadge?: boolean;
  phaseDelaySec?: number;
  staticPose?: boolean;
  sleeping?: boolean;
  justAwakened?: boolean;
}

export const LivingFruitCharacter: React.FC<LivingFruitCharacterProps> = React.memo(
  function LivingFruitCharacter({
    gem,
    showSymbolBadge = false,
    phaseDelaySec = 0,
    staticPose = false,
    sleeping = false,
    justAwakened = false,
  }) {
    const stageStyle = {
      '--lf-delay': `${phaseDelaySec.toFixed(2)}s`,
      '--lf-face-y': FRUIT_FACE_OFFSET_Y[gem],
    } as React.CSSProperties;

    return (
      <span
        className={[
          'aurelia-living-fruit',
          `aurelia-living-fruit--${gem}`,
          staticPose ? 'aurelia-living-fruit--static' : '',
          sleeping ? 'aurelia-living-fruit--sleeping' : '',
          justAwakened ? 'aurelia-living-fruit--woke-pop' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={stageStyle}
        role="img"
        aria-label={FRUIT_ARIA_LABELS[gem]}
        data-gem-icon={gem}
        data-sleeping={sleeping ? 'true' : undefined}
      >
        {/* Grounded soft bounce shadow */}
        <span className="lf-shadow" aria-hidden="true" />

        {/* Continuously bouncing, swaying & squishing living mascot rig */}
        <span className="lf-body" aria-hidden="true">
          {/* Waving cartoon hands behind body edges */}
          <img
            src={FRUIT_HAND_LEFT_URI[gem]}
            alt=""
            draggable={false}
            decoding="sync"
            className="lf-layer lf-hand-left"
          />
          <img
            src={FRUIT_HAND_RIGHT_URI[gem]}
            alt=""
            draggable={false}
            decoding="sync"
            className="lf-layer lf-hand-right"
          />

          {/* Plump glossy GPU-cached fruit body */}
          <img
            src={FRUIT_BODY_URI[gem]}
            alt=""
            draggable={false}
            decoding="sync"
            className="lf-layer lf-fruit-body"
          />

          {/* Positioned expressive cartoon face */}
          <span className="lf-face">
            {sleeping ? (
              <img
                src={FACE_SLEEPING_URI}
                alt=""
                draggable={false}
                decoding="sync"
                className="lf-layer lf-sleeping-face"
              />
            ) : (
              <>
                <img
                  src={FACE_BROWS_CHEEKS_URI}
                  alt=""
                  draggable={false}
                  decoding="sync"
                  className="lf-layer lf-brows"
                />
                <span className="lf-eyes">
                  <img
                    src={FACE_EYES_URI}
                    alt=""
                    draggable={false}
                    decoding="sync"
                    className="lf-layer"
                  />
                  <img
                    src={FACE_PUPILS_URI}
                    alt=""
                    draggable={false}
                    decoding="sync"
                    className="lf-layer lf-pupils"
                  />
                </span>
                <img
                  src={FACE_MOUTH_1_URI}
                  alt=""
                  draggable={false}
                  decoding="sync"
                  className="lf-layer lf-face-1"
                />
                <img
                  src={FACE_MOUTH_2_URI}
                  alt=""
                  draggable={false}
                  decoding="sync"
                  className="lf-layer lf-face-2"
                />
                <img
                  src={FACE_MOUTH_3_URI}
                  alt=""
                  draggable={false}
                  decoding="sync"
                  className="lf-layer lf-face-3"
                />
              </>
            )}
          </span>
        </span>

        {showSymbolBadge && (
          <span className="aurelia-gem-icon__badge" aria-hidden="true">
            {GEM_ACCESSIBILITY_SYMBOLS[gem]}
          </span>
        )}
      </span>
    );
  },
);
