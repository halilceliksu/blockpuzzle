import type {
  BlockColor,
  ChapterId,
  GemType,
  LevelConfig,
  LevelDifficulty,
  LevelGoal,
  PresetCellSpec,
  SpecialTileType,
} from '../types/game';

interface PatternCellTemplate {
  color: BlockColor;
  gem?: GemType;
  special?: SpecialTileType;
  iceLayers?: number;
  locked?: boolean;
}

export interface SculptedBoardSpec {
  presetCells: PresetCellSpec[];
  blockedCells: Array<{ row: number; col: number }>;
}

/**
 * ASCII Board Legend (supports 8x8 and 9x9 boards):
 * '.' : empty playable cell
 * '#' : carved architectural stone wall (blockedCell — cannot place blocks, excluded from line clears)
 *
 * Plain luxury blocks:
 * 'a' : amber      'c' : crimson   'e' : emerald   's' : sapphire
 * 'm' : amethyst   'y' : cyan      'r' : rose      'o' : obsidian
 *
 * Embedded jewel blocks:
 * 'G' : amber + gold
 * 'D' : cyan + diamond
 * 'E' : emerald + emerald
 * 'R' : crimson + ruby
 * 'S' : sapphire + sapphire
 *
 * Frosted blocks (iceLayers: 1):
 * 'f' : cyan + frost (plain)
 * '1' : emerald + emerald + frost
 * '2' : amber + gold + frost
 * '3' : crimson + ruby + frost
 * '4' : sapphire + sapphire + frost
 * '5' : cyan + diamond + frost
 *
 * Thick Crystal Ice blocks (iceLayers: 2):
 * 'X' : sapphire + crystal ice (plain)
 * 'I' : sapphire + sapphire + crystal ice
 * 'J' : cyan + diamond + crystal ice
 * 'K' : emerald + emerald + crystal ice
 * 'Q' : crimson + ruby + crystal ice
 * 'W' : amber + gold + crystal ice
 *
 * Golden-Locked Cage blocks (locked: true):
 * 'L' : obsidian + lock (plain)
 * 'B' : crimson + ruby + lock
 * 'V' : amber + gold + lock
 * 'N' : emerald + emerald + lock
 * 'P' : sapphire + sapphire + lock
 * 'Z' : cyan + diamond + lock
 *
 * Gemless Frosted Color blocks (iceLayers: 1, no gem):
 * 'f' : cyan + frost   '6' : crimson + frost   '7' : emerald + frost
 * '8' : amber + frost  '9' : sapphire + frost  '0' : amethyst + frost   'p' : rose + frost
 *
 * Gemless Crystal Ice Color blocks (iceLayers: 2, no gem):
 * 'X' : sapphire + ice2  'A' : amber + ice2     'F' : crimson + ice2
 * 'T' : emerald + ice2   'U' : amethyst + ice2  'Y' : rose + ice2
 *
 * Gemless Locked Color blocks (locked: true, no gem):
 * 'L' : obsidian + lock  'k' : crimson + lock   'g' : emerald + lock
 * 'u' : amethyst + lock  'b' : sapphire + lock  'd' : amber + lock       'w' : rose + lock
 *
 * Special Power-Cells (non-gem strategic tiles):
 * 'M' : amber + multiplier2x (2x score burst on clear)
 * 'H' : crimson + row_blast (blasts entire row on clear)
 * 'C' : sapphire + col_blast (blasts entire column on clear)
 * '*' : amethyst + prism (prismatic bonus burst on clear)
 */
const PATTERN_LEGEND: Record<string, PatternCellTemplate> = {
  // Plain architectural blocks
  a: { color: 'amber' },
  c: { color: 'crimson' },
  e: { color: 'emerald' },
  s: { color: 'sapphire' },
  m: { color: 'amethyst' },
  y: { color: 'cyan' },
  r: { color: 'rose' },
  o: { color: 'obsidian' },

  // Embedded jewels
  G: { color: 'amber', gem: 'gold' },
  D: { color: 'cyan', gem: 'diamond' },
  E: { color: 'emerald', gem: 'emerald' },
  R: { color: 'crimson', gem: 'ruby' },
  S: { color: 'sapphire', gem: 'sapphire' },

  // Frosted (iceLayers: 1)
  f: { color: 'cyan', iceLayers: 1 },
  '1': { color: 'emerald', gem: 'emerald', iceLayers: 1 },
  '2': { color: 'amber', gem: 'gold', iceLayers: 1 },
  '3': { color: 'crimson', gem: 'ruby', iceLayers: 1 },
  '4': { color: 'sapphire', gem: 'sapphire', iceLayers: 1 },
  '5': { color: 'cyan', gem: 'diamond', iceLayers: 1 },
  '6': { color: 'crimson', iceLayers: 1 },
  '7': { color: 'emerald', iceLayers: 1 },
  '8': { color: 'amber', iceLayers: 1 },
  '9': { color: 'sapphire', iceLayers: 1 },
  '0': { color: 'amethyst', iceLayers: 1 },
  p: { color: 'rose', iceLayers: 1 },

  // Thick crystal ice (iceLayers: 2)
  X: { color: 'sapphire', iceLayers: 2 },
  I: { color: 'sapphire', gem: 'sapphire', iceLayers: 2 },
  J: { color: 'cyan', gem: 'diamond', iceLayers: 2 },
  K: { color: 'emerald', gem: 'emerald', iceLayers: 2 },
  Q: { color: 'crimson', gem: 'ruby', iceLayers: 2 },
  W: { color: 'amber', gem: 'gold', iceLayers: 2 },
  A: { color: 'amber', iceLayers: 2 },
  F: { color: 'crimson', iceLayers: 2 },
  T: { color: 'emerald', iceLayers: 2 },
  U: { color: 'amethyst', iceLayers: 2 },
  Y: { color: 'rose', iceLayers: 2 },

  // Golden locked cages (locked: true)
  L: { color: 'obsidian', locked: true },
  B: { color: 'crimson', gem: 'ruby', locked: true },
  V: { color: 'amber', gem: 'gold', locked: true },
  N: { color: 'emerald', gem: 'emerald', locked: true },
  P: { color: 'sapphire', gem: 'sapphire', locked: true },
  Z: { color: 'cyan', gem: 'diamond', locked: true },
  k: { color: 'crimson', locked: true },
  g: { color: 'emerald', locked: true },
  u: { color: 'amethyst', locked: true },
  b: { color: 'sapphire', locked: true },
  d: { color: 'amber', locked: true },
  w: { color: 'rose', locked: true },

  // Special power-cells (non-gem tactical tiles)
  M: { color: 'amber', special: 'multiplier2x' },
  H: { color: 'crimson', special: 'row_blast' },
  C: { color: 'sapphire', special: 'col_blast' },
  '*': { color: 'amethyst', special: 'prism' },
};

/**
 * Parses an ASCII board containing both carved architectural walls ('#') and preset blocks.
 */
export function parseSculptedBoard(
  rows: readonly string[],
  expectedSize = 8,
): SculptedBoardSpec {
  if (rows.length !== expectedSize) {
    throw new Error(
      `Expected ${expectedSize} rows in sculpted ASCII board pattern, received ${rows.length}.`,
    );
  }

  const presetCells: PresetCellSpec[] = [];
  const blockedCells: Array<{ row: number; col: number }> = [];

  for (let row = 0; row < expectedSize; row += 1) {
    const line = rows[row];
    if (line.length !== expectedSize) {
      throw new Error(
        `Row ${row} of sculpted ASCII board pattern must be length ${expectedSize}, received ${line.length}.`,
      );
    }

    for (let col = 0; col < expectedSize; col += 1) {
      const symbol = line[col];
      if (symbol === '.') {
        continue;
      }
      if (symbol === '#') {
        blockedCells.push({ row, col });
        continue;
      }

      const template = PATTERN_LEGEND[symbol];
      if (!template) {
        throw new Error(`Unknown ASCII board symbol "${symbol}" at (${row}, ${col}).`);
      }

      const cell: PresetCellSpec = {
        row,
        col,
        color: template.color,
      };
      if (template.gem !== undefined) {
        cell.gem = template.gem;
      }
      if (template.special !== undefined) {
        cell.special = template.special;
      }
      if (template.iceLayers !== undefined) {
        cell.iceLayers = template.iceLayers;
      }
      if (template.locked !== undefined) {
        cell.locked = template.locked;
      }

      presetCells.push(cell);
    }
  }

  return { presetCells, blockedCells };
}

function parseBoardPattern(rows: readonly string[], expectedSize = 8): PresetCellSpec[] {
  const { presetCells, blockedCells } = parseSculptedBoard(rows, expectedSize);
  if (blockedCells.length > 0) {
    throw new Error(
      'Open-board parseBoardPattern does not allow "#" carved walls; use parseSculptedBoard instead.',
    );
  }
  return presetCells;
}

function clonePresets(cells: readonly PresetCellSpec[]): PresetCellSpec[] {
  return cells.map((cell) => ({ ...cell }));
}

export const TOTAL_LEVELS = 120;

export type AdventureWorldId = 1 | 2 | 3 | 4;

export interface AdventureWorldMeta {
  id: AdventureWorldId;
  key: 'cozy_house' | 'lighthouse' | 'fortress_castle' | 'royal_chateau';
  nameTr: string;
  nameEn: string;
  subtitleTr: string;
  subtitleEn: string;
  startLevel: number;
  endLevel: number;
  accentHex: string;
}

export const ADVENTURE_WORLDS: readonly AdventureWorldMeta[] = [
  {
    id: 1,
    key: 'cozy_house',
    nameTr: 'Şirin Ev',
    nameEn: 'Cozy House',
    subtitleTr: 'Sıcak bahçe ve altın çatı',
    subtitleEn: 'Warm garden cottage & golden roof',
    startLevel: 1,
    endLevel: 30,
    accentHex: '#f2c96b',
  },
  {
    id: 2,
    key: 'lighthouse',
    nameTr: 'Deniz Feneri',
    nameEn: 'Lighthouse',
    subtitleTr: 'Kıyı kulesi ve okyanus ışığı',
    subtitleEn: 'Coastal beacon & ocean starlight',
    startLevel: 31,
    endLevel: 60,
    accentHex: '#7dd4db',
  },
  {
    id: 3,
    key: 'fortress_castle',
    nameTr: 'Kale',
    nameEn: 'Fortress Castle',
    subtitleTr: 'Taş surlar ve görkemli burçlar',
    subtitleEn: 'Stone ramparts & royal bastions',
    startLevel: 61,
    endLevel: 90,
    accentHex: '#8ec4f5',
  },
  {
    id: 4,
    key: 'royal_chateau',
    nameTr: 'Kraliyet Şatosu',
    nameEn: 'Royal Chateau',
    subtitleTr: 'Kristal salonlar ve imparatorluk tacı',
    subtitleEn: 'Crystal halls & sovereign crown',
    startLevel: 91,
    endLevel: 120,
    accentHex: '#d9a4e8',
  },
] as const;

export function getWorldForLevel(levelId: number): AdventureWorldMeta {
  const safe = Math.min(
    TOTAL_LEVELS,
    Math.max(1, Number.isFinite(levelId) ? Math.floor(levelId) : 1),
  );
  const found = ADVENTURE_WORLDS.find(
    (world) => safe >= world.startLevel && safe <= world.endLevel,
  );
  return found ?? ADVENTURE_WORLDS[0];
}

// =========================================================================
// ENDLESS & BLITZ STARTER CONSTELLATIONS (6 rotating non-empty 8x8 boards)
// =========================================================================
export const ENDLESS_STARTER_CONSTELLATIONS: PresetCellSpec[][] = [
  // 0: Aurelia Starlight (10 cells)
  parseBoardPattern([
    'G......G',
    '........',
    '........',
    '..aDDa..',
    '...GG...',
    '........',
    '........',
    'D......D',
  ]),
  // 1: Emerald Twin Arches (12 cells)
  parseBoardPattern([
    '..eEEe..',
    '........',
    '........',
    '.G....G.',
    '.D....D.',
    '........',
    '........',
    '..aGGa..',
  ]),
  // 2: Ruby Compass (12 cells)
  parseBoardPattern([
    '.R....R.',
    'c......c',
    '........',
    '...GD...',
    '...DG...',
    '........',
    'c......c',
    '.R....R.',
  ]),
  // 3: Sapphire Horizon (10 cells, with Row Blast + 2x Multiplier power caps)
  parseBoardPattern([
    'S......S',
    '........',
    '........',
    '.HDGGDM.',
    '........',
    '........',
    '........',
    'E......E',
  ]),
  // 4: Royal Corner Vaults (12 cells, diagonal 2x Multiplier & Column Blast anchors)
  parseBoardPattern([
    'MG....Ga',
    'D......D',
    '........',
    '........',
    '........',
    '........',
    'E......E',
    'sR....RC',
  ]),
  // 5: Crown Constellation (12 cells, Prism & 2x Multiplier jewel core)
  parseBoardPattern([
    '.D.GG.D.',
    '........',
    '.R.*M.R.',
    '........',
    '.E.SS.E.',
    '........',
    '........',
    '........',
  ]),
];

/** Backward-compatible primary Endless starter constellation (10 cells). */
export const ENDLESS_STARTER_PRESETS: PresetCellSpec[] = ENDLESS_STARTER_CONSTELLATIONS[0];

export function getEndlessStarterPresets(index = 0): PresetCellSpec[] {
  const count = ENDLESS_STARTER_CONSTELLATIONS.length;
  const safeIdx = Number.isFinite(index) ? ((Math.floor(index) % count) + count) % count : 0;
  return clonePresets(ENDLESS_STARTER_CONSTELLATIONS[safeIdx]);
}

// =========================================================================
// 9x9 ROYAL BLOCKUDOKU MODE (3x3 Subgrid Clears)
// =========================================================================
export interface SubgridModeConfig {
  boardSize: 9;
  enableSubgridClear: true;
  gemSpawnChance: number;
  tetrominoWeight: number;
  allowGrandPieces: boolean;
  specialSpawnChance: number;
}

export const SUBGRID_MODE_CONFIG: SubgridModeConfig = {
  boardSize: 9,
  enableSubgridClear: true,
  gemSpawnChance: 0.78,
  tetrominoWeight: 0.78,
  allowGrandPieces: true,
  specialSpawnChance: 0.1,
};

export const SUBGRID_STARTER_CONSTELLATIONS: PresetCellSpec[][] = [
  // 0: Royal Compass (16 cells, 4 open 3x3 boxes)
  parseBoardPattern(
    [
      '.G.....G.',
      'a.......a',
      '..D...D..',
      '....E....',
      '...S.S...',
      '....R....',
      '..D...D..',
      'a.......a',
      '.G.....G.',
    ],
    9,
  ),
  // 1: Emerald Cloister (17 cells, 4 open corner 3x3 boxes)
  parseBoardPattern(
    [
      '...eEe...',
      '....G....',
      '.........',
      's.......s',
      'S..aDa..S',
      's.......s',
      '.........',
      '....G....',
      '...eRe...',
    ],
    9,
  ),
  // 2: Diamond Lattice (17 cells, 2 open side 3x3 boxes)
  parseBoardPattern(
    [
      'G...a...G',
      '.D.....D.',
      '..E...E..',
      '.........',
      '...SRS...',
      '.........',
      '..E...E..',
      '.D.....D.',
      'G...a...G',
    ],
    9,
  ),
];

export function getSubgridStarterPresets(index = 0): PresetCellSpec[] {
  const count = SUBGRID_STARTER_CONSTELLATIONS.length;
  const safeIdx = Number.isFinite(index) ? ((Math.floor(index) % count) + count) % count : 0;
  return clonePresets(SUBGRID_STARTER_CONSTELLATIONS[safeIdx]);
}

// =========================================================================
// 2-MINUTE BLITZ RUSH MODE CONFIG
// =========================================================================
export interface BlitzModeConfig {
  boardSize: 8;
  initialSeconds: number;
  maxSeconds: number;
  gemSpawnChance: number;
  tetrominoWeight: number;
  allowGrandPieces: boolean;
  specialSpawnChance: number;
}

export const BLITZ_MODE_CONFIG: BlitzModeConfig = {
  boardSize: 8,
  initialSeconds: 120,
  maxSeconds: 180,
  gemSpawnChance: 0.82,
  tetrominoWeight: 0.76,
  allowGrandPieces: false,
  specialSpawnChance: 0.12,
};

// =========================================================================
// DAILY CALENDAR PUZZLE GENERATOR (7 Curated Symmetric Jewel Vaults)
// =========================================================================
interface DailyVaultTemplate {
  key: string;
  chapterId: ChapterId;
  vaultNameTr: string;
  vaultNameEn: string;
  emblemGem: GemType;
  accentHex: string;
  presetCells: PresetCellSpec[];
  goals: Array<Omit<LevelGoal, 'current'>>;
  gemSpawnWeights: Partial<Record<GemType, number>>;
  starThresholds: [number, number, number];
  difficulty: LevelDifficulty;
  hintTr: string;
  hintEn: string;
}

const DAILY_VAULT_TEMPLATES: DailyVaultTemplate[] = [
  {
    key: 'sun_altar',
    chapterId: 'golden_courtyard',
    vaultNameTr: 'Güneş Bahçesi Kasası',
    vaultNameEn: 'Sunlit Garden Vault',
    emblemGem: 'gold',
    accentHex: '#f2c96b',
    presetCells: parseBoardPattern([
      '..aGGa..',
      '.D....D.',
      '.G....G.',
      '..aDDa..',
      '........',
      '........',
      '........',
      '..G..G..',
    ]),
    goals: [
      { id: 'daily_gold', type: 'gem', gem: 'gold', target: 7 },
      { id: 'daily_diamond', type: 'gem', gem: 'diamond', target: 5 },
      { id: 'daily_lines', type: 'clear_lines', target: 5 },
    ],
    gemSpawnWeights: { gold: 52, diamond: 48 },
    starThresholds: [2200, 3800, 5600],
    difficulty: 'medium',
    hintTr: 'Altın bahçe simetrisini dikey temizliklerle açarak seri puan topla.',
    hintEn: 'Slice vertically through the symmetric sunlit garden to build fast streaks.',
  },
  {
    key: 'frosted_garden',
    chapterId: 'emerald_sanctum',
    vaultNameTr: 'Kırağılı Bahçe Kasası',
    vaultNameEn: 'Frosted Garden Vault',
    emblemGem: 'emerald',
    accentHex: '#2be695',
    presetCells: parseBoardPattern([
      '.e1..1e.',
      '.G....G.',
      '..1EE1..',
      '.e2..2e.',
      '........',
      '........',
      '........',
      '........',
    ]),
    goals: [
      { id: 'daily_emerald', type: 'gem', gem: 'emerald', target: 7 },
      { id: 'daily_gold', type: 'gem', gem: 'gold', target: 5 },
      { id: 'daily_ice', type: 'clear_ice', target: 4 },
    ],
    gemSpawnWeights: { emerald: 52, gold: 34, diamond: 14 },
    starThresholds: [2300, 3950, 5800],
    difficulty: 'medium',
    hintTr: 'Önce alt 4x8 alandan dikey hatlar örerek kırağıları çifter çifter erit.',
    hintEn: 'Build columns upward from the open 4x8 lawn to melt frost in pairs.',
  },
  {
    key: 'crimson_reliquary',
    chapterId: 'ruby_vault',
    vaultNameTr: 'Kızıl Hazine Kasası',
    vaultNameEn: 'Crimson Treasure Vault',
    emblemGem: 'ruby',
    accentHex: '#ff476f',
    presetCells: parseBoardPattern([
      '.cB..Bc.',
      '.R....R.',
      '..oDDo..',
      '.R....R.',
      '.cG..Gc.',
      '........',
      '........',
      '........',
    ]),
    goals: [
      { id: 'daily_ruby', type: 'gem', gem: 'ruby', target: 7 },
      { id: 'daily_diamond', type: 'gem', gem: 'diamond', target: 5 },
      { id: 'daily_lines', type: 'clear_lines', target: 6 },
    ],
    gemSpawnWeights: { ruby: 48, diamond: 38, gold: 14 },
    starThresholds: [2400, 4100, 6000],
    difficulty: 'hard',
    hintTr: 'Üstteki kilitli yakutları açmak için 3. ve 6. sütunlara odaklan.',
    hintEn: 'Focus on columns 3 and 6 to break the top ruby locks early.',
  },
  {
    key: 'sapphire_archway',
    chapterId: 'sapphire_spire',
    vaultNameTr: 'Safir Kemer Kasası',
    vaultNameEn: 'Sapphire Archway Vault',
    emblemGem: 'sapphire',
    accentHex: '#4da3ff',
    presetCells: parseBoardPattern([
      '..s44s..',
      '.S....S.',
      '.4.EE.4.',
      '.1....1.',
      '..sSSs..',
      '........',
      '........',
      '........',
    ]),
    goals: [
      { id: 'daily_sapphire', type: 'gem', gem: 'sapphire', target: 8 },
      { id: 'daily_emerald', type: 'gem', gem: 'emerald', target: 6 },
      { id: 'daily_ice', type: 'clear_ice', target: 4 },
    ],
    gemSpawnWeights: { sapphire: 48, emerald: 38, diamond: 14 },
    starThresholds: [2450, 4200, 6150],
    difficulty: 'hard',
    hintTr: 'Safir kemerin iki kanadındaki kırağılı taşları çapraz temizliklerle çöz.',
    hintEn: 'Clear both frosted wings of the sapphire arch with intersecting lines.',
  },
  {
    key: 'twin_bridges',
    chapterId: 'golden_courtyard',
    vaultNameTr: 'İkiz Köprü Kasası',
    vaultNameEn: 'Twin Bridges Vault',
    emblemGem: 'diamond',
    accentHex: '#7ef9ff',
    presetCells: parseBoardPattern([
      '.aGDDGa.',
      '.D....D.',
      '........',
      '........',
      '........',
      '.G....G.',
      '.aDGGDa.',
      '........',
    ]),
    goals: [
      { id: 'daily_diamond', type: 'gem', gem: 'diamond', target: 6 },
      { id: 'daily_gold', type: 'gem', gem: 'gold', target: 8 },
      { id: 'daily_lines', type: 'clear_lines', target: 6 },
    ],
    gemSpawnWeights: { gold: 52, diamond: 48 },
    starThresholds: [2350, 4050, 5950],
    difficulty: 'medium',
    hintTr: 'Üst ve alt köprüler 6 blok dolu! İki kenarı kapatıp hızla hedefe koş.',
    hintEn: 'Both bridges already hold 6 blocks — cap both ends for instant jewel sweeps!',
  },
  {
    key: 'sealed_star',
    chapterId: 'ruby_vault',
    vaultNameTr: 'Kilitli Yıldız Kasası',
    vaultNameEn: 'Sealed Star Vault',
    emblemGem: 'ruby',
    accentHex: '#ff5c8a',
    presetCells: parseBoardPattern([
      '..3VV3..',
      '.R....R.',
      '.2.BB.2.',
      '.G....G.',
      '..cRRc..',
      '........',
      '........',
      '........',
    ]),
    goals: [
      { id: 'daily_ruby', type: 'gem', gem: 'ruby', target: 8 },
      { id: 'daily_gold', type: 'gem', gem: 'gold', target: 6 },
      { id: 'daily_ice', type: 'clear_ice', target: 4 },
    ],
    gemSpawnWeights: { ruby: 50, gold: 38, diamond: 12 },
    starThresholds: [2500, 4300, 6300],
    difficulty: 'hard',
    hintTr: 'Orta satırdaki kilitli yakutları kırağılarla aynı hamlede vurmaya çalış.',
    hintEn: 'Aim for row clears that crack both frost and locked rubies in one turn.',
  },
  {
    key: 'crown_chamber',
    chapterId: 'diamond_crown',
    vaultNameTr: 'Elmas Taç Odası',
    vaultNameEn: 'Crown Chamber Vault',
    emblemGem: 'diamond',
    accentHex: '#7ef9ff',
    presetCells: parseBoardPattern([
      '.Z.DD.Z.',
      '.5.SS.5.',
      '.s....s.',
      '.4.RR.4.',
      '..yGGy..',
      '........',
      '........',
      '........',
    ]),
    goals: [
      { id: 'daily_diamond', type: 'gem', gem: 'diamond', target: 7 },
      { id: 'daily_sapphire', type: 'gem', gem: 'sapphire', target: 6 },
      { id: 'daily_lines', type: 'clear_lines', target: 6 },
    ],
    gemSpawnWeights: { diamond: 46, sapphire: 38, gold: 16 },
    starThresholds: [2600, 4450, 6500],
    difficulty: 'hard',
    hintTr: 'Alt 3x8 koridoru açık tut ve taç odasını yukarı doğru temizle.',
    hintEn: 'Keep the lower 3x8 gallery open while dismantling the crown chamber upward.',
  },
];

const TR_MONTHS_SHORT = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
] as const;

const EN_MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

function hashDateKey(dateKey: string): number {
  let hash = 0x811c9dc5;
  const normalized = dateKey.trim();
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;
  return hash >>> 0;
}

function formatDailyTitle(dateKey: string): {
  nameTr: string;
  nameEn: string;
  numericId: number | null;
} {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(dateKey.trim());
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return {
        nameTr: `Günlük Bulmaca · ${day} ${TR_MONTHS_SHORT[month - 1]}`,
        nameEn: `Daily Puzzle · ${EN_MONTHS_SHORT[month - 1]} ${day}`,
        numericId: year * 10000 + month * 100 + day,
      };
    }
  }

  const label = dateKey.trim() || 'Bugün';
  return {
    nameTr: `Günlük Bulmaca · ${label}`,
    nameEn: `Daily Puzzle · ${dateKey.trim() || 'Today'}`,
    numericId: null,
  };
}

export interface DailyVaultThemeInfo {
  vaultIndex: number;
  titleTr: string;
  titleEn: string;
  emblemGem: GemType;
  accentHex: string;
}

/**
 * Returns the named Daily Vault metadata matching `getDailyPuzzleConfig(dateKey)`
 * so Home and Daily Calendar cards can highlight today's curated jewel vault.
 */
export function getDailyThemeInfo(dateKey: string): DailyVaultThemeInfo {
  const hash = hashDateKey(dateKey);
  const vaultIndex = hash % DAILY_VAULT_TEMPLATES.length;
  const template = DAILY_VAULT_TEMPLATES[vaultIndex];

  return {
    vaultIndex,
    titleTr: template.vaultNameTr,
    titleEn: template.vaultNameEn,
    emblemGem: template.emblemGem,
    accentHex: template.accentHex,
  };
}

/**
 * Deterministically builds the Daily Calendar Puzzle LevelConfig for a given `YYYY-MM-DD` dateKey.
 */
export function getDailyPuzzleConfig(dateKey: string): LevelConfig {
  const hash = hashDateKey(dateKey);
  const template = DAILY_VAULT_TEMPLATES[hash % DAILY_VAULT_TEMPLATES.length];
  const { nameTr, nameEn, numericId } = formatDailyTitle(dateKey);
  const id = numericId ?? 10000 + (hash % 89999);

  return {
    id,
    chapterId: template.chapterId,
    nameTr,
    nameEn,
    subtitleTr: `${template.vaultNameTr} — Günün özel meyve görevi`,
    subtitleEn: `${template.vaultNameEn} — Today's curated harvest vault`,
    boardSize: 8,
    presetCells: clonePresets(template.presetCells),
    goals: template.goals.map((goal) => ({ ...goal })),
    starThresholds: [...template.starThresholds] as [number, number, number],
    gemSpawnWeights: { ...template.gemSpawnWeights },
    gemSpawnChance: 0.78,
    tetrominoWeight: 0.76,
    allowGrandPieces: false,
    rewardGold: 220,
    difficulty: template.difficulty,
    parMoves: 18,
    hintTr: template.hintTr,
    hintEn: template.hintEn,
  };
}

// =========================================================================
// WORLD 1 (L1–L30: Şirin Ev / Cozy House) — 30 HANDCRAFTED FULL 8×8 LEVELS
// Fruit mapping: ruby=Çilek(R/3/Q/B), emerald=Armut(E/1/K/N), gold=Portakal(G/2/W/V),
//                diamond=Ananas(D/5/J/Z), sapphire=Üzüm(S/4/I/P)
// Zero blocked cells! Crisp adult 8×8 grid on EVERY level, with easy 1–2 move early wins.
// =========================================================================
const WORLD_1_LEVELS: LevelConfig[] = [
  // =========================================================================
  // CHAPTER 1 — GOLDEN COURTYARD (L1–L6: Sleek 8×8, Easy Quick-Win Onboarding)
  // =========================================================================
  {
    id: 1,
    chapterId: 'golden_courtyard',
    nameTr: 'Altın Kapı',
    nameEn: 'Golden Gate',
    subtitleTr: '8×8 kraliyet tahtasında 1–2 hamlede ilk Çilek ve Armut hasadını yap',
    subtitleEn: 'Harvest your first Strawberries and Pears on a full 8×8 grid in 1–2 moves',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.c....c.',
        'cR....Ec',
        'e......c',
        'cRE..ERc',
        'eER..REe',
        'c......e',
        'eE....Re',
        '.e....e.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'O4', color: 'crimson', gems: { 0: 'ruby', 3: 'emerald' } },
      { shapeId: 'DOM2_H', color: 'emerald', gems: { 0: 'emerald', 1: 'ruby' } },
      { shapeId: 'LINE3_H', color: 'rose', gems: { 1: 'ruby' } },
    ],
    goals: [
      { id: 'l1_strawberry', type: 'gem', gem: 'ruby', target: 2 },
      { id: 'l1_pear', type: 'gem', gem: 'emerald', target: 2 },
    ],
    starThresholds: [350, 700, 1050],
    gemSpawnWeights: { ruby: 50, emerald: 50 },
    gemSpawnChance: 0.92,
    tetrominoWeight: 0.56,
    allowGrandPieces: false,
    rewardGold: 120,
    difficulty: 'easy',
    parMoves: 2,
    hintTr: '2×2 kare bloğu merkezin ortasındaki boşluğa bırak — iki tam satır tek hamlede patlayıp Çilek ve Armutları toplasın!',
    hintEn: 'Drop the 2×2 square into the centered pocket to clear both full rows in one effortless winning move!',
  },
  {
    id: 2,
    chapterId: 'golden_courtyard',
    nameTr: 'Elmas Köprü',
    nameEn: 'Diamond Bridge',
    subtitleTr: '8×8 köprüde iki rahat hamlede Armut ve Portakal topla',
    subtitleEn: 'Harvest Pears and Oranges across the full 8×8 bridge in two clean moves',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.ea..ae.',
        'ae....ea',
        'EE....Ga',
        '........',
        'aa....ee',
        'aEG..GEa',
        'eaa..aGe',
        '.e....a.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'I4_H', color: 'emerald', gems: { 1: 'emerald' } },
      { shapeId: 'O4', color: 'amber', gems: { 0: 'gold' } },
      { shapeId: 'DOM2_H', color: 'amber', gems: { 0: 'gold' } },
    ],
    goals: [
      { id: 'l2_pear', type: 'gem', gem: 'emerald', target: 3 },
      { id: 'l2_orange', type: 'gem', gem: 'gold', target: 3 },
    ],
    starThresholds: [450, 900, 1350],
    gemSpawnWeights: { emerald: 50, gold: 50 },
    gemSpawnChance: 0.92,
    tetrominoWeight: 0.56,
    allowGrandPieces: false,
    rewardGold: 130,
    difficulty: 'easy',
    parMoves: 2,
    hintTr: 'Yatay I-çubuğu 3. sıranın ortasına, 2×2 kareyi 6–7. sıraların ortasına oturt — tam 2 hamlede zafer!',
    hintEn: 'Slot the horizontal I-bar into row 3 and the 2×2 square into rows 6–7 for a crisp 2-move victory!',
  },
  {
    id: 3,
    chapterId: 'golden_courtyard',
    nameTr: 'İkiz Sütunlar',
    nameEn: 'Twin Pillars',
    subtitleTr: '8×8 sütunlu avluda Çilek ve Üzüm salkımlarını 2–3 hamlede kolayca topla',
    subtitleEn: 'Gather Strawberries and Grapes across a breezy 8×8 board in 2–3 easy moves',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.cR..Sc.',
        'sRS..SRs',
        'c......s',
        '........',
        '........',
        's......c',
        'cSR..RSc',
        '.sS..Rc.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'DOM2_H', color: 'crimson', gems: { 0: 'ruby', 1: 'sapphire' } },
      { shapeId: 'DOM2_H', color: 'sapphire', gems: { 0: 'sapphire', 1: 'ruby' } },
      { shapeId: 'O4', color: 'rose', gems: { 0: 'ruby', 3: 'sapphire' } },
    ],
    goals: [
      { id: 'l3_strawberry', type: 'gem', gem: 'ruby', target: 4 },
      { id: 'l3_grape', type: 'gem', gem: 'sapphire', target: 4 },
    ],
    starThresholds: [400, 800, 1200],
    gemSpawnWeights: { ruby: 50, sapphire: 50 },
    gemSpawnChance: 0.92,
    tetrominoWeight: 0.58,
    allowGrandPieces: false,
    rewardGold: 140,
    difficulty: 'easy',
    parMoves: 3,
    hintTr: 'Yatay dominoları 2. ve 7. sıralardaki iki karelik boşluğa bırak — Çilek ve Üzümler iki rahat hamlede toplansın!',
    hintEn: 'Drop the horizontal dominoes into the 2-cell gaps on rows 2 and 7 for a swift 2-move Strawberry and Grape win!',
  },
  {
    id: 4,
    chapterId: 'golden_courtyard',
    nameTr: 'Hazine Yolu',
    nameEn: 'Treasure Path',
    subtitleTr: '8×8 saf renk tahtasında 8 Mavi ve 8 Altın bloğu kolayca temizle',
    subtitleEn: 'Clear 8 Sapphire and 8 Amber blocks effortlessly across a full 8×8 color grid',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'ssa..ass',
        'sa....as',
        's......a',
        '........',
        'a......s',
        'ssa..ass',
        'aas..saa',
        '.s....a.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'O4', color: 'sapphire' },
      { shapeId: 'DOM2_H', color: 'amber' },
      { shapeId: 'I4_H', color: 'sapphire' },
    ],
    goals: [
      { id: 'l4_sapphire', type: 'color', color: 'sapphire', target: 8 },
      { id: 'l4_amber', type: 'color', color: 'amber', target: 8 },
    ],
    starThresholds: [260, 460, 660],
    gemSpawnWeights: {},
    colorSpawnWeights: { sapphire: 50, amber: 50 },
    gemSpawnChance: 0,
    tetrominoWeight: 0.58,
    allowGrandPieces: false,
    rewardGold: 150,
    difficulty: 'easy',
    parMoves: 3,
    hintTr: 'İlk renk hedefi! 2×2 Mavi kareyi 6–7. sıraların ortasına, Altın dominoyu en üst sıraya koy — iki hamlede zafer!',
    hintEn: 'Your first color trial! Drop the 2×2 Sapphire square into rows 6–7 and the Amber domino on row 1 for a 2-move win!',
  },
  {
    id: 5,
    chapterId: 'golden_courtyard',
    nameTr: 'Kraliyet Çerçevesi',
    nameEn: 'Royal Frame',
    subtitleTr: '8×8 ferah bahçede 6 Çilek ve 7 Armutu rahatça topla',
    subtitleEn: 'Reap 6 Strawberries and 7 Pears inside a breezy 8×8 orchard frame',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'cRe..eRc',
        'eE....Ee',
        'c......e',
        '........',
        '........',
        'eER..REe',
        'cRE..ERc',
        '.e....c.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'O4', color: 'emerald', gems: { 0: 'emerald', 3: 'ruby' } },
      { shapeId: 'DOM2_H', color: 'crimson', gems: { 0: 'ruby', 1: 'emerald' } },
      { shapeId: 'LINE3_H', color: 'emerald', gems: { 0: 'emerald', 2: 'ruby' } },
    ],
    goals: [
      { id: 'l5_strawberry', type: 'gem', gem: 'ruby', target: 6 },
      { id: 'l5_pear', type: 'gem', gem: 'emerald', target: 7 },
    ],
    starThresholds: [500, 900, 1350],
    gemSpawnWeights: { ruby: 6, emerald: 7 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.6,
    allowGrandPieces: false,
    rewardGold: 165,
    difficulty: 'easy',
    parMoves: 4,
    hintTr: '2×2 kareyi 6–7. sıraların ortasına, dominoyu en üst sıraya yerleştir — Çilek ve Armutlar çabucak dolsun!',
    hintEn: 'Drop the 2×2 square into rows 6–7 and the domino into row 1 to sweep Strawberries and Pears right away!',
  },
  {
    id: 6,
    chapterId: 'golden_courtyard',
    nameTr: 'Avlu Tacı',
    nameEn: 'Courtyard Crown',
    subtitleTr: 'İlk Büyük Hazine — 8×8 taçta 8 Çilek, 8 Armut ve 6 Ananas topla',
    subtitleEn: 'First Boss Vault — harvest 8 Strawberries, 8 Pears, and 6 Pineapples on 8×8',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.D.RE.D.',
        'cR.ec.Ec',
        'eRD..DEe',
        'c......e',
        '........',
        'e......c',
        'cER..DEc',
        '.eD..Re.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'DOM2_H', color: 'crimson', gems: { 0: 'ruby', 1: 'diamond' } },
      { shapeId: 'O4', color: 'emerald', gems: { 0: 'emerald', 3: 'diamond' } },
      { shapeId: 'LINE3_H', color: 'cyan', gems: { 0: 'diamond', 2: 'emerald' } },
    ],
    goals: [
      { id: 'l6_strawberry', type: 'gem', gem: 'ruby', target: 8 },
      { id: 'l6_pear', type: 'gem', gem: 'emerald', target: 8 },
      { id: 'l6_pineapple', type: 'gem', gem: 'diamond', target: 6 },
    ],
    starThresholds: [650, 1150, 1750],
    gemSpawnWeights: { ruby: 8, emerald: 8, diamond: 6 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.6,
    allowGrandPieces: false,
    rewardGold: 240,
    difficulty: 'easy',
    parMoves: 5,
    isBoss: true,
    hintTr: 'Dominoyu 3. sıraya, 2×2 kareyi 7–8. sıraların ortasına koy — Çilek, Armut ve Ananas aynı anda toplansın!',
    hintEn: 'Slot the domino into row 3 and the 2×2 square into rows 7–8 to sweep Strawberries, Pears, and Pineapples fast!',
  },

  // =========================================================================
  // CHAPTER 2 — EMERALD GROVE (L7–L12: Breezy 8×8 Orchard + Gentle Frost Intro)
  // =========================================================================
  {
    id: 7,
    chapterId: 'emerald_sanctum',
    nameTr: 'Zümrüt Kemer',
    nameEn: 'Emerald Arch',
    subtitleTr: '8×8 açık kemerde 8 Armut ve 9 Portakalı keyifle topla',
    subtitleEn: 'Harvest 8 Pears and 9 Oranges smoothly across an open 8×8 orchard arch',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.eE..Ge.',
        'aEG..GEa',
        'e......a',
        '........',
        '........',
        'a......e',
        'eGE..EGe',
        '.aE..Ga.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'DOM2_H', color: 'emerald', gems: { 0: 'emerald', 1: 'gold' } },
      { shapeId: 'O4', color: 'amber', gems: { 0: 'gold', 3: 'emerald' } },
      { shapeId: 'LINE3_H', color: 'emerald', gems: { 1: 'emerald' } },
    ],
    goals: [
      { id: 'l7_pear', type: 'gem', gem: 'emerald', target: 8 },
      { id: 'l7_orange', type: 'gem', gem: 'gold', target: 9 },
    ],
    starThresholds: [600, 1050, 1600],
    gemSpawnWeights: { emerald: 8, gold: 9 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.62,
    allowGrandPieces: false,
    rewardGold: 190,
    difficulty: 'easy',
    parMoves: 5,
    hintTr: '2. ve 7. sıralardaki 6/8 kemerleri kapatıp geniş 4×6 merkezde Armut ve Portakalları rahatça topla!',
    hintEn: 'Bridge the 6/8 arches on rows 2 and 7, then breeze through the wide open center for Pears and Oranges!',
  },
  {
    id: 8,
    chapterId: 'emerald_sanctum',
    nameTr: 'Kırağılı Havuz',
    nameEn: 'Frosted Basin',
    subtitleTr: '8×8 hafif kırağılı havuzda 8 Çilek ve 10 Turkuaz blok temizle',
    subtitleEn: 'Harvest 8 Strawberries and clear 10 Cyan blocks in a lightly frosted 8×8 basin',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'yy3..3yy',
        'yR....Ry',
        'y......y',
        '........',
        '........',
        'y......y',
        'yR3..3Ry',
        '.yy..yy.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'DOM2_H', color: 'cyan', gems: { 0: 'ruby' } },
      { shapeId: 'O4', color: 'cyan' },
      { shapeId: 'LINE3_H', color: 'cyan', gems: { 1: 'ruby' } },
    ],
    goals: [
      { id: 'l8_strawberry', type: 'gem', gem: 'ruby', target: 8 },
      { id: 'l8_cyan', type: 'color', color: 'cyan', target: 10 },
    ],
    starThresholds: [650, 1150, 1750],
    gemSpawnWeights: { ruby: 100 },
    colorSpawnWeights: { cyan: 84, amber: 16 },
    gemSpawnChance: 0.92,
    tetrominoWeight: 0.62,
    allowGrandPieces: false,
    rewardGold: 200,
    difficulty: 'easy',
    parMoves: 6,
    hintTr: 'İlk hafif kırağı! Üst ve alt 6/8 Turkuaz sıraları kapatarak Çilekleri ve Turkuaz blokları kolayca temizle!',
    hintEn: 'Gentle frost intro! Close the top and bottom 6/8 Cyan rows to thaw Strawberries and sweep Cyan fast!',
  },
  {
    id: 9,
    chapterId: 'emerald_sanctum',
    nameTr: 'Sarmaşık Sarmalı',
    nameEn: 'Ivy Spiral',
    subtitleTr: '8×8 kırağılı sarmalda 10 Çilek ve 10 Portakal topla',
    subtitleEn: 'Unwind the breezy 8×8 frosted spiral to harvest 10 Strawberries and 10 Oranges',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'cR3..2Ga',
        'a2....3c',
        'c......a',
        '.3.RG.2.',
        '........',
        'a......c',
        'c2....3a',
        'aG3..2Rc',
      ],
      8,
    ),
    goals: [
      { id: 'l9_strawberry', type: 'gem', gem: 'ruby', target: 10 },
      { id: 'l9_orange', type: 'gem', gem: 'gold', target: 10 },
    ],
    starThresholds: [700, 1250, 1850],
    gemSpawnWeights: { ruby: 10, gold: 10 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.64,
    allowGrandPieces: false,
    rewardGold: 210,
    difficulty: 'easy',
    parMoves: 6,
    hintTr: 'Üst ve alt sıralar 6/8 dolu — ortadaki iki boşluğu kapatarak kırağılı Çilek ve Portakalları hemen çöz!',
    hintEn: 'Top and bottom rows sit at 6/8 — plug their center gaps early to thaw frosted Strawberries and Oranges!',
  },
  {
    id: 10,
    chapterId: 'emerald_sanctum',
    nameTr: 'Yeşim Teraslar',
    nameEn: 'Jade Terraces',
    subtitleTr: '8×8 saf renk teraslarında 12 Kırmızı ve 14 Yeşil blok temizle',
    subtitleEn: 'Clear 12 Crimson and 14 Emerald blocks across breezy 8×8 frosted terraces',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'ec7..6ce',
        'ce....ec',
        'e......c',
        '........',
        '........',
        'c......e',
        'ce6..7ec',
        '.ec..ce.',
      ],
      8,
    ),
    goals: [
      { id: 'l10_crimson', type: 'color', color: 'crimson', target: 12 },
      { id: 'l10_emerald', type: 'color', color: 'emerald', target: 14 },
    ],
    starThresholds: [750, 1300, 1950],
    gemSpawnWeights: {},
    colorSpawnWeights: { crimson: 46, emerald: 54 },
    gemSpawnChance: 0,
    tetrominoWeight: 0.64,
    allowGrandPieces: false,
    rewardGold: 220,
    difficulty: 'easy',
    parMoves: 7,
    hintTr: 'Üst ve alt 6/8 Kırmızı-Yeşil terasları kapatıp geniş orta alandan her iki rengi hızla tamamla!',
    hintEn: 'Close the top and bottom 6/8 Crimson-Emerald terraces and sweep both colors through the wide open center!',
  },
  {
    id: 11,
    chapterId: 'emerald_sanctum',
    nameTr: 'Kış Çardağı',
    nameEn: 'Winter Pavilion',
    subtitleTr: '8×8 kış çardağında 10 Çilek, 10 Ananas ve 9 Portakal topla',
    subtitleEn: 'Gather 10 Strawberries, 10 Pineapples, and 9 Oranges across the 8×8 pavilion',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.5c..a5.',
        'c3.DD.2a',
        'aG....Rc',
        'f......f',
        '........',
        '3......2',
        'cR....Ga',
        'a2.DR.3c',
      ],
      8,
    ),
    goals: [
      { id: 'l11_strawberry', type: 'gem', gem: 'ruby', target: 10 },
      { id: 'l11_pineapple', type: 'gem', gem: 'diamond', target: 10 },
      { id: 'l11_orange', type: 'gem', gem: 'gold', target: 9 },
    ],
    starThresholds: [850, 1500, 2250],
    gemSpawnWeights: { ruby: 10, diamond: 10, gold: 9 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.65,
    allowGrandPieces: false,
    rewardGold: 235,
    difficulty: 'easy',
    parMoves: 8,
    hintTr: 'Çardağın 4×4 açık merkezinden satır-sütun kesişimleri kurarak Çilek, Ananas ve Portakalı birlikte topla!',
    hintEn: 'Build intersecting clears through the open 4×4 pavilion heart to sweep Strawberries, Pineapples, and Oranges!',
  },
  {
    id: 12,
    chapterId: 'emerald_sanctum',
    nameTr: 'Zümrüt Köşk',
    nameEn: 'Emerald Pavilion',
    subtitleTr: 'Zümrüt Bahçe Finali — 8×8 köşkte 12 Armut, 12 Çilek ve 10 Üzüm topla',
    subtitleEn: 'Emerald Grove Finale — harvest 12 Pears, 12 Strawberries, and 10 Grapes on 8×8',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.e1RS4s.',
        '3E....S1',
        'e......s',
        '4R....E3',
        '........',
        'cR....Ee',
        'e1.RS.4s',
        '.s3..1e.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'T4_U', color: 'emerald', gems: { 0: 'emerald' } },
      { shapeId: 'O4', color: 'crimson', gems: { 1: 'ruby' } },
      { shapeId: 'I4_H', color: 'sapphire', gems: { 2: 'sapphire' } },
    ],
    goals: [
      { id: 'l12_pear', type: 'gem', gem: 'emerald', target: 12 },
      { id: 'l12_strawberry', type: 'gem', gem: 'ruby', target: 12 },
      { id: 'l12_grape', type: 'gem', gem: 'sapphire', target: 10 },
    ],
    starThresholds: [950, 1650, 2450],
    gemSpawnWeights: { emerald: 12, ruby: 12, sapphire: 10 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.66,
    allowGrandPieces: false,
    rewardGold: 320,
    difficulty: 'easy',
    parMoves: 9,
    isBoss: true,
    hintTr: '2. ve 7. sütunlar 7/8 dolu — ortadaki tek boşluğu kapatarak Armut, Çilek ve Üzüm sütununu anında aç!',
    hintEn: 'Columns 2 and 7 stand at 7/8 — bridge their middle gap to clear a full Pear, Strawberry, and Grape pillar!',
  },

  // =========================================================================
  // CHAPTER 3 — RUBY VAULT (L13–L18: Smooth Easy -> Medium + Gentle Locks Intro)
  // =========================================================================
  {
    id: 13,
    chapterId: 'ruby_vault',
    nameTr: 'Kızıl Giriş',
    nameEn: 'Crimson Gate',
    subtitleTr: '8×8 hibrit hazinede 13 Portakal topla ve 16 Mavi blok temizle',
    subtitleEn: 'Unlock clasps to harvest 13 Oranges and clear 16 Sapphire blocks on 8×8',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'sG.ss.Gs',
        'bs....sb',
        'sV....Vs',
        's......s',
        '........',
        'bG....Gb',
        'sV.ss.Vs',
        '.sG..Gs.',
      ],
      8,
    ),
    goals: [
      { id: 'l13_orange', type: 'gem', gem: 'gold', target: 13 },
      { id: 'l13_sapphire', type: 'color', color: 'sapphire', target: 16 },
    ],
    starThresholds: [1000, 1750, 2600],
    gemSpawnWeights: { gold: 100 },
    colorSpawnWeights: { sapphire: 82, emerald: 18 },
    gemSpawnChance: 0.92,
    tetrominoWeight: 0.67,
    allowGrandPieces: false,
    rewardGold: 260,
    difficulty: 'easy',
    parMoves: 9,
    hintTr: '1., 2., 7. ve 8. sütunlar 6/8 Mavi ve kilitli Portakal dolu — dikey vuruşla iki hedefi birden ilerlet!',
    hintEn: 'Outer columns pack Sapphire blocks and locked Oranges at 6/8 — vertical clears surge both goals together!',
  },
  {
    id: 14,
    chapterId: 'ruby_vault',
    nameTr: 'Kilitli Kasa',
    nameEn: 'Locked Coffer',
    subtitleTr: '8×8 saf üç renkli kasada 12 Kırmızı, 12 Mor ve 12 Altın blok kır',
    subtitleEn: 'Open the 8×8 locked coffer to clear 12 Crimson, 12 Amethyst, and 12 Amber',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.ck..kc.',
        'mu.aa.um',
        'ad....da',
        'cm.ud.mc',
        '........',
        'a......m',
        'ck....kc',
        '.am..ma.',
      ],
      8,
    ),
    goals: [
      { id: 'l14_crimson', type: 'color', color: 'crimson', target: 12 },
      { id: 'l14_amethyst', type: 'color', color: 'amethyst', target: 12 },
      { id: 'l14_amber', type: 'color', color: 'amber', target: 12 },
    ],
    starThresholds: [1100, 1900, 2850],
    gemSpawnWeights: {},
    colorSpawnWeights: { crimson: 34, amethyst: 33, amber: 33 },
    gemSpawnChance: 0,
    tetrominoWeight: 0.67,
    allowGrandPieces: false,
    rewardGold: 270,
    difficulty: 'easy',
    parMoves: 10,
    hintTr: '2. ve 7. sütunlar 7/8 dolu — ortadaki tek boşluktan kilitli Kırmızı, Mor ve Altın katmanlarını birlikte kır!',
    hintEn: 'Columns 2 and 7 sit at 7/8 — bridge their gap to crack locked Crimson, Amethyst, and Amber tiers together!',
  },
  {
    id: 15,
    chapterId: 'ruby_vault',
    nameTr: 'Altın Halka',
    nameEn: 'Golden Ring',
    subtitleTr: '8×8 altın halkada 16 Çilek ve 18 Armut hasadı yap',
    subtitleEn: 'Balanced 8×8 harvest — gather 16 Strawberries and 18 Pears!',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.cB..Bc.',
        'eE.ce.Ee',
        'cR....Rc',
        'E......E',
        'R......R',
        'eN....Ne',
        'cE.RE.Ec',
        '.eR..Re.',
      ],
      8,
    ),
    goals: [
      { id: 'l15_strawberry', type: 'gem', gem: 'ruby', target: 16 },
      { id: 'l15_pear', type: 'gem', gem: 'emerald', target: 18 },
    ],
    starThresholds: [1150, 2000, 3000],
    gemSpawnWeights: { ruby: 16, emerald: 18 },
    gemSpawnChance: 0.92,
    tetrominoWeight: 0.68,
    allowGrandPieces: false,
    rewardGold: 280,
    difficulty: 'medium',
    parMoves: 10,
    hintTr: '4×4 açık kalbi kullanarak 16 Çilek ve 18 Armutu akıcı kombolarla kolayca topla!',
    hintEn: 'Use the spacious open 4×4 center to sweep 16 Strawberries and 18 Pears in smooth combos!',
  },
  {
    id: 16,
    chapterId: 'ruby_vault',
    nameTr: 'Yakut Mozaik',
    nameEn: 'Ruby Mosaic',
    subtitleTr: '8×8 mozaikte 14 Portakal, 16 Üzüm ve 14 Ananas topla',
    subtitleEn: 'Harvest 14 Oranges, 16 Grapes, and 14 Pineapples across an 8×8 mosaic',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.a2DD2a.',
        'sP.VV.Ps',
        'G.s..y.D',
        '4.G..S.5',
        'a2.SD.4s',
        'S......D',
        'a5....4s',
        '.a....s.',
      ],
      8,
    ),
    goals: [
      { id: 'l16_orange', type: 'gem', gem: 'gold', target: 14 },
      { id: 'l16_grape', type: 'gem', gem: 'sapphire', target: 16 },
      { id: 'l16_pineapple', type: 'gem', gem: 'diamond', target: 14 },
    ],
    starThresholds: [1300, 2250, 3350],
    gemSpawnWeights: { gold: 14, sapphire: 16, diamond: 14 },
    gemSpawnChance: 0.92,
    tetrominoWeight: 0.68,
    allowGrandPieces: false,
    rewardGold: 290,
    difficulty: 'medium',
    parMoves: 11,
    hintTr: '1., 2. ve 5. sıralar 6/8 dolu — Portakal, Üzüm ve Ananas şeritlerini art arda temizle!',
    hintEn: 'Rows 1, 2, and 5 each hold 6/8 cells — close them early to sweep Oranges, Grapes, and Pineapples!',
  },
  {
    id: 17,
    chapterId: 'ruby_vault',
    nameTr: 'İkiz Hazine',
    nameEn: 'Twin Vaults',
    subtitleTr: '8×8 hibrit hazinede 15 Çilek, 16 Armut ve 18 Mor blok temizle',
    subtitleEn: 'Harvest 15 Strawberries & 16 Pears while clearing 18 Amethyst blocks on 8×8',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'uBE..EBu',
        'Rm....mR',
        'Nm....mN',
        'mR.mm.Em',
        '.m.RE.m.',
        'uN....Nu',
        'Em....mE',
        'm......m',
      ],
      8,
    ),
    goals: [
      { id: 'l17_strawberry', type: 'gem', gem: 'ruby', target: 15 },
      { id: 'l17_pear', type: 'gem', gem: 'emerald', target: 16 },
      { id: 'l17_amethyst', type: 'color', color: 'amethyst', target: 18 },
    ],
    starThresholds: [1400, 2400, 3550],
    gemSpawnWeights: { ruby: 48, emerald: 52 },
    colorSpawnWeights: { amethyst: 82, amber: 18 },
    gemSpawnChance: 0.92,
    tetrominoWeight: 0.69,
    allowGrandPieces: false,
    rewardGold: 300,
    difficulty: 'medium',
    parMoves: 11,
    hintTr: 'Dış sütunlarda Mor bloklar ve kilitli meyveler 7/8 dizili — tek hamleyle Çilek, Armut ve Moru ilerlet!',
    hintEn: 'Outer columns pack Amethyst blocks and locked fruits at 7/8 — cap a gap to hit all three goals!',
  },
  {
    id: 18,
    chapterId: 'ruby_vault',
    nameTr: 'Kızıl Hazine Odası',
    nameEn: 'Crimson Treasury',
    subtitleTr: 'Yakut Hazine Boss — 18 Çilek, 20 Armut ve 16 Ananas topla',
    subtitleEn: 'Ruby Vault Boss — harvest 18 Strawberries, 20 Pears, and 16 Pineapples',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'oB.ee.Bo',
        'HR.ZZ.EM',
        'cN....Nc',
        'cR.ee.Ec',
        'yD.ER.Dy',
        'R......E',
        'c......e',
        '.c....e.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'DOM2_V', color: 'crimson', gems: { 0: 'ruby' } },
      { shapeId: 'O4', color: 'emerald', gems: { 1: 'emerald' } },
      { shapeId: 'LINE3_H', color: 'cyan', gems: { 1: 'diamond' } },
    ],
    goals: [
      { id: 'l18_strawberry', type: 'gem', gem: 'ruby', target: 18 },
      { id: 'l18_pear', type: 'gem', gem: 'emerald', target: 20 },
      { id: 'l18_pineapple', type: 'gem', gem: 'diamond', target: 16 },
    ],
    starThresholds: [1550, 2650, 3900],
    gemSpawnWeights: { ruby: 18, emerald: 20, diamond: 16 },
    gemSpawnChance: 0.92,
    tetrominoWeight: 0.69,
    allowGrandPieces: false,
    rewardGold: 400,
    difficulty: 'medium',
    parMoves: 12,
    isBoss: true,
    hintTr: '1. veya 8. sütunu kapatıp 2. sıradaki Satır Işını ve 2× Çarpanı çalıştır — Çilek, Armut ve Ananas yağsın!',
    hintEn: 'Cap column 1 or 8 to trigger Row Beam and 2× Multiplier — showering Strawberries, Pears, and Pineapples!',
  },

  // =========================================================================
  // CHAPTER 4 — SAPPHIRE SPIRE (L19–24: Comfortable Medium 8×8 + Crystal Ice)
  // =========================================================================
  {
    id: 19,
    chapterId: 'sapphire_spire',
    nameTr: 'Safir Kule',
    nameEn: 'Sapphire Tower',
    subtitleTr: '8×8 saf renk kulesinde 20 Mavi ve 22 Yeşil bloğu buzdan kurtar',
    subtitleEn: 'Melt crystal ice to clear 20 Sapphire and 22 Emerald blocks on 8×8',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'ss.TT.ee',
        's.eTTe.s',
        'e.9..7.e',
        '.sX..Te.',
        'e.s..e.s',
        'se....es',
        'e7....9s',
        '.s....e.',
      ],
      8,
    ),
    goals: [
      { id: 'l19_sapphire', type: 'color', color: 'sapphire', target: 20 },
      { id: 'l19_emerald', type: 'color', color: 'emerald', target: 22 },
    ],
    starThresholds: [1600, 2750, 4050],
    gemSpawnWeights: {},
    colorSpawnWeights: { sapphire: 48, emerald: 52 },
    gemSpawnChance: 0,
    tetrominoWeight: 0.7,
    allowGrandPieces: false,
    rewardGold: 325,
    difficulty: 'medium',
    parMoves: 12,
    hintTr: 'Üstteki 6/8 buzlu Mavi ve Yeşil sıraları hızla kırarak kalın kristal kuleyi erit!',
    hintEn: 'Close the 6/8 iced upper rows early to fracture the Sapphire and Emerald crystal tower!',
  },
  {
    id: 20,
    chapterId: 'sapphire_spire',
    nameTr: 'Buzul Köprü',
    nameEn: 'Glacial Bridge',
    subtitleTr: '8×8 ikiz buzul köprülerde 22 Çilek ve 24 Ananas topla',
    subtitleEn: 'Gather 22 Strawberries and 24 Pineapples across twin 8×8 glacial bridges',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'c3.JJ.5y',
        'R.cRDy.D',
        'c......y',
        '........',
        'y......c',
        'Q.yDRc.J',
        'c5.DR.3y',
        'ccR..Dyy',
      ],
      8,
    ),
    goals: [
      { id: 'l20_strawberry', type: 'gem', gem: 'ruby', target: 22 },
      { id: 'l20_pineapple', type: 'gem', gem: 'diamond', target: 24 },
    ],
    starThresholds: [1700, 2900, 4300],
    gemSpawnWeights: { ruby: 22, diamond: 24 },
    gemSpawnChance: 0.92,
    tetrominoWeight: 0.7,
    allowGrandPieces: false,
    rewardGold: 335,
    difficulty: 'medium',
    parMoves: 13,
    hintTr: '1. ve 8. sütunlar 7/8 dolu — ortadaki tek boşluğu kapatıp Çilek ve Ananas köprülerini sars!',
    hintEn: 'Outer columns sit at 7/8 — bridge their middle gap for instant Strawberry and Pineapple column sweeps!',
  },
  {
    id: 21,
    chapterId: 'sapphire_spire',
    nameTr: 'Gök Kubbe',
    nameEn: 'Starlight Dome',
    subtitleTr: '8×8 yıldız kubbesinde 18 Armut, 20 Portakal ve 18 Üzüm topla',
    subtitleEn: 'Harvest 18 Pears, 20 Oranges, and 18 Grapes beneath the 8×8 starlight dome',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'eeK..Wee',
        's4.GE.2a',
        'P.e..a.N',
        'aG.II.Se',
        'W.s..e.I',
        'V......P',
        'e1....4s',
        '.e....s.',
      ],
      8,
    ),
    goals: [
      { id: 'l21_pear', type: 'gem', gem: 'emerald', target: 18 },
      { id: 'l21_orange', type: 'gem', gem: 'gold', target: 20 },
      { id: 'l21_grape', type: 'gem', gem: 'sapphire', target: 18 },
    ],
    starThresholds: [1850, 3150, 4650],
    gemSpawnWeights: { emerald: 18, gold: 20, sapphire: 18 },
    gemSpawnChance: 0.92,
    tetrominoWeight: 0.7,
    allowGrandPieces: false,
    rewardGold: 345,
    difficulty: 'medium',
    parMoves: 13,
    hintTr: 'Dış sütunlarda kilitli ve buzlu Armut, Portakal ve Üzümler 7/8 dizili — köşe bloğuyla hepsini sars!',
    hintEn: 'Outer columns stack locked & iced Pears, Oranges, and Grapes at 7/8 — cap either corner to break them!',
  },
  {
    id: 22,
    chapterId: 'sapphire_spire',
    nameTr: 'Kristal Sarkaç',
    nameEn: 'Crystal Pendulum',
    subtitleTr: '8×8 hibrit sarkaçta 20 Ananas topla, 20 Mor ve 20 Kırmızı blok temizle',
    subtitleEn: 'Harvest 20 Pineapples and clear 20 Amethyst & 20 Crimson blocks in the pendulum',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'c.mJJm.c',
        '.0.FF.6.',
        'm.cUUc.m',
        'c5.DD.5c',
        'mF.mc.Um',
        'c......m',
        'D......D',
        '.m....c.',
      ],
      8,
    ),
    goals: [
      { id: 'l22_pineapple', type: 'gem', gem: 'diamond', target: 20 },
      { id: 'l22_amethyst', type: 'color', color: 'amethyst', target: 20 },
      { id: 'l22_crimson', type: 'color', color: 'crimson', target: 20 },
    ],
    starThresholds: [1950, 3300, 4850],
    gemSpawnWeights: { diamond: 100 },
    colorSpawnWeights: { amethyst: 50, crimson: 50 },
    gemSpawnChance: 0.92,
    tetrominoWeight: 0.7,
    allowGrandPieces: false,
    rewardGold: 355,
    difficulty: 'medium',
    parMoves: 14,
    hintTr: 'Alt 3×4 boşluktan yukarı dikey şeritler örerek buzlu Ananas, Mor ve Kırmızı blokları birlikte kır!',
    hintEn: 'Weave columns upward from the open 3×4 base to cleave iced Pineapples, Amethyst, and Crimson together!',
  },
  {
    id: 23,
    chapterId: 'sapphire_spire',
    nameTr: 'Yıldız Rasathanesi',
    nameEn: 'Star Observatory',
    subtitleTr: '8×8 yıldız haritasında 24 Üzüm ve 26 Ananas topla',
    subtitleEn: 'Thaw 24 Grapes and 26 Pineapples across the 8×8 star chart',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'S.4JJ4.D',
        'mI.sy.Jm',
        'y.ISJD.s',
        'sm....my',
        '........',
        '.s....y.',
        'mI.JJ.Im',
        'J4.SD.5I',
      ],
      8,
    ),
    goals: [
      { id: 'l23_grape', type: 'gem', gem: 'sapphire', target: 24 },
      { id: 'l23_pineapple', type: 'gem', gem: 'diamond', target: 26 },
    ],
    starThresholds: [2050, 3450, 5100],
    gemSpawnWeights: { sapphire: 24, diamond: 26 },
    gemSpawnChance: 0.92,
    tetrominoWeight: 0.7,
    allowGrandPieces: false,
    rewardGold: 365,
    difficulty: 'medium',
    parMoves: 14,
    hintTr: '5. sıradaki açık koridoru koruyup 6/8 buzlu Üzüm ve Ananas şeritlerini seri kombolarla erit.',
    hintEn: 'Keep row 5 clear while firing rapid combos across the 6/8 iced Grape and Pineapple bands!',
  },
  {
    id: 24,
    chapterId: 'sapphire_spire',
    nameTr: 'Safir Zirvesi',
    nameEn: 'Sapphire Pinnacle',
    subtitleTr: 'Safir Gökler Boss — 22 Çilek, 24 Armut ve 22 Portakal topla',
    subtitleEn: 'Sapphire Spire Boss — harvest 22 Strawberries, 24 Pears, and 22 Oranges',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.e.WW.c.',
        'a.eKQe.a',
        'B1.ea.2V',
        'CK.ce.QM',
        'cR.WW.Ga',
        'N......B',
        'e3....1a',
        '.c....e.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'DOM2_H', color: 'crimson', gems: { 0: 'ruby' } },
      { shapeId: 'O4', color: 'emerald', gems: { 1: 'emerald' } },
      { shapeId: 'LINE3_H', color: 'amber', gems: { 2: 'gold' } },
    ],
    goals: [
      { id: 'l24_strawberry', type: 'gem', gem: 'ruby', target: 22 },
      { id: 'l24_pear', type: 'gem', gem: 'emerald', target: 24 },
      { id: 'l24_orange', type: 'gem', gem: 'gold', target: 22 },
    ],
    starThresholds: [2200, 3700, 5500],
    gemSpawnWeights: { ruby: 22, emerald: 24, gold: 22 },
    gemSpawnChance: 0.92,
    tetrominoWeight: 0.7,
    allowGrandPieces: false,
    rewardGold: 480,
    difficulty: 'medium',
    parMoves: 15,
    isBoss: true,
    hintTr: '4. sıradaki Sütun Işını ve 2× Çarpanı çalıştırıp buzlu Çilek, Armut ve Portakalları temizle!',
    hintEn: 'Trigger row 4’s Column Beam and 2× Multiplier to clear straight through iced Strawberries, Pears, and Oranges!',
  },

  // =========================================================================
  // CHAPTER 5 — DIAMOND CROWN (L25–30: World 1 Finale — Grand Pieces Unlock!)
  // =========================================================================
  {
    id: 25,
    chapterId: 'diamond_crown',
    nameTr: 'Elmas Kapı',
    nameEn: 'Diamond Archway',
    subtitleTr: '8×8 saf üç renkli kemerde 22 Kırmızı, 22 Mavi ve 22 Altın temizle',
    subtitleEn: 'Clear 22 Crimson, 22 Sapphire, and 22 Amber blocks through the 8×8 archway',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'ck.aa.kc',
        'b.sccs.b',
        '8.a..s.6',
        'a.9ss8.c',
        'c6....9s',
        'd......b',
        'as....ca',
        '.s....c.',
      ],
      8,
    ),
    goals: [
      { id: 'l25_crimson', type: 'color', color: 'crimson', target: 22 },
      { id: 'l25_sapphire', type: 'color', color: 'sapphire', target: 22 },
      { id: 'l25_amber', type: 'color', color: 'amber', target: 22 },
    ],
    starThresholds: [2250, 3800, 5600],
    gemSpawnWeights: {},
    colorSpawnWeights: { crimson: 34, sapphire: 33, amber: 33 },
    gemSpawnChance: 0,
    tetrominoWeight: 0.7,
    allowGrandPieces: true,
    rewardGold: 380,
    difficulty: 'medium',
    parMoves: 15,
    hintTr: 'Büyük parçalar açıldı! 1. ve 8. sütunlar 7/8 dolu — alt köşeyi kapatarak Kırmızı, Mavi ve Altını aç!',
    hintEn: 'Grand pieces unlock here! Outer columns sit at 7/8 — cap either bottom corner to unlock all three colors!',
  },
  {
    id: 26,
    chapterId: 'diamond_crown',
    nameTr: 'İmparatorluk Mührü',
    nameEn: 'Imperial Seal',
    subtitleTr: '8×8 mühürde 25 Çilek, 27 Üzüm ve 24 Armut üçlü hasadı',
    subtitleEn: 'Unseal the 8×8 crest to harvest 25 Strawberries, 27 Grapes, and 24 Pears',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.cK..Is.',
        'B3.ES.4P',
        '1.oRSo.3',
        'N4.RE.1B',
        'sQ.oo.Ke',
        'P......N',
        'c3....4s',
        '.o....o.',
      ],
      8,
    ),
    goals: [
      { id: 'l26_strawberry', type: 'gem', gem: 'ruby', target: 25 },
      { id: 'l26_grape', type: 'gem', gem: 'sapphire', target: 27 },
      { id: 'l26_pear', type: 'gem', gem: 'emerald', target: 24 },
    ],
    starThresholds: [2400, 4050, 6000],
    gemSpawnWeights: { ruby: 25, sapphire: 27, emerald: 24 },
    gemSpawnChance: 0.92,
    tetrominoWeight: 0.7,
    allowGrandPieces: true,
    rewardGold: 384,
    difficulty: 'medium',
    parMoves: 15,
    hintTr: '3. ve 6. sütunlardan dikey çubuk indirip Çilek, Üzüm ve Armut sıralarını zincirleme temizle!',
    hintEn: 'Drop vertical bars down columns 3 and 6 to sweep Strawberry, Grape, and Pear rows in a chain!',
  },
  {
    id: 27,
    chapterId: 'diamond_crown',
    nameTr: 'Beş Mücevher Sarayı',
    nameEn: 'Five-Jewel Palace',
    subtitleTr: '8×8 hibrit sarayda 24 Armut, 24 Portakal ve 26 Mor blok topla',
    subtitleEn: 'Harvest 24 Pears & 24 Oranges while clearing 26 Amethyst blocks on 8×8',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'mV.GG.Vm',
        'mE.mm.Em',
        'mG.mm.Gm',
        'N.E..G.V',
        '1U.GE.U2',
        'u......u',
        'm0....0m',
        '.m....m.',
      ],
      8,
    ),
    goals: [
      { id: 'l27_pear', type: 'gem', gem: 'emerald', target: 24 },
      { id: 'l27_orange', type: 'gem', gem: 'gold', target: 24 },
      { id: 'l27_amethyst', type: 'color', color: 'amethyst', target: 26 },
    ],
    starThresholds: [2500, 4200, 6250],
    gemSpawnWeights: { emerald: 50, gold: 50 },
    colorSpawnWeights: { amethyst: 82, sapphire: 18 },
    gemSpawnChance: 0.92,
    tetrominoWeight: 0.7,
    allowGrandPieces: true,
    rewardGold: 388,
    difficulty: 'medium',
    parMoves: 16,
    hintTr: 'Üstteki 6/8 Mor saray katlarını dikey parçalarla kes — Armut, Portakal ve Mor bloklar aynı anda erisin!',
    hintEn: 'Slice through the 6/8 Amethyst palace tiers vertically to collect Pears, Oranges, and Amethyst together!',
  },
  {
    id: 28,
    chapterId: 'diamond_crown',
    nameTr: 'Buzdan Taht',
    nameEn: 'Frozen Throne',
    subtitleTr: '8×8 buzdan tahtta 26 Çilek, 26 Ananas ve 25 Üzüm topla',
    subtitleEn: 'Thaw the 8×8 Frozen Throne for 26 Strawberries, 26 Pineapples, and 25 Grapes',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'yJ.53.Qc',
        'I4.ZB.5J',
        'sQ.JI.Qs',
        'I.sDRc.J',
        'o4.sy.3o',
        'Z......B',
        's......c',
        '.o....o.',
      ],
      8,
    ),
    goals: [
      { id: 'l28_strawberry', type: 'gem', gem: 'ruby', target: 26 },
      { id: 'l28_pineapple', type: 'gem', gem: 'diamond', target: 26 },
      { id: 'l28_grape', type: 'gem', gem: 'sapphire', target: 25 },
    ],
    starThresholds: [2650, 4450, 6600],
    gemSpawnWeights: { ruby: 26, diamond: 26, sapphire: 25 },
    gemSpawnChance: 0.92,
    tetrominoWeight: 0.69,
    allowGrandPieces: true,
    rewardGold: 392,
    difficulty: 'hard',
    parMoves: 16,
    hintTr: '1. ve 8. sütunlar 7/8 buzlu meyve dolu — köşeyi kapatıp Çilek, Ananas ve Üzümleri çabuk erit!',
    hintEn: 'Outer columns sit at 7/8 iced fruit — cap a corner to thaw Strawberries, Pineapples, and Grapes fast!',
  },
  {
    id: 29,
    chapterId: 'diamond_crown',
    nameTr: 'Gökkuşağı Hazinesi',
    nameEn: 'Prismatic Vault',
    subtitleTr: '8×8 saf üç renkli sınavda 26 Yeşil, 26 Mor ve 26 Pembe blok temizle',
    subtitleEn: '8×8 pure-color trial — clear 26 Emerald, 26 Amethyst, and 26 Rose blocks',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'eg.YY.ge',
        'u7.mm.pu',
        'T.rYYr.T',
        'w0.TU.7w',
        'g.muum.g',
        'u......w',
        'e......r',
        '.m....m.',
      ],
      8,
    ),
    goals: [
      { id: 'l29_emerald', type: 'color', color: 'emerald', target: 26 },
      { id: 'l29_amethyst', type: 'color', color: 'amethyst', target: 26 },
      { id: 'l29_rose', type: 'color', color: 'rose', target: 26 },
    ],
    starThresholds: [2750, 4600, 6800],
    gemSpawnWeights: {},
    colorSpawnWeights: { emerald: 34, amethyst: 33, rose: 33 },
    gemSpawnChance: 0,
    tetrominoWeight: 0.69,
    allowGrandPieces: true,
    rewardGold: 396,
    difficulty: 'hard',
    parMoves: 16,
    hintTr: 'Üstteki beş 6/8 Yeşil, Mor ve Pembe sırasını seri temizliklerle tamamlayıp Altın Tempo’da renk sınavını aş!',
    hintEn: 'Chain clears across the five 6/8 Emerald, Amethyst, and Rose rows to complete the pure-color trial!',
  },
  {
    id: 30,
    chapterId: 'diamond_crown',
    nameTr: 'Aurelia İmparatorluk Tacı',
    nameEn: 'Aurelia Imperial Crown',
    subtitleTr: '1. Dünya Finali — 30 Çilek, 32 Armut ve 28 Ananas hasadı!',
    subtitleEn: 'World 1 Finale — harvest 30 Strawberries, 32 Pears, and 28 Pineapples!',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'J..DD..J',
        'cB.KK.Ne',
        'B1.JQ.3N',
        'K5.ER.5K',
        '*N.ZB.BM',
        'oD....Eo',
        'cR....Ee',
        '.y....e.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'I4_V', color: 'crimson', gems: { 1: 'ruby' } },
      { shapeId: 'I4_V', color: 'emerald', gems: { 2: 'emerald' } },
      { shapeId: 'O4', color: 'cyan', gems: { 0: 'diamond' } },
    ],
    goals: [
      { id: 'l30_strawberry', type: 'gem', gem: 'ruby', target: 30 },
      { id: 'l30_pear', type: 'gem', gem: 'emerald', target: 32 },
      { id: 'l30_pineapple', type: 'gem', gem: 'diamond', target: 28 },
    ],
    starThresholds: [2950, 4950, 7300],
    gemSpawnWeights: { ruby: 30, emerald: 32, diamond: 28 },
    gemSpawnChance: 0.92,
    tetrominoWeight: 0.69,
    allowGrandPieces: true,
    rewardGold: 600,
    difficulty: 'hard',
    parMoves: 17,
    isBoss: true,
    hintTr: 'İki dikey I-çubuğu 3. ve 6. boş sütunlara indir — Prizma, 2× Çarpan ve 4 meyve sırası birden açılsın!',
    hintEn: 'Drop both vertical I-bars into open columns 3 and 6 to trigger Prism, 2× Multiplier, and a 4-row fruit harvest!',
  },
];

// =========================================================================
// WORLDS 2–4 (L31–L120): 90 ARCHITECTURAL FULL 8×8 LEVELS ACROSS 3 WORLDS
//   World 2 (L31–L60): Deniz Feneri / Lighthouse
//   World 3 (L61–L90): Kale / Fortress Castle
//   World 4 (L91–L120): Kraliyet Şatosu / Royal Chateau
// 24 distinct symmetric 8×8 silhouettes, 60 Pure Fruit + 15 Hybrid + 15 Pure Color,
// 15 Boss Vaults with special power-cells, zero blocked cells, zero stray fruits!
// =========================================================================

interface ExpandedBoardSkeleton {
  id: string;
  rows: readonly string[];
  tipTr: string;
  tipEn: string;
}

/**
 * 24 distinct symmetric 8×8 skeletons (26–34 filled cells, 30–38 empty cells,
 * max 6 filled per row/column, guaranteed contiguous 3×3 opening):
 *   '.' empty | 'A','a' primary | 'B','b' secondary | 'C','c' tertiary
 *   'x' gemless architectural frame | 'P','Q' Boss / Imperial power-cell slots
 */
const EXPANDED_BOARD_SKELETONS: readonly ExpandedBoardSkeleton[] = [
  {
    id: 'harbor_pier',
    rows: [
      'Aax..xaA',
      'Bb....bB',
      'Cx.PQ.xC',
      'aB....Ba',
      'Ac....cA',
      'B......B',
      '.x....x.',
      '........',
    ],
    tipTr: 'Üstteki 6/8 iskele şeritlerini ortadaki boşluktan kesip alttaki geniş alanda kombo kur',
    tipEn: 'Cut the upper 6/8 pier lanes through the center gap and stage combos in the open lower bay',
  },
  {
    id: 'sea_arch',
    rows: [
      '.AaBBaA.',
      'Cx....xC',
      'Pb....bQ',
      'A......A',
      'B......B',
      'aC....Ca',
      '.cx..xc.',
      '........',
    ],
    tipTr: 'Kemerin ortasındaki 3×3 boşluğu koruyup yan sütunları tek seferde boşalt',
    tipEn: 'Protect the central 3×3 arch pocket while collapsing both side columns together',
  },
  {
    id: 'twin_breakwaters',
    rows: [
      'AaB..BaA',
      'bx....xb',
      'C......C',
      '.P....Q.',
      '........',
      'Bc....cB',
      'AxC..CxA',
      '.ab..ba.',
    ],
    tipTr: 'Üst ve alt dalgakıranların ortasındaki 2 sütunluk kanalı dikey çubuklarla kapat',
    tipEn: 'Bridge the 2-column channel splitting the upper and lower breakwaters with vertical bars',
  },
  {
    id: 'compass_rose',
    rows: [
      '..AaBa..',
      '.bC..Cb.',
      'Ax.PQ.xA',
      'B..ac..B',
      'a..cC..a',
      '...AB...',
      '...xx...',
      '........',
    ],
    tipTr: 'Pusulanın merkez eksenini temizleyip alt köşelerdeki geniş 3×3 cepleri seri komboya çevir',
    tipEn: 'Clear the compass axis first and turn both wide lower 3×3 pockets into chain combos',
  },
  {
    id: 'beacon_tower',
    rows: [
      '.Aa..aA.',
      'BbC..CBb',
      'PxA..AxQ',
      'cB....Bc',
      'aC....Ca',
      '.b....b.',
      '.x....x.',
      'A......A',
    ],
    tipTr: 'Kule duvarlarındaki 6/8 üst sıraları orta koridordan tamamlayıp aşağıya doğru aç',
    tipEn: 'Complete the twin 6/8 upper tower tiers through the center shaft and open downward',
  },
  {
    id: 'anchor_cross',
    rows: [
      '...AB...',
      '...ab...',
      '...PQ...',
      'Aa.cx.aA',
      'BbC..CBb',
      '.xA..Ax.',
      '..BcCB..',
      '...ax...',
    ],
    tipTr: 'Üst köşelerdeki iki 3×3 açıklığı kullanarak orta çapa kemerini art arda patlat',
    tipEn: 'Use both open upper 3×3 bays to burst the heavy central anchor belt in back-to-back clears',
  },
  {
    id: 'bastion_keep',
    rows: [
      'Aa.BC.aA',
      'bP.xx.Qb',
      'CA....AC',
      'Bc....cB',
      'a......a',
      '.B....B.',
      'Cx....xC',
      '.ab..ba.',
    ],
    tipTr: 'Burcun 6/8 yan duvarlarını iç avludaki geniş boşluktan besleyip ikili satır kır',
    tipEn: 'Feed the 6/8 bastion flanks from the spacious inner courtyard for double-line clears',
  },
  {
    id: 'drawbridge',
    rows: [
      'Aa....aA',
      'bB....Bb',
      'C......C',
      'aP.AB.Qa',
      'Bc.Cx.cB',
      '.x....x.',
      'Ab....bA',
      '..C..C..',
    ],
    tipTr: 'Orta asma köprüdeki iki 6/8 sırayı tek kare veya L parçayla eşzamanlı indir',
    tipEn: 'Drop the twin 6/8 central drawbridge rows simultaneously using compact squares or L-pieces',
  },
  {
    id: 'battlement_wall',
    rows: [
      'A.aBBa.A',
      'bCx..xCb',
      'cP....Qc',
      'AB....BA',
      'a......a',
      'C......C',
      '.bx..xb.',
      '..A..A..',
    ],
    tipTr: 'Üst sur mazgalındaki ikili 6/8 şeridi kapatıp kenar sütunları domino gibi devir',
    tipEn: 'Seal the upper 6/8 battlement ridges and topple the outer flank columns like dominoes',
  },
  {
    id: 'citadel_gate',
    rows: [
      '.Aa..aA.',
      'bBC..CBb',
      'xP.ac.Qx',
      'CA....AC',
      'Bb....bB',
      'a......a',
      'Cx....xC',
      '.B....B.',
    ],
    tipTr: 'Hisar kapısının 6/8 sağ ve sol sütunlarını merkez avluyla çapraz temizle',
    tipEn: 'Cross-clear the twin 6/8 citadel gateposts directly through the open central bailey',
  },
  {
    id: 'rampart_diamond',
    rows: [
      '..aABa..',
      '.bC..Cb.',
      'AxP..QxA',
      'Bc.ac.cB',
      '.AB..BA.',
      'x......x',
      'C......C',
      '........',
    ],
    tipTr: 'Elmas surun ortasındaki iki 6/8 hattı kırıp alt 3×6 avluda rahatça yeni seri hazırla',
    tipEn: 'Crack the twin 6/8 diamond rampart rows and rebuild combos freely in the lower 3×6 bay',
  },
  {
    id: 'portcullis_vault',
    rows: [
      'Aa.BB.aA',
      'xC.ac.Cx',
      'bP....Qb',
      'A.C..C.A',
      'B......B',
      '.a....a.',
      'bx....xb',
      '..A..A..',
    ],
    tipTr: 'Parmaklık üstündeki 6/8 çift sırayı 3. ve 6. sütunlardan delip hazineyi aç',
    tipEn: 'Pierce the upper 6/8 portcullis rows via columns 3 and 6 to unlock the vault below',
  },
  {
    id: 'chateau_gallery',
    rows: [
      '.AaBBaA.',
      'bC.PQ.Cb',
      'xA.ac.Ax',
      'Bc....cB',
      'a......a',
      '.B....B.',
      'Cx....xC',
      '..b..b..',
    ],
    tipTr: 'Üst üç 6/8 galeri sırasını dikey parçalarla birleştirip tek hamlede üçlü temizlik yakala',
    tipEn: 'Thread vertical pieces across the three upper 6/8 gallery rows for a triple-line sweep',
  },
  {
    id: 'grand_staircase',
    rows: [
      'AaB.....',
      'bCxA....',
      'cP.Ba...',
      '.xA.Cb..',
      '..bC.Ax.',
      '...aB.Qc',
      '....AxCb',
      '.....BaA',
    ],
    tipTr: 'Çapraz merdivenin iki yanındaki 3×3 salonları dengeleyerek satır ve sütunu birlikte patlat',
    tipEn: 'Balance both open 3×3 diagonal salons to trigger intersecting row-and-column sweeps',
  },
  {
    id: 'starlight_rotunda',
    rows: [
      '..ABBA..',
      '.aC..Ca.',
      'bP.xx.Qb',
      'Ac.BC.cA',
      'B......B',
      '.a....a.',
      'xC....Cx',
      '..b..b..',
    ],
    tipTr: 'Kubbe ortasındaki iki 6/8 kemeri temizleyip alttaki 3×4 odada yüksek çarpanlı seri kur',
    tipEn: 'Clear both 6/8 rotunda arches first and build high-multiplier streaks in the lower 3×4 hall',
  },
  {
    id: 'mirror_arcade',
    rows: [
      'Aa.BC.aA',
      'bPx..xQb',
      'C......C',
      'A......A',
      '.B....B.',
      'ca....ac',
      'Bx.AC.xB',
      '..b..b..',
    ],
    tipTr: 'Üst ve alt aynalı 6/8 kemerleri merkez boşluk üzerinden aynı sütun hamlesiyle vur',
    tipEn: 'Strike both mirrored 6/8 arcades along the same column line through the open center hall',
  },
  {
    id: 'throne_canopy',
    rows: [
      'Aa.BB.aA',
      'bCx..xCb',
      'CP.ac.QC',
      'AB.CA.BA',
      'a......a',
      '.b....b.',
      'xC....Cx',
      '..A..A..',
    ],
    tipTr: 'Üstteki dört 6/8 taht katını 3. ve 6. sütunlardan keserek devasa çoklu satır temizle',
    tipEn: 'Slice down columns 3 and 6 through all four 6/8 canopy tiers for a massive multi-row burst',
  },
  {
    id: 'sovereign_vault',
    rows: [
      'AaB..BaA',
      'bC.ac.Cb',
      'xP.AB.Qx',
      'Ca.BC.aC',
      'B......B',
      '.A....A.',
      'bx....xb',
      '..C..C..',
    ],
    tipTr: 'Büyük hazinenin dört 6/8 katını dikey çubuklarla yarıp alt 3×4 avludan final kombosu kur',
    tipEn: 'Cleave all four 6/8 sovereign tiers with vertical bars and launch your finale from the 3×4 court',
  },
  {
    id: 'coastal_terrace',
    rows: [
      'AaB..BaA',
      'CbP..QbC',
      'xA.ac.Ax',
      'B......B',
      'aC....Ca',
      'b......b',
      '.x....x.',
      '..A..A..',
    ],
    tipTr: 'Üç katlı 6/8 teras balkonunu ortadan açıp yan sütunları Altın Tempo’da topla',
    tipEn: 'Open the three 6/8 coastal terrace tiers down the middle and sweep the flanks on Golden Rush',
  },
  {
    id: 'twin_lanterns',
    rows: [
      '.AB..BA.',
      'aCx..xCa',
      'BPb..bQB',
      'cA....Ac',
      'aB....Ba',
      'xC....Cx',
      '.b....b.',
      '..A..A..',
    ],
    tipTr: 'İki fener sütununun ortasındaki boş kanala dikey bloklar yerleştirip çift satır indir',
    tipEn: 'Drop vertical blocks down the central shaft between both lantern towers for crisp double clears',
  },
  {
    id: 'wave_crown',
    rows: [
      'A..BB..A',
      'ab.PQ.ba',
      'CxA..AxC',
      'Bc....cB',
      'aA....Aa',
      '.b....b.',
      '........',
      '..x..x..',
    ],
    tipTr: 'Dalga tacındaki 6/8 orta sıraları erken açıp alt taraftaki açık deniz şeridini komboya ayır',
    tipEn: 'Open the 6/8 wave-crown middle rows early and reserve the open lower expanse for big combos',
  },
  {
    id: 'moat_fortress',
    rows: [
      'AaB..BaA',
      'bCx..xCb',
      'cP....Qc',
      'A......A',
      'B......B',
      '.a....a.',
      'xC.AB.Cx',
      '.b.ac.b.',
    ],
    tipTr: 'Üst sur ve alt hendek 6/8 şeritlerini merkez 3×4 havuzdan besleyip sütun kombosu yakala',
    tipEn: 'Feed both the upper rampart and lower moat 6/8 belts from the central 3×4 bay for column combos',
  },
  {
    id: 'imperial_diadem',
    rows: [
      'A..BC..A',
      'ab.PQ.ba',
      'CxA..AxC',
      'Bc.ab.cB',
      'A......A',
      '.C....C.',
      'bB....Bb',
      '..x..x..',
    ],
    tipTr: 'Diademin üç 6/8 taşlı sırasını orta boşluktan kesip dış sütunları zincirleme temizle',
    tipEn: 'Cut across the three 6/8 diadem tiers from the center opening to chain-clear the outer pillars',
  },
  {
    id: 'chateau_spire',
    rows: [
      '...AB...',
      '...aC...',
      '...PQ...',
      '..bxxb..',
      '.Ac..cA.',
      'BaC..CaB',
      'xB.ab.Bx',
      '.C....C.',
    ],
    tipTr: 'Üstteki iki geniş 3×3 gök cebini kullanarak alttaki 6/8 şato tabanını çifte hamleyle temizle',
    tipEn: 'Use both wide upper 3×3 sky pockets to sweep the heavy 6/8 chateau base in twin strikes',
  },
];

const EXPANDED_LEVEL_NAMES: readonly [string, string][] = [
  // World 2 (L31–L60): Deniz Feneri / Lighthouse
  ['Liman İskelesi', 'Harbor Pier'],
  ['Kıyı Kemeri', 'Coastal Arch'],
  ['Çift Dalgakıran', 'Twin Breakwaters'],
  ['Mercan Mozaiği', 'Coral Mosaic'],
  ['Rüzgâr Balkonu', 'Windward Terrace'],
  ['Fener Bekçisi', 'Lighthouse Keeper'],
  ['Tuzlu Kırağı', 'Seafoam Frost'],
  ['İnci Lagünü', 'Pearl Lagoon'],
  ['Pusula Gülü', 'Compass Rose'],
  ['Turkuaz Dalga', 'Turquoise Swell'],
  ['Martı Kayalığı', 'Gull Crag'],
  ['Fener Aynası', 'Beacon Mirror'],
  ['Çapa Odası', 'Anchor Chamber'],
  ['Bakır Fenerlik', 'Copper Lantern'],
  ['Gemi Dümeni', 'Ship Helm'],
  ['Lacivert Ufuk', 'Cobalt Horizon'],
  ['Fırtına Mendireği', 'Storm Jetty'],
  ['Denizci Sandığı', 'Sailor Chest'],
  ['Buzul Rıhtım', 'Glacial Quay'],
  ['Sedef Koyu', 'Pearl Cove'],
  ['Yıldız Sekstantı', 'Star Sextant'],
  ['Okyanus Prizması', 'Ocean Prism'],
  ['Kuzey Şamandırası', 'North Buoy'],
  ['Gök Feneri', 'Skyline Beacon'],
  ['Güneşli Burun', 'Sunlit Cape'],
  ['Akıntı Geçidi', 'Tideway Gate'],
  ['Kaptan Köşkü', 'Captain Pavilion'],
  ['Deniz Yıldızı', 'Sea Starlight'],
  ['Altın Kule Merdiveni', 'Gilded Spiral Stair'],
  ['Büyük Deniz Feneri', 'Grand Lighthouse'],

  // World 3 (L61–L90): Kale / Fortress Castle
  ['Kale Burcu', 'Bastion Keep'],
  ['Asma Köprü', 'Castle Drawbridge'],
  ['Sur Mazgalı', 'Battlement Wall'],
  ['Taş Kalkan', 'Stone Shield'],
  ['Nöbetçi Kulesi', 'Watchtower Spire'],
  ['Demir Kale Kapısı', 'Iron Citadel Gate'],
  ['Buzlu Hendek', 'Frozen Moat'],
  ['Muhafız Avlusu', 'Guardian Courtyard'],
  ['Kalkan Salonu', 'Hall of Shields'],
  ['Sancak Arması', 'Banner Heraldry'],
  ['Karlı Siper', 'Snowy Rampart'],
  ['Kış Hisarı', 'Winter Bastion'],
  ['Demir Parmaklık', 'Iron Portcullis'],
  ['Zırh Deposu', 'Royal Armory'],
  ['Kızıl Bayrak Kulesi', 'Scarlet Pennant'],
  ['Yakut Kalkanlar', 'Ruby Bucklers'],
  ['Gizli Geçit', 'Secret Postern'],
  ['Kale Hazine Dairesi', 'Fortress Bullion'],
  ['Buzul Burç', 'Glacial Turret'],
  ['Kartal Yuvası', 'Eagle Eyrie'],
  ['Kuzey Surları', 'Northern Curtain'],
  ['Safir Zırhlık', 'Sapphire Mail'],
  ['Fırtına Kalesi', 'Tempest Citadel'],
  ['Komutan Kulesi', 'Commander Keep'],
  ['Taçlı Hisar', 'Crowned Citadel'],
  ['Şahin Kapısı', 'Falcon Barbican'],
  ['İç Kale Avlusu', 'Inner Bailey'],
  ['Kraliyet Zırhı', 'Sovereign Plate'],
  ['Büyük Burç Kulesi', 'Grand Keep Tower'],
  ['Yenilmez Kale', 'Invincible Fortress'],

  // World 4 (L91–L120): Kraliyet Şatosu / Royal Chateau
  ['Şato Galerisi', 'Chateau Gallery'],
  ['Mermer Merdiven', 'Marble Staircase'],
  ['Altın Avize', 'Gilded Chandelier'],
  ['Sedef Pencere', 'Pearl Arch Window'],
  ['Kraliyet Balkonu', 'Royal Loggia'],
  ['Büyük Kabul Salonu', 'Grand Reception Hall'],
  ['Kış Bahçesi', 'Royal Conservatory'],
  ['Kristal Çeşme', 'Crystal Fountain'],
  ['Zümrüt Teras', 'Emerald Promenade'],
  ['Buzlu Mozaik', 'Frosted Parquet'],
  ['Kuğu Havuzu', 'Swan Reflection Pool'],
  ['Şato Kış Bahçesi', 'Chateau Orangery'],
  ['Kadife Oda', 'Velvet Parlor'],
  ['Kızıl Halı Geçidi', 'Crimson Corridor'],
  ['Mühürlü Kütüphane', 'Sealed Library'],
  ['Ametist Salon', 'Amethyst Salon'],
  ['Altın Saat Kulesi', 'Gilded Clocktower'],
  ['Kraliyet Kasası', 'Chateau Treasury'],
  ['Ayna Salonu', 'Hall of Mirrors'],
  ['Yıldız Kubbesi', 'Starlight Rotunda'],
  ['Safir Balkon', 'Sapphire Belvedere'],
  ['Gökyüzü Mozaiği', 'Azure Fresco'],
  ['Kraliyet Rasathanesi', 'Palace Planetarium'],
  ['Buzul Şato Kulesi', 'Glacial Chateau Spire'],
  ['Taht Salonu', 'Imperial Throne Hall'],
  ['Elmas Diadem', 'Diamond Diadem'],
  ['Kraliyet Tacı Odası', 'Regalia Chamber'],
  ['Prizma Kubbesi', 'Prismatic Cupola'],
  ['Baş Mimar Galerisi', 'Grandmaster Arcade'],
  ['Aurelia Kraliyet Şatosu', 'Aurelia Royal Chateau'],
];

const CHAPTER_CYCLE: readonly ChapterId[] = [
  'golden_courtyard',
  'emerald_sanctum',
  'ruby_vault',
  'sapphire_spire',
  'diamond_crown',
];

const FRUIT_NATURAL_COLOR: Record<GemType, BlockColor> = {
  ruby: 'crimson',
  emerald: 'emerald',
  gold: 'amber',
  diamond: 'cyan',
  sapphire: 'sapphire',
};

const FRUIT_LABEL_TR: Record<GemType, string> = {
  ruby: 'Çilek',
  emerald: 'Armut',
  gold: 'Portakal',
  diamond: 'Ananas',
  sapphire: 'Üzüm',
};

const FRUIT_LABEL_EN: Record<GemType, string> = {
  ruby: 'Strawberries',
  emerald: 'Pears',
  gold: 'Oranges',
  diamond: 'Pineapples',
  sapphire: 'Grapes',
};

const COLOR_LABEL_TR: Record<BlockColor, string> = {
  amber: 'Altın',
  crimson: 'Kırmızı',
  emerald: 'Yeşil',
  sapphire: 'Mavi',
  amethyst: 'Mor',
  cyan: 'Turkuaz',
  rose: 'Pembe',
  obsidian: 'Obsidyen',
};

const COLOR_LABEL_EN: Record<BlockColor, string> = {
  amber: 'Amber',
  crimson: 'Crimson',
  emerald: 'Emerald',
  sapphire: 'Sapphire',
  amethyst: 'Amethyst',
  cyan: 'Cyan',
  rose: 'Rose',
  obsidian: 'Obsidian',
};

const SPECIAL_COLOR: Record<SpecialTileType, BlockColor> = {
  multiplier2x: 'amber',
  row_blast: 'crimson',
  col_blast: 'sapphire',
  prism: 'amethyst',
};

const SPECIAL_LABEL_TR: Record<SpecialTileType, string> = {
  multiplier2x: '2× Çarpan',
  row_blast: 'Satır Işını',
  col_blast: 'Sütun Işını',
  prism: 'Prizma',
};

const SPECIAL_LABEL_EN: Record<SpecialTileType, string> = {
  multiplier2x: '2× Multiplier',
  row_blast: 'Row Beam',
  col_blast: 'Column Beam',
  prism: 'Prism',
};

const FRUIT_PAIRS_10: readonly [GemType, GemType][] = [
  ['gold', 'sapphire'],
  ['ruby', 'emerald'],
  ['emerald', 'diamond'],
  ['ruby', 'sapphire'],
  ['gold', 'diamond'],
  ['emerald', 'gold'],
  ['ruby', 'diamond'],
  ['sapphire', 'diamond'],
  ['ruby', 'gold'],
  ['emerald', 'sapphire'],
];

const FRUIT_TRIPLES_10: readonly [GemType, GemType, GemType][] = [
  ['ruby', 'emerald', 'gold'],
  ['emerald', 'sapphire', 'diamond'],
  ['ruby', 'gold', 'diamond'],
  ['ruby', 'emerald', 'sapphire'],
  ['gold', 'sapphire', 'diamond'],
  ['ruby', 'emerald', 'diamond'],
  ['emerald', 'gold', 'sapphire'],
  ['ruby', 'sapphire', 'diamond'],
  ['emerald', 'gold', 'diamond'],
  ['ruby', 'gold', 'sapphire'],
];

// 15 Pure-Color palettes for exact IDs: 34, 40, 46, 52, 58, 64, 70, 76, 82, 88, 94, 100, 106, 112, 118
const PURE_COLOR_PALETTES_15: readonly (readonly BlockColor[])[] = [
  ['cyan', 'amber'],
  ['emerald', 'cyan'],
  ['sapphire', 'rose', 'amber'],
  ['sapphire', 'amethyst'],
  ['cyan', 'crimson', 'amber'],
  ['crimson', 'sapphire'],
  ['emerald', 'amber', 'crimson'],
  ['crimson', 'rose'],
  ['sapphire', 'cyan', 'amethyst'],
  ['amber', 'amethyst', 'sapphire'],
  ['rose', 'amber'],
  ['emerald', 'cyan', 'sapphire'],
  ['amethyst', 'rose'],
  ['sapphire', 'cyan', 'amber'],
  ['crimson', 'emerald', 'amethyst'],
];

interface HybridSpec {
  fruits: readonly GemType[];
  colors: readonly BlockColor[];
  accentColor: BlockColor;
}

// 15 high-contrast Hybrid Fruit + Color combos for slot 1 of each chapter (32, 38, ..., 116)
const HYBRID_SPECS_15: readonly HybridSpec[] = [
  { fruits: ['ruby'], colors: ['cyan'], accentColor: 'amber' },
  { fruits: ['gold'], colors: ['sapphire'], accentColor: 'emerald' },
  { fruits: ['emerald'], colors: ['amethyst'], accentColor: 'amber' },
  { fruits: ['diamond'], colors: ['crimson'], accentColor: 'sapphire' },
  { fruits: ['ruby', 'emerald'], colors: ['sapphire'], accentColor: 'amber' },
  { fruits: ['sapphire'], colors: ['amber'], accentColor: 'cyan' },
  { fruits: ['ruby'], colors: ['emerald', 'cyan'], accentColor: 'amber' },
  { fruits: ['gold'], colors: ['amethyst'], accentColor: 'sapphire' },
  { fruits: ['diamond'], colors: ['rose', 'sapphire'], accentColor: 'amber' },
  { fruits: ['emerald', 'gold'], colors: ['amethyst'], accentColor: 'sapphire' },
  { fruits: ['ruby'], colors: ['sapphire', 'amber'], accentColor: 'cyan' },
  { fruits: ['sapphire'], colors: ['rose'], accentColor: 'cyan' },
  { fruits: ['emerald', 'diamond'], colors: ['crimson'], accentColor: 'sapphire' },
  { fruits: ['gold'], colors: ['cyan', 'amethyst'], accentColor: 'sapphire' },
  { fruits: ['ruby', 'diamond'], colors: ['emerald'], accentColor: 'amethyst' },
];

const BOSS_POWER_PAIRS_15: readonly [SpecialTileType, SpecialTileType][] = [
  // World 2 Bosses (36, 42, 48, 54, 60)
  ['row_blast', 'multiplier2x'],
  ['col_blast', 'multiplier2x'],
  ['row_blast', 'col_blast'],
  ['col_blast', 'multiplier2x'],
  ['prism', 'multiplier2x'],
  // World 3 Bosses (66, 72, 78, 84, 90)
  ['row_blast', 'multiplier2x'],
  ['col_blast', 'multiplier2x'],
  ['row_blast', 'col_blast'],
  ['prism', 'row_blast'],
  ['prism', 'multiplier2x'],
  // World 4 Bosses (96, 102, 108, 114, 120)
  ['row_blast', 'multiplier2x'],
  ['col_blast', 'multiplier2x'],
  ['prism', 'col_blast'],
  ['prism', 'row_blast'],
  ['prism', 'multiplier2x'],
];

// Select late World 4 fruit levels receive a single imperial power-cell for peak variety
const IMPERIAL_SINGLE_POWER: Record<number, SpecialTileType> = {
  105: 'multiplier2x',
  111: 'row_blast',
  117: 'col_blast',
  119: 'prism',
};

// Reward gold table per [worldIdx (1=W2, 2=W3, 3=W4)][chapterSlot (0..4)]
// Carefully calibrated within [140, 450] so combined chapter averages across all 4 worlds
// strictly increase (Ch1 < Ch2 < Ch3 < Ch4 < Ch5) and every Boss strictly exceeds its
// chapter non-boss average!
const EXPANDED_REWARD_TABLE: Record<number, readonly { base: number; boss: number }[]> = {
  1: [
    { base: 140, boss: 260 }, // W2 Ch1 (140..160, boss 260)
    { base: 200, boss: 330 }, // W2 Ch2 (200..220, boss 330)
    { base: 260, boss: 380 }, // W2 Ch3 (260..280, boss 380)
    { base: 310, boss: 420 }, // W2 Ch4 (310..330, boss 420)
    { base: 355, boss: 440 }, // W2 Ch5 (355..375, boss 440)
  ],
  2: [
    { base: 160, boss: 280 }, // W3 Ch1 (160..180, boss 280)
    { base: 220, boss: 350 }, // W3 Ch2 (220..240, boss 350)
    { base: 280, boss: 400 }, // W3 Ch3 (280..300, boss 400)
    { base: 330, boss: 430 }, // W3 Ch4 (330..350, boss 430)
    { base: 370, boss: 445 }, // W3 Ch5 (370..390, boss 445)
  ],
  3: [
    { base: 180, boss: 300 }, // W4 Ch1 (180..200, boss 300)
    { base: 240, boss: 370 }, // W4 Ch2 (240..260, boss 370)
    { base: 300, boss: 420 }, // W4 Ch3 (300..320, boss 420)
    { base: 345, boss: 440 }, // W4 Ch4 (345..365, boss 440)
    { base: 385, boss: 450 }, // W4 Ch5 (385..405, boss 450)
  ],
};

function formatListTr(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  if (items.length === 2) return `${items[0]} ve ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} ve ${items[items.length - 1]}`;
}

function formatListEn(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

function resolveObstacleStyle(
  worldIndex: number,
  chapterSlot: number,
  levelId: number,
): { aIce: number; bLock: boolean; cIce: number; cLock: boolean } {
  if (worldIndex === 1) {
    // World 2 (Lighthouse): frost & golden locks ramping smoothly
    if (chapterSlot === 0) {
      return {
        aIce: levelId >= 32 ? 1 : 0,
        bLock: levelId === 36,
        cIce: 0,
        cLock: false,
      };
    }
    if (chapterSlot === 1) return { aIce: 1, bLock: false, cIce: 1, cLock: false };
    if (chapterSlot === 2) return { aIce: 1, bLock: true, cIce: 0, cLock: false };
    if (chapterSlot === 3) return { aIce: 1, bLock: true, cIce: 1, cLock: false };
    return { aIce: 1, bLock: true, cIce: levelId >= 57 ? 2 : 1, cLock: false };
  }

  if (worldIndex === 2) {
    // World 3 (Fortress Castle): twin-layer crystal ice + golden clasps
    if (chapterSlot === 0) return { aIce: 1, bLock: true, cIce: 0, cLock: false };
    if (chapterSlot === 1) return { aIce: 2, bLock: false, cIce: 1, cLock: false };
    if (chapterSlot === 2) return { aIce: 1, bLock: true, cIce: 0, cLock: true };
    if (chapterSlot === 3) return { aIce: 2, bLock: true, cIce: 1, cLock: false };
    return { aIce: 2, bLock: true, cIce: 0, cLock: true };
  }

  // World 4 (Royal Chateau): imperial combination of crystal ice & royal locks
  if (chapterSlot === 0) return { aIce: 2, bLock: true, cIce: 0, cLock: false };
  if (chapterSlot === 1) return { aIce: 2, bLock: true, cIce: 1, cLock: false };
  if (chapterSlot === 2) return { aIce: 2, bLock: true, cIce: 0, cLock: true };
  if (chapterSlot === 3) return { aIce: 2, bLock: true, cIce: 2, cLock: false };
  return { aIce: 2, bLock: true, cIce: 2, cLock: false };
}

function buildExpandedBoardPresets(params: {
  skeleton: ExpandedBoardSkeleton;
  kind: 'fruit' | 'hybrid' | 'color';
  targetFruits: readonly GemType[];
  targetColors: readonly BlockColor[];
  worldIndex: number;
  chapterSlot: number;
  levelId: number;
  specialP?: SpecialTileType;
  specialQ?: SpecialTileType;
}): PresetCellSpec[] {
  const {
    skeleton,
    kind,
    targetFruits,
    targetColors,
    worldIndex,
    chapterSlot,
    levelId,
    specialP,
    specialQ,
  } = params;
  const obs = resolveObstacleStyle(worldIndex, chapterSlot, levelId);
  const cells: PresetCellSpec[] = [];

  for (let row = 0; row < 8; row += 1) {
    const line = skeleton.rows[row];
    for (let col = 0; col < 8; col += 1) {
      const token = line[col];
      if (token === '.') continue;

      const parity = (row + col) % 2;

      if (token === 'P' && specialP) {
        cells.push({ row, col, color: SPECIAL_COLOR[specialP], special: specialP });
        continue;
      }
      if (token === 'Q' && specialQ) {
        cells.push({ row, col, color: SPECIAL_COLOR[specialQ], special: specialQ });
        continue;
      }

      const cell: PresetCellSpec = { row, col, color: 'amber' };

      if (kind === 'color') {
        const c0 = targetColors[0];
        const c1 = targetColors[1] ?? c0;
        const c2 = targetColors[2] ?? (parity === 0 ? c0 : c1);

        if (token === 'A' || token === 'a') {
          cell.color = c0;
          if (token === 'a' && obs.aIce > 0) cell.iceLayers = obs.aIce;
        } else if (token === 'B' || token === 'b') {
          cell.color = c1;
          if (token === 'b' && obs.bLock) cell.locked = true;
        } else if (token === 'C' || token === 'c') {
          cell.color = c2;
          if (token === 'c') {
            if (obs.cIce > 0) cell.iceLayers = obs.cIce;
            else if (obs.cLock) cell.locked = true;
          }
        } else {
          // 'x', 'P', 'Q' on pure-color levels: pure gemless target color
          cell.color = targetColors[(row + col) % targetColors.length];
        }
      } else if (kind === 'hybrid') {
        const f0 = targetFruits[0];
        const f1 = targetFruits[1];
        const c0 = targetColors[0];
        const c1 = targetColors[1] ?? c0;

        if (token === 'A' || token === 'a') {
          cell.gem = f0;
          // On 1-fruit + 1-color hybrids, tint frosted fruit tiles with target color for cohesion
          cell.color =
            !f1 && targetColors.length === 1 && token === 'a'
              ? c0
              : FRUIT_NATURAL_COLOR[f0];
          if (token === 'a' && obs.aIce > 0) cell.iceLayers = obs.aIce;
        } else if (token === 'B' || token === 'b') {
          if (f1) {
            cell.gem = f1;
            cell.color = FRUIT_NATURAL_COLOR[f1];
          } else {
            cell.color = c0;
          }
          if (token === 'b' && obs.bLock) cell.locked = true;
        } else if (token === 'C' || token === 'c') {
          cell.color = f1 ? c0 : c1;
          if (token === 'c') {
            if (obs.cIce > 0) cell.iceLayers = obs.cIce;
            else if (obs.cLock) cell.locked = true;
          }
        } else {
          // 'x', 'P', 'Q' non-boss: gemless target color support tiles
          cell.color = targetColors[(row + col) % targetColors.length];
        }
      } else {
        // Pure Fruit Harvest level: strict target-only fruits, zero stray gems
        const f0 = targetFruits[0];
        const f1 = targetFruits[1] ?? f0;
        const f2 = targetFruits[2] ?? (parity === 0 ? f0 : f1);

        if (token === 'A' || token === 'a') {
          cell.gem = f0;
          cell.color = FRUIT_NATURAL_COLOR[f0];
          if (token === 'a' && obs.aIce > 0) cell.iceLayers = obs.aIce;
        } else if (token === 'B' || token === 'b') {
          cell.gem = f1;
          cell.color = FRUIT_NATURAL_COLOR[f1];
          if (token === 'b' && obs.bLock) cell.locked = true;
        } else if (token === 'C' || token === 'c') {
          cell.gem = f2;
          cell.color = FRUIT_NATURAL_COLOR[f2];
          if (token === 'c') {
            if (obs.cIce > 0) cell.iceLayers = obs.cIce;
            else if (obs.cLock) cell.locked = true;
          }
        } else {
          // 'x', 'P', 'Q' non-boss: clean gemless framing in matching fruit palette
          const frameFruit = targetFruits[(row + col) % targetFruits.length];
          cell.color = FRUIT_NATURAL_COLOR[frameFruit];
        }
      }

      cells.push(cell);
    }
  }

  return cells;
}

function buildExpandedWorldLevels(): LevelConfig[] {
  const levels: LevelConfig[] = [];

  for (let id = 31; id <= TOTAL_LEVELS; id += 1) {
    const expandedIdx = id - 31; // 0..89
    const worldIndex = Math.floor((id - 1) / 30); // 1=W2, 2=W3, 3=W4
    const localInWorld = (id - 1) % 30; // 0..29
    const chapterSlot = Math.floor(localInWorld / 6); // 0..4
    const slotInChapter = localInWorld % 6; // 0..5
    const chapterGlobalIdx = Math.floor(expandedIdx / 6); // 0..14
    const chapterId = CHAPTER_CYCLE[chapterSlot];
    const isBoss = slotInChapter === 5;
    const world = ADVENTURE_WORLDS[worldIndex];

    const skeleton = EXPANDED_BOARD_SKELETONS[expandedIdx % EXPANDED_BOARD_SKELETONS.length];
    const [nameTr, nameEn] = EXPANDED_LEVEL_NAMES[expandedIdx];

    // Seamless monotonic target ranges across all 4 worlds (handing off cleanly from W1 L30: 30/32/28):
    //   World 2 (L31..60): 30..55 (Mid-campaign sweet spot: ~40–55!)
    //   World 3 (L61..90): 52..75
    //   World 4 (L91..120): 72..95
    const worldMinTarget = worldIndex === 1 ? 30 : worldIndex === 2 ? 52 : 72;
    const worldMaxTarget = worldIndex === 1 ? 55 : worldIndex === 2 ? 75 : 95;
    const clampTarget = (v: number): number =>
      Math.max(worldMinTarget, Math.min(worldMaxTarget, Math.round(v)));
    const chapterStep = worldIndex === 1 ? 4.8 : 4.5;
    const slotStep = worldIndex === 1 ? 1.1 : 1.0;
    const baseTarget = worldMinTarget + chapterSlot * chapterStep + slotInChapter * slotStep;

    let kind: 'fruit' | 'hybrid' | 'color';
    let targetFruits: GemType[] = [];
    let targetColors: BlockColor[] = [];
    const goals: Array<Omit<LevelGoal, 'current'>> = [];
    const gemSpawnWeights: Partial<Record<GemType, number>> = {};
    let colorSpawnWeights: Partial<Record<BlockColor, number>> | undefined;
    let gemSpawnChance = 0.92;

    if (slotInChapter === 3) {
      // Exact 15 Pure-Color levels: 34, 40, 46, 52, 58, 64, 70, 76, 82, 88, 94, 100, 106, 112, 118
      kind = 'color';
      const palette = PURE_COLOR_PALETTES_15[chapterGlobalIdx];
      targetColors = [...palette];
      gemSpawnChance = 0;
      colorSpawnWeights = {};

      const isTriple = palette.length === 3;
      const weightTotal = palette.length;
      palette.forEach((color, idx) => {
        const offset = isTriple ? idx * 2 - 2 : idx * 4 - 2;
        const target = clampTarget(baseTarget + (isTriple ? -2 : 2) + offset);
        goals.push({
          id: `l${id}_${color}`,
          type: 'color',
          color,
          target,
        });
        colorSpawnWeights![color] = Math.round(100 / weightTotal) + (idx === 0 && isTriple ? 1 : 0);
      });
    } else if (slotInChapter === 1) {
      // 15 Hybrid Fruit + Color levels: 32, 38, 44, ..., 116
      kind = 'hybrid';
      const spec = HYBRID_SPECS_15[chapterGlobalIdx];
      targetFruits = [...spec.fruits];
      targetColors = [...spec.colors];

      const totalGoals = spec.fruits.length + spec.colors.length;
      spec.fruits.forEach((gem, idx) => {
        const target = clampTarget(baseTarget + (totalGoals === 3 ? -2 : 1) + idx * 3);
        goals.push({
          id: `l${id}_gem_${gem}`,
          type: 'gem',
          gem,
          target,
        });
        gemSpawnWeights[gem] = target;
      });

      colorSpawnWeights = {};
      if (spec.colors.length === 1) {
        const c0 = spec.colors[0];
        const target = clampTarget(baseTarget + (totalGoals === 3 ? 0 : 4));
        goals.push({
          id: `l${id}_color_${c0}`,
          type: 'color',
          color: c0,
          target,
        });
        colorSpawnWeights[c0] = 82;
        colorSpawnWeights[spec.accentColor] = 18;
      } else {
        spec.colors.forEach((color, idx) => {
          const target = clampTarget(baseTarget - 1 + idx * 3);
          goals.push({
            id: `l${id}_color_${color}`,
            type: 'color',
            color,
            target,
          });
          colorSpawnWeights![color] = 50;
        });
      }
    } else {
      // 60 Pure Fruit Harvest levels (slots 0, 2, 4, and Boss slot 5)
      kind = 'fruit';
      if (isBoss) {
        const triple =
          id === 120
            ? (['ruby', 'emerald', 'diamond'] as const)
            : FRUIT_TRIPLES_10[(chapterGlobalIdx * 3) % FRUIT_TRIPLES_10.length];
        targetFruits = [...triple];
        const bossBase =
          id === 120
            ? 92
            : id === 90
              ? 72
              : id === 60
                ? 52
                : baseTarget + 2;
        triple.forEach((gem, idx) => {
          const bump = idx === 1 ? 3 : idx === 2 ? -2 : 0;
          const target = clampTarget(bossBase + bump);
          goals.push({
            id: `l${id}_${gem}`,
            type: 'gem',
            gem,
            target,
          });
          gemSpawnWeights[gem] = target;
        });
      } else if (slotInChapter === 0) {
        const pair = FRUIT_PAIRS_10[(chapterGlobalIdx * 3) % FRUIT_PAIRS_10.length];
        targetFruits = [...pair];
        pair.forEach((gem, idx) => {
          const target = clampTarget(baseTarget + idx * 4);
          goals.push({
            id: `l${id}_${gem}`,
            type: 'gem',
            gem,
            target,
          });
          gemSpawnWeights[gem] = target;
        });
      } else if (slotInChapter === 2) {
        if (chapterGlobalIdx % 2 === 1) {
          const triple = FRUIT_TRIPLES_10[(chapterGlobalIdx * 2 + 1) % FRUIT_TRIPLES_10.length];
          targetFruits = [...triple];
          triple.forEach((gem, idx) => {
            const target = clampTarget(baseTarget - 2 + idx * 2);
            goals.push({
              id: `l${id}_${gem}`,
              type: 'gem',
              gem,
              target,
            });
            gemSpawnWeights[gem] = target;
          });
        } else {
          const pair = FRUIT_PAIRS_10[(chapterGlobalIdx * 3 + 4) % FRUIT_PAIRS_10.length];
          targetFruits = [...pair];
          pair.forEach((gem, idx) => {
            const target = clampTarget(baseTarget + 1 + idx * 4);
            goals.push({
              id: `l${id}_${gem}`,
              type: 'gem',
              gem,
              target,
            });
            gemSpawnWeights[gem] = target;
          });
        }
      } else {
        // slotInChapter === 4 (2-fruit stage right before 3-fruit Boss!)
        const pair = FRUIT_PAIRS_10[(chapterGlobalIdx * 3 + 7) % FRUIT_PAIRS_10.length];
        targetFruits = [...pair];
        pair.forEach((gem, idx) => {
          const target = clampTarget(baseTarget + 2 + idx * 4);
          goals.push({
            id: `l${id}_${gem}`,
            type: 'gem',
            gem,
            target,
          });
          gemSpawnWeights[gem] = target;
        });
      }
    }

    const bossSpecials = isBoss ? BOSS_POWER_PAIRS_15[chapterGlobalIdx] : undefined;
    const singleSpecial = !isBoss ? IMPERIAL_SINGLE_POWER[id] : undefined;
    const specialP = bossSpecials ? bossSpecials[0] : singleSpecial;
    const specialQ = bossSpecials ? bossSpecials[1] : undefined;

    const presetCells = buildExpandedBoardPresets({
      skeleton,
      kind,
      targetFruits,
      targetColors,
      worldIndex,
      chapterSlot,
      levelId: id,
      specialP,
      specialQ,
    });

    // Calibrated parMoves scaling smoothly from W1 L30 (17) -> W2 (17..22) -> W3 (22..27) -> W4 (27..32)
    const parMoves = Math.min(
      32,
      Math.max(17, 17 + (worldIndex - 1) * 5 + chapterSlot + (isBoss ? 1 : 0)),
    );

    // Calibrated star thresholds scaled smoothly by world, chapter, and Boss status
    const s1 =
      Math.round(
        (2400 + (worldIndex - 1) * 1100 + chapterSlot * 240 + (isBoss ? 250 : slotInChapter * 35)) /
          50,
      ) * 50;
    const s2 = Math.round((s1 * 1.65) / 50) * 50;
    const s3 = Math.round((s1 * 2.4) / 50) * 50;

    // Monotonic chapter rewardGold in [140, 450] with Boss premiums
    const rewardEntry = EXPANDED_REWARD_TABLE[worldIndex][chapterSlot];
    const rewardGold = isBoss ? rewardEntry.boss : rewardEntry.base + slotInChapter * 5;

    const difficulty: LevelDifficulty =
      worldIndex === 1
        ? chapterSlot <= 1
          ? 'medium'
          : 'hard'
        : worldIndex === 2
          ? chapterSlot <= 1
            ? 'hard'
            : 'expert'
          : chapterSlot <= 1
            ? 'expert'
            : 'master';

    const tetrominoWeight = Number(
      Math.max(0.66, 0.71 - (worldIndex - 1) * 0.015 - chapterSlot * 0.005).toFixed(3),
    );

    // Build handcrafted, unique TR & EN subtitles & tactical hints referencing the exact
    // level architecture, target fruits/colors, obstacles, and Boss power-cells
    const goalLabelsTr = goals.map((g) =>
      g.type === 'gem'
        ? `${g.target} ${FRUIT_LABEL_TR[g.gem!]}`
        : `${g.target} ${COLOR_LABEL_TR[g.color!]} Blok`,
    );
    const goalLabelsEn = goals.map((g) =>
      g.type === 'gem'
        ? `${g.target} ${FRUIT_LABEL_EN[g.gem!]}`
        : `${g.target} ${COLOR_LABEL_EN[g.color!]} Blocks`,
    );
    const goalShortTr = formatListTr(
      goals.map((g) =>
        g.type === 'gem' ? FRUIT_LABEL_TR[g.gem!] : `${COLOR_LABEL_TR[g.color!]} blok`,
      ),
    );
    const goalShortEn = formatListEn(
      goals.map((g) =>
        g.type === 'gem' ? FRUIT_LABEL_EN[g.gem!] : `${COLOR_LABEL_EN[g.color!]} blocks`,
      ),
    );

    const subtitleTr = isBoss
      ? `${world.nameTr} Büyük Hazine — ${formatListTr(goalLabelsTr)} topla!`
      : kind === 'color'
        ? `${world.nameTr} saf renk sınavı — ${formatListTr(goalLabelsTr)} temizle`
        : kind === 'hybrid'
          ? `${world.nameTr} karma hasat — ${formatListTr(goalLabelsTr)} biriktir`
          : `${world.nameTr} 8×8 hasadı — ${formatListTr(goalLabelsTr)} topla`;

    const subtitleEn = isBoss
      ? `${world.nameEn} Boss Vault — harvest ${formatListEn(goalLabelsEn)}!`
      : kind === 'color'
        ? `${world.nameEn} pure-color trial — clear ${formatListEn(goalLabelsEn)}`
        : kind === 'hybrid'
          ? `${world.nameEn} hybrid harvest — collect ${formatListEn(goalLabelsEn)}`
          : `${world.nameEn} 8×8 harvest — gather ${formatListEn(goalLabelsEn)}`;

    const powerNoteTr =
      specialP && specialQ
        ? ` ${SPECIAL_LABEL_TR[specialP]} ve ${SPECIAL_LABEL_TR[specialQ]} güç taşlarını erken çalıştır!`
        : specialP
          ? ` ${SPECIAL_LABEL_TR[specialP]} taşını çoklu komboyla tetikle!`
          : '';
    const powerNoteEn =
      specialP && specialQ
        ? ` Trigger the ${SPECIAL_LABEL_EN[specialP]} and ${SPECIAL_LABEL_EN[specialQ]} power-cells early!`
        : specialP
          ? ` Trigger the ${SPECIAL_LABEL_EN[specialP]} tile inside a multi-line combo!`
          : '';

    const obs = resolveObstacleStyle(worldIndex, chapterSlot, id);
    const obstacleNoteTr =
      obs.aIce === 2 && obs.bLock
        ? ' Çift kat buz ve kilitleri çapraz çizgilerle kırıp'
        : obs.aIce === 2
          ? ' Kalın kristal buzları ikili vuruşla eritip'
          : obs.bLock
            ? ' Altın kilitleri erken açıp'
            : obs.aIce === 1
              ? ' Kırağılı kareleri temizleyip'
              : '';
    const obstacleNoteEn =
      obs.aIce === 2 && obs.bLock
        ? ' Shatter twin-layer ice and locks with cross-clears to'
        : obs.aIce === 2
          ? ' Melt thick crystal ice with double strikes to'
          : obs.bLock
            ? ' Unlock golden clasps early to'
            : obs.aIce === 1
              ? ' Thaw the frosted tiles to'
              : '';

    const hintTr = `${nameTr}: ${skeleton.tipTr}.${obstacleNoteTr} ${goalShortTr} hedeflerini hızla erit!${powerNoteTr}`;
    const hintEn = `${nameEn}: ${skeleton.tipEn}.${obstacleNoteEn} clear ${goalShortEn} fast!${powerNoteEn}`;

    const config: LevelConfig = {
      id,
      chapterId,
      nameTr,
      nameEn,
      subtitleTr,
      subtitleEn,
      boardSize: 8,
      presetCells,
      goals,
      starThresholds: [s1, s2, s3],
      gemSpawnWeights,
      gemSpawnChance,
      tetrominoWeight,
      allowGrandPieces: true,
      rewardGold,
      difficulty,
      parMoves,
      hintTr,
      hintEn,
    };

    if (colorSpawnWeights) {
      config.colorSpawnWeights = colorSpawnWeights;
    }
    if (isBoss) {
      config.isBoss = true;
    }

    levels.push(config);
  }

  return levels;
}

export const LEVELS: LevelConfig[] = [...WORLD_1_LEVELS, ...buildExpandedWorldLevels()];

export interface CampaignProgressSummary {
  totalLevels: number;
  completedCount: number;
  completionPercent: number;
  currentWorld: AdventureWorldMeta;
  worldProgress: Array<{
    world: AdventureWorldMeta;
    completed: number;
    total: number;
  }>;
}

export function getCampaignProgressSummary(
  completedLevelIds: ReadonlyArray<number> | ReadonlySet<number>,
): CampaignProgressSummary {
  const completedSet =
    completedLevelIds instanceof Set ? completedLevelIds : new Set(completedLevelIds);

  let validCompleted = 0;
  const worldProgress = ADVENTURE_WORLDS.map((world) => {
    let completed = 0;
    const total = world.endLevel - world.startLevel + 1;
    for (let id = world.startLevel; id <= world.endLevel; id += 1) {
      if (completedSet.has(id)) {
        completed += 1;
      }
    }
    validCompleted += completed;
    return { world, completed, total };
  });

  const frontier = Math.min(TOTAL_LEVELS, validCompleted + 1);
  return {
    totalLevels: TOTAL_LEVELS,
    completedCount: validCompleted,
    completionPercent: Math.round((validCompleted / TOTAL_LEVELS) * 100),
    currentWorld: getWorldForLevel(frontier),
    worldProgress,
  };
}

export type MiniCellInfo = {
  color: BlockColor;
  gem: GemType | null;
  iceLayers: number;
  locked: boolean;
  special: SpecialTileType | null;
} | null;

/**
 * Serializes any LevelConfig's preset board into a square MiniCellInfo matrix
 * for rendering crisp live miniature board thumbnails on the Level Map.
 */
export function getLevelMiniMatrix(
  level: Pick<LevelConfig, 'boardSize' | 'presetCells'>,
): MiniCellInfo[][] {
  const size = Math.max(1, Math.floor(level.boardSize));
  const matrix: MiniCellInfo[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => null),
  );

  for (const cell of level.presetCells) {
    if (
      !Number.isInteger(cell.row) ||
      !Number.isInteger(cell.col) ||
      cell.row < 0 ||
      cell.row >= size ||
      cell.col < 0 ||
      cell.col >= size
    ) {
      continue;
    }

    matrix[cell.row][cell.col] = {
      color: cell.color,
      gem: cell.gem ?? null,
      iceLayers: Math.max(0, cell.iceLayers ?? 0),
      locked: Boolean(cell.locked),
      special: cell.special ?? null,
    };
  }

  return matrix;
}

export function getLevelById(id: number): LevelConfig | undefined {
  return LEVELS.find((level) => level.id === id);
}

// =========================================================================
// BOSS VAULT REGAL TAGLINES (All 20 Boss Vaults: Levels 6, 12, ..., 120)
// =========================================================================
export interface BossVaultTagline {
  tr: string;
  en: string;
}

export const BOSS_VAULT_TAGLINES: Record<number, BossVaultTagline> = {
  // World 1 — Şirin Ev / Cozy House
  6: {
    tr: 'Güneşin tacını tamamla, bahçenin ilk ustası ol.',
    en: 'Complete the sun-gilded crown to master the Courtyard.',
  },
  12: {
    tr: 'Sabah kırağısını erit, zümrüt köşkü aydınlat.',
    en: 'Thaw the morning frost and brighten the Emerald Pavilion.',
  },
  18: {
    tr: 'Altın kilitleri aç, kızıl hazineyi tamamla.',
    en: 'Unlock the gilded clasps and complete the Crimson Vault.',
  },
  24: {
    tr: 'Buzul zirvesini aş, safir mührünü tamamla.',
    en: 'Ascend the glacial spire and claim the Sapphire Seal.',
  },
  30: {
    tr: 'Beş meyve bahçesini birleştir, Aurelia Büyük Tacına yüksel.',
    en: 'Unite all five orchards and claim the Aurelia Grand Crown.',
  },

  // World 2 — Deniz Feneri / Lighthouse
  36: {
    tr: 'Fenerin ilk ışığını yak, rıhtımın bekçisi ol.',
    en: 'Kindle the first harbor beam and guide the pier.',
  },
  42: {
    tr: 'Tuzlu sisi dağıt, kristal fener aynasını parlat.',
    en: 'Part the salted mist and polish the crystal beacon mirror.',
  },
  48: {
    tr: 'Denizci kilitlerini aç, derin deniz sandığına ulaş.',
    en: 'Open the sailor clasps and discover the deep-sea chest.',
  },
  54: {
    tr: 'Fırtına bulutlarını aş, gök fenerini zirveye taşı.',
    en: 'Part the storm clouds and illuminate the skyline beacon.',
  },
  60: {
    tr: 'Büyük Deniz Fenerini taçlandır, okyanusun yolunu aydınlat.',
    en: 'Crown the Grand Lighthouse and illuminate the open sea.',
  },

  // World 3 — Kale / Fortress Castle
  66: {
    tr: 'Demir sürgüleri indir, kale kapısının kilidini aç.',
    en: 'Drop the iron bolts and open the citadel gate.',
  },
  72: {
    tr: 'Buzlu hendeği aş, kış hisarının burcunu tamamla.',
    en: 'Cross the frozen moat and complete the winter bastion.',
  },
  78: {
    tr: 'Zırhlı hazineyi aç, kalenin altın sandığına ulaş.',
    en: 'Open the armored vault and reach the fortress bullion.',
  },
  84: {
    tr: 'Kuzey surlarına tırman, komutan kulesinin sancağını yükselt.',
    en: 'Scale the northern ramparts and raise the commander banner.',
  },
  90: {
    tr: 'Yenilmez Kalenin tüm burçlarını aş, destansı zaferi yaz.',
    en: 'Overcome every rampart of the Invincible Fortress in triumph.',
  },

  // World 4 — Kraliyet Şatosu / Royal Chateau
  96: {
    tr: 'Altın avizeleri ışıldat, büyük kabul salonunu aydınlat.',
    en: 'Light the gilded chandeliers and brighten the Grand Reception Hall.',
  },
  102: {
    tr: 'Kristal kış bahçesini canlandır, şatonun baharını getir.',
    en: 'Brighten the crystal orangery and welcome fresh spring.',
  },
  108: {
    tr: 'Mühürlü kasayı aç, kraliyet şatosunun hazinesine ulaş.',
    en: 'Unseal the royal strongroom and discover the chateau treasure.',
  },
  114: {
    tr: 'Buzul şato kulesini erit, yıldızlı zirveye ulaş.',
    en: 'Thaw the glacial chateau spire and reach the starry summit.',
  },
  120: {
    tr: 'Dört dünyanın ustası ol, Aurelia Kraliyet Şatosunu tamamla!',
    en: 'Master all four worlds and complete Aurelia Royal Chateau!',
  },
};

export function getBossVaultTagline(levelId: number): { tr: string; en: string } | null {
  const tagline = BOSS_VAULT_TAGLINES[levelId];
  return tagline ? { ...tagline } : null;
}

// =========================================================================
// SMART QUICK-PLAY RECOMMENDATION HELPER
// =========================================================================
const CHAPTER_ACCENT_HEX: Record<ChapterId, string> = {
  golden_courtyard: '#f2c96b',
  emerald_sanctum: '#2be695',
  ruby_vault: '#ff476f',
  sapphire_spire: '#4da3ff',
  diamond_crown: '#7ef9ff',
};

export type QuickPlayRecommendationReason =
  | 'daily_vault'
  | 'boss_vault'
  | 'campaign_frontier'
  | 'campaign_mastery';

export interface QuickPlayRecommendation {
  mode: 'daily' | 'level' | 'subgrid' | 'endless';
  reason: QuickPlayRecommendationReason;
  levelId?: number;
  dateKey?: string;
  badgeTr: string;
  badgeEn: string;
  titleTr: string;
  titleEn: string;
  subtitleTr: string;
  subtitleEn: string;
  accentHex: string;
  isBoss?: boolean;
}

export interface QuickPlayRecommendationParams {
  highestUnlockedLevel: number;
  todayDateKey: string;
  completedDailyDates: string[];
  totalStars: number;
}

/**
 * Computes the single best next-session CTA for Home:
 * 1) Today's uncompleted Daily Vault (if `todayDateKey` is not yet completed)
 * 2) Frontier Chapter Boss Vault (if current frontier level is a Boss Vault)
 * 3) 9x9 Royal Subgrid Mastery (if all 30 levels are 3-starred / mastered)
 * 4) Frontier Campaign Level (highlighting an approaching Boss Vault when 1 step away)
 */
export function getQuickPlayRecommendation(
  params: QuickPlayRecommendationParams,
): QuickPlayRecommendation {
  const { highestUnlockedLevel, todayDateKey, completedDailyDates, totalStars } = params;
  const trimmedDate = todayDateKey.trim();
  const dailyCompleted =
    trimmedDate.length === 0 || completedDailyDates.includes(trimmedDate);

  if (!dailyCompleted) {
    const theme = getDailyThemeInfo(trimmedDate);
    return {
      mode: 'daily',
      reason: 'daily_vault',
      dateKey: trimmedDate,
      badgeTr: 'GÜNÜN HAZİNESİ',
      badgeEn: "TODAY'S VAULT",
      titleTr: theme.titleTr,
      titleEn: theme.titleEn,
      subtitleTr: '220 Altın ödüllü günlük takvim bulmacasını tamamla',
      subtitleEn: "Solve today's curated calendar vault for 220 Gold",
      accentHex: theme.accentHex,
    };
  }

  const maxStars = TOTAL_LEVELS * 3;
  if (
    highestUnlockedLevel > TOTAL_LEVELS ||
    (highestUnlockedLevel >= TOTAL_LEVELS && totalStars >= maxStars)
  ) {
    return {
      mode: 'subgrid',
      reason: 'campaign_mastery',
      badgeTr: '9×9 KRALİYET MODU',
      badgeEn: '9×9 ROYAL MODE',
      titleTr: '3×3 Kutu Ustalığı',
      titleEn: '9×9 Subgrid Mastery',
      subtitleTr: 'Tüm sefer tamamlandı — 9×9 Kraliyet tahtında rekor kır',
      subtitleEn: 'Campaign mastered — push your record on the 9×9 Royal board',
      accentHex: '#7ef9ff',
    };
  }

  const clampedLevelId = Math.min(
    TOTAL_LEVELS,
    Math.max(1, Number.isFinite(highestUnlockedLevel) ? Math.floor(highestUnlockedLevel) : 1),
  );
  const frontierLevel = getLevelById(clampedLevelId) ?? LEVELS[0];
  const accentHex = CHAPTER_ACCENT_HEX[frontierLevel.chapterId];

  if (frontierLevel.isBoss) {
    const tagline = getBossVaultTagline(frontierLevel.id);
    return {
      mode: 'level',
      reason: 'boss_vault',
      levelId: frontierLevel.id,
      badgeTr: `BÜYÜK HAZİNE · BÖLÜM ${frontierLevel.id}`,
      badgeEn: `BOSS VAULT · LEVEL ${frontierLevel.id}`,
      titleTr: frontierLevel.nameTr,
      titleEn: frontierLevel.nameEn,
      subtitleTr: tagline?.tr ?? frontierLevel.subtitleTr,
      subtitleEn: tagline?.en ?? frontierLevel.subtitleEn,
      accentHex,
      isBoss: true,
    };
  }

  const nextLevel = getLevelById(frontierLevel.id + 1);
  const bossAhead = Boolean(nextLevel?.isBoss);

  return {
    mode: 'level',
    reason: 'campaign_frontier',
    levelId: frontierLevel.id,
    badgeTr: bossAhead
      ? `FİNAL ÖNCESİ · BÖLÜM ${frontierLevel.id}`
      : `MACERA · BÖLÜM ${frontierLevel.id}`,
    badgeEn: bossAhead
      ? `BOSS AHEAD · LEVEL ${frontierLevel.id}`
      : `CAMPAIGN · LEVEL ${frontierLevel.id}`,
    titleTr: frontierLevel.nameTr,
    titleEn: frontierLevel.nameEn,
    subtitleTr: bossAhead
      ? `Bir sonraki durak: ${nextLevel?.nameTr ?? 'Büyük Hazine'}!`
      : frontierLevel.subtitleTr,
    subtitleEn: bossAhead
      ? `Next stop: ${nextLevel?.nameEn ?? 'Boss Vault'}!`
      : frontierLevel.subtitleEn,
    accentHex,
    isBoss: false,
  };
}
