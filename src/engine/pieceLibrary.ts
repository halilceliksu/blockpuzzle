import type {
  BlockColor,
  Language,
  PieceCategory,
  PieceCellOffset,
  PieceShapeId,
  PieceTemplate,
  TrayPiece,
} from '../types/game';

function buildTemplate(
  shapeId: PieceShapeId,
  name: string,
  nameTr: string,
  category: PieceCategory,
  defaultColor: BlockColor,
  rawCells: ReadonlyArray<readonly [number, number]>,
  weight: number,
  difficultyRating: number
): PieceTemplate {
  let minR = Infinity;
  let minC = Infinity;
  for (const [dr, dc] of rawCells) {
    if (dr < minR) minR = dr;
    if (dc < minC) minC = dc;
  }

  let maxR = 0;
  let maxC = 0;
  const cells = rawCells.map(([dr, dc]) => {
    const nr = dr - minR;
    const nc = dc - minC;
    if (nr > maxR) maxR = nr;
    if (nc > maxC) maxC = nc;
    return { dr: nr, dc: nc };
  });

  return {
    shapeId,
    name,
    nameTr,
    category,
    defaultColor,
    cells,
    width: maxC + 1,
    height: maxR + 1,
    weight,
    difficultyRating,
  };
}

export const PIECE_BY_ID: Record<PieceShapeId, PieceTemplate> = {
  // === Classic Tetris Tetrominoes (19 distinct rotations) ===
  I4_H: buildTemplate(
    'I4_H',
    'I-Bar Horizontal',
    'Yatay I-Çubuk',
    'tetromino',
    'cyan',
    [
      [0, 0],
      [0, 1],
      [0, 2],
      [0, 3],
    ],
    1.3,
    3
  ),
  I4_V: buildTemplate(
    'I4_V',
    'I-Bar Vertical',
    'Dikey I-Çubuk',
    'tetromino',
    'cyan',
    [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
    ],
    1.3,
    3
  ),
  O4: buildTemplate(
    'O4',
    'O-Square',
    'O-Kare',
    'tetromino',
    'amber',
    [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ],
    2.4,
    2
  ),
  T4_U: buildTemplate(
    'T4_U',
    'T-Block Up',
    'T-Blok Yukarı',
    'tetromino',
    'amethyst',
    [
      [0, 1],
      [1, 0],
      [1, 1],
      [1, 2],
    ],
    0.75,
    3
  ),
  T4_D: buildTemplate(
    'T4_D',
    'T-Block Down',
    'T-Blok Aşağı',
    'tetromino',
    'amethyst',
    [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 1],
    ],
    0.75,
    3
  ),
  T4_L: buildTemplate(
    'T4_L',
    'T-Block Left',
    'T-Blok Sola',
    'tetromino',
    'amethyst',
    [
      [0, 1],
      [1, 0],
      [1, 1],
      [2, 1],
    ],
    0.75,
    3
  ),
  T4_R: buildTemplate(
    'T4_R',
    'T-Block Right',
    'T-Blok Sağa',
    'tetromino',
    'amethyst',
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [2, 0],
    ],
    0.75,
    3
  ),
  S4_H: buildTemplate(
    'S4_H',
    'S-Block Horizontal',
    'S-Blok Yatay',
    'tetromino',
    'emerald',
    [
      [0, 1],
      [0, 2],
      [1, 0],
      [1, 1],
    ],
    1.2,
    3
  ),
  S4_V: buildTemplate(
    'S4_V',
    'S-Block Vertical',
    'S-Blok Dikey',
    'tetromino',
    'emerald',
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [2, 1],
    ],
    1.2,
    3
  ),
  Z4_H: buildTemplate(
    'Z4_H',
    'Z-Block Horizontal',
    'Z-Blok Yatay',
    'tetromino',
    'crimson',
    [
      [0, 0],
      [0, 1],
      [1, 1],
      [1, 2],
    ],
    1.2,
    3
  ),
  Z4_V: buildTemplate(
    'Z4_V',
    'Z-Block Vertical',
    'Z-Blok Dikey',
    'tetromino',
    'crimson',
    [
      [0, 1],
      [1, 0],
      [1, 1],
      [2, 0],
    ],
    1.2,
    3
  ),
  J4_U: buildTemplate(
    'J4_U',
    'J-Block Up',
    'J-Blok Yukarı',
    'tetromino',
    'sapphire',
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [1, 2],
    ],
    0.7,
    3
  ),
  J4_D: buildTemplate(
    'J4_D',
    'J-Block Down',
    'J-Blok Aşağı',
    'tetromino',
    'sapphire',
    [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 2],
    ],
    0.7,
    3
  ),
  J4_L: buildTemplate(
    'J4_L',
    'J-Block Left',
    'J-Blok Sola',
    'tetromino',
    'sapphire',
    [
      [0, 1],
      [1, 1],
      [2, 0],
      [2, 1],
    ],
    0.7,
    3
  ),
  J4_R: buildTemplate(
    'J4_R',
    'J-Block Right',
    'J-Blok Sağa',
    'tetromino',
    'sapphire',
    [
      [0, 0],
      [0, 1],
      [1, 0],
      [2, 0],
    ],
    0.7,
    3
  ),
  L4_U: buildTemplate(
    'L4_U',
    'L-Block Up',
    'L-Blok Yukarı',
    'tetromino',
    'rose',
    [
      [0, 2],
      [1, 0],
      [1, 1],
      [1, 2],
    ],
    0.7,
    3
  ),
  L4_D: buildTemplate(
    'L4_D',
    'L-Block Down',
    'L-Blok Aşağı',
    'tetromino',
    'rose',
    [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 0],
    ],
    0.7,
    3
  ),
  L4_L: buildTemplate(
    'L4_L',
    'L-Block Left',
    'L-Blok Sola',
    'tetromino',
    'rose',
    [
      [0, 0],
      [0, 1],
      [1, 1],
      [2, 1],
    ],
    0.7,
    3
  ),
  L4_R: buildTemplate(
    'L4_R',
    'L-Block Right',
    'L-Blok Sağa',
    'tetromino',
    'rose',
    [
      [0, 0],
      [1, 0],
      [2, 0],
      [2, 1],
    ],
    0.7,
    3
  ),

  // === Auxiliary Mini Pieces (9 shapes) ===
  DOT1: buildTemplate(
    'DOT1',
    'Single Jewel',
    'Tek Mücevher',
    'mini',
    'amber',
    [[0, 0]],
    0.65,
    1
  ),
  DOM2_H: buildTemplate(
    'DOM2_H',
    'Domino Horizontal',
    'Yatay Domino',
    'mini',
    'cyan',
    [
      [0, 0],
      [0, 1],
    ],
    1.15,
    1
  ),
  DOM2_V: buildTemplate(
    'DOM2_V',
    'Domino Vertical',
    'Dikey Domino',
    'mini',
    'sapphire',
    [
      [0, 0],
      [1, 0],
    ],
    1.15,
    1
  ),
  LINE3_H: buildTemplate(
    'LINE3_H',
    'Tri-Bar Horizontal',
    'Yatay Üçlü Çubuk',
    'mini',
    'emerald',
    [
      [0, 0],
      [0, 1],
      [0, 2],
    ],
    1.3,
    2
  ),
  LINE3_V: buildTemplate(
    'LINE3_V',
    'Tri-Bar Vertical',
    'Dikey Üçlü Çubuk',
    'mini',
    'emerald',
    [
      [0, 0],
      [1, 0],
      [2, 0],
    ],
    1.3,
    2
  ),
  CORNER3_TL: buildTemplate(
    'CORNER3_TL',
    'Corner Top-Left',
    'Sol Üst Köşe',
    'mini',
    'rose',
    [
      [0, 0],
      [0, 1],
      [1, 0],
    ],
    0.95,
    2
  ),
  CORNER3_TR: buildTemplate(
    'CORNER3_TR',
    'Corner Top-Right',
    'Sağ Üst Köşe',
    'mini',
    'amethyst',
    [
      [0, 0],
      [0, 1],
      [1, 1],
    ],
    0.95,
    2
  ),
  CORNER3_BL: buildTemplate(
    'CORNER3_BL',
    'Corner Bottom-Left',
    'Sol Alt Köşe',
    'mini',
    'crimson',
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    0.95,
    2
  ),
  CORNER3_BR: buildTemplate(
    'CORNER3_BR',
    'Corner Bottom-Right',
    'Sağ Alt Köşe',
    'mini',
    'amber',
    [
      [0, 1],
      [1, 0],
      [1, 1],
    ],
    0.95,
    2
  ),

  // === Grand Puzzle Pieces (4 shapes) ===
  RECT2X3: buildTemplate(
    'RECT2X3',
    'Grand Bar 2×3',
    'Büyük Bar 2×3',
    'grand',
    'sapphire',
    [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 0],
      [1, 1],
      [1, 2],
    ],
    1.0,
    4
  ),
  RECT3X2: buildTemplate(
    'RECT3X2',
    'Grand Pillar 3×2',
    'Büyük Sütun 3×2',
    'grand',
    'amethyst',
    [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
      [2, 0],
      [2, 1],
    ],
    1.0,
    4
  ),
  PLUS5: buildTemplate(
    'PLUS5',
    'Royal Plus',
    'Artı Blok',
    'grand',
    'crimson',
    [
      [0, 1],
      [1, 0],
      [1, 1],
      [1, 2],
      [2, 1],
    ],
    1.15,
    4
  ),
  SQ3X3: buildTemplate(
    'SQ3X3',
    'Grand Monolith 3×3',
    'Büyük Monolit 3×3',
    'grand',
    'obsidian',
    [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 0],
      [1, 1],
      [1, 2],
      [2, 0],
      [2, 1],
      [2, 2],
    ],
    0.7,
    5
  ),

  // === Signature Expert & Tactical Puzzle Shapes (5 shapes) ===
  U5: buildTemplate(
    'U5',
    'Royal Arch U5',
    'Kraliyet Kemeri U5',
    'grand',
    'amber',
    [
      [0, 0],
      [0, 2],
      [1, 0],
      [1, 1],
      [1, 2],
    ],
    0.85,
    4
  ),
  Z5: buildTemplate(
    'Z5',
    'Lightning Z5',
    'Yıldırım Z5',
    'grand',
    'crimson',
    [
      [0, 0],
      [0, 1],
      [1, 1],
      [2, 1],
      [2, 2],
    ],
    0.75,
    5
  ),
  T5: buildTemplate(
    'T5',
    'Crown T5',
    'Taç T5',
    'grand',
    'amethyst',
    [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 1],
      [2, 1],
    ],
    0.85,
    4
  ),
  L5: buildTemplate(
    'L5',
    'Grand Corner L5',
    'Büyük Köşe L5',
    'grand',
    'rose',
    [
      [0, 0],
      [1, 0],
      [2, 0],
      [2, 1],
      [2, 2],
    ],
    0.85,
    4
  ),
  DIAG2: buildTemplate(
    'DIAG2',
    'Diagonal Duo',
    'Çapraz İkili',
    'mini',
    'cyan',
    [
      [0, 0],
      [1, 1],
    ],
    1.0,
    2
  ),
};

const EXPERT_SHAPE_IDS = new Set<PieceShapeId>([
  'U5',
  'Z5',
  'T5',
  'L5',
  'DIAG2',
]);

export const PIECE_LIBRARY: PieceTemplate[] = Object.values(PIECE_BY_ID);

export const TETROMINO_TEMPLATES: PieceTemplate[] = PIECE_LIBRARY.filter(
  (template) =>
    template.category === 'tetromino' && !EXPERT_SHAPE_IDS.has(template.shapeId)
);

export const MINI_TEMPLATES: PieceTemplate[] = PIECE_LIBRARY.filter(
  (template) =>
    template.category === 'mini' && !EXPERT_SHAPE_IDS.has(template.shapeId)
);

export const GRAND_TEMPLATES: PieceTemplate[] = PIECE_LIBRARY.filter(
  (template) =>
    template.category === 'grand' && !EXPERT_SHAPE_IDS.has(template.shapeId)
);

export const EXPERT_TEMPLATES: PieceTemplate[] = PIECE_LIBRARY.filter(
  (template) => EXPERT_SHAPE_IDS.has(template.shapeId)
);

export function getPieceTemplate(id: PieceShapeId): PieceTemplate {
  return PIECE_BY_ID[id];
}

const PIECE_NAMES_I18N: Readonly<
  Record<PieceShapeId, { de: string; fr: string; ar: string }>
> = {
  I4_H: { de: 'I-Balken Waagerecht', fr: 'Barre I Horizontale', ar: 'شريط I أفقي' },
  I4_V: { de: 'I-Balken Senkrecht', fr: 'Barre I Verticale', ar: 'شريط I عمودي' },
  O4: { de: 'Quadrat 2×2', fr: 'Carré 2×2', ar: 'مربع 2×2' },
  T4_U: { de: 'T-Block Oben', fr: 'Bloc T Haut', ar: 'قطعة T لأعلى' },
  T4_D: { de: 'T-Block Unten', fr: 'Bloc T Bas', ar: 'قطعة T لأسفل' },
  T4_L: { de: 'T-Block Links', fr: 'Bloc T Gauche', ar: 'قطعة T لليسار' },
  T4_R: { de: 'T-Block Rechts', fr: 'Bloc T Droite', ar: 'قطعة T لليمين' },
  S4_H: { de: 'S-Block Waagerecht', fr: 'Bloc S Horizontal', ar: 'قطعة S أفقية' },
  S4_V: { de: 'S-Block Senkrecht', fr: 'Bloc S Vertical', ar: 'قطعة S عمودية' },
  Z4_H: { de: 'Z-Block Waagerecht', fr: 'Bloc Z Horizontal', ar: 'قطعة Z أفقية' },
  Z4_V: { de: 'Z-Block Senkrecht', fr: 'Bloc Z Vertical', ar: 'قطعة Z عمودية' },
  J4_U: { de: 'J-Block Oben', fr: 'Bloc J Haut', ar: 'قطعة J لأعلى' },
  J4_D: { de: 'J-Block Unten', fr: 'Bloc J Bas', ar: 'قطعة J لأسفل' },
  J4_L: { de: 'J-Block Links', fr: 'Bloc J Gauche', ar: 'قطعة J لليسار' },
  J4_R: { de: 'J-Block Rechts', fr: 'Bloc J Droite', ar: 'قطعة J لليمين' },
  L4_U: { de: 'L-Block Oben', fr: 'Bloc L Haut', ar: 'قطعة L لأعلى' },
  L4_D: { de: 'L-Block Unten', fr: 'Bloc L Bas', ar: 'قطعة L لأسفل' },
  L4_L: { de: 'L-Block Links', fr: 'Bloc L Gauche', ar: 'قطعة L لليسار' },
  L4_R: { de: 'L-Block Rechts', fr: 'Bloc L Droite', ar: 'قطعة L لليمين' },
  DOT1: { de: 'Einzelstein', fr: 'Bloc Unique', ar: 'مكعب مفرد' },
  DOM2_H: { de: 'Domino Waagerecht', fr: 'Domino Horizontal', ar: 'دومينو أفقي' },
  DOM2_V: { de: 'Domino Senkrecht', fr: 'Domino Vertical', ar: 'دومينو عمودي' },
  LINE3_H: { de: 'Dreierbalken Waagerecht', fr: 'Barre 3 Horizontale', ar: 'شريط ثلاثي أفقي' },
  LINE3_V: { de: 'Dreierbalken Senkrecht', fr: 'Barre 3 Verticale', ar: 'شريط ثلاثي عمودي' },
  CORNER3_TL: { de: 'Ecke Oben-Links', fr: 'Coin Haut-Gauche', ar: 'زاوية أعلى اليسار' },
  CORNER3_TR: { de: 'Ecke Oben-Rechts', fr: 'Coin Haut-Droite', ar: 'زاوية أعلى اليمين' },
  CORNER3_BL: { de: 'Ecke Unten-Links', fr: 'Coin Bas-Gauche', ar: 'زاوية أسفل اليسار' },
  CORNER3_BR: { de: 'Ecke Unten-Rechts', fr: 'Coin Bas-Droite', ar: 'زاوية أسفل اليمين' },
  RECT2X3: { de: 'Großer Block 2×3', fr: 'Grand Bloc 2×3', ar: 'مستطيل 2×3' },
  RECT3X2: { de: 'Großer Block 3×2', fr: 'Grand Bloc 3×2', ar: 'مستطيل 3×2' },
  PLUS5: { de: 'Kreuz-Stein', fr: 'Bloc Croix', ar: 'قطعة صليب' },
  SQ3X3: { de: 'Großes Quadrat 3×3', fr: 'Grand Carré 3×3', ar: 'مربع كبير 3×3' },
  U5: { de: 'U-Bogen', fr: 'Arche U5', ar: 'قوس U5' },
  Z5: { de: 'Großer Z5', fr: 'Grand Z5', ar: 'قطعة Z5 كبيرة' },
  T5: { de: 'Kronen-T5', fr: 'Couronne T5', ar: 'تاج T5' },
  L5: { de: 'Große Ecke L5', fr: 'Grand Angle L5', ar: 'زاوية كبيرة L5' },
  DIAG2: { de: 'Diagonal-Duo', fr: 'Duo Diagonal', ar: 'ثنائي قطري' },
};

/**
 * Returns the localized label for any of the 37 piece shapes across all 5
 * supported languages (en, de, fr, ar, tr) — ideal for screen readers & tooltips.
 */
export function getPieceLocalizedName(
  shapeId: PieceShapeId,
  lang: Language
): string {
  const template = PIECE_BY_ID[shapeId];
  if (lang === 'tr') return template.nameTr ?? template.name;
  if (lang === 'en') return template.name;
  return PIECE_NAMES_I18N[shapeId]?.[lang] ?? template.name;
}

/**
 * Pure 90° clockwise rotation of cell offsets, 0-normalized with exact width
 * and height, faithfully preserving `gem` and `special` properties without
 * mutating the input array.
 */
export function rotateOffsetsCW(cells: PieceCellOffset[]): {
  cells: PieceCellOffset[];
  width: number;
  height: number;
} {
  if (cells.length === 0) {
    return { cells: [], width: 0, height: 0 };
  }

  let minR = Infinity;
  let minC = Infinity;
  const raw = cells.map((cell) => {
    const nr = cell.dc;
    const nc = -cell.dr;
    if (nr < minR) minR = nr;
    if (nc < minC) minC = nc;
    return { cell, nr, nc };
  });

  let maxR = 0;
  let maxC = 0;
  const rotated: PieceCellOffset[] = raw.map(({ cell, nr, nc }) => {
    const dr = nr - minR;
    const dc = nc - minC;
    if (dr > maxR) maxR = dr;
    if (dc > maxC) maxC = dc;

    const next: PieceCellOffset = { dr, dc };
    if (cell.gem !== undefined) {
      next.gem = cell.gem;
    }
    if (cell.special !== undefined) {
      next.special = cell.special;
    }
    return next;
  });

  return {
    cells: rotated,
    width: maxC + 1,
    height: maxR + 1,
  };
}

function normalizeCoordinateSignature(
  cells: ReadonlyArray<{ dr: number; dc: number }>
): string {
  if (cells.length === 0) return '';
  let minR = Infinity;
  let minC = Infinity;
  for (const cell of cells) {
    if (cell.dr < minR) minR = cell.dr;
    if (cell.dc < minC) minC = cell.dc;
  }
  return cells
    .map((cell) => `${cell.dr - minR},${cell.dc - minC}`)
    .sort()
    .join(';');
}

/**
 * Returns true if the given shape is invariant under a 90° clockwise rotation
 * (e.g. DOT1, O4, PLUS5, SQ3X3) — used by the Rotate booster to avoid no-op rotations.
 */
export function isCellsRotationallySymmetric(
  cells: Array<{ dr: number; dc: number }>
): boolean {
  if (cells.length <= 1) return true;
  const originalSig = normalizeCoordinateSignature(cells);
  const rotated = rotateOffsetsCW(cells);
  const rotatedSig = normalizeCoordinateSignature(rotated.cells);
  return originalSig === rotatedSig;
}

/**
 * Returns true if rotating the tray piece 90° CW is both legal (unplaced) and
 * geometrically meaningful (not 90°-rotationally symmetric).
 */
export function canPieceMeaningfullyRotate(
  piece: Pick<TrayPiece, 'cells' | 'placed'>
): boolean {
  return !piece.placed && !isCellsRotationallySymmetric(piece.cells);
}
