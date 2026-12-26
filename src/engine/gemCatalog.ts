import type { BlockColor, GemType, SpecialTileType } from '../types/game';

export interface GemMeta {
  id: GemType;
  nameTr: string;
  nameEn: string;
  shortSymbol: string;
  primaryHex: string;
  highlightHex: string;
  shadowHex: string;
  glowHex: string;
  pointValue: number;
  rarityWeight: number;
  preferredBlockColor: BlockColor;
}

export const ALL_GEMS: GemType[] = [
  'diamond',
  'gold',
  'ruby',
  'emerald',
  'sapphire',
];

export const GEM_CATALOG: Record<GemType, GemMeta> = {
  diamond: {
    id: 'diamond',
    nameTr: 'Ananas',
    nameEn: 'Pineapple',
    shortSymbol: '◆',
    primaryHex: '#ffd93d',
    highlightHex: '#fff8b8',
    shadowHex: '#b87608',
    glowHex: '#ffe875',
    pointValue: 120,
    rarityWeight: 0.22,
    preferredBlockColor: 'sapphire',
  },
  gold: {
    id: 'gold',
    nameTr: 'Portakal',
    nameEn: 'Orange',
    shortSymbol: '★',
    primaryHex: '#ff9a1f',
    highlightHex: '#ffe08a',
    shadowHex: '#b84b00',
    glowHex: '#ffba52',
    pointValue: 80,
    rarityWeight: 0.24,
    preferredBlockColor: 'emerald',
  },
  ruby: {
    id: 'ruby',
    nameTr: 'Çilek',
    nameEn: 'Strawberry',
    shortSymbol: '♦',
    primaryHex: '#ff3b5c',
    highlightHex: '#ffa8b8',
    shadowHex: '#a3112c',
    glowHex: '#ff6b85',
    pointValue: 90,
    rarityWeight: 0.18,
    preferredBlockColor: 'amber',
  },
  emerald: {
    id: 'emerald',
    nameTr: 'Armut',
    nameEn: 'Pear',
    shortSymbol: '⬢',
    primaryHex: '#7be344',
    highlightHex: '#d9ff9e',
    shadowHex: '#2f8a18',
    glowHex: '#a4f56c',
    pointValue: 90,
    rarityWeight: 0.18,
    preferredBlockColor: 'amber',
  },
  sapphire: {
    id: 'sapphire',
    nameTr: 'Üzüm',
    nameEn: 'Grape',
    shortSymbol: '▲',
    primaryHex: '#9d6bff',
    highlightHex: '#e2ccff',
    shadowHex: '#4f1fa3',
    glowHex: '#be9cff',
    pointValue: 95,
    rarityWeight: 0.18,
    preferredBlockColor: 'amber',
  },
};

export function getGemMeta(gem: GemType): GemMeta {
  return GEM_CATALOG[gem];
}

export interface SpecialTileMeta {
  id: SpecialTileType;
  nameTr: string;
  nameEn: string;
  descTr: string;
  descEn: string;
  accentHex: string;
  symbol: string;
}

export const ALL_SPECIAL_TILES: SpecialTileType[] = [
  'multiplier2x',
  'row_blast',
  'col_blast',
  'prism',
  'cute_bomb',
];

export const SPECIAL_TILE_CATALOG: Record<SpecialTileType, SpecialTileMeta> = {
  multiplier2x: {
    id: 'multiplier2x',
    nameTr: '2× Çarpan',
    nameEn: '2× Multiplier',
    descTr: 'Temizlendiğinde hattın puanını ikiye katlar.',
    descEn: 'Doubles the line-clear points when cleared.',
    accentHex: '#ffbe3b',
    symbol: '2×',
  },
  row_blast: {
    id: 'row_blast',
    nameTr: 'Satır Işını',
    nameEn: 'Row Beam',
    descTr: 'Temizlendiğinde bulunduğu tüm satırı açar.',
    descEn: 'Clears the entire row across the board when triggered.',
    accentHex: '#ff5e7e',
    symbol: '↔',
  },
  col_blast: {
    id: 'col_blast',
    nameTr: 'Sütun Işını',
    nameEn: 'Column Beam',
    descTr: 'Temizlendiğinde bulunduğu tüm sütunu açar.',
    descEn: 'Clears the entire column from top to bottom when triggered.',
    accentHex: '#48c6ff',
    symbol: '↕',
  },
  prism: {
    id: 'prism',
    nameTr: 'Prizma Yıldızı',
    nameEn: 'Prism Star',
    descTr: 'Temizlendiğinde 3×3 prizma ışığıyla çevreyi temizler.',
    descEn: 'Emits a 3×3 prismatic glow that clears surrounding cells when triggered.',
    accentHex: '#c77dff',
    symbol: '✦',
  },
  cute_bomb: {
    id: 'cute_bomb',
    nameTr: 'Tatlı Bomba',
    nameEn: 'Cute Bomb',
    descTr: 'Patladığında tatlı bir şölenle etrafındaki ikişer sırayı (5×5) patlatır.',
    descEn: 'Bursts with a cheerful cartoon blast clearing a 5×5 zone (2 rows all around).',
    accentHex: '#ff6229',
    symbol: '💥',
  },
};

export function getSpecialTileMeta(type: SpecialTileType): SpecialTileMeta {
  return SPECIAL_TILE_CATALOG[type];
}

const LOW_CONTRAST_BLOCK_REMAP: Record<
  GemType,
  Partial<Record<BlockColor, BlockColor>>
> = {
  diamond: {
    // Golden Pineapple pops on sapphire/emerald/amethyst/obsidian/amber
    cyan: 'sapphire',
  },
  gold: {
    // Orange (Portakal) pops on emerald/sapphire/obsidian/amber
    cyan: 'emerald',
    rose: 'sapphire',
  },
  ruby: {
    // Red Strawberry (Çilek) never sits flat on crimson or rose
    crimson: 'obsidian',
    rose: 'sapphire',
  },
  emerald: {
    // Green Pear (Armut) never disappears on emerald or aqua cyan
    emerald: 'amethyst',
    cyan: 'obsidian',
  },
  sapphire: {
    // Purple Grape (Üzüm) never disappears on amethyst, sapphire, or cyan
    sapphire: 'amber',
    amethyst: 'amber',
    cyan: 'obsidian',
  },
};

/**
 * High-contrast color guard ensuring embedded fruits pop vividly against their
 * host block tile (e.g. red Strawberry never blends flat into crimson, green
 * Pear never disappears on emerald, purple Grape never disappears on amethyst).
 */
export function pickContrastingBlockColor(
  templateColor: BlockColor,
  embeddedGem: GemType | null
): BlockColor {
  if (!embeddedGem) {
    return templateColor;
  }
  return LOW_CONTRAST_BLOCK_REMAP[embeddedGem][templateColor] ?? templateColor;
}
