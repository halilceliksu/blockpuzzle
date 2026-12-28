/**
 * Feature #6 — Completed World Diorama Awakening Catalog (All 500 Architectural Worlds)
 *
 * Maps every architectural blueprint silhouette to a lightweight, GPU-composited
 * living diorama reward that awakens as soon as all 30 bricks (30/30) of a
 * structure are completed:
 *  - `hearth_home`   : cozy rising white chimney smoke + warm glowing golden windows
 *  - `beacon_beam`   : sweeping golden-ivory lighthouse/observatory light beam + lantern halo
 *  - `flowing_water` : shimmering turquoise flowing water ripples beneath arches/decks
 *  - `royal_banners` : twin fluttering crimson-gold pennants on castle/palace turrets + starlight
 *  - `city_lanterns` : warm golden window twinkle + gentle drifting breeze/lantern glints
 */

import type {
  ArchitecturalBlueprint,
  BrickMaterial,
  WorldArchetypeId,
} from './worldCatalog';

export type WorldDioramaType =
  | 'hearth_home'
  | 'beacon_beam'
  | 'flowing_water'
  | 'royal_banners'
  | 'city_lanterns';

export interface DioramaAnchors {
  /** Horizontal anchor (0..100%) for primary top animation (chimney, lantern, peak, left turret). */
  topAnchorXPercent: number;
  /** Vertical anchor (0..100%) for primary top animation. */
  topAnchorYPercent: number;
  /** Horizontal anchor (0..100%) for secondary top accent (right turret banner / second glow). */
  secondaryAnchorXPercent: number;
  /** Vertical anchor (0..100%) for secondary top accent. */
  secondaryAnchorYPercent: number;
  /** Vertical anchor (0..100%) for water ripple band beneath bridges & mills. */
  waterBaseYPercent: number;
}

const ARCHETYPE_DIORAMA_MAP: Readonly<Record<WorldArchetypeId, WorldDioramaType>> = {
  // Warm Hearth Homes: chimney smoke + cozy glowing windows
  house: 'hearth_home',
  villa: 'hearth_home',
  chalet: 'hearth_home',
  townhouse: 'hearth_home',
  ceramic_atelier: 'hearth_home',

  // Rotating Beacon & Sky Towers: sweeping golden beam + glowing crown
  lighthouse: 'beacon_beam',
  observatory: 'beacon_beam',
  clock_tower: 'beacon_beam',

  // Bridges, Aqueducts & Watermills: shimmering flowing water beneath arches
  bridge: 'flowing_water',
  suspension_bridge: 'flowing_water',
  aqueduct: 'flowing_water',
  watermill: 'flowing_water',

  // Castles, Chateaus, Palaces, Citadels & Caravanserais: fluttering pennants + starlight
  castle: 'royal_banners',
  chateau: 'royal_banners',
  palace: 'royal_banners',
  citadel: 'royal_banners',
  caravanserai: 'royal_banners',

  // Apartments, Skyscrapers, Stations, Libraries, Pavilions, Greenhouses & Windmills
  apartment: 'city_lanterns',
  skyscraper: 'city_lanterns',
  twin_towers: 'city_lanterns',
  station: 'city_lanterns',
  library: 'city_lanterns',
  pavilion: 'city_lanterns',
  greenhouse: 'city_lanterns',
  windmill: 'city_lanterns',
};

const LIT_WINDOW_MATERIALS: ReadonlySet<BrickMaterial> = new Set<BrickMaterial>([
  'window',
  'chateau_window',
  'glass',
  'lantern',
  'beam',
  'door',
  'chateau_door',
  'lighthouse_door',
]);

export function getWorldDioramaType(archetype: WorldArchetypeId): WorldDioramaType {
  return ARCHETYPE_DIORAMA_MAP[archetype];
}

export function isDioramaLitWindowMaterial(material: BrickMaterial): boolean {
  return LIT_WINDOW_MATERIALS.has(material);
}

/**
 * Computes normalized (0..100%) anchor coordinates from the blueprint's actual
 * brick layout so smoke rises from the chimney/roof, beacons sweep from the
 * lantern, and banners flutter above the outermost battlements.
 */
export function computeDioramaAnchors(blueprint: ArchitecturalBlueprint): DioramaAnchors {
  const { cols, rows, bricks } = blueprint;
  const safeCols = Math.max(1, cols);
  const safeRows = Math.max(1, rows);

  const toX = (col: number) => Number((((col + 0.5) / safeCols) * 100).toFixed(1));
  const toY = (row: number) => Number((((row + 0.25) / safeRows) * 100).toFixed(1));

  // Locate highest brick row
  let minRow = safeRows - 1;
  for (const b of bricks) {
    if (b.row < minRow) minRow = b.row;
  }
  const topBricks = bricks
    .filter((b) => b.row <= minRow + 1)
    .sort((a, b) => a.row - b.row || a.col - b.col);

  // Preferred primary material anchor (chimney > lantern > beam > peak)
  const chimney = bricks.find((b) => b.material === 'chimney');
  const lantern = bricks.find((b) => b.material === 'lantern' || b.material === 'beam');
  const peak = bricks.find(
    (b) =>
      b.material === 'lighthouse_peak' ||
      b.material === 'chateau_peak' ||
      b.material === 'peak' ||
      b.material === 'banner_gold' ||
      b.material === 'banner',
  );

  const dioramaType = getWorldDioramaType(blueprint.archetype);
  let primaryBrick = topBricks[0] ?? bricks[bricks.length - 1];

  if (dioramaType === 'hearth_home') {
    primaryBrick = chimney ?? topBricks[topBricks.length - 1] ?? primaryBrick;
  } else if (dioramaType === 'beacon_beam') {
    primaryBrick = lantern ?? peak ?? primaryBrick;
  } else if (dioramaType === 'royal_banners') {
    // Leftmost high turret/banner brick
    const highestRowBricks = bricks
      .filter((b) => b.row <= minRow + 1)
      .sort((a, b) => a.col - b.col || a.row - b.row);
    primaryBrick = highestRowBricks[0] ?? primaryBrick;
  } else {
    primaryBrick = peak ?? primaryBrick;
  }

  // Secondary anchor (rightmost high turret/roof brick)
  const rightCandidates = bricks
    .filter((b) => b.row <= minRow + 1)
    .sort((a, b) => b.col - a.col || a.row - b.row);
  const secondaryBrick =
    rightCandidates.find((b) => b.col !== primaryBrick.col) ??
    rightCandidates[0] ??
    primaryBrick;

  return {
    topAnchorXPercent: toX(primaryBrick.col),
    topAnchorYPercent: Math.max(2, toY(primaryBrick.row)),
    secondaryAnchorXPercent: toX(secondaryBrick.col),
    secondaryAnchorYPercent: Math.max(2, toY(secondaryBrick.row)),
    waterBaseYPercent: 93,
  };
}
