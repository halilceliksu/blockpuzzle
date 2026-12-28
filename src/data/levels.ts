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
import {
  ADVENTURE_WORLDS,
  getWorldByIndex,
  getWorldForLevel,
  getWorldIndexForLevel,
  LEVELS_PER_WORLD,
  TOTAL_LEVELS,
  TOTAL_WORLDS,
  type AdventureWorldMeta,
} from './worldCatalog';

export {
  ADVENTURE_WORLDS,
  getWorldByIndex,
  getWorldForLevel,
  getWorldIndexForLevel,
  LEVELS_PER_WORLD,
  TOTAL_LEVELS,
  TOTAL_WORLDS,
  type AdventureWorldMeta,
};

export const CORE_CAMPAIGN_LEVEL_COUNT = 120;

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

export type AdventureWorldId = number;

export function getChapterIdForLevel(levelId: number): ChapterId {
  const safe = Math.max(1, Number.isFinite(levelId) ? Math.floor(levelId) : 1);
  const localInWorld = (safe - 1) % LEVELS_PER_WORLD;
  const chapterSlot = Math.floor(localInWorld / 6);
  const cycle: readonly ChapterId[] = [
    'golden_courtyard',
    'emerald_sanctum',
    'ruby_vault',
    'sapphire_spire',
    'diamond_crown',
  ];
  return cycle[chapterSlot] ?? 'golden_courtyard';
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
  key: string;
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
    key: template.key,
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
// WORLD 1 (L1–L30: Şirin Ev / Cozy House) — 30 ULTRA-SMOOTH EASY 8×8 LEVELS
// Fruit mapping: ruby=Çilek(R/3), emerald=Armut(E/1), gold=Portakal(G/2),
//                diamond=Ananas(D/5), sapphire=Üzüm(S/4)
// Spacious 20–24 preset cells (40–44 open squares!), zero blocked cells, zero locks,
// zero 2-layer crystal ice, zero grand pieces — tuned for breezy ~15-move victories!
// =========================================================================
const WORLD_1_LEVELS: LevelConfig[] = [
  // =========================================================================
  // CHAPTER 1 — GOLDEN COURTYARD (L1–L6: Breezy 8×8 Orchard, Zero Obstacles)
  // =========================================================================
  {
    id: 1,
    chapterId: 'golden_courtyard',
    nameTr: 'Altın Kapı',
    nameEn: 'Golden Gate',
    subtitleTr: 'Ferah 8×8 bahçede 8 Çilek ve 8 Armutu rahatça topla',
    subtitleEn: 'Harvest 8 Strawberries and 8 Pears effortlessly across a wide-open 8×8 garden',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.cR..Ec.',
        'e......c',
        'c......e',
        'eRE..REe',
        '........',
        'c......e',
        'eE....Rc',
        '.e....c.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'O4', color: 'crimson', gems: { 0: 'ruby', 3: 'emerald' } },
      { shapeId: 'DOM2_H', color: 'emerald', gems: { 0: 'emerald', 1: 'ruby' } },
      { shapeId: 'LINE3_H', color: 'rose', gems: { 1: 'ruby' } },
    ],
    goals: [
      { id: 'l1_strawberry', type: 'gem', gem: 'ruby', target: 8 },
      { id: 'l1_pear', type: 'gem', gem: 'emerald', target: 8 },
    ],
    starThresholds: [550, 1050, 1600],
    gemSpawnWeights: { ruby: 50, emerald: 50 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.44,
    allowGrandPieces: false,
    rewardGold: 120,
    difficulty: 'easy',
    parMoves: 14,
    hintTr: 'Ortadaki 6/8 dolu sırayı yatay domino ile kapat, ardından ferah merkezde Çilek ve Armutları keyifle topla!',
    hintEn: 'Bridge the 6/8 middle row with the domino, then sweep Strawberries and Pears across the wide center!',
  },
  {
    id: 2,
    chapterId: 'golden_courtyard',
    nameTr: 'Elmas Köprü',
    nameEn: 'Diamond Bridge',
    subtitleTr: 'Ferah 8×8 köprüde 8 Armut ve 8 Portakalı keyifle topla',
    subtitleEn: 'Harvest 8 Pears and 8 Oranges smoothly across the breezy 8×8 bridge',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.eE..Ga.',
        'a......e',
        'eE....Ga',
        '........',
        '........',
        'aEG..GEa',
        'e......a',
        '.aG..Ee.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'I4_H', color: 'emerald', gems: { 1: 'emerald' } },
      { shapeId: 'O4', color: 'amber', gems: { 0: 'gold' } },
      { shapeId: 'DOM2_H', color: 'amber', gems: { 0: 'gold' } },
    ],
    goals: [
      { id: 'l2_pear', type: 'gem', gem: 'emerald', target: 8 },
      { id: 'l2_orange', type: 'gem', gem: 'gold', target: 8 },
    ],
    starThresholds: [600, 1100, 1650],
    gemSpawnWeights: { emerald: 50, gold: 50 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.44,
    allowGrandPieces: false,
    rewardGold: 130,
    difficulty: 'easy',
    parMoves: 14,
    hintTr: 'Yatay I-çubuğu 3. sıraya, dominoyu 6. sıraya oturtup geniş alanda Armut ve Portakalları rahatça tamamla!',
    hintEn: 'Slot the horizontal I-bar into row 3 and the domino into row 6, then sweep Pears and Oranges smoothly!',
  },
  {
    id: 3,
    chapterId: 'golden_courtyard',
    nameTr: 'İkiz Sütunlar',
    nameEn: 'Twin Pillars',
    subtitleTr: 'Ferah 8×8 sütunlu avluda 9 Çilek ve 9 Üzüm topla',
    subtitleEn: 'Gather 9 Strawberries and 9 Grapes across a spacious 8×8 twin-pillar court',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.cR..Ss.',
        'sRS..SRs',
        'c......s',
        '........',
        '........',
        's......c',
        'cSR..RSc',
        '.s....c.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'DOM2_H', color: 'crimson', gems: { 0: 'ruby', 1: 'sapphire' } },
      { shapeId: 'DOM2_H', color: 'sapphire', gems: { 0: 'sapphire', 1: 'ruby' } },
      { shapeId: 'O4', color: 'rose', gems: { 0: 'ruby', 3: 'sapphire' } },
    ],
    goals: [
      { id: 'l3_strawberry', type: 'gem', gem: 'ruby', target: 9 },
      { id: 'l3_grape', type: 'gem', gem: 'sapphire', target: 9 },
    ],
    starThresholds: [650, 1150, 1750],
    gemSpawnWeights: { ruby: 50, sapphire: 50 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.45,
    allowGrandPieces: false,
    rewardGold: 140,
    difficulty: 'easy',
    parMoves: 14,
    hintTr: 'Yatay dominoları 2. ve 7. sıraların ortasına koyup açık 4×6 alanda Çilek ve Üzümleri akıcı biçimde topla!',
    hintEn: 'Drop the horizontal dominoes into rows 2 and 7, then breeze through the wide 4×6 center for berries and grapes!',
  },
  {
    id: 4,
    chapterId: 'golden_courtyard',
    nameTr: 'Hazine Yolu',
    nameEn: 'Treasure Path',
    subtitleTr: '8×8 ferah saf renk tahtasında 18 Mavi ve 18 Altın blok temizle',
    subtitleEn: 'Clear 18 Sapphire and 18 Amber blocks effortlessly across a spacious 8×8 grid',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'ssa..ass',
        's......a',
        'a......s',
        '........',
        '........',
        's......a',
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
      { id: 'l4_sapphire', type: 'color', color: 'sapphire', target: 18 },
      { id: 'l4_amber', type: 'color', color: 'amber', target: 18 },
    ],
    starThresholds: [650, 1200, 1800],
    gemSpawnWeights: {},
    colorSpawnWeights: { sapphire: 50, amber: 50 },
    gemSpawnChance: 0,
    tetrominoWeight: 0.45,
    allowGrandPieces: false,
    rewardGold: 150,
    difficulty: 'easy',
    parMoves: 14,
    hintTr: 'İlk renk görevi! Üst ve alt 6/8 Mavi-Altın sıraları kapatıp geniş merkezde her iki rengi rahatça bitir!',
    hintEn: 'Your first color board! Cap the top and bottom 6/8 Sapphire-Amber lanes and sweep both colors smoothly!',
  },
  {
    id: 5,
    chapterId: 'golden_courtyard',
    nameTr: 'Kraliyet Çerçevesi',
    nameEn: 'Royal Frame',
    subtitleTr: '8×8 ferah bahçede 9 Çilek ve 10 Armutu rahatça topla',
    subtitleEn: 'Reap 9 Strawberries and 10 Pears inside a wide-open 8×8 orchard frame',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'cRe..eRc',
        'e......e',
        'c......e',
        '........',
        '........',
        'e......c',
        'cRE..ERc',
        '.eE..Rc.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'O4', color: 'emerald', gems: { 0: 'emerald', 3: 'ruby' } },
      { shapeId: 'DOM2_H', color: 'crimson', gems: { 0: 'ruby', 1: 'emerald' } },
      { shapeId: 'LINE3_H', color: 'emerald', gems: { 0: 'emerald', 2: 'ruby' } },
    ],
    goals: [
      { id: 'l5_strawberry', type: 'gem', gem: 'ruby', target: 9 },
      { id: 'l5_pear', type: 'gem', gem: 'emerald', target: 10 },
    ],
    starThresholds: [700, 1250, 1900],
    gemSpawnWeights: { ruby: 9, emerald: 10 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.46,
    allowGrandPieces: false,
    rewardGold: 165,
    difficulty: 'easy',
    parMoves: 14,
    hintTr: 'Üstteki ve alttaki 6/8 meyve çerçevesini dominoyla kapat, geniş orta alandan Çilek ve Armutu kolayca tamamla!',
    hintEn: 'Close the top and bottom 6/8 fruit rows, then harvest Strawberries and Pears smoothly through the wide center!',
  },
  {
    id: 6,
    chapterId: 'golden_courtyard',
    nameTr: 'Avlu Tacı',
    nameEn: 'Courtyard Crown',
    subtitleTr: 'İlk Hazine Boss — 8×8 taçta 7 Çilek, 7 Armut ve 6 Ananas topla',
    subtitleEn: 'First Boss Vault — harvest 7 Strawberries, 7 Pears, and 6 Pineapples on 8×8',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.D.RE.D.',
        'cR....Ec',
        'eRD..DEe',
        '........',
        '........',
        'e......c',
        'cER..DEc',
        '.e....c.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'DOM2_H', color: 'crimson', gems: { 0: 'ruby', 1: 'diamond' } },
      { shapeId: 'O4', color: 'emerald', gems: { 0: 'emerald', 3: 'diamond' } },
      { shapeId: 'LINE3_H', color: 'cyan', gems: { 0: 'diamond', 2: 'emerald' } },
    ],
    goals: [
      { id: 'l6_strawberry', type: 'gem', gem: 'ruby', target: 7 },
      { id: 'l6_pear', type: 'gem', gem: 'emerald', target: 7 },
      { id: 'l6_pineapple', type: 'gem', gem: 'diamond', target: 6 },
    ],
    starThresholds: [750, 1350, 2000],
    gemSpawnWeights: { ruby: 7, emerald: 7, diamond: 6 },
    gemSpawnChance: 0.95,
    tetrominoWeight: 0.46,
    allowGrandPieces: false,
    rewardGold: 240,
    difficulty: 'easy',
    parMoves: 15,
    isBoss: true,
    hintTr: '3. ve 7. sıralardaki iki boşluğu kapatarak Çilek, Armut ve Ananası aynı akışta rahatça topla!',
    hintEn: 'Plug the 2-cell pockets on rows 3 and 7 to sweep Strawberries, Pears, and Pineapples effortlessly!',
  },

  // =========================================================================
  // CHAPTER 2 — EMERALD GROVE (L7–L12: Wide-Open 8×8 Orchard, Zero Clutter)
  // =========================================================================
  {
    id: 7,
    chapterId: 'emerald_sanctum',
    nameTr: 'Zümrüt Kemer',
    nameEn: 'Emerald Arch',
    subtitleTr: '8×8 açık kemerde 10 Armut ve 10 Portakalı keyifle topla',
    subtitleEn: 'Harvest 10 Pears and 10 Oranges smoothly across a wide-open 8×8 arch',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.eE..Ga.',
        'aEG..GEa',
        'e......a',
        '........',
        '........',
        'a......e',
        'eGE..EGe',
        '.a....e.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'DOM2_H', color: 'emerald', gems: { 0: 'emerald', 1: 'gold' } },
      { shapeId: 'O4', color: 'amber', gems: { 0: 'gold', 3: 'emerald' } },
      { shapeId: 'LINE3_H', color: 'emerald', gems: { 1: 'emerald' } },
    ],
    goals: [
      { id: 'l7_pear', type: 'gem', gem: 'emerald', target: 10 },
      { id: 'l7_orange', type: 'gem', gem: 'gold', target: 10 },
    ],
    starThresholds: [750, 1350, 2000],
    gemSpawnWeights: { emerald: 10, gold: 10 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.46,
    allowGrandPieces: false,
    rewardGold: 190,
    difficulty: 'easy',
    parMoves: 15,
    hintTr: '2. ve 7. sıralardaki 6/8 kemerleri kapatıp geniş 4×6 merkezde Armut ve Portakalları rahatça topla!',
    hintEn: 'Bridge the 6/8 arches on rows 2 and 7, then breeze through the wide open center for Pears and Oranges!',
  },
  {
    id: 8,
    chapterId: 'emerald_sanctum',
    nameTr: 'Kırağılı Havuz',
    nameEn: 'Frosted Basin',
    subtitleTr: '8×8 ferah havuzda 10 Çilek ve 18 Turkuaz blok temizle',
    subtitleEn: 'Harvest 10 Strawberries and clear 18 Cyan blocks in a spacious 8×8 basin',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'yyR..Ryy',
        'y......y',
        'y......y',
        '........',
        '........',
        'y......y',
        'yRc..cRy',
        '.y....y.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'DOM2_H', color: 'cyan', gems: { 0: 'ruby' } },
      { shapeId: 'O4', color: 'cyan' },
      { shapeId: 'LINE3_H', color: 'cyan', gems: { 1: 'ruby' } },
    ],
    goals: [
      { id: 'l8_strawberry', type: 'gem', gem: 'ruby', target: 10 },
      { id: 'l8_cyan', type: 'color', color: 'cyan', target: 18 },
    ],
    starThresholds: [750, 1350, 2000],
    gemSpawnWeights: { ruby: 100 },
    colorSpawnWeights: { cyan: 84, amber: 16 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.46,
    allowGrandPieces: false,
    rewardGold: 200,
    difficulty: 'easy',
    parMoves: 15,
    hintTr: 'Üst ve alt 6/8 Turkuaz sıraları kapatıp geniş merkezde Çilekleri ve Turkuaz blokları kolayca temizle!',
    hintEn: 'Close the top and bottom 6/8 Cyan rows and sweep Strawberries and Cyan tiles across the open basin!',
  },
  {
    id: 9,
    chapterId: 'emerald_sanctum',
    nameTr: 'Sarmaşık Sarmalı',
    nameEn: 'Ivy Spiral',
    subtitleTr: '8×8 açık bahçe sarmalında 10 Çilek ve 10 Portakal topla',
    subtitleEn: 'Unwind the breezy 8×8 garden spiral to harvest 10 Strawberries and 10 Oranges',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'cRR..GGa',
        'a......c',
        'c......a',
        '...RG...',
        '........',
        'a......c',
        'cG....Ra',
        'aGR..RGc',
      ],
      8,
    ),
    goals: [
      { id: 'l9_strawberry', type: 'gem', gem: 'ruby', target: 10 },
      { id: 'l9_orange', type: 'gem', gem: 'gold', target: 10 },
    ],
    starThresholds: [780, 1400, 2100],
    gemSpawnWeights: { ruby: 10, gold: 10 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.46,
    allowGrandPieces: false,
    rewardGold: 210,
    difficulty: 'easy',
    parMoves: 15,
    hintTr: 'Üst ve alt 6/8 sıraları kapatıp ortadaki ikiz meyve çekirdeğinden Çilek ve Portakalları keyifle topla!',
    hintEn: 'Plug the top and bottom 6/8 rows, then sweep Strawberries and Oranges through the open spiral center!',
  },
  {
    id: 10,
    chapterId: 'emerald_sanctum',
    nameTr: 'Yeşim Teraslar',
    nameEn: 'Jade Terraces',
    subtitleTr: '8×8 saf renk teraslarında 18 Kırmızı ve 20 Yeşil blok temizle',
    subtitleEn: 'Clear 18 Crimson and 20 Emerald blocks across breezy 8×8 color terraces',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'ecc..cce',
        'e......c',
        'c......e',
        '........',
        '........',
        'e......c',
        'cee..eec',
        '.ec..ce.',
      ],
      8,
    ),
    goals: [
      { id: 'l10_crimson', type: 'color', color: 'crimson', target: 18 },
      { id: 'l10_emerald', type: 'color', color: 'emerald', target: 20 },
    ],
    starThresholds: [800, 1450, 2150],
    gemSpawnWeights: {},
    colorSpawnWeights: { crimson: 48, emerald: 52 },
    gemSpawnChance: 0,
    tetrominoWeight: 0.46,
    allowGrandPieces: false,
    rewardGold: 220,
    difficulty: 'easy',
    parMoves: 15,
    hintTr: 'Üst ve alt 6/8 Kırmızı-Yeşil terasları kapatıp geniş orta alandan her iki rengi hızla tamamla!',
    hintEn: 'Close the top and bottom 6/8 Crimson-Emerald terraces and sweep both colors through the wide open center!',
  },
  {
    id: 11,
    chapterId: 'emerald_sanctum',
    nameTr: 'Kış Çardağı',
    nameEn: 'Winter Pavilion',
    subtitleTr: '8×8 ferah çardakta 7 Çilek, 7 Ananas ve 7 Portakal topla',
    subtitleEn: 'Gather 7 Strawberries, 7 Pineapples, and 7 Oranges across the breezy 8×8 pavilion',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.Dc..aD.',
        'cR....Ga',
        'aG....Rc',
        '........',
        '........',
        'c......a',
        'aGD..DRc',
        '.a....c.',
      ],
      8,
    ),
    goals: [
      { id: 'l11_strawberry', type: 'gem', gem: 'ruby', target: 7 },
      { id: 'l11_pineapple', type: 'gem', gem: 'diamond', target: 7 },
      { id: 'l11_orange', type: 'gem', gem: 'gold', target: 7 },
    ],
    starThresholds: [820, 1480, 2200],
    gemSpawnWeights: { ruby: 7, diamond: 7, gold: 7 },
    gemSpawnChance: 0.95,
    tetrominoWeight: 0.46,
    allowGrandPieces: false,
    rewardGold: 235,
    difficulty: 'easy',
    parMoves: 15,
    hintTr: 'Çardağın 4×6 açık merkezinden rahat satır temizlikleri yaparak Çilek, Ananas ve Portakalı birlikte topla!',
    hintEn: 'Use the wide-open 4×6 pavilion center to sweep Strawberries, Pineapples, and Oranges in easy combos!',
  },
  {
    id: 12,
    chapterId: 'emerald_sanctum',
    nameTr: 'Zümrüt Köşk',
    nameEn: 'Emerald Pavilion',
    subtitleTr: 'Armut Korusu Finali — 8×8 köşkte 7 Armut, 7 Çilek ve 6 Üzüm topla',
    subtitleEn: 'Orchard Grove Finale — harvest 7 Pears, 7 Strawberries, and 6 Grapes on 8×8',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.eERSes.',
        'cE....Sc',
        'e......s',
        '........',
        '........',
        's......e',
        'eER..Sse',
        '.s....e.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'T4_U', color: 'emerald', gems: { 0: 'emerald' } },
      { shapeId: 'O4', color: 'crimson', gems: { 1: 'ruby' } },
      { shapeId: 'I4_H', color: 'sapphire', gems: { 2: 'sapphire' } },
    ],
    goals: [
      { id: 'l12_pear', type: 'gem', gem: 'emerald', target: 7 },
      { id: 'l12_strawberry', type: 'gem', gem: 'ruby', target: 7 },
      { id: 'l12_grape', type: 'gem', gem: 'sapphire', target: 6 },
    ],
    starThresholds: [880, 1550, 2300],
    gemSpawnWeights: { emerald: 7, ruby: 7, sapphire: 6 },
    gemSpawnChance: 0.95,
    tetrominoWeight: 0.46,
    allowGrandPieces: false,
    rewardGold: 320,
    difficulty: 'easy',
    parMoves: 15,
    isBoss: true,
    hintTr: 'Üst ve alt 6/8 meyve sırasını hemen temizleyip geniş merkezde Armut, Çilek ve Üzüm hasadını bitir!',
    hintEn: 'Clear the upper and lower 6/8 fruit lanes right away, then finish Pears, Strawberries, and Grapes easily!',
  },

  // =========================================================================
  // CHAPTER 3 — RUBY VAULT (L13–L18: Smooth Easy 8×8, Zero Clutter)
  // =========================================================================
  {
    id: 13,
    chapterId: 'ruby_vault',
    nameTr: 'Kızıl Giriş',
    nameEn: 'Crimson Gate',
    subtitleTr: '8×8 hibrit bahçede 11 Portakal topla ve 22 Mavi blok temizle',
    subtitleEn: 'Harvest 11 Oranges and clear 22 Sapphire blocks smoothly on a wide 8×8 board',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'sGs..sGs',
        's......s',
        'sG....Gs',
        '........',
        '........',
        's......s',
        'sGs..sGs',
        '.s....s.',
      ],
      8,
    ),
    goals: [
      { id: 'l13_orange', type: 'gem', gem: 'gold', target: 11 },
      { id: 'l13_sapphire', type: 'color', color: 'sapphire', target: 22 },
    ],
    starThresholds: [860, 1520, 2250],
    gemSpawnWeights: { gold: 100 },
    colorSpawnWeights: { sapphire: 84, emerald: 16 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.46,
    allowGrandPieces: false,
    rewardGold: 260,
    difficulty: 'easy',
    parMoves: 15,
    hintTr: '1. ve 7. sıralardaki 6/8 Mavi-Portakal geçidini kapatıp geniş ortada iki hedefi birden rahatça ilerlet!',
    hintEn: 'Bridge the 6/8 Sapphire-Orange gates on rows 1 and 7, then sweep both goals through the open center!',
  },
  {
    id: 14,
    chapterId: 'ruby_vault',
    nameTr: 'Kilitli Kasa',
    nameEn: 'Locked Coffer',
    subtitleTr: '8×8 saf üç renkli kasada 12 Kırmızı, 12 Mor ve 12 Altın blok temizle',
    subtitleEn: 'Open the spacious 8×8 coffer to clear 12 Crimson, 12 Amethyst, and 12 Amber',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.cm..mc.',
        'ma....am',
        'a......a',
        '........',
        '........',
        'c......m',
        'cm....mc',
        'ma.ac.am',
      ],
      8,
    ),
    goals: [
      { id: 'l14_crimson', type: 'color', color: 'crimson', target: 12 },
      { id: 'l14_amethyst', type: 'color', color: 'amethyst', target: 12 },
      { id: 'l14_amber', type: 'color', color: 'amber', target: 12 },
    ],
    starThresholds: [880, 1560, 2300],
    gemSpawnWeights: {},
    colorSpawnWeights: { crimson: 34, amethyst: 33, amber: 33 },
    gemSpawnChance: 0,
    tetrominoWeight: 0.46,
    allowGrandPieces: false,
    rewardGold: 270,
    difficulty: 'easy',
    parMoves: 15,
    hintTr: 'Alt 6/8 renkli sırayı kapatıp geniş 4×6 alanda Kırmızı, Mor ve Altın blokları akıcı hamlelerle tamamla!',
    hintEn: 'Cap the 6/8 lower row and sweep Crimson, Amethyst, and Amber effortlessly across the wide 4×6 center!',
  },
  {
    id: 15,
    chapterId: 'ruby_vault',
    nameTr: 'Altın Halka',
    nameEn: 'Golden Ring',
    subtitleTr: '8×8 altın halkada 11 Çilek ve 11 Armutu kolayca topla',
    subtitleEn: 'Breezy 8×8 harvest — gather 11 Strawberries and 11 Pears with zero rush!',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        '.cR..Ec.',
        'eE....Ee',
        'c......c',
        '........',
        '........',
        'e......e',
        'cRE..ERc',
        '.eR..Ec.',
      ],
      8,
    ),
    goals: [
      { id: 'l15_strawberry', type: 'gem', gem: 'ruby', target: 11 },
      { id: 'l15_pear', type: 'gem', gem: 'emerald', target: 11 },
    ],
    starThresholds: [900, 1600, 2350],
    gemSpawnWeights: { ruby: 11, emerald: 11 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.46,
    allowGrandPieces: false,
    rewardGold: 280,
    difficulty: 'easy',
    parMoves: 15,
    hintTr: '4×6 açık merkezde rahatça dizilimler kurarak 11 Çilek ve 11 Armutu akıcı kombolarla hemen topla!',
    hintEn: 'Use the generous open 4×6 heart to sweep 11 Strawberries and 11 Pears in smooth combos!',
  },
  {
    id: 16,
    chapterId: 'ruby_vault',
    nameTr: 'Yakut Mozaik',
    nameEn: 'Ruby Mosaic',
    subtitleTr: '8×8 ferah mozaikte 7 Portakal, 7 Üzüm ve 7 Ananas topla',
    subtitleEn: 'Harvest 7 Oranges, 7 Grapes, and 7 Pineapples across a breezy 8×8 mosaic',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'aGD..DSa',
        's......y',
        'a......s',
        '........',
        '........',
        'y......a',
        'sSD..DGs',
        '.aG..Sy.',
      ],
      8,
    ),
    goals: [
      { id: 'l16_orange', type: 'gem', gem: 'gold', target: 7 },
      { id: 'l16_grape', type: 'gem', gem: 'sapphire', target: 7 },
      { id: 'l16_pineapple', type: 'gem', gem: 'diamond', target: 7 },
    ],
    starThresholds: [920, 1650, 2450],
    gemSpawnWeights: { gold: 7, sapphire: 7, diamond: 7 },
    gemSpawnChance: 0.95,
    tetrominoWeight: 0.48,
    allowGrandPieces: false,
    rewardGold: 290,
    difficulty: 'easy',
    parMoves: 15,
    hintTr: '1. ve 7. sıralar 6/8 dolu — ortadaki iki kareyi kapatarak Portakal, Üzüm ve Ananası hızla topla!',
    hintEn: 'Rows 1 and 7 sit at 6/8 — close their center gaps early to sweep Oranges, Grapes, and Pineapples!',
  },
  {
    id: 17,
    chapterId: 'ruby_vault',
    nameTr: 'İkiz Hazine',
    nameEn: 'Twin Vaults',
    subtitleTr: '8×8 ferah hibrit avluda 8 Çilek, 8 Armut ve 18 Mor blok temizle',
    subtitleEn: 'Harvest 8 Strawberries & 8 Pears while clearing 18 Amethyst blocks on 8×8',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'mRE..ERm',
        'm......m',
        'm......m',
        '........',
        '........',
        'm......m',
        'mER..REm',
        '.m....m.',
      ],
      8,
    ),
    goals: [
      { id: 'l17_strawberry', type: 'gem', gem: 'ruby', target: 8 },
      { id: 'l17_pear', type: 'gem', gem: 'emerald', target: 8 },
      { id: 'l17_amethyst', type: 'color', color: 'amethyst', target: 18 },
    ],
    starThresholds: [950, 1700, 2500],
    gemSpawnWeights: { ruby: 50, emerald: 50 },
    colorSpawnWeights: { amethyst: 84, amber: 16 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.48,
    allowGrandPieces: false,
    rewardGold: 300,
    difficulty: 'easy',
    parMoves: 15,
    hintTr: 'Üst ve alt 6/8 Mor-meyve şeritlerini kapatıp ferah merkezde Çilek, Armut ve Moru aynı anda bitir!',
    hintEn: 'Bridge the 6/8 Amethyst-fruit rows top and bottom, then finish all three goals smoothly!',
  },
  {
    id: 18,
    chapterId: 'ruby_vault',
    nameTr: 'Kızıl Hazine Odası',
    nameEn: 'Crimson Treasury',
    subtitleTr: 'Çilek Vadisi Boss — 8 Çilek, 8 Armut ve 7 Ananas topla',
    subtitleEn: 'Berry Valley Boss — harvest 8 Strawberries, 8 Pears, and 7 Pineapples',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'cR....Ec',
        'HR.DD.EM',
        'e......c',
        '........',
        '........',
        'c......e',
        'eER..DEe',
        '.c....e.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'DOM2_H', color: 'crimson', gems: { 0: 'ruby' } },
      { shapeId: 'O4', color: 'emerald', gems: { 1: 'emerald' } },
      { shapeId: 'LINE3_H', color: 'cyan', gems: { 1: 'diamond' } },
    ],
    goals: [
      { id: 'l18_strawberry', type: 'gem', gem: 'ruby', target: 8 },
      { id: 'l18_pear', type: 'gem', gem: 'emerald', target: 8 },
      { id: 'l18_pineapple', type: 'gem', gem: 'diamond', target: 7 },
    ],
    starThresholds: [1000, 1800, 2650],
    gemSpawnWeights: { ruby: 8, emerald: 8, diamond: 7 },
    gemSpawnChance: 0.95,
    tetrominoWeight: 0.48,
    allowGrandPieces: false,
    rewardGold: 400,
    difficulty: 'easy',
    parMoves: 15,
    isBoss: true,
    hintTr: '2. sıradaki Satır Işını ve 2× Çarpanı çalıştırıp ferah tahtada Çilek, Armut ve Ananası hızla topla!',
    hintEn: 'Trigger row 2’s Row Beam and 2× Multiplier to sweep Strawberries, Pears, and Pineapples effortlessly!',
  },

  // =========================================================================
  // CHAPTER 4 — SAPPHIRE SPIRE (L19–24: Breezy 8×8 + Whisper-Light Frost)
  // =========================================================================
  {
    id: 19,
    chapterId: 'sapphire_spire',
    nameTr: 'Safir Kule',
    nameEn: 'Sapphire Tower',
    subtitleTr: '8×8 ferah saf renk kulesinde 20 Mavi ve 20 Yeşil blok temizle',
    subtitleEn: 'Clear 20 Sapphire and 20 Emerald blocks smoothly on a wide 8×8 tower board',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'ss9..7ee',
        's......e',
        'e......s',
        '........',
        '........',
        's......e',
        'ee7..9ss',
        '.s....e.',
      ],
      8,
    ),
    goals: [
      { id: 'l19_sapphire', type: 'color', color: 'sapphire', target: 20 },
      { id: 'l19_emerald', type: 'color', color: 'emerald', target: 20 },
    ],
    starThresholds: [980, 1750, 2600],
    gemSpawnWeights: {},
    colorSpawnWeights: { sapphire: 50, emerald: 50 },
    gemSpawnChance: 0,
    tetrominoWeight: 0.5,
    allowGrandPieces: false,
    rewardGold: 325,
    difficulty: 'easy',
    parMoves: 15,
    hintTr: 'Üst ve alt 6/8 hafif kırağılı Mavi-Yeşil şeritleri kapatıp geniş merkezde renk hedefini kolayca bitir!',
    hintEn: 'Cap the lightly frosted 6/8 Sapphire-Emerald rows top and bottom and sweep the open center!',
  },
  {
    id: 20,
    chapterId: 'sapphire_spire',
    nameTr: 'Buzul Köprü',
    nameEn: 'Glacial Bridge',
    subtitleTr: '8×8 açık köprüde 10 Çilek ve 10 Ananas topla',
    subtitleEn: 'Gather 10 Strawberries and 10 Pineapples across a wide-open 8×8 bridge',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'cR3..5Dy',
        'c......y',
        'y......c',
        '........',
        '........',
        'c......y',
        'yDR..RDc',
        '.c....y.',
      ],
      8,
    ),
    goals: [
      { id: 'l20_strawberry', type: 'gem', gem: 'ruby', target: 10 },
      { id: 'l20_pineapple', type: 'gem', gem: 'diamond', target: 10 },
    ],
    starThresholds: [1000, 1800, 2650],
    gemSpawnWeights: { ruby: 10, diamond: 10 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.5,
    allowGrandPieces: false,
    rewardGold: 335,
    difficulty: 'easy',
    parMoves: 15,
    hintTr: 'Üst ve alt 6/8 Çilek-Ananas köprülerini kapatıp geniş 4×6 merkezde rahatça hasadını tamamla!',
    hintEn: 'Bridge the top and bottom 6/8 Strawberry-Pineapple rows, then harvest freely across the open 4×6 center!',
  },
  {
    id: 21,
    chapterId: 'sapphire_spire',
    nameTr: 'Gök Kubbe',
    nameEn: 'Starlight Dome',
    subtitleTr: '8×8 yıldız kubbesinde 8 Armut, 8 Portakal ve 7 Üzüm topla',
    subtitleEn: 'Harvest 8 Pears, 8 Oranges, and 7 Grapes beneath the spacious 8×8 starlight dome',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'eE1..2Ga',
        's......e',
        'a......s',
        '........',
        '........',
        'e......a',
        'sSG..ESe',
        '.e....s.',
      ],
      8,
    ),
    goals: [
      { id: 'l21_pear', type: 'gem', gem: 'emerald', target: 8 },
      { id: 'l21_orange', type: 'gem', gem: 'gold', target: 8 },
      { id: 'l21_grape', type: 'gem', gem: 'sapphire', target: 7 },
    ],
    starThresholds: [1050, 1880, 2780],
    gemSpawnWeights: { emerald: 8, gold: 8, sapphire: 7 },
    gemSpawnChance: 0.95,
    tetrominoWeight: 0.5,
    allowGrandPieces: false,
    rewardGold: 345,
    difficulty: 'easy',
    parMoves: 15,
    hintTr: '1. ve 7. sıralardaki 6/8 kubbe kemerlerini kapatıp geniş ortada Armut, Portakal ve Üzümü keyifle topla!',
    hintEn: 'Close the 6/8 dome arches on rows 1 and 7, then sweep Pears, Oranges, and Grapes in smooth combos!',
  },
  {
    id: 22,
    chapterId: 'sapphire_spire',
    nameTr: 'Kristal Sarkaç',
    nameEn: 'Crystal Pendulum',
    subtitleTr: '8×8 hibrit sarkaçta 10 Ananas topla, 15 Mor ve 15 Kırmızı blok temizle',
    subtitleEn: 'Harvest 10 Pineapples and clear 15 Amethyst & 15 Crimson blocks on a breezy 8×8 grid',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'c5m..m5c',
        'm......c',
        'c......m',
        '........',
        '........',
        'm......c',
        'cmD..Dmc',
        '.m....c.',
      ],
      8,
    ),
    goals: [
      { id: 'l22_pineapple', type: 'gem', gem: 'diamond', target: 10 },
      { id: 'l22_amethyst', type: 'color', color: 'amethyst', target: 15 },
      { id: 'l22_crimson', type: 'color', color: 'crimson', target: 15 },
    ],
    starThresholds: [1080, 1920, 2850],
    gemSpawnWeights: { diamond: 100 },
    colorSpawnWeights: { amethyst: 50, crimson: 50 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.5,
    allowGrandPieces: false,
    rewardGold: 355,
    difficulty: 'easy',
    parMoves: 15,
    hintTr: 'Üst ve alt 6/8 Mor-Kırmızı sıraları kapatıp geniş merkezde Ananas, Mor ve Kırmızıyı birlikte tamamla!',
    hintEn: 'Cap the 6/8 Amethyst-Crimson bands top and bottom, then finish Pineapples and both colors smoothly!',
  },
  {
    id: 23,
    chapterId: 'sapphire_spire',
    nameTr: 'Yıldız Rasathanesi',
    nameEn: 'Star Observatory',
    subtitleTr: '8×8 ferah yıldız haritasında 10 Üzüm ve 11 Ananas topla',
    subtitleEn: 'Harvest 10 Grapes and 11 Pineapples across the wide-open 8×8 star chart',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        's4D..S5y',
        'y......s',
        's......y',
        '........',
        '........',
        'y......s',
        'sSD..DSy',
        '.s....y.',
      ],
      8,
    ),
    goals: [
      { id: 'l23_grape', type: 'gem', gem: 'sapphire', target: 10 },
      { id: 'l23_pineapple', type: 'gem', gem: 'diamond', target: 11 },
    ],
    starThresholds: [1100, 1960, 2900],
    gemSpawnWeights: { sapphire: 10, diamond: 11 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.5,
    allowGrandPieces: false,
    rewardGold: 365,
    difficulty: 'easy',
    parMoves: 15,
    hintTr: '1. ve 7. sıralardaki 6/8 Üzüm-Ananas şeritlerini kapatıp açık 4×6 yıldız alanında kombo kur!',
    hintEn: 'Close the 6/8 Grape-Pineapple lanes on rows 1 and 7 and chain easy clears across the open 4×6 center!',
  },
  {
    id: 24,
    chapterId: 'sapphire_spire',
    nameTr: 'Safir Zirvesi',
    nameEn: 'Sapphire Pinnacle',
    subtitleTr: 'Üzüm Bağları Boss — 8 Çilek, 8 Armut ve 8 Portakal topla',
    subtitleEn: 'Grapevine Peaks Boss — harvest 8 Strawberries, 8 Pears, and 8 Oranges',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'e1....2a',
        'CR.GG.EM',
        'c......a',
        '........',
        '........',
        'a......c',
        'eER..GAe',
        '.c....e.',
      ].map((row) => row.replace('A', 'G')),
      8,
    ),
    starterTray: [
      { shapeId: 'DOM2_H', color: 'crimson', gems: { 0: 'ruby' } },
      { shapeId: 'O4', color: 'emerald', gems: { 1: 'emerald' } },
      { shapeId: 'LINE3_H', color: 'amber', gems: { 2: 'gold' } },
    ],
    goals: [
      { id: 'l24_strawberry', type: 'gem', gem: 'ruby', target: 8 },
      { id: 'l24_pear', type: 'gem', gem: 'emerald', target: 8 },
      { id: 'l24_orange', type: 'gem', gem: 'gold', target: 8 },
    ],
    starThresholds: [1150, 2050, 3050],
    gemSpawnWeights: { ruby: 8, emerald: 8, gold: 8 },
    gemSpawnChance: 0.95,
    tetrominoWeight: 0.5,
    allowGrandPieces: false,
    rewardGold: 480,
    difficulty: 'easy',
    parMoves: 15,
    isBoss: true,
    hintTr: '2. sıradaki Sütun Işını ve 2× Çarpanı çalıştırıp ferah tahtada Çilek, Armut ve Portakalı kolayca bitir!',
    hintEn: 'Trigger row 2’s Column Beam and 2× Multiplier to sweep Strawberries, Pears, and Oranges effortlessly!',
  },

  // =========================================================================
  // CHAPTER 5 — DIAMOND CROWN (L25–30: World 1 Cozy Finale — Easy & Joyful!)
  // =========================================================================
  {
    id: 25,
    chapterId: 'diamond_crown',
    nameTr: 'Elmas Kapı',
    nameEn: 'Diamond Archway',
    subtitleTr: '8×8 saf üç renkli kemerde 13 Kırmızı, 13 Mavi ve 13 Altın temizle',
    subtitleEn: 'Clear 13 Crimson, 13 Sapphire, and 13 Amber blocks through a spacious 8×8 archway',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'c6a..9sc',
        's......a',
        'a......c',
        '........',
        '........',
        'c......s',
        'sa8..6cs',
        '.s....c.',
      ],
      8,
    ),
    goals: [
      { id: 'l25_crimson', type: 'color', color: 'crimson', target: 13 },
      { id: 'l25_sapphire', type: 'color', color: 'sapphire', target: 13 },
      { id: 'l25_amber', type: 'color', color: 'amber', target: 13 },
    ],
    starThresholds: [1150, 2050, 3050],
    gemSpawnWeights: {},
    colorSpawnWeights: { crimson: 34, sapphire: 33, amber: 33 },
    gemSpawnChance: 0,
    tetrominoWeight: 0.5,
    allowGrandPieces: false,
    rewardGold: 380,
    difficulty: 'easy',
    parMoves: 15,
    hintTr: 'Üst ve alt 6/8 renk kemerlerini kapatıp geniş merkezde Kırmızı, Mavi ve Altını keyifle tamamla!',
    hintEn: 'Cap the 6/8 upper and lower color arches and sweep Crimson, Sapphire, and Amber across the open center!',
  },
  {
    id: 26,
    chapterId: 'diamond_crown',
    nameTr: 'İmparatorluk Mührü',
    nameEn: 'Imperial Seal',
    subtitleTr: '8×8 ferah mühürde 8 Çilek, 9 Üzüm ve 8 Armut topla',
    subtitleEn: 'Unseal the breezy 8×8 crest to harvest 8 Strawberries, 9 Grapes, and 8 Pears',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'c3E..S4s',
        'e......c',
        's......e',
        '........',
        '........',
        'c......s',
        'eRS..ERc',
        '.s....e.',
      ],
      8,
    ),
    goals: [
      { id: 'l26_strawberry', type: 'gem', gem: 'ruby', target: 8 },
      { id: 'l26_grape', type: 'gem', gem: 'sapphire', target: 9 },
      { id: 'l26_pear', type: 'gem', gem: 'emerald', target: 8 },
    ],
    starThresholds: [1200, 2120, 3150],
    gemSpawnWeights: { ruby: 8, sapphire: 9, emerald: 8 },
    gemSpawnChance: 0.95,
    tetrominoWeight: 0.5,
    allowGrandPieces: false,
    rewardGold: 384,
    difficulty: 'easy',
    parMoves: 15,
    hintTr: '1. ve 7. sıraları kapatıp geniş 4×6 orta alanda Çilek, Üzüm ve Armutu akıcı hamlelerle topla!',
    hintEn: 'Close rows 1 and 7 early, then sweep Strawberries, Grapes, and Pears smoothly through the open center!',
  },
  {
    id: 27,
    chapterId: 'diamond_crown',
    nameTr: 'Beş Mücevher Sarayı',
    nameEn: 'Five-Jewel Palace',
    subtitleTr: '8×8 hibrit sarayda 9 Armut, 9 Portakal ve 20 Mor blok topla',
    subtitleEn: 'Harvest 9 Pears & 9 Oranges while clearing 20 Amethyst blocks on a wide 8×8 grid',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'm1G..E2m',
        'm......m',
        'm......m',
        '........',
        '........',
        'm......m',
        'mEG..GEm',
        '.m....m.',
      ],
      8,
    ),
    goals: [
      { id: 'l27_pear', type: 'gem', gem: 'emerald', target: 9 },
      { id: 'l27_orange', type: 'gem', gem: 'gold', target: 9 },
      { id: 'l27_amethyst', type: 'color', color: 'amethyst', target: 20 },
    ],
    starThresholds: [1220, 2150, 3200],
    gemSpawnWeights: { emerald: 50, gold: 50 },
    colorSpawnWeights: { amethyst: 84, sapphire: 16 },
    gemSpawnChance: 0.94,
    tetrominoWeight: 0.52,
    allowGrandPieces: false,
    rewardGold: 388,
    difficulty: 'easy',
    parMoves: 15,
    hintTr: 'Üst ve alt 6/8 Mor-meyve şeritlerini kapatıp açık merkezde Armut, Portakal ve Moru aynı anda bitir!',
    hintEn: 'Close the 6/8 Amethyst-fruit rows top and bottom to collect Pears, Oranges, and Amethyst together!',
  },
  {
    id: 28,
    chapterId: 'diamond_crown',
    nameTr: 'Buzdan Taht',
    nameEn: 'Frozen Throne',
    subtitleTr: '8×8 ferah tahtta 8 Çilek, 9 Ananas ve 8 Üzüm topla',
    subtitleEn: 'Harvest 8 Strawberries, 9 Pineapples, and 8 Grapes on a breezy 8×8 throne',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'c3D..S5y',
        's......c',
        'y......s',
        '........',
        '........',
        'c......y',
        'sRD..DSy',
        '.s....c.',
      ],
      8,
    ),
    goals: [
      { id: 'l28_strawberry', type: 'gem', gem: 'ruby', target: 8 },
      { id: 'l28_pineapple', type: 'gem', gem: 'diamond', target: 9 },
      { id: 'l28_grape', type: 'gem', gem: 'sapphire', target: 8 },
    ],
    starThresholds: [1250, 2200, 3250],
    gemSpawnWeights: { ruby: 8, diamond: 9, sapphire: 8 },
    gemSpawnChance: 0.95,
    tetrominoWeight: 0.52,
    allowGrandPieces: false,
    rewardGold: 392,
    difficulty: 'easy',
    parMoves: 16,
    hintTr: 'Üst ve alt 6/8 meyve şeritlerini kapatıp geniş 4×6 merkezde Çilek, Ananas ve Üzümü keyifle topla!',
    hintEn: 'Cap the 6/8 fruit rows top and bottom and harvest Strawberries, Pineapples, and Grapes effortlessly!',
  },
  {
    id: 29,
    chapterId: 'diamond_crown',
    nameTr: 'Gökkuşağı Hazinesi',
    nameEn: 'Prismatic Vault',
    subtitleTr: '8×8 saf üç renkli hazinede 13 Yeşil, 14 Mor ve 13 Pembe blok temizle',
    subtitleEn: 'Breezy 8×8 pure-color showcase — clear 13 Emerald, 14 Amethyst, and 13 Rose blocks',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'e7m..0re',
        'r......m',
        'm......e',
        '........',
        '........',
        'e......r',
        'mrp..7em',
        '.m....r.',
      ],
      8,
    ),
    goals: [
      { id: 'l29_emerald', type: 'color', color: 'emerald', target: 13 },
      { id: 'l29_amethyst', type: 'color', color: 'amethyst', target: 14 },
      { id: 'l29_rose', type: 'color', color: 'rose', target: 13 },
    ],
    starThresholds: [1280, 2260, 3350],
    gemSpawnWeights: {},
    colorSpawnWeights: { emerald: 34, amethyst: 33, rose: 33 },
    gemSpawnChance: 0,
    tetrominoWeight: 0.52,
    allowGrandPieces: false,
    rewardGold: 396,
    difficulty: 'easy',
    parMoves: 16,
    hintTr: 'Üst ve alt 6/8 Yeşil, Mor ve Pembe sıralarını kapatıp geniş merkezde üç rengi kolayca tamamla!',
    hintEn: 'Chain easy clears across the 6/8 Emerald, Amethyst, and Rose lanes to finish the color showcase!',
  },
  {
    id: 30,
    chapterId: 'diamond_crown',
    nameTr: 'Block Boom İmparatorluk Tacı',
    nameEn: 'Block Boom Imperial Crown',
    subtitleTr: 'Şirin Ev Finali — 9 Çilek, 9 Armut ve 9 Ananas hasadı!',
    subtitleEn: 'Cozy House Finale — harvest 9 Strawberries, 9 Pears, and 9 Pineapples!',
    boardSize: 8,
    presetCells: parseBoardPattern(
      [
        'c3D..E5y',
        '*R.ED.EM',
        'e......c',
        '........',
        '........',
        'c......e',
        'yDR..REc',
        '.y....e.',
      ],
      8,
    ),
    starterTray: [
      { shapeId: 'DOM2_H', color: 'crimson', gems: { 0: 'ruby' } },
      { shapeId: 'O4', color: 'emerald', gems: { 1: 'emerald' } },
      { shapeId: 'LINE3_H', color: 'cyan', gems: { 1: 'diamond' } },
    ],
    goals: [
      { id: 'l30_strawberry', type: 'gem', gem: 'ruby', target: 9 },
      { id: 'l30_pear', type: 'gem', gem: 'emerald', target: 9 },
      { id: 'l30_pineapple', type: 'gem', gem: 'diamond', target: 9 },
    ],
    starThresholds: [1350, 2400, 3550],
    gemSpawnWeights: { ruby: 9, emerald: 9, diamond: 9 },
    gemSpawnChance: 0.95,
    tetrominoWeight: 0.52,
    allowGrandPieces: false,
    rewardGold: 600,
    difficulty: 'easy',
    parMoves: 16,
    isBoss: true,
    hintTr: '2. sıradaki Prizma ve 2× Çarpanı çalıştırıp ferah Şirin Ev finalinde Çilek, Armut ve Ananası coşkuyla topla!',
    hintEn: 'Trigger row 2’s Prism and 2× Multiplier to celebrate the Cozy House finale with Strawberries, Pears, and Pineapples!',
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
  ['Block Boom Kraliyet Şatosu', 'Block Boom Royal Chateau'],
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
  cute_bomb: 'crimson',
};

const SPECIAL_LABEL_TR: Record<SpecialTileType, string> = {
  multiplier2x: '2× Çarpan',
  row_blast: 'Satır Işını',
  col_blast: 'Sütun Işını',
  prism: 'Prizma',
  cute_bomb: 'Tatlı Bomba',
};

const SPECIAL_LABEL_EN: Record<SpecialTileType, string> = {
  multiplier2x: '2× Multiplier',
  row_blast: 'Row Beam',
  col_blast: 'Column Beam',
  prism: 'Prism',
  cute_bomb: 'Cute Bomb',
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

// 30 distinct bilingual architectural stage titles for Worlds 5..500 (500 worlds × 30 stages = 15,000 unique names!)
const ARCHITECTURAL_STAGE_TITLES_30: readonly [string, string][] = [
  ['Temel Taşı', 'Cornerstone'],
  ['Giriş Eşiği', 'Entry Threshold'],
  ['Taş Avlu', 'Stone Courtyard'],
  ['Mozaik Zemin', 'Mosaic Floor'],
  ['Kemerli Geçit', 'Arched Passage'],
  ['Altın Kapı', 'Golden Gate'],
  ['Kırağı Terası', 'Frost Terrace'],
  ['Bahçe Revakı', 'Garden Cloister'],
  ['Sütunlu Galeri', 'Columned Gallery'],
  ['Renkli Camlar', 'Stained Glass'],
  ['İç Merdiven', 'Inner Staircase'],
  ['Kırağı Salonu', 'Frost Hall'],
  ['Üst Balkon', 'Upper Balcony'],
  ['Kemer Köprüsü', 'Arch Walkway'],
  ['Kilitli Oda', 'Sealed Chamber'],
  ['Taş Kubbe', 'Stone Vault'],
  ['Fener Odası', 'Lantern Room'],
  ['Hazine Kasası', 'Treasure Vault'],
  ['Seyir Terası', 'Viewing Terrace'],
  ['Buzul Kemer', 'Glacial Arch'],
  ['Kuzey Cephesi', 'North Facade'],
  ['Kristal Galeri', 'Crystal Arcade'],
  ['Rüzgâr Balkonu', 'Windward Loggia'],
  ['Zirve Kulesi', 'Summit Tower'],
  ['Güneş Çatısı', 'Sunlit Roofline'],
  ['Sancak Burcu', 'Banner Bastion'],
  ['Yıldız Kubbesi', 'Starlight Dome'],
  ['Prizma Salonu', 'Prismatic Hall'],
  ['Usta Mimari', 'Master Cornice'],
  ['Büyük Zirve', 'Grand Crown'],
];

// Reward gold table per tier (1=W2, 2=W3, 3=W4, 4=W5..500 standard, 5=W5..500 master)
// Calibrated so Ch1 < Ch2 < Ch3 < Ch4 < Ch5 monotonically across all 500 worlds and every Boss exceeds non-boss average!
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
  4: [
    { base: 185, boss: 310 }, // W5..500 Sawtooth Standard Ch1
    { base: 245, boss: 380 }, // Ch2
    { base: 305, boss: 425 }, // Ch3
    { base: 350, boss: 445 }, // Ch4
    { base: 390, boss: 460 }, // Ch5
  ],
  5: [
    { base: 195, boss: 320 }, // W5..500 Sawtooth Master Ch1
    { base: 255, boss: 390 }, // Ch2
    { base: 315, boss: 435 }, // Ch3
    { base: 360, boss: 455 }, // Ch4
    { base: 400, boss: 470 }, // Ch5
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
  _levelId: number,
): { aIce: number; bLock: boolean; cIce: number; cLock: boolean } {
  if (worldIndex === 1) {
    // World 2 (Lighthouse): breezy & casual-friendly — zero locks, zero 2-layer ice, gentle frost only on L43+
    if (chapterSlot <= 1) {
      return { aIce: 0, bLock: false, cIce: 0, cLock: false };
    }
    return { aIce: 1, bLock: false, cIce: 0, cLock: false };
  }

  if (worldIndex === 2) {
    // World 3 (Fortress Castle): moderate tactical step-up — light frost + controlled golden locks (no heavy 2-layer ice)
    if (chapterSlot === 0) return { aIce: 1, bLock: false, cIce: 0, cLock: false };
    if (chapterSlot <= 2) return { aIce: 1, bLock: true, cIce: 0, cLock: false };
    return { aIce: 1, bLock: true, cIce: 1, cLock: false };
  }

  if (worldIndex === 3) {
    // World 4 (Royal Chateau): rewarding tactical finale — controlled frost, golden locks, and light crystal ice
    if (chapterSlot <= 1) return { aIce: 1, bLock: true, cIce: 0, cLock: false };
    if (chapterSlot <= 3) return { aIce: 2, bLock: true, cIce: 0, cLock: false };
    return { aIce: 2, bLock: true, cIce: 1, cLock: false };
  }

  // Worlds 5..500: 5-World Sawtooth Mastery Wave (breezy -> tactical -> crystal -> rich -> grand)
  const arcTier = (worldIndex - 4) % 5;
  if (arcTier === 0) {
    if (chapterSlot === 0) return { aIce: 1, bLock: false, cIce: 0, cLock: false };
    return { aIce: 1, bLock: chapterSlot >= 2, cIce: 0, cLock: false };
  }
  if (arcTier === 1) {
    if (chapterSlot <= 1) return { aIce: 1, bLock: true, cIce: 0, cLock: false };
    return { aIce: 1, bLock: true, cIce: 1, cLock: false };
  }
  if (chapterSlot <= 1) return { aIce: 1, bLock: true, cIce: 0, cLock: false };
  if (chapterSlot <= 3) return { aIce: 2, bLock: true, cIce: 0, cLock: false };
  return { aIce: 2, bLock: true, cIce: 1, cLock: false };
}

function transformSkeletonRows(
  rows: readonly string[],
  symmetry: number,
): readonly string[] {
  const mode = ((symmetry % 4) + 4) % 4;
  if (mode === 0) return rows;
  if (mode === 1) {
    // Horizontal mirror
    return rows.map((line) => line.split('').reverse().join(''));
  }
  if (mode === 2) {
    // Vertical mirror
    return [...rows].reverse();
  }
  // 180-degree rotation
  return [...rows].reverse().map((line) => line.split('').reverse().join(''));
}

function buildExpandedBoardPresets(params: {
  skeleton: ExpandedBoardSkeleton;
  symmetry?: number;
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
    symmetry = 0,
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
  const transformedRows = transformSkeletonRows(skeleton.rows, symmetry);
  const cells: PresetCellSpec[] = [];

  for (let row = 0; row < 8; row += 1) {
    const line = transformedRows[row];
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

  // Keep expanded boards engaging while stepping up challenge noticeably at World 2 (Deniz Feneri):
  //   World 2 (Lighthouse): 23 presets, max 3 light frost, max 1 golden lock in later chapters
  //   World 3 (Castle): 24 presets, max 3 frost + max 2 golden locks
  //   World 4 (Chateau): 25 presets, max 3 ice (max 2 crystal ice) + max 3 golden locks
  //   Worlds 5..500: Sawtooth 23..25 presets with balanced frost/locks
  const arcTier = worldIndex >= 4 ? (worldIndex - 4) % 5 : -1;
  const maxPresetsForWorld =
    worldIndex === 1
      ? 23
      : worldIndex === 2
        ? 24
        : worldIndex === 3
          ? 25
          : arcTier === 0
            ? 23
            : arcTier <= 2
              ? 24
              : 25;
  const maxFrostForWorld = worldIndex === 1 ? 3 : 3;
  const maxLocksForWorld =
    worldIndex === 1
      ? chapterSlot >= 2
        ? 1
        : 0
      : worldIndex === 2
        ? 2
        : worldIndex === 3
          ? 3
          : arcTier === 0
            ? 2
            : 3;
  const maxHeavyIceForWorld =
    worldIndex === 3 || (worldIndex >= 4 && arcTier >= 2) ? 2 : 0;

  const trimmed = [...cells];
  if (trimmed.length > maxPresetsForWorld) {
    const isSpecial = (c: PresetCellSpec) => c.special != null;
    const isInterior = (c: PresetCellSpec) => c.row >= 2 && c.row <= 5 && c.col >= 1 && c.col <= 6;
    for (let i = trimmed.length - 1; i >= 0 && trimmed.length > maxPresetsForWorld; i -= 1) {
      if (!isSpecial(trimmed[i]) && isInterior(trimmed[i])) {
        trimmed.splice(i, 1);
      }
    }
    for (let i = trimmed.length - 1; i >= 0 && trimmed.length > maxPresetsForWorld; i -= 1) {
      if (!isSpecial(trimmed[i]) && trimmed[i].gem == null) {
        trimmed.splice(i, 1);
      }
    }
    for (let i = trimmed.length - 1; i >= 0 && trimmed.length > maxPresetsForWorld; i -= 1) {
      if (!isSpecial(trimmed[i]) && ((trimmed[i].iceLayers ?? 0) > 0 || trimmed[i].locked)) {
        trimmed.splice(i, 1);
      }
    }
    for (let i = trimmed.length - 1; i >= 0 && trimmed.length > maxPresetsForWorld; i -= 1) {
      if (!isSpecial(trimmed[i])) {
        trimmed.splice(i, 1);
      }
    }
  }

  let frostCount = 0;
  let heavyIceCount = 0;
  let lockCount = 0;
  for (const c of trimmed) {
    if (c.locked) {
      lockCount += 1;
      if (lockCount > maxLocksForWorld) {
        delete c.locked;
      }
    }
    if ((c.iceLayers ?? 0) >= 2) {
      heavyIceCount += 1;
      if (heavyIceCount > maxHeavyIceForWorld) {
        c.iceLayers = 1;
      }
    }
    if ((c.iceLayers ?? 0) > 0) {
      frostCount += 1;
      if (frostCount > maxFrostForWorld) {
        delete c.iceLayers;
      }
    }
  }

  // Feature #1 — Two-Stage Morning Dew / Sugar-Glass Fruit Shells (World 2 Lighthouse L31+ onward)
  // Encases 2–3 clean preset fruits in a sunlit crystal dew dome: 1st line clear cracks it with a
  // crisp chime and wakes the smiling fruit; 2nd clear harvests it. Never stacks on locks or ice.
  const maxDewShellsForWorld =
    worldIndex === 1 ? 2 : chapterSlot >= 2 ? 3 : 2;
  const dewCandidates = trimmed.filter(
    (c) =>
      c.gem != null &&
      !c.locked &&
      (c.iceLayers ?? 0) === 0 &&
      c.special == null,
  );
  if (dewCandidates.length > 0 && maxDewShellsForWorld > 0) {
    const stride = Math.max(
      1,
      Math.floor(dewCandidates.length / maxDewShellsForWorld),
    );
    let dewAdded = 0;
    for (
      let i = 0;
      i < dewCandidates.length && dewAdded < maxDewShellsForWorld;
      i += stride
    ) {
      dewCandidates[i].dewShell = true;
      dewAdded += 1;
    }
  }

  return trimmed;
}

const SINGLE_POWER_CYCLE: readonly SpecialTileType[] = [
  'multiplier2x',
  'row_blast',
  'col_blast',
  'prism',
];

interface PurgeBoardTemplate {
  rows: readonly string[];
  tipTr: string;
  tipEn: string;
}

/**
 * 6 handcrafted 2/3-filled (42–43 of 64 cells) 8×8 "Başlangıç Taşlarını Temizle"
 * (Board-Purge) arenas. Every template strictly guarantees:
 *  - 42 or 43 pre-filled tiles (~66% = 2/3 of board)
 *  - Zero pre-filled rows or columns
 *  - A full contiguous 3×3 open pocket + ready 6/8–7/8 clear lanes
 */
const PURGE_BOARD_TEMPLATES: readonly PurgeBoardTemplate[] = [
  {
    rows: [
      '#####.##',
      '##...###',
      '##...###',
      '##...###',
      '###...##',
      '#.###.##',
      '###.##.#',
      '.##.##..',
    ],
    tipTr: 'Üstteki tek boşluğu kapatıp merkez havuzdan taşları hızla erit',
    tipEn: 'Close the top gap first and expand from the central 3×3 basin',
  },
  {
    rows: [
      '.######.',
      '###...##',
      '###...##',
      '###...##',
      '##...###',
      '##.###.#',
      '#.#####.',
      '.##..##.',
    ],
    tipTr: 'İkiz kulelerin arasındaki boşluğu kullanarak yan sıraları aç',
    tipEn: 'Use the central tower court to slice through the flanking walls',
  },
  {
    rows: [
      '##.#####',
      '####.###',
      '##.#...#',
      '###....#',
      '###....#',
      '####.###',
      '##.#####',
      '..#...#.',
    ],
    tipTr: 'Sağdaki geniş liman oyuğundan üst ve alt taş kemerlerini kır',
    tipEn: 'Crack the top and bottom stone arches from the right harbour cove',
  },
  {
    rows: [
      '###.##.#',
      '######.#',
      '#...####',
      '#...####',
      '#...####',
      '##..####',
      '#####.##',
      '.#....#.',
    ],
    tipTr: 'Sol oyuktan dikey ve yatay kombolarla köprü taşlarını süpür',
    tipEn: 'Sweep the dense bridge tiles using vertical and horizontal combos',
  },
  {
    rows: [
      '#.####..',
      '###.####',
      '####.###',
      '##...###',
      '##...###',
      '##...###',
      '.##...##',
      '###....#',
    ],
    tipTr: 'Alt sarnıç cebinden yukarı doğru zincirleme satır temizliği yap',
    tipEn: 'Chain clears upward from the open cistern pocket',
  },
  {
    rows: [
      '####.##.',
      '#####.##',
      '#...####',
      '#...####',
      '#...##.#',
      '####..##',
      '##.#####',
      '..##....',
    ],
    tipTr: 'Kale duvarlarındaki 1–2 boşluklu hatları erken tamamlayıp alan aç',
    tipEn: 'Finish the near-full fortress lanes early to unlock breathing room',
  },
];

interface PurgeColorSpec {
  relicColor: BlockColor;
  playerColors: readonly BlockColor[];
}

/**
 * Distinct relic-stone vs. bright-player-piece palettes so newly placed blocks
 * ALWAYS have a clearly different color and tone from the pre-filled initial stones.
 */
const PURGE_COLOR_SPECS: readonly PurgeColorSpec[] = [
  {
    relicColor: 'obsidian',
    playerColors: ['amber', 'cyan', 'emerald', 'rose'],
  },
  {
    relicColor: 'amethyst',
    playerColors: ['amber', 'cyan', 'emerald'],
  },
  {
    relicColor: 'crimson',
    playerColors: ['cyan', 'sapphire', 'amber', 'emerald'],
  },
  {
    relicColor: 'sapphire',
    playerColors: ['amber', 'rose', 'emerald', 'crimson'],
  },
];

function buildBoardPurgePresets(params: {
  template: PurgeBoardTemplate;
  symmetry: number;
  relicColor: BlockColor;
  worldIndex: number;
  levelId: number;
}): PresetCellSpec[] {
  const { template, symmetry, relicColor, worldIndex, levelId } = params;
  const transformedRows = transformSkeletonRows(template.rows, symmetry);
  const cells: PresetCellSpec[] = [];

  for (let row = 0; row < 8; row += 1) {
    const line = transformedRows[row];
    for (let col = 0; col < 8; col += 1) {
      if (line[col] === '.') continue;
      cells.push({
        row,
        col,
        color: relicColor,
      });
    }
  }

  // Light frost accent only on World 3+ (Kale & beyond) — Deniz Feneri purge boards stay crisp & clean
  const maxFrost = worldIndex >= 2 ? 2 : 0;
  if (maxFrost > 0 && cells.length >= 20) {
    let added = 0;
    for (let i = 0; i < cells.length && added < maxFrost; i += 1) {
      const idx = (levelId * 7 + i * 13) % cells.length;
      if ((cells[idx].iceLayers ?? 0) === 0) {
        cells[idx].iceLayers = 1;
        added += 1;
      }
    }
  }

  return cells;
}

function buildExpandedLevelById(id: number): LevelConfig {
  const expandedIdx = id - 31; // 0..14969
  const worldIndex = Math.floor((id - 1) / LEVELS_PER_WORLD); // 1..499
  const localInWorld = (id - 1) % LEVELS_PER_WORLD; // 0..29
  const chapterSlot = Math.floor(localInWorld / 6); // 0..4
  const slotInChapter = localInWorld % 6; // 0..5
  const chapterGlobalIdx = Math.floor(expandedIdx / 6); // 0..2494
  const chapterId = CHAPTER_CYCLE[chapterSlot];
  const isBoss = slotInChapter === 5;
  const world = ADVENTURE_WORLDS[worldIndex] ?? ADVENTURE_WORLDS[0];

  const isCoreExpanded = id <= CORE_CAMPAIGN_LEVEL_COUNT;
  const skeletonIdx = isCoreExpanded
    ? expandedIdx % EXPANDED_BOARD_SKELETONS.length
    : (expandedIdx + worldIndex * 5) % EXPANDED_BOARD_SKELETONS.length;
  const skeleton = EXPANDED_BOARD_SKELETONS[skeletonIdx];
  const symmetry = isCoreExpanded
    ? 0
    : (worldIndex + Math.floor(expandedIdx / EXPANDED_BOARD_SKELETONS.length)) % 4;

  const [nameTr, nameEn]: [string, string] = isCoreExpanded
    ? EXPANDED_LEVEL_NAMES[expandedIdx]
    : [
        `${world.nameTr} · ${ARCHITECTURAL_STAGE_TITLES_30[localInWorld][0]}`,
        `${world.nameEn} · ${ARCHITECTURAL_STAGE_TITLES_30[localInWorld][1]}`,
      ];

  // Richer challenge starting at World 2 (Deniz Feneri, L31..60) and scaling smoothly:
  //   World 1 (L1..30, Şirin Ev): ~15 moves very easy (untouched!)
  //   World 2 (L31..60, Deniz Feneri): richer fruit rescue, vibrant color goals & 2/3-filled board purges
  //   World 3 (L61..90, Kale): tactical higher targets & obstacles
  //   World 4 (L91..120, Kraliyet Şatosu): challenging master targets
  //   Worlds 5..500 (L121..15000): engaging sawtooth rhythm
  const arcTier = worldIndex >= 4 ? (worldIndex - 4) % 5 : -1;
  const worldMinTarget =
    worldIndex === 1
      ? 20
      : worldIndex === 2
        ? 24
        : worldIndex === 3
          ? 27
          : 24 + Math.min(5, arcTier);
  const worldMaxTarget =
    worldIndex === 1
      ? 48
      : worldIndex === 2
        ? 54
        : worldIndex === 3
          ? 60
          : 54 + Math.min(8, arcTier * 2);
  const clampTarget = (v: number): number =>
    Math.max(worldMinTarget, Math.min(worldMaxTarget, Math.round(v)));
  const worldBump =
    worldIndex === 1
      ? 0
      : worldIndex === 2
        ? 5
        : worldIndex === 3
          ? 10
          : 6 + arcTier * 1.4;

  // Varied 6-level chapter cadence across Worlds 2..500:
  //   Slot 0: Meyve Kurtarma (2 high-volume fruits)
  //   Slot 1: Meyve Kurtarma (3 fruits on even chapters) OR Karma Meyve + Renk (odd chapters)
  //   Slot 2: Renk Tamamlama (2 vibrant colors)
  //   Slot 3: 2nd Renk Tamamlama (3 vibrant colors, even chapters) OR 1st 2/3-Filled Board Purge (odd chapters)
  //   Slot 4: 2/3-Filled Board Purge ("Başlangıç Taşlarını Temizle" — 42-43 initial relic tiles!)
  //   Slot 5 (Boss): Grand 3-Fruit Showcase with Twin Special Power Tiles
  let kind: 'fruit' | 'hybrid' | 'color' | 'purge';
  let targetFruits: GemType[] = [];
  let targetColors: BlockColor[] = [];
  let boardPurgeColor: BlockColor | undefined;
  let purgeTemplate: PurgeBoardTemplate | undefined;
  const goals: Array<Omit<LevelGoal, 'current'>> = [];
  const gemSpawnWeights: Partial<Record<GemType, number>> = {};
  let colorSpawnWeights: Partial<Record<BlockColor, number>> | undefined;
  let gemSpawnChance = 0.95;

  const isBoardPurgeSlot =
    slotInChapter === 4 || (slotInChapter === 3 && chapterSlot % 2 === 1);

  if (isBoardPurgeSlot) {
    kind = 'purge';
    // Guarantee slot 3 and slot 4 NEVER share the same relicColor even when back-to-back!
    const specIdx =
      slotInChapter === 3
        ? (chapterGlobalIdx * 2) % 2 // 0 (obsidian) or 1 (amethyst)
        : 2 + ((chapterGlobalIdx + worldIndex) % 2); // 2 (crimson) or 3 (sapphire) — or alternate cleanly:
    // Use obsidian most prominently on slot 4 on even chapters so players experience dark slate stones right away at L35!
    const orderedSpecIdx =
      slotInChapter === 4
        ? chapterSlot % 2 === 0
          ? (chapterGlobalIdx % 2 === 0 ? 0 : 2) // obsidian / crimson
          : (chapterGlobalIdx % 2 === 0 ? 1 : 3) // amethyst / sapphire
        : (chapterGlobalIdx % 2 === 0 ? 0 : 2); // obsidian / crimson (always distinct from slot 4 on odd chapters!)
    void specIdx;
    const purgeSpec = PURGE_COLOR_SPECS[orderedSpecIdx % PURGE_COLOR_SPECS.length];
    boardPurgeColor = purgeSpec.relicColor;
    targetColors = [purgeSpec.relicColor];
    gemSpawnChance = 0;

    // Player's newly dealt pieces strictly spawn in contrasting bright colors (relicColor weight = 0)
    colorSpawnWeights = {};
    const weightEach = Math.round(100 / purgeSpec.playerColors.length);
    for (const c of purgeSpec.playerColors) {
      colorSpawnWeights[c] = weightEach;
    }

    const templateIdx =
      (chapterGlobalIdx * 2 + (slotInChapter === 4 ? 1 : 0) + worldIndex) %
      PURGE_BOARD_TEMPLATES.length;
    purgeTemplate = PURGE_BOARD_TEMPLATES[templateIdx];
  } else if (slotInChapter === 2 || slotInChapter === 3) {
    // Pure Color Completion (1 or 2 consecutive chapters in a row!)
    kind = 'color';
    const paletteOffset = slotInChapter === 2 ? 0 : 5;
    const palette =
      PURE_COLOR_PALETTES_15[
        (chapterGlobalIdx * 2 + paletteOffset) % PURE_COLOR_PALETTES_15.length
      ];
    targetColors = [...palette];
    gemSpawnChance = 0;
    colorSpawnWeights = {};

    const isTriple = palette.length === 3;
    const weightTotal = palette.length;
    palette.forEach((color, idx) => {
      const colorBase = isTriple
        ? 24 + worldBump * 1.0 + chapterSlot * 0.8
        : 33 + worldBump * 1.15 + chapterSlot * 1.0;
      const target = clampTarget(
        colorBase + (idx % 2) + (isTriple && idx === 2 ? 1 : 0),
      );
      goals.push({
        id: `l${id}_${color}`,
        type: 'color',
        color,
        target,
      });
      colorSpawnWeights![color] =
        Math.round(100 / weightTotal) + (idx === 0 && isTriple ? 1 : 0);
    });
  } else if (slotInChapter === 1 && chapterSlot % 2 === 1) {
    // Hybrid Fruit + Color Rescue on odd chapters (L38, L50, ...)
    kind = 'hybrid';
    const spec = HYBRID_SPECS_15[chapterGlobalIdx % HYBRID_SPECS_15.length];
    targetFruits = [...spec.fruits];
    targetColors = [...spec.colors];

    const totalGoals = spec.fruits.length + spec.colors.length;
    spec.fruits.forEach((gem, idx) => {
      const target = clampTarget(
        (totalGoals === 3 ? 22 : 30) + worldBump + chapterSlot * 1.0 + idx * 1,
      );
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
      const target = clampTarget(
        (totalGoals === 3 ? 32 : 40) + worldBump * 1.1 + chapterSlot * 0.9,
      );
      goals.push({
        id: `l${id}_color_${c0}`,
        type: 'color',
        color: c0,
        target,
      });
      colorSpawnWeights[c0] = 84;
      colorSpawnWeights[spec.accentColor] = 16;
    } else {
      spec.colors.forEach((color, idx) => {
        const target = clampTarget(27 + worldBump + chapterSlot * 0.9 + idx * 2);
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
    // Rich Meyve Kurtarma (Fruit Rescue) levels: slot 0 (2 fruits), slot 1 even chapters (3 fruits), Boss slot 5 (3 fruits)
    kind = 'fruit';
    if (isBoss) {
      const triple =
        id === 120 || id === TOTAL_LEVELS
          ? (['ruby', 'emerald', 'diamond'] as const)
          : FRUIT_TRIPLES_10[(chapterGlobalIdx * 3) % FRUIT_TRIPLES_10.length];
      targetFruits = [...triple];
      const bossBase =
        21 + worldBump * 0.95 + chapterSlot * 0.7 + (id === 120 || id === TOTAL_LEVELS ? 2 : 0);
      triple.forEach((gem, idx) => {
        const bump = idx === 1 ? 2 : idx === 2 ? 0 : 1;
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
        const target = clampTarget(26 + worldBump + chapterSlot * 1.1 + idx * 2);
        goals.push({
          id: `l${id}_${gem}`,
          type: 'gem',
          gem,
          target,
        });
        gemSpawnWeights[gem] = target;
      });
    } else {
      // slotInChapter === 1 (even chapters): 2nd consecutive Fruit Rescue with 3 fruits!
      const triple =
        FRUIT_TRIPLES_10[(chapterGlobalIdx * 2 + 1) % FRUIT_TRIPLES_10.length];
      targetFruits = [...triple];
      triple.forEach((gem, idx) => {
        const target = clampTarget(
          20 + worldBump * 0.95 + chapterSlot * 0.7 + (idx === 1 ? 2 : 0),
        );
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

  const bossSpecials = isBoss
    ? BOSS_POWER_PAIRS_15[chapterGlobalIdx % BOSS_POWER_PAIRS_15.length]
    : undefined;
  const singleSpecial =
    !isBoss && kind !== 'purge'
      ? isCoreExpanded
        ? IMPERIAL_SINGLE_POWER[id]
        : slotInChapter === 2 && chapterSlot >= 2
          ? SINGLE_POWER_CYCLE[(worldIndex + chapterSlot) % SINGLE_POWER_CYCLE.length]
          : undefined
      : undefined;
  const specialP = bossSpecials ? bossSpecials[0] : singleSpecial;
  const specialQ = bossSpecials ? bossSpecials[1] : undefined;

  let presetCells: PresetCellSpec[];
  if (kind === 'purge' && boardPurgeColor && purgeTemplate) {
    presetCells = buildBoardPurgePresets({
      template: purgeTemplate,
      symmetry: (worldIndex + chapterSlot) % 4,
      relicColor: boardPurgeColor,
      worldIndex,
      levelId: id,
    });
    // Exact goal: clear EVERY single pre-existing relic tile on the starting 2/3-filled board!
    goals.push({
      id: `l${id}_purge_${boardPurgeColor}`,
      type: 'color',
      color: boardPurgeColor,
      target: presetCells.length,
    });
  } else {
    presetCells = buildExpandedBoardPresets({
      skeleton,
      symmetry,
      kind: kind === 'purge' ? 'color' : kind,
      targetFruits,
      targetColors,
      worldIndex,
      chapterSlot,
      levelId: id,
      specialP,
      specialQ,
    });
  }

  // Calibrated parMoves: W1 (~15m) -> W2..W500 (~20–25m!)
  const parMoves = Math.min(25, 20 + chapterSlot + (isBoss ? 1 : 0));

  // Calibrated star thresholds scaled smoothly by world wave, chapter, and Boss status
  const waveScoreTier = worldIndex <= 3 ? worldIndex - 1 : 2 + Math.min(2, Math.floor(arcTier / 2));
  const s1 =
    Math.round(
      (1300 + waveScoreTier * 280 + chapterSlot * 150 + (isBoss ? 180 : slotInChapter * 25)) /
        50,
    ) * 50;
  const s2 = Math.round((s1 * 1.65) / 50) * 50;
  const s3 = Math.round((s1 * 2.4) / 50) * 50;

  // Monotonic chapter rewardGold with Boss premiums
  const rewardTierKey = worldIndex <= 3 ? worldIndex : arcTier >= 3 ? 5 : 4;
  const rewardEntry = EXPANDED_REWARD_TABLE[rewardTierKey][chapterSlot];
  const rewardGold = isBoss ? rewardEntry.boss : rewardEntry.base + slotInChapter * 5;

  const difficulty: LevelDifficulty =
    worldIndex === 1
      ? chapterSlot <= 1
        ? 'medium'
        : 'medium'
      : worldIndex === 2
        ? chapterSlot <= 2
          ? 'medium'
          : 'hard'
        : worldIndex === 3
          ? 'hard'
          : arcTier === 0
            ? 'medium'
            : arcTier <= 2
              ? chapterSlot <= 2
                ? 'medium'
                : 'hard'
              : arcTier === 3
                ? 'hard'
                : chapterSlot <= 1
                  ? 'hard'
                  : 'expert';

  const tetrominoWeight =
    worldIndex === 1
      ? Number((0.56 + chapterSlot * 0.012).toFixed(3))
      : worldIndex === 2
        ? Number((0.6 + chapterSlot * 0.01).toFixed(3))
        : worldIndex === 3
          ? Number((0.64 + chapterSlot * 0.01).toFixed(3))
          : Number((0.6 + arcTier * 0.012 + chapterSlot * 0.008).toFixed(3));

  const goalLabelsTr = goals.map((g) =>
    g.type === 'gem'
      ? `${g.target} ${FRUIT_LABEL_TR[g.gem!]}`
      : kind === 'purge'
        ? `${g.target} Başlangıç ${COLOR_LABEL_TR[g.color!]} Taşı`
        : `${g.target} ${COLOR_LABEL_TR[g.color!]} Blok`,
  );
  const goalLabelsEn = goals.map((g) =>
    g.type === 'gem'
      ? `${g.target} ${FRUIT_LABEL_EN[g.gem!]}`
      : kind === 'purge'
        ? `${g.target} Starting ${COLOR_LABEL_EN[g.color!]} Stones`
        : `${g.target} ${COLOR_LABEL_EN[g.color!]} Blocks`,
  );
  const goalShortTr = formatListTr(
    goals.map((g) =>
      g.type === 'gem'
        ? FRUIT_LABEL_TR[g.gem!]
        : kind === 'purge'
          ? `başlangıç ${COLOR_LABEL_TR[g.color!]} taşlarını`
          : `${COLOR_LABEL_TR[g.color!]} blok`,
    ),
  );
  const goalShortEn = formatListEn(
    goals.map((g) =>
      g.type === 'gem'
        ? FRUIT_LABEL_EN[g.gem!]
        : kind === 'purge'
          ? `starting ${COLOR_LABEL_EN[g.color!]} stones`
          : `${COLOR_LABEL_EN[g.color!]} blocks`,
    ),
  );

  const subtitleTr = isBoss
    ? `${world.nameTr} Büyük Hazine · ${nameTr} — ${formatListTr(goalLabelsTr)} topla!`
    : kind === 'purge'
      ? `${nameTr} · başlangıç taşlarını temizle — ${formatListTr(goalLabelsTr)} bitir`
      : kind === 'color'
        ? `${nameTr} · renk tamamlama — ${formatListTr(goalLabelsTr)} temizle`
        : kind === 'hybrid'
          ? `${nameTr} · karma hasat — ${formatListTr(goalLabelsTr)} biriktir`
          : `${nameTr} · meyve kurtarma — ${formatListTr(goalLabelsTr)} topla`;

  const subtitleEn = isBoss
    ? `${world.nameEn} Boss Vault · ${nameEn} — harvest ${formatListEn(goalLabelsEn)}!`
    : kind === 'purge'
      ? `${nameEn} · stone sweep — clear all ${formatListEn(goalLabelsEn)}`
      : kind === 'color'
        ? `${nameEn} · color completion — clear ${formatListEn(goalLabelsEn)}`
        : kind === 'hybrid'
          ? `${nameEn} · hybrid harvest — collect ${formatListEn(goalLabelsEn)}`
          : `${nameEn} · fruit rescue — gather ${formatListEn(goalLabelsEn)}`;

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
    kind === 'purge'
      ? ' Farklı renkteki yeni taşlarınla satır-sütun kurup'
      : obs.aIce === 2 && obs.bLock
        ? ' Çift kat buz ve kilitleri çapraz çizgilerle kırıp'
        : obs.aIce === 2
          ? ' Kalın kristal buzları ikili vuruşla eritip'
          : obs.bLock
            ? ' Altın kilitleri erken açıp'
            : obs.aIce === 1
              ? ' Kırağılı kareleri temizleyip'
              : '';
  const obstacleNoteEn =
    kind === 'purge'
      ? ' Build lines with your bright new pieces to clear all'
      : obs.aIce === 2 && obs.bLock
        ? ' Shatter twin-layer ice and locks with cross-clears to'
        : obs.aIce === 2
          ? ' Melt thick crystal ice with double strikes to'
          : obs.bLock
            ? ' Unlock golden clasps early to'
            : obs.aIce === 1
              ? ' Thaw the frosted tiles to'
              : '';

  const tipTr = kind === 'purge' && purgeTemplate ? purgeTemplate.tipTr : skeleton.tipTr;
  const tipEn = kind === 'purge' && purgeTemplate ? purgeTemplate.tipEn : skeleton.tipEn;
  const hintTr = `${nameTr}: ${tipTr}.${obstacleNoteTr} ${goalShortTr} hızla temizle!${powerNoteTr}`;
  const hintEn = `${nameEn}: ${tipEn}.${obstacleNoteEn} ${goalShortEn} fast!${powerNoteEn}`;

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
    allowGrandPieces:
      worldIndex === 3 ||
      (worldIndex === 2 && id >= 75) ||
      (worldIndex >= 4 && arcTier >= 3),
    rewardGold,
    difficulty,
    parMoves,
    hintTr,
    hintEn,
  };

  if (colorSpawnWeights) {
    config.colorSpawnWeights = colorSpawnWeights;
  }
  if (boardPurgeColor) {
    config.boardPurgeColor = boardPurgeColor;
  }
  if (isBoss) {
    config.isBoss = true;
  }

  return injectCuteBombsForLevel(config);
}

function buildCoreExpandedWorldLevels(): LevelConfig[] {
  const levels: LevelConfig[] = [];
  for (let id = 31; id <= CORE_CAMPAIGN_LEVEL_COUNT; id += 1) {
    levels.push(buildExpandedLevelById(id));
  }
  return levels;
}

function injectCuteBombsForLevel(level: LevelConfig): LevelConfig {
  const desiredCount = 1;
  const presets = level.presetCells.map((cell) => ({ ...cell }));

  // Strictly enforce exactly 1 cute_bomb per level (trim any extra bombs if present).
  let seenBombs = 0;
  for (let i = 0; i < presets.length; i += 1) {
    if (presets[i].special === 'cute_bomb') {
      seenBombs += 1;
      if (seenBombs > desiredCount) {
        presets[i] = { ...presets[i], special: undefined };
      } else {
        presets[i] = { ...presets[i], locked: false, iceLayers: 0 };
      }
    }
  }
  if (seenBombs >= desiredCount) {
    return { ...level, presetCells: presets };
  }

  const needed = desiredCount - seenBombs;
  const boardCenter = (level.boardSize - 1) / 2;

  const occupiedSet = new Set(presets.map((p) => `${p.row},${p.col}`));
  const rowCounts = new Int16Array(level.boardSize);
  const colCounts = new Int16Array(level.boardSize);
  for (const p of presets) {
    rowCounts[p.row] += 1;
    colCounts[p.col] += 1;
  }

  // Prefer unlocked, un-iced, non-special, non-gem tiles with open neighbor squares so the
  // roaming cute bomb has space to hop around and isn't trivially handed out on Move 1!
  const scoreCandidate = (cell: PresetCellSpec): number => {
    let score = 0;
    if (cell.special != null) return -10000;
    if (cell.dewShell) score -= 120;
    if (!cell.gem) score += 100;
    if (!cell.locked) score += 50;
    if ((cell.iceLayers ?? 0) === 0) score += 40;
    else if ((cell.iceLayers ?? 0) === 1) score += 15;
    let emptyNeighbors = 0;
    for (let dr = -1; dr <= 1; dr += 1) {
      for (let dc = -1; dc <= 1; dc += 1) {
        if (dr === 0 && dc === 0) continue;
        const nr = cell.row + dr;
        const nc = cell.col + dc;
        if (nr < 0 || nr >= level.boardSize || nc < 0 || nc >= level.boardSize) continue;
        if (!occupiedSet.has(`${nr},${nc}`)) emptyNeighbors += 1;
      }
    }
    if (emptyNeighbors >= 2) score += 22;
    else if (emptyNeighbors === 1) score += 8;
    // Avoid placing bomb in an almost-full (5+, 6+, or 7/8) opening free-clear row/col on Move 1
    // so catching the roaming bomb (which now immediately wins the level!) takes genuine skill!
    const maxLineLoad = Math.max(rowCounts[cell.row], colCounts[cell.col]);
    if (maxLineLoad >= level.boardSize - 1) {
      score -= 180;
    } else if (maxLineLoad >= level.boardSize - 2) {
      score -= 140;
    } else if (maxLineLoad >= level.boardSize - 3) {
      score -= 60;
    }
    // Prefer inner rows/cols (1..boardSize-2) so the bomb can roam in all 8 directions
    const distFromCenter =
      Math.abs(cell.row - boardCenter) + Math.abs(cell.col - boardCenter);
    score += Math.max(0, 12 - distFromCenter * 2);
    return score;
  };

  const candidates = presets
    .map((cell, idx) => ({ cell, idx, score: scoreCandidate(cell) }))
    .filter((entry) => entry.score > -5000)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      // Deterministic tie-breaker varied cleanly by level id
      const hashA = ((a.cell.row * 13 + a.cell.col * 7 + level.id * 11) % 37);
      const hashB = ((b.cell.row * 13 + b.cell.col * 7 + level.id * 11) % 37);
      return hashB - hashA;
    });

  const chosen: Array<{ row: number; col: number }> = [];
  for (let n = 0; n < needed; n++) {
    let bestPick: (typeof candidates)[number] | null = null;
    let bestCombined = -Infinity;

    for (const cand of candidates) {
      if (presets[cand.idx].special != null) continue;
      // When placing a 2nd bomb, strongly reward separation so bombs sit in distinct areas
      let minSep = 10;
      for (const prev of chosen) {
        const sep = Math.abs(cand.cell.row - prev.row) + Math.abs(cand.cell.col - prev.col);
        if (sep < minSep) minSep = sep;
      }
      const sepBonus = chosen.length > 0 ? Math.min(8, minSep) * 14 : 0;
      const total = cand.score + sepBonus;
      if (total > bestCombined) {
        bestCombined = total;
        bestPick = cand;
      }
    }

    if (bestPick) {
      presets[bestPick.idx] = {
        ...presets[bestPick.idx],
        special: 'cute_bomb',
        // Ensure bomb is visually crisp and triggerable cleanly on first line clear
        locked: false,
        iceLayers: 0,
        dewShell: undefined,
      };
      chosen.push({ row: bestPick.cell.row, col: bestPick.cell.col });
    }
  }

  return {
    ...level,
    presetCells: presets,
  };
}

const WORLD_1_LEVELS_READY: LevelConfig[] = WORLD_1_LEVELS.map(injectCuteBombsForLevel);

/**
 * Core showcase levels (Worlds 1–4, Levels 1–120).
 * Levels 121–15,000 (Worlds 5–500) are built lazily in O(1) via `getLevelById(id)`
 * so app startup uses near-zero CPU and memory while supporting all 15,000 levels!
 */
export const LEVELS: LevelConfig[] = [
  ...WORLD_1_LEVELS_READY,
  ...buildCoreExpandedWorldLevels(),
];

const LEVEL_LRU_MAX = 512;
const dynamicLevelCache = new Map<number, LevelConfig>();

export function getLevelsForWorld(worldId: number): LevelConfig[] {
  const world = getWorldByIndex(Math.max(0, Math.floor(worldId) - 1));
  const list: LevelConfig[] = [];
  for (let id = world.startLevel; id <= world.endLevel; id += 1) {
    const lvl = getLevelById(id);
    if (lvl) list.push(lvl);
  }
  return list;
}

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
  if (!Number.isInteger(id) || id < 1 || id > TOTAL_LEVELS) {
    return undefined;
  }
  if (id <= CORE_CAMPAIGN_LEVEL_COUNT) {
    return LEVELS[id - 1];
  }
  const cached = dynamicLevelCache.get(id);
  if (cached) {
    return cached;
  }
  const built = buildExpandedLevelById(id);
  if (dynamicLevelCache.size >= LEVEL_LRU_MAX) {
    const oldestKey = dynamicLevelCache.keys().next().value;
    if (oldestKey !== undefined) {
      dynamicLevelCache.delete(oldestKey);
    }
  }
  dynamicLevelCache.set(id, built);
  return built;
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
    tr: 'Beş meyve bahçesini birleştir, Block Boom Büyük Tacına yüksel.',
    en: 'Unite all five orchards and claim the Block Boom Grand Crown.',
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
    tr: 'Dört dünyanın ustası ol, Block Boom Kraliyet Şatosunu tamamla!',
    en: 'Master all four worlds and complete Block Boom Royal Chateau!',
  },
};

const DYNAMIC_BOSS_TAGLINE_TEMPLATES: readonly {
  tr: (worldName: string) => string;
  en: (worldName: string) => string;
}[] = [
  {
    tr: (w) => `${w} kapısını aç, ilk büyük hazineyi tamamla.`,
    en: (w) => `Open the gate of ${w} and claim its first vault.`,
  },
  {
    tr: (w) => `${w} kırağısını erit, parlak salonu aydınlat.`,
    en: (w) => `Thaw the frost of ${w} and illuminate the hall.`,
  },
  {
    tr: (w) => `${w} altın kilitlerini kır, hazine odasına ulaş.`,
    en: (w) => `Unlock the golden clasps of ${w} to reach the vault.`,
  },
  {
    tr: (w) => `${w} yüksek burcuna tırman, kristal mührü tamamla.`,
    en: (w) => `Ascend the high spire of ${w} and claim the crystal seal.`,
  },
  {
    tr: (w) => `${w} yapısını taçlandır ve kupasını kazan!`,
    en: (w) => `Crown ${w} and earn its architectural trophy!`,
  },
];

export function getBossVaultTagline(levelId: number): { tr: string; en: string } | null {
  if (!Number.isInteger(levelId) || levelId < 6 || levelId > TOTAL_LEVELS || levelId % 6 !== 0) {
    return null;
  }
  const tagline = BOSS_VAULT_TAGLINES[levelId];
  if (tagline) {
    return { ...tagline };
  }
  const world = getWorldForLevel(levelId);
  const chapterSlot = Math.floor(((levelId - 1) % LEVELS_PER_WORLD) / 6);
  const template =
    DYNAMIC_BOSS_TAGLINE_TEMPLATES[chapterSlot % DYNAMIC_BOSS_TAGLINE_TEMPLATES.length];
  return {
    tr: template.tr(world.nameTr),
    en: template.en(world.nameEn),
  };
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
