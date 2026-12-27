/**
 * Block Boom — 500 Architectural Mosaic Worlds Catalog (15,000 Campaign Levels)
 *
 * Single source of truth for:
 *  - TOTAL_WORLDS (500), LEVELS_PER_WORLD (30), TOTAL_LEVELS (15,000)
 *  - 24 handcrafted 30-brick architectural silhouettes (houses, bridges, castles,
 *    apartments, skyscrapers, lighthouses, windmills, clock towers, villas,
 *    aqueducts, pavilions, train stations, palaces, observatories, twin towers,
 *    caravanserais, alpine chalets, libraries, townhouses, watermills,
 *    botanical glasshouses, and twin-keep citadels)
 *  - 10 harmonious velvety matte biome palettes
 *  - 500 unique bilingual (TR & EN) architectural world entries
 *
 * Worlds 1–4 (Levels 1–120) preserve the exact original Cozy House, Lighthouse,
 * Fortress Castle, and Royal Chateau silhouettes, names, and palettes.
 */

import type { Language } from '../types/game';
import {
  ARCHETYPE_I18N,
  composeLocalizedWorldName,
  SHOWCASE_WORLD_NAMES_I18N,
  WORLD_CATEGORY_LABELS_I18N,
  WORLD_PREFIXES_I18N,
} from './worldLocalization';

export const TOTAL_WORLDS = 500;
export const LEVELS_PER_WORLD = 30;
export const TOTAL_LEVELS = TOTAL_WORLDS * LEVELS_PER_WORLD;

export type WorldCategoryId =
  | 'all'
  | 'houses'
  | 'bridges'
  | 'castles'
  | 'towers'
  | 'landmarks';

export type WorldArchetypeId =
  | 'house'
  | 'lighthouse'
  | 'castle'
  | 'chateau'
  | 'bridge'
  | 'suspension_bridge'
  | 'apartment'
  | 'skyscraper'
  | 'windmill'
  | 'clock_tower'
  | 'villa'
  | 'aqueduct'
  | 'pavilion'
  | 'station'
  | 'palace'
  | 'observatory'
  | 'twin_towers'
  | 'caravanserai'
  | 'chalet'
  | 'library'
  | 'townhouse'
  | 'watermill'
  | 'greenhouse'
  | 'citadel'
  | 'ceramic_atelier';

export type WorldPaletteId =
  | 'classic'
  | 'aegean'
  | 'alpine'
  | 'autumn'
  | 'emerald'
  | 'sandstone'
  | 'twilight'
  | 'blossom'
  | 'copper'
  | 'imperial';

export type BrickMaterial =
  | 'garden'
  | 'stone'
  | 'porch'
  | 'wall'
  | 'door'
  | 'window'
  | 'roof'
  | 'peak'
  | 'ocean'
  | 'cliff'
  | 'stripe_white'
  | 'stripe_red'
  | 'lighthouse_door'
  | 'beam'
  | 'lantern'
  | 'lighthouse_peak'
  | 'castle_stone'
  | 'parapet'
  | 'banner'
  | 'banner_gold'
  | 'marble'
  | 'chateau_door'
  | 'chateau_window'
  | 'chateau_roof'
  | 'chateau_dome'
  | 'chateau_peak'
  | 'bridge_arch'
  | 'bridge_deck'
  | 'cable'
  | 'tower_steel'
  | 'balcony'
  | 'glass'
  | 'timber'
  | 'sail'
  | 'chimney';

export interface BlueprintBrickOffset {
  localIndex: number; // 0..29 (levelId = startLevel + localIndex)
  row: number;
  col: number;
  material: BrickMaterial;
}

export interface MosaicBrickSpec {
  levelId: number;
  row: number;
  col: number;
  material: BrickMaterial;
}

export interface ArchitecturalBlueprint {
  archetype: WorldArchetypeId;
  category: Exclude<WorldCategoryId, 'all'>;
  cols: number;
  rows: number;
  bricks: readonly BlueprintBrickOffset[];
  accentHex: string;
  captionTr: string;
  captionEn: string;
}

export interface AdventureWorldMeta {
  id: number; // 1..500
  key: string;
  archetype: WorldArchetypeId;
  category: Exclude<WorldCategoryId, 'all'>;
  palette: WorldPaletteId;
  nameTr: string;
  nameEn: string;
  names: Readonly<Record<Language, string>>;
  subtitleTr: string;
  subtitleEn: string;
  subtitles: Readonly<Record<Language, string>>;
  captionTr: string;
  captionEn: string;
  captions: Readonly<Record<Language, string>>;
  startLevel: number;
  endLevel: number;
  accentHex: string;
  cols: number;
  rows: number;
}

export interface WorldCategoryMeta {
  id: WorldCategoryId;
  labelTr: string;
  labelEn: string;
}

export const WORLD_CATEGORIES: readonly WorldCategoryMeta[] = [
  { id: 'all', labelTr: 'Tümü', labelEn: 'All' },
  { id: 'houses', labelTr: 'Ev & Villa', labelEn: 'Houses' },
  { id: 'bridges', labelTr: 'Köprü', labelEn: 'Bridges' },
  { id: 'castles', labelTr: 'Kale & Saray', labelEn: 'Castles' },
  { id: 'towers', labelTr: 'Apartman & Kule', labelEn: 'Apartments & Towers' },
  { id: 'landmarks', labelTr: 'Köşk & Yapılar', labelEn: 'Landmarks' },
] as const;

/**
 * Parses a visual ASCII silhouette into 30 bottom-to-top, left-to-right bricks.
 * Bottom row builds first (localIndex 0..), roof/peak builds last (localIndex ..29).
 */
function parseBlueprint(
  archetype: WorldArchetypeId,
  category: Exclude<WorldCategoryId, 'all'>,
  rows: readonly string[],
  legend: Readonly<Record<string, BrickMaterial>>,
  meta: { accentHex: string; captionTr: string; captionEn: string },
): ArchitecturalBlueprint {
  const numRows = rows.length;
  const numCols = rows[0]?.length ?? 0;
  const bricks: BlueprintBrickOffset[] = [];

  for (let r = numRows - 1; r >= 0; r -= 1) {
    const line = rows[r];
    if (line.length !== numCols) {
      throw new Error(
        `Blueprint "${archetype}" row ${r} has length ${line.length}, expected ${numCols}.`,
      );
    }
    for (let c = 0; c < numCols; c += 1) {
      const ch = line[c];
      if (ch === '.') continue;
      const material = legend[ch];
      if (!material) {
        throw new Error(
          `Blueprint "${archetype}" unknown symbol "${ch}" at (${r}, ${c}).`,
        );
      }
      bricks.push({
        localIndex: bricks.length,
        row: r,
        col: c,
        material,
      });
    }
  }

  if (bricks.length !== LEVELS_PER_WORLD) {
    throw new Error(
      `Blueprint "${archetype}" must have exactly ${LEVELS_PER_WORLD} bricks, got ${bricks.length}.`,
    );
  }

  return {
    archetype,
    category,
    cols: numCols,
    rows: numRows,
    bricks,
    accentHex: meta.accentHex,
    captionTr: meta.captionTr,
    captionEn: meta.captionEn,
  };
}

// =========================================================================
// 24 HANDCRAFTED 30-BRICK ARCHITECTURAL BLUEPRINTS
// =========================================================================
const BLUEPRINT_LIST: readonly ArchitecturalBlueprint[] = [
  // 1. Cozy House (6×7) — exact original World 1 silhouette
  parseBlueprint(
    'house',
    'houses',
    [
      '..PP..',
      '.RRRR.',
      'RRRRRR',
      '.WGGW.',
      '.WDDW.',
      '.WDDW.',
      'TSOOST',
    ],
    {
      P: 'peak',
      R: 'roof',
      W: 'wall',
      G: 'window',
      D: 'door',
      T: 'garden',
      S: 'stone',
      O: 'porch',
    },
    {
      accentHex: '#f2c96b',
      captionTr: 'Evi tamamla ve kupayı kazan',
      captionEn: 'Build the house and win the trophy',
    },
  ),

  // 2. Lighthouse (6×8) — exact original World 2 silhouette
  parseBlueprint(
    'lighthouse',
    'towers',
    [
      '..PP..',
      '.BLLB.',
      '..RR..',
      '..II..',
      '.RRRR.',
      '.IDDI.',
      'TCCCCT',
      'OOOOOO',
    ],
    {
      P: 'lighthouse_peak',
      B: 'beam',
      L: 'lantern',
      R: 'stripe_red',
      I: 'stripe_white',
      D: 'lighthouse_door',
      T: 'garden',
      C: 'cliff',
      O: 'ocean',
    },
    {
      accentHex: '#7dd4db',
      captionTr: 'Deniz fenerini tamamla ve kupayı kazan',
      captionEn: 'Build the lighthouse and win the trophy',
    },
  ),

  // 3. Fortress Castle (7×6) — exact original World 3 silhouette
  parseBlueprint(
    'castle',
    'castles',
    [
      'B..G..B',
      'SS.S.SS',
      'PPPPPPP',
      '.SSWSS.',
      '.SSDSS.',
      '.SSDSS.',
    ],
    {
      B: 'banner',
      G: 'banner_gold',
      S: 'castle_stone',
      P: 'parapet',
      W: 'window',
      D: 'door',
    },
    {
      accentHex: '#8ec4f5',
      captionTr: 'Kaleyi tamamla ve kupayı kazan',
      captionEn: 'Build the castle and win the trophy',
    },
  ),

  // 4. Royal Chateau (7×6) — exact original World 4 silhouette
  parseBlueprint(
    'chateau',
    'castles',
    [
      '...P...',
      '..DDD..',
      'R.RRR.R',
      'MWMWMWM',
      'MMMKMMM',
      'TMMOMMT',
    ],
    {
      P: 'chateau_peak',
      D: 'chateau_dome',
      R: 'chateau_roof',
      M: 'marble',
      W: 'chateau_window',
      K: 'chateau_door',
      T: 'garden',
      O: 'porch',
    },
    {
      accentHex: '#d9a4e8',
      captionTr: 'Şatoyu tamamla ve kupayı kazan',
      captionEn: 'Build the chateau and win the trophy',
    },
  ),

  // 5. Stone Arch Bridge (7×6) — Twin open stone arches over sparkling river
  parseBlueprint(
    'bridge',
    'bridges',
    [
      'L..L..L',
      'P.PPP.P',
      'DDDDDDD',
      'AA.A.AA',
      'S..S..S',
      'OOOOOOO',
    ],
    {
      L: 'lantern',
      P: 'parapet',
      D: 'bridge_deck',
      A: 'bridge_arch',
      S: 'castle_stone',
      O: 'ocean',
    },
    {
      accentHex: '#6fc3df',
      captionTr: 'Köprüyü tamamla ve kupayı kazan',
      captionEn: 'Build the bridge and win the trophy',
    },
  ),

  // 6. Suspension Bridge (7×7) — Twin towering pylons & sweeping cables over strait
  parseBlueprint(
    'suspension_bridge',
    'bridges',
    [
      '.P...P.',
      '.R...R.',
      'CRC.CRC',
      'DDDDDDD',
      'AR...RA',
      '.S...S.',
      'OOOOOOO',
    ],
    {
      P: 'peak',
      R: 'stripe_red',
      C: 'cable',
      D: 'bridge_deck',
      A: 'bridge_arch',
      S: 'castle_stone',
      O: 'ocean',
    },
    {
      accentHex: '#f0866b',
      captionTr: 'Asma köprüyü tamamla ve kupayı kazan',
      captionEn: 'Build the suspension bridge and win the trophy',
    },
  ),

  // 7. Apartment Block (6×7) — Multi-story apartment with balconies & penthouse
  parseBlueprint(
    'apartment',
    'towers',
    [
      '..PP..',
      '.WGGW.',
      '.GWWG.',
      'BWGGWB',
      '.GWWG.',
      '.WDDW.',
      'TSDDST',
    ],
    {
      P: 'peak',
      W: 'wall',
      G: 'window',
      B: 'balcony',
      D: 'door',
      T: 'garden',
      S: 'stone',
    },
    {
      accentHex: '#e8b36b',
      captionTr: 'Apartmanı tamamla ve kupayı kazan',
      captionEn: 'Build the apartments and win the trophy',
    },
  ),

  // 8. Skyscraper Tower (6×8) — Stepped modern glass-and-steel skyscraper
  parseBlueprint(
    'skyscraper',
    'towers',
    [
      '..PP..',
      '..GG..',
      '..TT..',
      '.TGGT.',
      '.GTTG.',
      '.TGGT.',
      'TGDDGT',
      'SSDDSS',
    ],
    {
      P: 'peak',
      G: 'glass',
      T: 'tower_steel',
      D: 'lighthouse_door',
      S: 'parapet',
    },
    {
      accentHex: '#7bb5f0',
      captionTr: 'Gökdeleni tamamla ve kupayı kazan',
      captionEn: 'Build the skyscraper and win the trophy',
    },
  ),

  // 9. Windmill (7×7) — Traditional windmill with diagonal golden X-sails
  parseBlueprint(
    'windmill',
    'landmarks',
    [
      'L.....L',
      '.L.P.L.',
      '..LHL..',
      '.LWWWL.',
      'L.WGW.L',
      '.WWDWW.',
      'TTSOSTT',
    ],
    {
      L: 'sail',
      P: 'roof',
      H: 'peak',
      W: 'stripe_white',
      G: 'window',
      D: 'door',
      T: 'garden',
      S: 'stone',
      O: 'porch',
    },
    {
      accentHex: '#e6c160',
      captionTr: 'Yel değirmenini tamamla ve kupayı kazan',
      captionEn: 'Build the windmill and win the trophy',
    },
  ),

  // 10. Clock Tower (6×8) — Classic civic clock tower with glowing dial
  parseBlueprint(
    'clock_tower',
    'towers',
    [
      '..PP..',
      '.RRRR.',
      '.WLLW.',
      '.WGGW.',
      '..WW..',
      '.WWWW.',
      '.WDDW.',
      'TSSSST',
    ],
    {
      P: 'peak',
      R: 'chateau_dome',
      W: 'marble',
      L: 'lantern',
      G: 'window',
      D: 'door',
      T: 'garden',
      S: 'parapet',
    },
    {
      accentHex: '#edd07b',
      captionTr: 'Saat kulesini tamamla ve kupayı kazan',
      captionEn: 'Build the clock tower and win the trophy',
    },
  ),

  // 11. Garden Villa (7×6) — Wide terracotta-roofed courtyard villa
  parseBlueprint(
    'villa',
    'houses',
    [
      '...P...',
      '.RRRRR.',
      'RRRRRRR',
      '.WGWGW.',
      '.WWDWW.',
      'TSSOSST',
    ],
    {
      P: 'peak',
      R: 'roof',
      W: 'wall',
      G: 'window',
      D: 'door',
      T: 'garden',
      S: 'stone',
      O: 'porch',
    },
    {
      accentHex: '#eb9b6c',
      captionTr: 'Villayı tamamla ve kupayı kazan',
      captionEn: 'Build the villa and win the trophy',
    },
  ),

  // 12. Grand Aqueduct (7×6) — Two-tier 3-arch monumental stone aqueduct
  parseBlueprint(
    'aqueduct',
    'bridges',
    [
      'OOOOOOO',
      'A.A.A.A',
      'AAAAAAA',
      'S.S.S.S',
      'S.S.S.S',
      'P.P.P.P',
    ],
    {
      O: 'ocean',
      A: 'bridge_arch',
      S: 'castle_stone',
      P: 'parapet',
    },
    {
      accentHex: '#7cc7d9',
      captionTr: 'Su kemerini tamamla ve kupayı kazan',
      captionEn: 'Build the aqueduct and win the trophy',
    },
  ),

  // 13. Garden Pavilion (7×6) — Two-tiered flared-eave lakeside pavilion
  parseBlueprint(
    'pavilion',
    'landmarks',
    [
      '..PPP..',
      '.RRRRR.',
      '..WGW..',
      'RRRRRRR',
      '.WGDGW.',
      'TSSOSST',
    ],
    {
      P: 'peak',
      R: 'roof',
      W: 'marble',
      G: 'window',
      D: 'door',
      T: 'garden',
      S: 'stone',
      O: 'porch',
    },
    {
      accentHex: '#e68c9a',
      captionTr: 'Köşkü tamamla ve kupayı kazan',
      captionEn: 'Build the pavilion and win the trophy',
    },
  ),

  // 14. Heritage Train Station (7×6) — Clock gable & twin arched platforms
  parseBlueprint(
    'station',
    'landmarks',
    [
      '...L...',
      '..RRR..',
      'RRRRRRR',
      'WGWGWGW',
      'WW.D.WW',
      'SSSOSSS',
    ],
    {
      L: 'lantern',
      R: 'roof',
      W: 'wall',
      G: 'glass',
      D: 'door',
      S: 'bridge_deck',
      O: 'porch',
    },
    {
      accentHex: '#d98f64',
      captionTr: 'Tren garını tamamla ve kupayı kazan',
      captionEn: 'Build the station and win the trophy',
    },
  ),

  // 15. Grand Palace (7×6) — Three-domed imperial marble palace
  parseBlueprint(
    'palace',
    'castles',
    [
      '...P...',
      '.K.K.K.',
      'RRRRRRR',
      'MGMGMGM',
      'MMMDMMM',
      '.SSOSS.',
    ],
    {
      P: 'chateau_peak',
      K: 'chateau_dome',
      R: 'chateau_roof',
      M: 'marble',
      G: 'chateau_window',
      D: 'chateau_door',
      S: 'parapet',
      O: 'porch',
    },
    {
      accentHex: '#c8a2eb',
      captionTr: 'Sarayı tamamla ve kupayı kazan',
      captionEn: 'Build the palace and win the trophy',
    },
  ),

  // 16. Star Observatory (6×7) — Domed hilltop astronomy observatory
  parseBlueprint(
    'observatory',
    'landmarks',
    [
      '..KK..',
      '.KLKK.',
      '.KKLK.',
      '.MMMM.',
      '.MGGM.',
      'MMDDMM',
      'TSSSST',
    ],
    {
      K: 'chateau_dome',
      L: 'lantern',
      M: 'marble',
      G: 'glass',
      D: 'lighthouse_door',
      T: 'garden',
      S: 'stone',
    },
    {
      accentHex: '#84b7f0',
      captionTr: 'Rasathaneyi tamamla ve kupayı kazan',
      captionEn: 'Build the observatory and win the trophy',
    },
  ),

  // 17. Twin Skybridge Towers (7×7) — Connected modern skyscrapers
  parseBlueprint(
    'twin_towers',
    'towers',
    [
      '.P...P.',
      '.T...T.',
      'TG...GT',
      'TGBBBGT',
      'TG...GT',
      'TG...GT',
      'SSSTSSS',
    ],
    {
      P: 'peak',
      T: 'tower_steel',
      G: 'glass',
      B: 'bridge_deck',
      S: 'parapet',
    },
    {
      accentHex: '#7fc9de',
      captionTr: 'İkiz kuleleri tamamla ve kupayı kazan',
      captionEn: 'Build the twin towers and win the trophy',
    },
  ),

  // 18. Silk Road Caravanserai (7×6) — Fortified courtyard inn with stone portal
  parseBlueprint(
    'caravanserai',
    'castles',
    [
      'B..P..B',
      'S..A..S',
      'SSSSSSS',
      'SGSDSGS',
      'SS.D.SS',
      '.SSOSS.',
    ],
    {
      B: 'banner_gold',
      P: 'peak',
      A: 'bridge_arch',
      S: 'bridge_arch',
      G: 'window',
      D: 'door',
      O: 'porch',
    },
    {
      accentHex: '#e3b268',
      captionTr: 'Kervansarayı tamamla ve kupayı kazan',
      captionEn: 'Build the caravanserai and win the trophy',
    },
  ),

  // 19. Alpine Chalet (7×6) — Steep gable mountain lodge with cozy chimney
  parseBlueprint(
    'chalet',
    'houses',
    [
      '...P.C.',
      '..RRRC.',
      '.RRRRR.',
      'RRWGWRR',
      '.WGDGW.',
      'TTSOSTT',
    ],
    {
      P: 'peak',
      C: 'chimney',
      R: 'roof',
      W: 'timber',
      G: 'lantern',
      D: 'door',
      T: 'garden',
      S: 'stone',
      O: 'porch',
    },
    {
      accentHex: '#84cca3',
      captionTr: 'Dağ evini tamamla ve kupayı kazan',
      captionEn: 'Build the chalet and win the trophy',
    },
  ),

  // 20. Grand Library (7×6) — Columned civic library with classical pediment
  parseBlueprint(
    'library',
    'landmarks',
    [
      '...P...',
      '.RRRRR.',
      'SSSSSSS',
      'M.MGM.M',
      'M.MDM.M',
      'SSSOSSS',
    ],
    {
      P: 'peak',
      R: 'roof',
      S: 'parapet',
      M: 'marble',
      G: 'window',
      D: 'door',
      O: 'porch',
    },
    {
      accentHex: '#d8b780',
      captionTr: 'Kütüphaneyi tamamla ve kupayı kazan',
      captionEn: 'Build the library and win the trophy',
    },
  ),

  // 21. Row Townhouse (6×6) — Twin-gabled historic city townhouses
  parseBlueprint(
    'townhouse',
    'houses',
    [
      '.P..P.',
      'RRRRRR',
      'WGWWGW',
      'WWGGWW',
      '.WDDW.',
      'TSDDST',
    ],
    {
      P: 'chimney',
      R: 'roof',
      W: 'wall',
      G: 'window',
      D: 'door',
      T: 'garden',
      S: 'stone',
    },
    {
      accentHex: '#e6a083',
      captionTr: 'Şehir konağını tamamla ve kupayı kazan',
      captionEn: 'Build the townhouse and win the trophy',
    },
  ),

  // 22. Riverside Watermill (7×6) — Timber mill cottage with side waterwheel
  parseBlueprint(
    'watermill',
    'landmarks',
    [
      '..RR...',
      '.RRRR..',
      'RRWGWR.',
      '.WGWWLL',
      '.WDW.LL',
      'TSOSOOO',
    ],
    {
      R: 'roof',
      W: 'timber',
      G: 'window',
      D: 'door',
      L: 'sail',
      T: 'garden',
      S: 'stone',
      O: 'ocean',
    },
    {
      accentHex: '#7ac7b4',
      captionTr: 'Su değirmenini tamamla ve kupayı kazan',
      captionEn: 'Build the watermill and win the trophy',
    },
  ),

  // 23. Botanical Glasshouse (7×6) — Arched Victorian conservatory with palms
  parseBlueprint(
    'greenhouse',
    'landmarks',
    [
      '...P...',
      '..GGG..',
      '.GGGGG.',
      'GGTGTGG',
      'GTGDGTG',
      'SSSOSSS',
    ],
    {
      P: 'peak',
      G: 'glass',
      T: 'garden',
      D: 'door',
      S: 'marble',
      O: 'porch',
    },
    {
      accentHex: '#6dd49b',
      captionTr: 'Cam serayı tamamla ve kupayı kazan',
      captionEn: 'Build the glasshouse and win the trophy',
    },
  ),

  // 24. Twin-Keep Citadel (7×6) — Mountain stronghold with twin high towers
  parseBlueprint(
    'citadel',
    'castles',
    [
      'B.....B',
      'SS...SS',
      'SGSSSGS',
      '.SSGSS.',
      '.SSDSS.',
      'CSSDSSC',
    ],
    {
      B: 'banner',
      S: 'castle_stone',
      G: 'lantern',
      D: 'door',
      C: 'cliff',
    },
    {
      accentHex: '#9ba8cc',
      captionTr: 'Hisarı tamamla ve kupayı kazan',
      captionEn: 'Build the citadel and win the trophy',
    },
  ),

  // 25. Wood & Ceramic Acoustic Atelier (7×6) — Enhancement 7.2 signature craft structure
  parseBlueprint(
    'ceramic_atelier',
    'landmarks',
    [
      '...K...',
      '..RCR..',
      '.RTRTR.',
      'TGWWWGT',
      'TWGDGWT',
      'SPPDPPS',
    ],
    {
      K: 'peak',
      R: 'roof',
      C: 'chimney',
      T: 'timber',
      W: 'wall',
      G: 'window',
      D: 'door',
      S: 'stone',
      P: 'porch',
    },
    {
      accentHex: '#d49a6a',
      captionTr: 'Ahşap ve seramik atölyesini tuğla tuğla inşa et',
      captionEn: 'Craft the wood & ceramic atelier brick by brick',
    },
  ),
];

export const ARCHITECTURAL_BLUEPRINTS: Readonly<
  Record<WorldArchetypeId, ArchitecturalBlueprint>
> = Object.fromEntries(
  BLUEPRINT_LIST.map((bp) => [bp.archetype, bp]),
) as Readonly<Record<WorldArchetypeId, ArchitecturalBlueprint>>;

export const ALL_ARCHETYPES: readonly WorldArchetypeId[] = BLUEPRINT_LIST.map(
  (bp) => bp.archetype,
);

export const ALL_PALETTES: readonly WorldPaletteId[] = [
  'classic',
  'aegean',
  'alpine',
  'autumn',
  'emerald',
  'sandstone',
  'twilight',
  'blossom',
  'copper',
  'imperial',
] as const;

// =========================================================================
// 500 UNIQUE BILINGUAL ARCHITECTURAL WORLD TITLES (TR & EN)
// =========================================================================

// 30 natural, poetic, 100% family-friendly geographic/material/botanical prefixes
const WORLD_PREFIXES: readonly [string, string][] = [
  ['Güneş', 'Sunlit'],
  ['Zümrüt', 'Emerald'],
  ['Sahil', 'Coastal'],
  ['Altın', 'Golden'],
  ['Sedef', 'Pearl'],
  ['Yıldız', 'Starlit'],
  ['Bahar', 'Spring'],
  ['Mercan', 'Coral'],
  ['Gök', 'Skyline'],
  ['Buzul', 'Glacier'],
  ['Lale', 'Tulip'],
  ['Çınar', 'Sycamore'],
  ['Pınar', 'Springwater'],
  ['Defne', 'Laurel'],
  ['Ege', 'Aegean'],
  ['Akdeniz', 'Azure Sea'],
  ['Anadolu', 'Anatolian'],
  ['Kuzey', 'Northern'],
  ['Doğu', 'Eastern'],
  ['Batı', 'Western'],
  ['Söğüt', 'Willow'],
  ['Ihlamur', 'Linden'],
  ['Kehribar', 'Amber'],
  ['Safir', 'Sapphire'],
  ['Yakut', 'Crimson'],
  ['Zeytin', 'Olive'],
  ['Manolya', 'Magnolia'],
  ['Yasemin', 'Jasmine'],
  ['Karanfil', 'Carnation'],
  ['Gül', 'Rose'],
];

// Each archetype has 2 natural noun variants + curated signature subtitles
interface ArchetypeNamingSpec {
  primaryTr: string;
  primaryEn: string;
  altTr: string;
  altEn: string;
  subtitleTr: string;
  subtitleEn: string;
}

const ARCHETYPE_NAMING: Readonly<Record<WorldArchetypeId, ArchetypeNamingSpec>> = {
  house: {
    primaryTr: 'Evi',
    primaryEn: 'Cottage',
    altTr: 'Bahçe Evi',
    altEn: 'Garden House',
    subtitleTr: 'Sıcak bahçe ve huzurlu çatı',
    subtitleEn: 'Warm garden cottage & cozy roof',
  },
  lighthouse: {
    primaryTr: 'Deniz Feneri',
    primaryEn: 'Lighthouse',
    altTr: 'Kıyı Feneri',
    altEn: 'Harbor Beacon',
    subtitleTr: 'Kıyı kulesi ve okyanus ışığı',
    subtitleEn: 'Coastal tower & ocean starlight',
  },
  castle: {
    primaryTr: 'Kalesi',
    primaryEn: 'Castle',
    altTr: 'Burç Kalesi',
    altEn: 'Stone Fortress',
    subtitleTr: 'Taş surlar ve görkemli burçlar',
    subtitleEn: 'Stone ramparts & royal bastions',
  },
  chateau: {
    primaryTr: 'Şatosu',
    primaryEn: 'Chateau',
    altTr: 'Kraliyet Şatosu',
    altEn: 'Grand Chateau',
    subtitleTr: 'Kristal salonlar ve zarif kubbe',
    subtitleEn: 'Crystal halls & sovereign dome',
  },
  bridge: {
    primaryTr: 'Taş Köprüsü',
    primaryEn: 'Arch Bridge',
    altTr: 'Kemer Köprüsü',
    altEn: 'River Bridge',
    subtitleTr: 'İki yakayı birleştiren taş kemerler',
    subtitleEn: 'Twin stone arches over sunlit waters',
  },
  suspension_bridge: {
    primaryTr: 'Asma Köprüsü',
    primaryEn: 'Suspension Bridge',
    altTr: 'Boğaz Köprüsü',
    altEn: 'Strait Bridge',
    subtitleTr: 'İki kuleli görkemli halat geçidi',
    subtitleEn: 'Twin-pylon cables spanning the strait',
  },
  apartment: {
    primaryTr: 'Apartmanı',
    primaryEn: 'Apartments',
    altTr: 'Teras Apartmanı',
    altEn: 'Terrace Flats',
    subtitleTr: 'Işıklı pencereler ve balkonlu katlar',
    subtitleEn: 'Sunlit windows & balcony terraces',
  },
  skyscraper: {
    primaryTr: 'Gökdeleni',
    primaryEn: 'Skyscraper',
    altTr: 'Cam Kulesi',
    altEn: 'Skyline Tower',
    subtitleTr: 'Bulutlara uzanan modern cam kule',
    subtitleEn: 'Soaring glass tower above the clouds',
  },
  windmill: {
    primaryTr: 'Yel Değirmeni',
    primaryEn: 'Windmill',
    altTr: 'Rüzgâr Değirmeni',
    altEn: 'Breeze Mill',
    subtitleTr: 'Dönen kanatlar ve bereketli rüzgâr',
    subtitleEn: 'Turning sails & meadow breeze',
  },
  clock_tower: {
    primaryTr: 'Saat Kulesi',
    primaryEn: 'Clock Tower',
    altTr: 'Meydan Kulesi',
    altEn: 'Civic Clocktower',
    subtitleTr: 'Zamanın ritmini tutan tarihi kule',
    subtitleEn: 'Historic timepiece over the plaza',
  },
  villa: {
    primaryTr: 'Villası',
    primaryEn: 'Villa',
    altTr: 'Bahçe Villası',
    altEn: 'Courtyard Villa',
    subtitleTr: 'Geniş teras ve güneşli avlu',
    subtitleEn: 'Sun-drenched veranda & tiled eaves',
  },
  aqueduct: {
    primaryTr: 'Su Kemeri',
    primaryEn: 'Aqueduct',
    altTr: 'Taş Su Kemeri',
    altEn: 'Stone Aqueduct',
    subtitleTr: 'Berrak suları taşıyan çift katlı kemer',
    subtitleEn: 'Two-tier arches carrying fresh springs',
  },
  pavilion: {
    primaryTr: 'Köşkü',
    primaryEn: 'Pavilion',
    altTr: 'Bahçe Köşkü',
    altEn: 'Garden Pavilion',
    subtitleTr: 'Çift saçaklı zarif seyir köşkü',
    subtitleEn: 'Graceful double-eaved garden pavilion',
  },
  station: {
    primaryTr: 'Tren Garı',
    primaryEn: 'Train Station',
    altTr: 'Tren İstasyonu',
    altEn: 'Rail Terminal',
    subtitleTr: 'Saatli kemer ve nostaljik peronlar',
    subtitleEn: 'Clock gable & grand arched platforms',
  },
  palace: {
    primaryTr: 'Sarayı',
    primaryEn: 'Palace',
    altTr: 'Mermer Sarayı',
    altEn: 'Marble Palace',
    subtitleTr: 'Üç kubbeli görkemli mermer saray',
    subtitleEn: 'Three-domed marble courtyard palace',
  },
  observatory: {
    primaryTr: 'Rasathanesi',
    primaryEn: 'Observatory',
    altTr: 'Yıldız Rasathanesi',
    altEn: 'Star Dome',
    subtitleTr: 'Yıldızlara açılan kubbeli gözlemevi',
    subtitleEn: 'Domed hilltop window to the stars',
  },
  twin_towers: {
    primaryTr: 'İkiz Kuleleri',
    primaryEn: 'Twin Towers',
    altTr: 'Gök Köprü Kuleleri',
    altEn: 'Skybridge Towers',
    subtitleTr: 'Gökyüzü köprüsüyle birleşen kuleler',
    subtitleEn: 'Twin spires linked by a skybridge',
  },
  caravanserai: {
    primaryTr: 'Kervansarayı',
    primaryEn: 'Caravanserai',
    altTr: 'Taş Hanı',
    altEn: 'Silk Road Inn',
    subtitleTr: 'İpek Yolu’nun huzurlu taş konağı',
    subtitleEn: 'Stone courtyard oasis of the Silk Road',
  },
  chalet: {
    primaryTr: 'Dağ Evi',
    primaryEn: 'Alpine Chalet',
    altTr: 'Yayla Evi',
    altEn: 'Mountain Lodge',
    subtitleTr: 'Çam ormanı ve sıcak bacalı çatı',
    subtitleEn: 'Pine ridges & warm hearth chimney',
  },
  library: {
    primaryTr: 'Kütüphanesi',
    primaryEn: 'Grand Library',
    altTr: 'Kitap Konağı',
    altEn: 'Hall of Books',
    subtitleTr: 'Sütunlu cephe ve bilgi hazinesi',
    subtitleEn: 'Columned facade & timeless scrolls',
  },
  townhouse: {
    primaryTr: 'Şehir Konağı',
    primaryEn: 'Townhouse',
    altTr: 'İkiz Konağı',
    altEn: 'Row Houses',
    subtitleTr: 'Çift çatılı samimi mahalle konakları',
    subtitleEn: 'Twin-gabled neighborhood residences',
  },
  watermill: {
    primaryTr: 'Su Değirmeni',
    primaryEn: 'Watermill',
    altTr: 'Dere Değirmeni',
    altEn: 'Stream Mill',
    subtitleTr: 'Dönen su çarkı ve berrak dere',
    subtitleEn: 'Turning millwheel beside cool waters',
  },
  greenhouse: {
    primaryTr: 'Cam Serası',
    primaryEn: 'Glasshouse',
    altTr: 'Botanik Serası',
    altEn: 'Conservatory',
    subtitleTr: 'Işıl ışıl cam kubbe ve yeşil bahçe',
    subtitleEn: 'Sunlit glass dome & lush palms',
  },
  citadel: {
    primaryTr: 'Hisarı',
    primaryEn: 'Citadel',
    altTr: 'Zirve Hisarı',
    altEn: 'Stronghold',
    subtitleTr: 'İkiz kuleli sarsılmaz kaya hisarı',
    subtitleEn: 'Twin-keep fortress crowning the ridge',
  },
  ceramic_atelier: {
    primaryTr: 'Seramik Atölyesi',
    primaryEn: 'Ceramic Atelier',
    altTr: 'Ahşap Konağı',
    altEn: 'Woodcraft Atelier',
    subtitleTr: 'Oyma ahşap, sırlı seramik ve huzurlu avlu',
    subtitleEn: 'Carved wood, glazed ceramic & quiet court',
  },
};

// First 24 showcase worlds: Worlds 1–4 exact original landmarks, Worlds 5–24 showcase all 20 new structures!
interface ShowcaseWorldOverride {
  archetype: WorldArchetypeId;
  palette: WorldPaletteId;
  key: string;
  nameTr: string;
  nameEn: string;
  subtitleTr: string;
  subtitleEn: string;
}

const SHOWCASE_WORLDS_24: readonly ShowcaseWorldOverride[] = [
  // Worlds 1–4: 100% preserved original landmarks
  {
    archetype: 'house',
    palette: 'classic',
    key: 'cozy_house',
    nameTr: 'Şirin Ev',
    nameEn: 'Cozy House',
    subtitleTr: 'Sıcak bahçe ve altın çatı',
    subtitleEn: 'Warm garden cottage & golden roof',
  },
  {
    archetype: 'lighthouse',
    palette: 'classic',
    key: 'lighthouse',
    nameTr: 'Deniz Feneri',
    nameEn: 'Lighthouse',
    subtitleTr: 'Kıyı kulesi ve okyanus ışığı',
    subtitleEn: 'Coastal beacon & ocean starlight',
  },
  {
    archetype: 'castle',
    palette: 'classic',
    key: 'fortress_castle',
    nameTr: 'Kale',
    nameEn: 'Fortress Castle',
    subtitleTr: 'Taş surlar ve görkemli burçlar',
    subtitleEn: 'Stone ramparts & royal bastions',
  },
  {
    archetype: 'chateau',
    palette: 'classic',
    key: 'royal_chateau',
    nameTr: 'Kraliyet Şatosu',
    nameEn: 'Royal Chateau',
    subtitleTr: 'Kristal salonlar ve imparatorluk tacı',
    subtitleEn: 'Crystal halls & sovereign crown',
  },
  // Worlds 5–24: Immediate showcase of Bridges, Apartments, Skyscrapers, Castles, Villas, Towers & Landmarks!
  {
    archetype: 'bridge',
    palette: 'sandstone',
    key: 'stone_arch_bridge',
    nameTr: 'Taş Köprü',
    nameEn: 'Stone Arch Bridge',
    subtitleTr: 'İki yakayı birleştiren taş kemerler',
    subtitleEn: 'Twin stone arches over sunlit waters',
  },
  {
    archetype: 'apartment',
    palette: 'autumn',
    key: 'sunlit_apartments',
    nameTr: 'Güneş Apartmanı',
    nameEn: 'Sunlit Apartments',
    subtitleTr: 'Balkonlu katlar ve sıcak mahalle',
    subtitleEn: 'Balcony tiers & warm neighborhood glow',
  },
  {
    archetype: 'ceramic_atelier',
    palette: 'copper',
    key: 'wood_ceramic_atelier',
    nameTr: 'Ahşap & Seramik Atölyesi',
    nameEn: 'Wood & Ceramic Atelier',
    subtitleTr: 'Oyma gül ağacı, sırlı seramik ve akustik avlu',
    subtitleEn: 'Carved rosewood, glazed ceramic & acoustic court',
  },
  {
    archetype: 'windmill',
    palette: 'emerald',
    key: 'tulip_windmill',
    nameTr: 'Lale Yel Değirmeni',
    nameEn: 'Tulip Windmill',
    subtitleTr: 'Çayır rüzgârı ve dönen kanatlar',
    subtitleEn: 'Meadow breeze & turning golden sails',
  },
  {
    archetype: 'clock_tower',
    palette: 'copper',
    key: 'grand_clock_tower',
    nameTr: 'Meydan Saat Kulesi',
    nameEn: 'Grand Clock Tower',
    subtitleTr: 'Şehrin kalbindeki tarihi kule',
    subtitleEn: 'Historic timepiece at the city square',
  },
  {
    archetype: 'villa',
    palette: 'aegean',
    key: 'aegean_villa',
    nameTr: 'Ege Bahçe Villası',
    nameEn: 'Aegean Garden Villa',
    subtitleTr: 'Bembeyaz duvarlar ve zeytin gölgesi',
    subtitleEn: 'Whitewashed terraces & olive shade',
  },
  {
    archetype: 'suspension_bridge',
    palette: 'twilight',
    key: 'bosphorus_bridge',
    nameTr: 'Boğaz Asma Köprüsü',
    nameEn: 'Strait Suspension Bridge',
    subtitleTr: 'İki kıtayı bağlayan halat kuleler',
    subtitleEn: 'Twin-pylon cables spanning the strait',
  },
  {
    archetype: 'palace',
    palette: 'imperial',
    key: 'emerald_palace',
    nameTr: 'Zümrüt Saray',
    nameEn: 'Emerald Palace',
    subtitleTr: 'Üç kubbeli görkemli mermer saray',
    subtitleEn: 'Three-domed marble courtyard palace',
  },
  {
    archetype: 'skyscraper',
    palette: 'alpine',
    key: 'cloudline_skyscraper',
    nameTr: 'Bulut Gökdeleni',
    nameEn: 'Cloudline Skyscraper',
    subtitleTr: 'Bulutları delen modern cam kule',
    subtitleEn: 'Modern glass spire above the clouds',
  },
  {
    archetype: 'station',
    palette: 'copper',
    key: 'heritage_station',
    nameTr: 'Tarihi Tren Garı',
    nameEn: 'Heritage Rail Station',
    subtitleTr: 'Saatli kemer ve nostaljik peronlar',
    subtitleEn: 'Clock gable & vintage arched platforms',
  },
  {
    archetype: 'aqueduct',
    palette: 'sandstone',
    key: 'grand_aqueduct',
    nameTr: 'Bozdoğan Su Kemeri',
    nameEn: 'Grand Stone Aqueduct',
    subtitleTr: 'Berrak suları taşıyan taş kemerler',
    subtitleEn: 'Monumental two-tier stone water arches',
  },
  {
    archetype: 'pavilion',
    palette: 'blossom',
    key: 'waterfront_pavilion',
    nameTr: 'Boğaz Köşkü',
    nameEn: 'Waterfront Pavilion',
    subtitleTr: 'Çiçekli bahçe ve çift saçaklı köşk',
    subtitleEn: 'Blossom garden & double-eaved pavilion',
  },
  {
    archetype: 'chalet',
    palette: 'alpine',
    key: 'pine_chalet',
    nameTr: 'Çamlı Dağ Evi',
    nameEn: 'Pine Ridge Chalet',
    subtitleTr: 'Karlı doruklar ve sıcak bacalı ev',
    subtitleEn: 'Snowy peaks & cozy timber hearth',
  },
  {
    archetype: 'library',
    palette: 'classic',
    key: 'wisdom_library',
    nameTr: 'Bilgelik Kütüphanesi',
    nameEn: 'Wisdom Library',
    subtitleTr: 'Mermer sütunlar ve kadim kitaplar',
    subtitleEn: 'Marble colonnade & timeless books',
  },
  {
    archetype: 'observatory',
    palette: 'twilight',
    key: 'star_observatory',
    nameTr: 'Yıldız Rasathanesi',
    nameEn: 'Star Observatory',
    subtitleTr: 'Gece göğüne açılan kristal kubbe',
    subtitleEn: 'Hilltop dome gazing at starlight',
  },
  {
    archetype: 'twin_towers',
    palette: 'aegean',
    key: 'horizon_twin_towers',
    nameTr: 'Ufuk İkiz Kuleleri',
    nameEn: 'Horizon Twin Towers',
    subtitleTr: 'Gökyüzü köprüsüyle birleşen kuleler',
    subtitleEn: 'Connected towers with a high skybridge',
  },
  {
    archetype: 'caravanserai',
    palette: 'sandstone',
    key: 'silk_road_caravanserai',
    nameTr: 'İpek Yolu Kervansarayı',
    nameEn: 'Silk Road Caravanserai',
    subtitleTr: 'Tarihi taş kapı ve huzurlu avlu',
    subtitleEn: 'Historic stone portal & sheltered court',
  },
  {
    archetype: 'townhouse',
    palette: 'blossom',
    key: 'painted_townhouses',
    nameTr: 'Renkli Şehir Konakları',
    nameEn: 'Painted Townhouses',
    subtitleTr: 'Çift çatılı neşeli sokak evleri',
    subtitleEn: 'Cheerful twin-gabled street houses',
  },
  {
    archetype: 'watermill',
    palette: 'autumn',
    key: 'riverside_watermill',
    nameTr: 'Dere Su Değirmeni',
    nameEn: 'Riverside Watermill',
    subtitleTr: 'Berrak dere kenarında dönen çark',
    subtitleEn: 'Spinning wheel along a woodland stream',
  },
  {
    archetype: 'greenhouse',
    palette: 'emerald',
    key: 'royal_glasshouse',
    nameTr: 'Kraliyet Cam Serası',
    nameEn: 'Royal Glasshouse',
    subtitleTr: 'Güneşli cam kubbe ve botanik bahçe',
    subtitleEn: 'Sunlit conservatory & botanical palms',
  },
  {
    archetype: 'citadel',
    palette: 'twilight',
    key: 'eagle_citadel',
    nameTr: 'Kartal Hisarı',
    nameEn: 'Eagle Citadel',
    subtitleTr: 'İkiz burçlu yüksek kaya hisarı',
    subtitleEn: 'Twin-keep mountain ridge fortress',
  },
];

// Curated building cadence order for Worlds 26..500: interleaves houses, bridges,
// castles, apartments, towers, ateliers, and landmarks so adjacent structures always contrast!
const ARCHETYPE_CADENCE_24: readonly WorldArchetypeId[] = [
  'house',
  'bridge',
  'apartment',
  'ceramic_atelier',
  'castle',
  'windmill',
  'suspension_bridge',
  'villa',
  'skyscraper',
  'chateau',
  'clock_tower',
  'aqueduct',
  'townhouse',
  'palace',
  'lighthouse',
  'station',
  'chalet',
  'twin_towers',
  'caravanserai',
  'pavilion',
  'library',
  'citadel',
  'greenhouse',
  'observatory',
  'watermill',
];

function buildAllWorlds(): readonly AdventureWorldMeta[] {
  const worlds: AdventureWorldMeta[] = [];
  const archetypeCounts: Record<WorldArchetypeId, number> = Object.fromEntries(
    ALL_ARCHETYPES.map((a) => [a, 0]),
  ) as Record<WorldArchetypeId, number>;
  const usedTr = new Set<string>();
  const usedEn = new Set<string>();
  const usedDe = new Set<string>();
  const usedFr = new Set<string>();
  const usedAr = new Set<string>();

  for (let i = 0; i < TOTAL_WORLDS; i += 1) {
    const id = i + 1;
    const startLevel = i * LEVELS_PER_WORLD + 1;
    const endLevel = startLevel + LEVELS_PER_WORLD - 1;

    if (i < SHOWCASE_WORLDS_24.length) {
      const s = SHOWCASE_WORLDS_24[i];
      const bp = ARCHITECTURAL_BLUEPRINTS[s.archetype];
      const archI18n = ARCHETYPE_I18N[s.archetype];
      const showcaseI18n = SHOWCASE_WORLD_NAMES_I18N[s.key];
      const names: Record<Language, string> = showcaseI18n
        ? { ...showcaseI18n.name }
        : {
            en: s.nameEn,
            de: s.nameEn,
            fr: s.nameEn,
            ar: s.nameEn,
            tr: s.nameTr,
          };
      const subtitles: Record<Language, string> = showcaseI18n
        ? { ...showcaseI18n.subtitle }
        : { ...archI18n.subtitle };
      archetypeCounts[s.archetype] += 1;
      usedTr.add(s.nameTr);
      usedEn.add(s.nameEn);
      usedDe.add(names.de);
      usedFr.add(names.fr);
      usedAr.add(names.ar);
      worlds.push({
        id,
        key: s.key,
        archetype: s.archetype,
        category: bp.category,
        palette: s.palette,
        nameTr: s.nameTr,
        nameEn: s.nameEn,
        names,
        subtitleTr: s.subtitleTr,
        subtitleEn: s.subtitleEn,
        subtitles,
        captionTr: bp.captionTr,
        captionEn: bp.captionEn,
        captions: { ...archI18n.caption },
        startLevel,
        endLevel,
        accentHex: bp.accentHex,
        cols: bp.cols,
        rows: bp.rows,
      });
      continue;
    }

    const offset = i - SHOWCASE_WORLDS_24.length;
    const cycle = Math.floor(offset / ARCHETYPE_CADENCE_24.length);
    const posInCycle = offset % ARCHETYPE_CADENCE_24.length;
    // Rotate starting position per cycle with coprime step 7 so consecutive cycles feel fresh
    // while guaranteeing zero consecutive identical archetypes (including across cycle seams)
    let archIdx = (posInCycle + cycle * 7) % ARCHETYPE_CADENCE_24.length;
    let archetype = ARCHETYPE_CADENCE_24[archIdx];
    const prevWorld = worlds[i - 1];
    if (prevWorld && prevWorld.archetype === archetype) {
      archIdx = (archIdx + 1) % ARCHETYPE_CADENCE_24.length;
      archetype = ARCHETYPE_CADENCE_24[archIdx];
    }

    const bp = ARCHITECTURAL_BLUEPRINTS[archetype];
    const occ = archetypeCounts[archetype]; // 1..21
    archetypeCounts[archetype] = occ + 1;

    // Pick palette coprime to 10 & guaranteed different from previous world
    let palIdx = (i * 3 + cycle * 2 + archIdx) % ALL_PALETTES.length;
    let palette = ALL_PALETTES[palIdx];
    if (prevWorld && prevWorld.palette === palette) {
      palIdx = (palIdx + 1) % ALL_PALETTES.length;
      palette = ALL_PALETTES[palIdx];
    }

    // Build guaranteed-unique natural TR & EN architectural names (no numbers!)
    const naming = ARCHETYPE_NAMING[archetype];
    const useAltNoun = occ % 2 === 0;
    const nounTr = useAltNoun ? naming.altTr : naming.primaryTr;
    const nounEn = useAltNoun ? naming.altEn : naming.primaryEn;

    let prefixIdx = (occ * 5 + archIdx * 3) % WORLD_PREFIXES.length;
    let resolvedPrefixIdx = prefixIdx;
    let resolvedAlt = useAltNoun;
    let nameTr = `${WORLD_PREFIXES[prefixIdx][0]} ${nounTr}`;
    let nameEn = `${WORLD_PREFIXES[prefixIdx][1]} ${nounEn}`;
    let nameDe = composeLocalizedWorldName(WORLD_PREFIXES_I18N[prefixIdx], archetype, useAltNoun, 'de');
    let nameFr = composeLocalizedWorldName(WORLD_PREFIXES_I18N[prefixIdx], archetype, useAltNoun, 'fr');
    let nameAr = composeLocalizedWorldName(WORLD_PREFIXES_I18N[prefixIdx], archetype, useAltNoun, 'ar');

    // Deterministic collision resolver across all 5 languages (30 prefixes × 2 nouns = 60 > ~21 occurrences)
    for (let probe = 0; probe < WORLD_PREFIXES.length * 2; probe += 1) {
      if (
        !usedTr.has(nameTr) &&
        !usedEn.has(nameEn) &&
        !usedDe.has(nameDe) &&
        !usedFr.has(nameFr) &&
        !usedAr.has(nameAr)
      ) {
        break;
      }
      const pIdx = (prefixIdx + probe + 1) % WORLD_PREFIXES.length;
      const alt = probe >= WORLD_PREFIXES.length ? !useAltNoun : useAltNoun;
      resolvedPrefixIdx = pIdx;
      resolvedAlt = alt;
      nameTr = `${WORLD_PREFIXES[pIdx][0]} ${alt ? naming.altTr : naming.primaryTr}`;
      nameEn = `${WORLD_PREFIXES[pIdx][1]} ${alt ? naming.altEn : naming.primaryEn}`;
      nameDe = composeLocalizedWorldName(WORLD_PREFIXES_I18N[pIdx], archetype, alt, 'de');
      nameFr = composeLocalizedWorldName(WORLD_PREFIXES_I18N[pIdx], archetype, alt, 'fr');
      nameAr = composeLocalizedWorldName(WORLD_PREFIXES_I18N[pIdx], archetype, alt, 'ar');
    }

    usedTr.add(nameTr);
    usedEn.add(nameEn);
    usedDe.add(nameDe);
    usedFr.add(nameFr);
    usedAr.add(nameAr);

    const archI18n = ARCHETYPE_I18N[archetype];
    const names: Record<Language, string> = {
      en: nameEn,
      de: nameDe,
      fr: nameFr,
      ar: nameAr,
      tr: nameTr,
    };
    void resolvedPrefixIdx;
    void resolvedAlt;

    worlds.push({
      id,
      key: `${archetype}_${id}`,
      archetype,
      category: bp.category,
      palette,
      nameTr,
      nameEn,
      names,
      subtitleTr: naming.subtitleTr,
      subtitleEn: naming.subtitleEn,
      subtitles: { ...archI18n.subtitle },
      captionTr: bp.captionTr,
      captionEn: bp.captionEn,
      captions: { ...archI18n.caption },
      startLevel,
      endLevel,
      accentHex: bp.accentHex,
      cols: bp.cols,
      rows: bp.rows,
    });
  }

  return worlds;
}

export const ADVENTURE_WORLDS: readonly AdventureWorldMeta[] = buildAllWorlds();

export function getWorldIndexForLevel(levelId: number): number {
  const safe = Number.isFinite(levelId) ? Math.floor(levelId) : 1;
  return Math.min(
    TOTAL_WORLDS - 1,
    Math.max(0, Math.floor((safe - 1) / LEVELS_PER_WORLD)),
  );
}

export function getWorldByIndex(worldIndex: number): AdventureWorldMeta {
  const clamped = Math.min(
    TOTAL_WORLDS - 1,
    Math.max(0, Number.isFinite(worldIndex) ? Math.floor(worldIndex) : 0),
  );
  return ADVENTURE_WORLDS[clamped];
}

export function getWorldForLevel(levelId: number): AdventureWorldMeta {
  return ADVENTURE_WORLDS[getWorldIndexForLevel(levelId)];
}

export function getWorldBricks(world: AdventureWorldMeta): MosaicBrickSpec[] {
  const bp = ARCHITECTURAL_BLUEPRINTS[world.archetype];
  return bp.bricks.map((b) => ({
    levelId: world.startLevel + b.localIndex,
    row: b.row,
    col: b.col,
    material: b.material,
  }));
}

export function getWorldLocalizedName(
  world: AdventureWorldMeta,
  lang: Language
): string {
  return world.names[lang] ?? world.nameEn;
}

export function getWorldLocalizedSubtitle(
  world: AdventureWorldMeta,
  lang: Language
): string {
  return world.subtitles[lang] ?? world.subtitleEn;
}

export function getWorldLocalizedCaption(
  world: AdventureWorldMeta,
  lang: Language
): string {
  return world.captions[lang] ?? world.captionEn;
}

export function getWorldCategoryLabel(
  categoryId: WorldCategoryId,
  lang: Language
): string {
  return WORLD_CATEGORY_LABELS_I18N[categoryId]?.[lang] ?? categoryId;
}
