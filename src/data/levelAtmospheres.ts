import type { GameMode } from '../types/game';
import { getWorldForLevel, LEVELS_PER_WORLD } from './worldCatalog';

export type BoardCraftStyle = 'standard' | 'wood_ceramic';

export interface LevelAtmosphere {
  id: string;
  nameTr: string;
  nameEn: string;
  bgBase: string;
  bgCanvas: string;
  ambientTop: string;
  ambientBottom: string;
  ambientAccent: string;
  boardFrame: string;
  boardFrameEdge: string;
  boardWell: string;
  cellEmpty: string;
  cellEmptyAlt: string;
  cellBoxAlt: string;
  cellBorder: string;
  cellEmptyInset: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  goldPrimary: string;
  goldBright: string;
  goldDeep: string;
  accentSecondary: string;
  borderSubtle: string;
  borderGold: string;
  bgGlass: string;
  bgGlassStrong: string;
  trayBg: string;
}

interface MatteAtmosphereSpec {
  id: string;
  nameTr: string;
  nameEn: string;
  stops: [string, string, string]; // velvety matte L=35%..52%
  ambientTop: string;
  ambientBottom: string;
  ambientAccent: string;
  boardFrame: string; // warm solid matte rim slightly lighter than bgBase
  boardWell: string; // deep matte L=18%..28%
  cellEmpty: string;
  cellEmptyAlt: string;
  cellBoxAlt: string;
  glassRgb: string; // e.g. '58, 38, 26'
  accentSecondary: string;
  gold?: [string, string, string];
}

function buildMatteAtmosphere(spec: MatteAtmosphereSpec): LevelAtmosphere {
  const [c1, c2, c3] = spec.stops;
  const [goldPrimary, goldBright, goldDeep] = spec.gold ?? ['#f2c14e', '#ffe08a', '#bd8319'];

  return {
    id: spec.id,
    nameTr: spec.nameTr,
    nameEn: spec.nameEn,
    bgBase: c2,
    bgCanvas: `linear-gradient(158deg, ${c1} 0%, ${c2} 52%, ${c3} 100%)`,
    ambientTop: spec.ambientTop,
    ambientBottom: spec.ambientBottom,
    ambientAccent: spec.ambientAccent,
    boardFrame: spec.boardFrame,
    boardFrameEdge: 'rgba(255, 240, 212, 0.24)',
    boardWell: spec.boardWell,
    cellEmpty: spec.cellEmpty,
    cellEmptyAlt: spec.cellEmptyAlt,
    cellBoxAlt: spec.cellBoxAlt,
    cellBorder: 'rgba(255, 244, 224, 0.13)',
    cellEmptyInset: 'rgba(10, 6, 12, 0.34)',
    textPrimary: '#fffaf2',
    textSecondary: '#e8ded2',
    textMuted: '#cbbcae',
    goldPrimary,
    goldBright,
    goldDeep,
    accentSecondary: spec.accentSecondary,
    borderSubtle: 'rgba(255, 245, 232, 0.15)',
    borderGold: 'rgba(242, 193, 78, 0.42)',
    bgGlass: `rgba(${spec.glassRgb}, 0.88)`,
    bgGlassStrong: `rgba(${spec.glassRgb}, 0.96)`,
    trayBg: `rgba(${spec.glassRgb}, 0.78)`,
  };
}

export const LEVEL_ATMOSPHERES: LevelAtmosphere[] = [
  // L1 — Matte Caramel
  buildMatteAtmosphere({
    id: 'l01_matte_caramel',
    nameTr: 'Mat Karamel',
    nameEn: 'Matte Caramel',
    stops: ['#9c6f52', '#865b40', '#704932'],
    ambientTop: 'rgba(255, 224, 186, 0.12)',
    ambientBottom: 'rgba(54, 30, 16, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#a67a5d',
    boardWell: '#4f3221',
    cellEmpty: '#613f2b',
    cellEmptyAlt: '#694530',
    cellBoxAlt: '#754e37',
    glassRgb: '68, 44, 29',
    accentSecondary: '#f2b880',
  }),
  // L2 — Matte Sage Forest
  buildMatteAtmosphere({
    id: 'l02_matte_sage',
    nameTr: 'Mat Adaçayı Ormanı',
    nameEn: 'Matte Sage Forest',
    stops: ['#548069', '#446b57', '#375948'],
    ambientTop: 'rgba(208, 242, 222, 0.11)',
    ambientBottom: 'rgba(22, 46, 34, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#618f77',
    boardWell: '#233d30',
    cellEmpty: '#2d4d3d',
    cellEmptyAlt: '#335745',
    cellBoxAlt: '#3b634f',
    glassRgb: '34, 58, 46',
    accentSecondary: '#86d9ad',
  }),
  // L3 — Matte Dusty Plum
  buildMatteAtmosphere({
    id: 'l03_matte_plum',
    nameTr: 'Mat Kadife Erik',
    nameEn: 'Matte Dusty Plum',
    stops: ['#745e91', '#614d7a', '#4f3e66'],
    ambientTop: 'rgba(226, 206, 248, 0.11)',
    ambientBottom: 'rgba(34, 22, 52, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#826ba1',
    boardWell: '#332545',
    cellEmpty: '#413057',
    cellEmptyAlt: '#483661',
    cellBoxAlt: '#533f6e',
    glassRgb: '48, 36, 66',
    accentSecondary: '#c7a6f2',
  }),
  // L4 — Matte Slate Denim
  buildMatteAtmosphere({
    id: 'l04_matte_denim',
    nameTr: 'Mat Deniz Mavisi',
    nameEn: 'Matte Slate Denim',
    stops: ['#5478a3', '#45658a', '#375273'],
    ambientTop: 'rgba(204, 228, 255, 0.11)',
    ambientBottom: 'rgba(20, 36, 56, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#6386b2',
    boardWell: '#22364f',
    cellEmpty: '#2d4666',
    cellEmptyAlt: '#334f73',
    cellBoxAlt: '#3c5b82',
    glassRgb: '34, 52, 76',
    accentSecondary: '#8ec4f5',
  }),
  // L5 — Matte Dusty Rose
  buildMatteAtmosphere({
    id: 'l05_matte_dusty_rose',
    nameTr: 'Mat Gül Kurusu',
    nameEn: 'Matte Dusty Rose',
    stops: ['#9c5e71', '#854d5e', '#6e3d4c'],
    ambientTop: 'rgba(255, 214, 226, 0.11)',
    ambientBottom: 'rgba(54, 20, 32, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#aa6c7f',
    boardWell: '#4a212e',
    cellEmpty: '#5c2c3b',
    cellEmptyAlt: '#663242',
    cellBoxAlt: '#733b4c',
    glassRgb: '70, 34, 46',
    accentSecondary: '#f2a2b8',
  }),
  // L6 — Matte Terracotta Clay
  buildMatteAtmosphere({
    id: 'l06_matte_terracotta',
    nameTr: 'Mat Terakota Kil',
    nameEn: 'Matte Terracotta Clay',
    stops: ['#ab674e', '#94563f', '#7d4633'],
    ambientTop: 'rgba(255, 222, 204, 0.11)',
    ambientBottom: 'rgba(60, 26, 16, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#b8765d',
    boardWell: '#522b1e',
    cellEmpty: '#663727',
    cellEmptyAlt: '#703d2c',
    cellBoxAlt: '#7d4734',
    glassRgb: '76, 41, 29',
    accentSecondary: '#f5b08c',
  }),
  // L7 — Matte Olive Moss
  buildMatteAtmosphere({
    id: 'l07_matte_olive',
    nameTr: 'Mat Zeytin Yosunu',
    nameEn: 'Matte Olive Moss',
    stops: ['#6a7e51', '#586b42', '#485835'],
    ambientTop: 'rgba(226, 240, 198, 0.11)',
    ambientBottom: 'rgba(30, 42, 18, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#788c5e',
    boardWell: '#2e3b20',
    cellEmpty: '#3b4c2a',
    cellEmptyAlt: '#435630',
    cellBoxAlt: '#4d6238',
    glassRgb: '44, 56, 31',
    accentSecondary: '#b6d687',
  }),
  // L8 — Matte Sea Teal
  buildMatteAtmosphere({
    id: 'l08_matte_sea_teal',
    nameTr: 'Mat Deniz Yeşili',
    nameEn: 'Matte Sea Teal',
    stops: ['#417980', '#34656b', '#295257'],
    ambientTop: 'rgba(196, 240, 245, 0.11)',
    ambientBottom: 'rgba(14, 38, 42, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#50888f',
    boardWell: '#19393d',
    cellEmpty: '#224a4f',
    cellEmptyAlt: '#28545a',
    cellBoxAlt: '#306168',
    glassRgb: '25, 54, 58',
    accentSecondary: '#7dd4db',
  }),
  // L9 — Matte Warm Cinnamon
  buildMatteAtmosphere({
    id: 'l09_matte_cinnamon',
    nameTr: 'Mat Tarçın',
    nameEn: 'Matte Warm Cinnamon',
    stops: ['#a36b4b', '#8c593c', '#754830'],
    ambientTop: 'rgba(255, 224, 198, 0.11)',
    ambientBottom: 'rgba(54, 28, 14, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#b07959',
    boardWell: '#4d2c1b',
    cellEmpty: '#613924',
    cellEmptyAlt: '#6b4029',
    cellBoxAlt: '#784a31',
    glassRgb: '72, 43, 27',
    accentSecondary: '#f2ba88',
  }),
  // L10 — Matte Eucalyptus
  buildMatteAtmosphere({
    id: 'l10_matte_eucalyptus',
    nameTr: 'Mat Okaliptüs',
    nameEn: 'Matte Eucalyptus',
    stops: ['#507d6d', '#41695b', '#34564a'],
    ambientTop: 'rgba(206, 242, 228, 0.11)',
    ambientBottom: 'rgba(18, 42, 34, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#5e8c7c',
    boardWell: '#1f3b32',
    cellEmpty: '#2a4c41',
    cellEmptyAlt: '#30564a',
    cellBoxAlt: '#386355',
    glassRgb: '31, 56, 48',
    accentSecondary: '#86d9be',
  }),
  // L11 — Matte Antique Ochre
  buildMatteAtmosphere({
    id: 'l11_matte_ochre',
    nameTr: 'Mat Antik Hardal',
    nameEn: 'Matte Antique Ochre',
    stops: ['#9c7f43', '#876c35', '#705829'],
    ambientTop: 'rgba(255, 238, 190, 0.11)',
    ambientBottom: 'rgba(50, 36, 12, 0.14)',
    ambientAccent: 'rgba(255, 220, 120, 0.08)',
    boardFrame: '#aa8d51',
    boardWell: '#4a3817',
    cellEmpty: '#5c461f',
    cellEmptyAlt: '#664e24',
    cellBoxAlt: '#73592b',
    glassRgb: '70, 54, 24',
    accentSecondary: '#f5d27a',
  }),
  // L12 — Matte Mulberry Orchid
  buildMatteAtmosphere({
    id: 'l12_matte_mulberry',
    nameTr: 'Mat Orkide Dutu',
    nameEn: 'Matte Mulberry Orchid',
    stops: ['#855685', '#714671', '#5d385d'],
    ambientTop: 'rgba(242, 204, 242, 0.11)',
    ambientBottom: 'rgba(42, 18, 42, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#946494',
    boardWell: '#3d1f3d',
    cellEmpty: '#4e294e',
    cellEmptyAlt: '#572f57',
    cellBoxAlt: '#633763',
    glassRgb: '58, 32, 58',
    accentSecondary: '#df9ee0',
  }),
  // L13 — Matte Periwinkle Slate
  buildMatteAtmosphere({
    id: 'l13_matte_periwinkle',
    nameTr: 'Mat Menekşe Grisi',
    nameEn: 'Matte Periwinkle Slate',
    stops: ['#5a6ea1', '#4b5d8a', '#3c4b73'],
    ambientTop: 'rgba(208, 220, 255, 0.11)',
    ambientBottom: 'rgba(22, 30, 54, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#697db0',
    boardWell: '#25304f',
    cellEmpty: '#313f66',
    cellEmptyAlt: '#384773',
    cellBoxAlt: '#415282',
    glassRgb: '36, 46, 74',
    accentSecondary: '#9eb6f5',
  }),
  // L14 — Matte Roasted Cocoa
  buildMatteAtmosphere({
    id: 'l14_matte_cocoa',
    nameTr: 'Mat Kavruk Kakao',
    nameEn: 'Matte Roasted Cocoa',
    stops: ['#8a6852', '#755642', '#614534'],
    ambientTop: 'rgba(244, 222, 204, 0.11)',
    ambientBottom: 'rgba(42, 26, 16, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#997760',
    boardWell: '#402c20',
    cellEmpty: '#52392a',
    cellEmptyAlt: '#5b4030',
    cellBoxAlt: '#674937',
    glassRgb: '60, 42, 31',
    accentSecondary: '#e5ba96',
  }),
  // L15 — Matte Berry Rose (signature anchor)
  buildMatteAtmosphere({
    id: 'l15_matte_berry_rose',
    nameTr: 'Mat Böğürtlen Gülü',
    nameEn: 'Matte Berry Rose',
    stops: ['#9e586d', '#87475a', '#703949'],
    ambientTop: 'rgba(255, 210, 224, 0.12)',
    ambientBottom: 'rgba(56, 18, 30, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#ad677c',
    boardWell: '#4d1f2d',
    cellEmpty: '#60293a',
    cellEmptyAlt: '#6a2f41',
    cellBoxAlt: '#77374b',
    glassRgb: '72, 32, 44',
    accentSecondary: '#f59eb8',
  }),
  // L16 — Matte Spiced Amber
  buildMatteAtmosphere({
    id: 'l16_matte_spiced_amber',
    nameTr: 'Mat Baharatlı Kehribar',
    nameEn: 'Matte Spiced Amber',
    stops: ['#a87143', '#915f35', '#7a4e29'],
    ambientTop: 'rgba(255, 228, 192, 0.11)',
    ambientBottom: 'rgba(56, 30, 12, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.09)',
    boardFrame: '#b57f51',
    boardWell: '#523117',
    cellEmpty: '#663e1f',
    cellEmptyAlt: '#704524',
    cellBoxAlt: '#7d4e2a',
    glassRgb: '76, 46, 23',
    accentSecondary: '#f5c084',
  }),
  // L17 — Matte Royal Iris (signature anchor)
  buildMatteAtmosphere({
    id: 'l17_matte_royal_iris',
    nameTr: 'Mat Kraliyet İrisi',
    nameEn: 'Matte Royal Iris',
    stops: ['#6b5694', '#58467d', '#473766'],
    ambientTop: 'rgba(222, 206, 255, 0.12)',
    ambientBottom: 'rgba(30, 20, 52, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#7964a3',
    boardWell: '#2e2247',
    cellEmpty: '#3b2d5a',
    cellEmptyAlt: '#433365',
    cellBoxAlt: '#4d3b73',
    glassRgb: '44, 33, 68',
    accentSecondary: '#bfa2f5',
  }),
  // L18 — Matte Antique Mauve
  buildMatteAtmosphere({
    id: 'l18_matte_mauve',
    nameTr: 'Mat Antik Leylak-Gül',
    nameEn: 'Matte Antique Mauve',
    stops: ['#8f6569', '#7a5458', '#664448'],
    ambientTop: 'rgba(248, 218, 222, 0.11)',
    ambientBottom: 'rgba(46, 24, 28, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#9e7478',
    boardWell: '#45292d',
    cellEmpty: '#57353a',
    cellEmptyAlt: '#613c41',
    cellBoxAlt: '#6e454b',
    glassRgb: '64, 40, 44',
    accentSecondary: '#e8adb3',
  }),
  // L19 — Matte Pine Lagoon
  buildMatteAtmosphere({
    id: 'l19_matte_pine_lagoon',
    nameTr: 'Mat Çam Lagünü',
    nameEn: 'Matte Pine Lagoon',
    stops: ['#417572', '#34615f', '#284f4d'],
    ambientTop: 'rgba(196, 240, 238, 0.11)',
    ambientBottom: 'rgba(14, 36, 35, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#4f8582',
    boardWell: '#193635',
    cellEmpty: '#224745',
    cellEmptyAlt: '#28524f',
    cellBoxAlt: '#305f5c',
    glassRgb: '25, 52, 51',
    accentSecondary: '#80d4cf',
  }),
  // L20 — Matte Burnt Honey
  buildMatteAtmosphere({
    id: 'l20_matte_burnt_honey',
    nameTr: 'Mat Yanık Bal',
    nameEn: 'Matte Burnt Honey',
    stops: ['#a37641', '#8c6334', '#755128'],
    ambientTop: 'rgba(255, 232, 190, 0.11)',
    ambientBottom: 'rgba(54, 34, 12, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.09)',
    boardFrame: '#b0844f',
    boardWell: '#4f3518',
    cellEmpty: '#624320',
    cellEmptyAlt: '#6c4b25',
    cellBoxAlt: '#7a552c',
    glassRgb: '74, 50, 24',
    accentSecondary: '#f5c77e',
  }),
  // L21 — Matte Moss Meadow
  buildMatteAtmosphere({
    id: 'l21_matte_moss_meadow',
    nameTr: 'Mat Çayır Yosunu',
    nameEn: 'Matte Moss Meadow',
    stops: ['#568059', '#466b49', '#38583a'],
    ambientTop: 'rgba(208, 242, 210, 0.11)',
    ambientBottom: 'rgba(20, 42, 22, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#648f67',
    boardWell: '#223b24',
    cellEmpty: '#2d4d2f',
    cellEmptyAlt: '#335736',
    cellBoxAlt: '#3c633f',
    glassRgb: '33, 56, 35',
    accentSecondary: '#94db99',
  }),
  // L22 — Matte Twilight Indigo
  buildMatteAtmosphere({
    id: 'l22_matte_twilight_indigo',
    nameTr: 'Mat Alacakaranlık Çivit',
    nameEn: 'Matte Twilight Indigo',
    stops: ['#595691', '#49467a', '#3b3866'],
    ambientTop: 'rgba(212, 210, 255, 0.11)',
    ambientBottom: 'rgba(24, 22, 52, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#6764a1',
    boardWell: '#252247',
    cellEmpty: '#312e5c',
    cellEmptyAlt: '#383468',
    cellBoxAlt: '#413d75',
    glassRgb: '36, 33, 68',
    accentSecondary: '#aba8f5',
  }),
  // L23 — Matte Velvet Cherry
  buildMatteAtmosphere({
    id: 'l23_matte_velvet_cherry',
    nameTr: 'Mat Vişne Kadife',
    nameEn: 'Matte Velvet Cherry',
    stops: ['#995467', '#824455', '#6b3645'],
    ambientTop: 'rgba(255, 208, 222, 0.11)',
    ambientBottom: 'rgba(54, 18, 28, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#a86276',
    boardWell: '#4a1f2c',
    cellEmpty: '#5c2838',
    cellEmptyAlt: '#662e3f',
    cellBoxAlt: '#733649',
    glassRgb: '70, 31, 43',
    accentSecondary: '#f29eb4',
  }),
  // L24 — Matte Saddle Caramel
  buildMatteAtmosphere({
    id: 'l24_matte_saddle_caramel',
    nameTr: 'Mat Meşe Karamel',
    nameEn: 'Matte Saddle Caramel',
    stops: ['#94724a', '#7f5f3c', '#694e2f'],
    ambientTop: 'rgba(252, 232, 200, 0.11)',
    ambientBottom: 'rgba(48, 32, 16, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#a38057',
    boardWell: '#47321b',
    cellEmpty: '#594024',
    cellEmptyAlt: '#634729',
    cellBoxAlt: '#705130',
    glassRgb: '68, 48, 27',
    accentSecondary: '#ebc48a',
  }),
  // L25 — Matte Coastal Slate
  buildMatteAtmosphere({
    id: 'l25_matte_coastal_slate',
    nameTr: 'Mat Kıyı Arduvazı',
    nameEn: 'Matte Coastal Slate',
    stops: ['#4d7494', '#3f617d', '#324f66'],
    ambientTop: 'rgba(200, 228, 250, 0.11)',
    ambientBottom: 'rgba(18, 34, 48, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#5b83a3',
    boardWell: '#1f364a',
    cellEmpty: '#2a4760',
    cellEmptyAlt: '#30506b',
    cellBoxAlt: '#385c7a',
    glassRgb: '31, 51, 69',
    accentSecondary: '#8cc4ed',
  }),
  // L26 — Matte Royal Fig
  buildMatteAtmosphere({
    id: 'l26_matte_royal_fig',
    nameTr: 'Mat Mor İncir',
    nameEn: 'Matte Royal Fig',
    stops: ['#825072', '#6e4160', '#59334e'],
    ambientTop: 'rgba(244, 206, 232, 0.11)',
    ambientBottom: 'rgba(42, 18, 36, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#915e81',
    boardWell: '#3b1e33',
    cellEmpty: '#4d2842',
    cellEmptyAlt: '#572f4b',
    cellBoxAlt: '#633756',
    glassRgb: '56, 30, 49',
    accentSecondary: '#e09ec9',
  }),
  // L27 — Matte Warm Pistachio
  buildMatteAtmosphere({
    id: 'l27_matte_pistachio',
    nameTr: 'Mat Antep Fıstığı',
    nameEn: 'Matte Warm Pistachio',
    stops: ['#6c7d5c', '#5a694c', '#49573d'],
    ambientTop: 'rgba(224, 238, 208, 0.11)',
    ambientBottom: 'rgba(30, 40, 22, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#7a8c69',
    boardWell: '#2f3a26',
    cellEmpty: '#3d4b32',
    cellEmptyAlt: '#455439',
    cellBoxAlt: '#4f6041',
    glassRgb: '45, 55, 37',
    accentSecondary: '#b4d198',
  }),
  // L28 — Matte Deep Cerulean
  buildMatteAtmosphere({
    id: 'l28_matte_cerulean',
    nameTr: 'Mat Derin Gök',
    nameEn: 'Matte Deep Cerulean',
    stops: ['#3f718c', '#335e75', '#284c61'],
    ambientTop: 'rgba(194, 232, 250, 0.11)',
    ambientBottom: 'rgba(14, 34, 46, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#4d809c',
    boardWell: '#193445',
    cellEmpty: '#23455a',
    cellEmptyAlt: '#294f66',
    cellBoxAlt: '#315b75',
    glassRgb: '25, 50, 66',
    accentSecondary: '#7ec4e8',
  }),
  // L29 — Matte Velvet Berry
  buildMatteAtmosphere({
    id: 'l29_matte_velvet_berry',
    nameTr: 'Mat Kadife Böğürtlen',
    nameEn: 'Matte Velvet Berry',
    stops: ['#7c5685', '#684670', '#54375c'],
    ambientTop: 'rgba(236, 206, 244, 0.11)',
    ambientBottom: 'rgba(38, 20, 44, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#8b6494',
    boardWell: '#37203d',
    cellEmpty: '#472b4f',
    cellEmptyAlt: '#503159',
    cellBoxAlt: '#5c3966',
    glassRgb: '52, 32, 58',
    accentSecondary: '#d6a2e3',
  }),
  // L30 — Matte Royal Rosewood-Gold (signature finale anchor)
  buildMatteAtmosphere({
    id: 'l30_matte_rosewood_gold',
    nameTr: 'Mat Kraliyet Gül Ağacı',
    nameEn: 'Matte Royal Rosewood-Gold',
    stops: ['#8f5160', '#784252', '#5f3447'],
    ambientTop: 'rgba(255, 224, 186, 0.13)',
    ambientBottom: 'rgba(48, 18, 30, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.1)',
    boardFrame: '#9e6070',
    boardWell: '#471f2d',
    cellEmpty: '#59293a',
    cellEmptyAlt: '#632f42',
    cellBoxAlt: '#70374c',
    glassRgb: '68, 32, 46',
    accentSecondary: '#f2b88a',
    gold: ['#f5c552', '#ffe394', '#bd8317'],
  }),
];

export const MODE_ATMOSPHERES: Record<'endless' | 'subgrid' | 'blitz', LevelAtmosphere> = {
  endless: buildMatteAtmosphere({
    id: 'mode_endless_denim',
    nameTr: 'Mat Deniz Mavisi',
    nameEn: 'Matte Steel Denim',
    stops: ['#4e6d94', '#405b7d', '#334a66'],
    ambientTop: 'rgba(202, 226, 252, 0.11)',
    ambientBottom: 'rgba(18, 32, 50, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#5d7ca3',
    boardWell: '#20324a',
    cellEmpty: '#2b4260',
    cellEmptyAlt: '#314b6c',
    cellBoxAlt: '#39577d',
    glassRgb: '32, 48, 70',
    accentSecondary: '#8ec4f5',
  }),
  subgrid: buildMatteAtmosphere({
    id: 'mode_subgrid_caramel',
    nameTr: 'Mat Karamel Ahşap',
    nameEn: 'Matte Warm Caramel',
    stops: ['#966b4e', '#80593f', '#6b4932'],
    ambientTop: 'rgba(255, 226, 192, 0.11)',
    ambientBottom: 'rgba(50, 28, 14, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.08)',
    boardFrame: '#a3785a',
    boardWell: '#4a2f1e',
    cellEmpty: '#5c3c28',
    cellEmptyAlt: '#65422d',
    cellBoxAlt: '#714b34',
    glassRgb: '68, 43, 28',
    accentSecondary: '#f0b984',
  }),
  blitz: buildMatteAtmosphere({
    id: 'mode_blitz_terracotta',
    nameTr: 'Mat Gün Batımı Mercan',
    nameEn: 'Matte Sunset Terracotta',
    stops: ['#a6604e', '#8f4f3f', '#784032'],
    ambientTop: 'rgba(255, 218, 198, 0.12)',
    ambientBottom: 'rgba(58, 24, 16, 0.14)',
    ambientAccent: 'rgba(242, 193, 78, 0.09)',
    boardFrame: '#b36e5c',
    boardWell: '#52271e',
    cellEmpty: '#663328',
    cellEmptyAlt: '#70392d',
    cellBoxAlt: '#7d4235',
    glassRgb: '76, 38, 29',
    accentSecondary: '#f5a98c',
  }),
};

function hashDateKey(dateKey: string): number {
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// Each 30-level Adventure World opens on its own signature matte atmosphere and
// traverses all 30 moods using a stride coprime to 30, preventing consecutive
// repeats both within every world and across all world boundaries (30->31, 60->61, 90->91):
//   W1 (L1..30,  Şirin Ev)        : start 0 (Matte Caramel),     stride 1  -> ends 29
//   W2 (L31..60, Deniz Feneri)    : start 7 (Matte Sea Teal),    stride 1  -> ends 6
//   W3 (L61..90, Kale)            : start 3 (Matte Slate Denim), stride 7  -> ends 26
//   W4 (L91..120, Kraliyet Şatosu): start 2 (Matte Dusty Plum),  stride 11 -> ends 21
const WORLD_ATMOSPHERE_TRACKS: ReadonlyArray<{ startIndex: number; stride: number }> = [
  { startIndex: 0, stride: 1 },
  { startIndex: 7, stride: 1 },
  { startIndex: 3, stride: 7 },
  { startIndex: 2, stride: 11 },
];

export const WOOD_CERAMIC_ATMOSPHERE: LevelAtmosphere = buildMatteAtmosphere({
  id: 'craft_wood_ceramic_walnut',
  nameTr: 'Oyma Ceviz & Seramik',
  nameEn: 'Carved Walnut & Ceramic',
  stops: ['#8e6a50', '#795740', '#634532'],
  ambientTop: 'rgba(255, 232, 198, 0.14)',
  ambientBottom: 'rgba(42, 22, 12, 0.18)',
  ambientAccent: 'rgba(242, 206, 138, 0.1)',
  boardFrame: '#6a4833',
  boardWell: '#462c1d',
  cellEmpty: '#583926',
  cellEmptyAlt: '#5e3d29',
  cellBoxAlt: '#68452f',
  glassRgb: '56, 36, 24',
  accentSecondary: '#ebd0a2',
  gold: ['#e8bd70', '#fce2ad', '#b4802c'],
});

export const WOOD_CERAMIC_ATMOSPHERES: readonly LevelAtmosphere[] = [
  WOOD_CERAMIC_ATMOSPHERE,
  buildMatteAtmosphere({
    id: 'craft_wood_ceramic_rosewood',
    nameTr: 'Gül Ağacı & Sırlı Porselen',
    nameEn: 'Rosewood & Glazed Porcelain',
    stops: ['#865c4c', '#714c3e', '#5c3c30'],
    ambientTop: 'rgba(255, 224, 202, 0.13)',
    ambientBottom: 'rgba(44, 20, 14, 0.18)',
    ambientAccent: 'rgba(242, 206, 138, 0.1)',
    boardFrame: '#654033',
    boardWell: '#42261d',
    cellEmpty: '#543328',
    cellEmptyAlt: '#5b382c',
    cellBoxAlt: '#654033',
    glassRgb: '54, 32, 25',
    accentSecondary: '#eec7a6',
    gold: ['#e8bd70', '#fce2ad', '#b4802c'],
  }),
  buildMatteAtmosphere({
    id: 'craft_wood_ceramic_cedar',
    nameTr: 'Bal Sedir & Seramik Avlu',
    nameEn: 'Honey Cedar & Ceramic Court',
    stops: ['#947252', '#7e5f43', '#694d34'],
    ambientTop: 'rgba(255, 236, 204, 0.14)',
    ambientBottom: 'rgba(46, 28, 12, 0.17)',
    ambientAccent: 'rgba(242, 206, 138, 0.1)',
    boardFrame: '#6f5136',
    boardWell: '#4a331f',
    cellEmpty: '#5c4129',
    cellEmptyAlt: '#63462d',
    cellBoxAlt: '#6e4f33',
    glassRgb: '60, 42, 25',
    accentSecondary: '#f0d5a3',
    gold: ['#e8bd70', '#fce2ad', '#b4802c'],
  }),
  buildMatteAtmosphere({
    id: 'craft_wood_ceramic_kiln',
    nameTr: 'Terakota Fırın & Meşe',
    nameEn: 'Terracotta Kiln & Oak',
    stops: ['#93634d', '#7d523e', '#674231'],
    ambientTop: 'rgba(255, 226, 204, 0.13)',
    ambientBottom: 'rgba(48, 22, 12, 0.18)',
    ambientAccent: 'rgba(242, 206, 138, 0.1)',
    boardFrame: '#6d4432',
    boardWell: '#47281c',
    cellEmpty: '#5a3526',
    cellEmptyAlt: '#623b2b',
    cellBoxAlt: '#6d4332',
    glassRgb: '58, 34, 24',
    accentSecondary: '#f0c4a2',
    gold: ['#e8bd70', '#fce2ad', '#b4802c'],
  }),
  buildMatteAtmosphere({
    id: 'craft_wood_ceramic_espresso',
    nameTr: 'Kavruk Meşe & Fildişi',
    nameEn: 'Roasted Oak & Ivory Glaze',
    stops: ['#7f614d', '#6b503e', '#573f30'],
    ambientTop: 'rgba(248, 228, 206, 0.13)',
    ambientBottom: 'rgba(34, 20, 12, 0.18)',
    ambientAccent: 'rgba(242, 206, 138, 0.1)',
    boardFrame: '#5e4434',
    boardWell: '#3c281c',
    cellEmpty: '#4e3526',
    cellEmptyAlt: '#553a2a',
    cellBoxAlt: '#604331',
    glassRgb: '48, 33, 24',
    accentSecondary: '#e6c9a5',
    gold: ['#e8bd70', '#fce2ad', '#b4802c'],
  }),
  buildMatteAtmosphere({
    id: 'craft_wood_ceramic_sandstone',
    nameTr: 'Sıcak Kumtaşı & Ahşap',
    nameEn: 'Warm Sandstone & Timber',
    stops: ['#92745a', '#7c614a', '#664f3b'],
    ambientTop: 'rgba(255, 238, 214, 0.14)',
    ambientBottom: 'rgba(42, 28, 16, 0.17)',
    ambientAccent: 'rgba(242, 206, 138, 0.1)',
    boardFrame: '#6c533e',
    boardWell: '#483424',
    cellEmpty: '#5a4330',
    cellEmptyAlt: '#614834',
    cellBoxAlt: '#6c513b',
    glassRgb: '58, 44, 31',
    accentSecondary: '#f0d8b2',
    gold: ['#e8bd70', '#fce2ad', '#b4802c'],
  }),
];

/**
 * Determines whether a level plays in Spatial Wood-Ceramic Craft Mode
 * (Enhancement 7.2: Carved Rosewood, Glazed Ceramic & Clear Crystal visual +
 * spatial acoustic synthesis) vs the standard vibrant matte craft style.
 *
 * - 100% of levels inside every "Wood & Ceramic Atelier" structure world (e.g. World 7 & recurring ateliers)
 * - Every 4th level starting at Level 3 inside other worlds (L3, L7, L11, L15, L19, L23, L27...)
 *   so players seamlessly enjoy both classic vibrant boards and warm wood-ceramic acoustic boards.
 */
export function isWoodCeramicLevel(levelId: number | null | undefined): boolean {
  if (!levelId || !Number.isFinite(levelId) || levelId < 1) {
    return false;
  }
  const safeLevel = Math.floor(levelId);
  const world = getWorldForLevel(safeLevel);
  if (world.archetype === 'ceramic_atelier') {
    return true;
  }
  const localIndex = (safeLevel - 1) % LEVELS_PER_WORLD;
  return localIndex % 4 === 2;
}

export function getBoardCraftForLevel(levelId: number | null | undefined): BoardCraftStyle {
  return isWoodCeramicLevel(levelId) ? 'wood_ceramic' : 'standard';
}

export function applyBoardCraftToDocument(craft: BoardCraftStyle): void {
  if (typeof document === 'undefined') {
    return;
  }
  const root = document.documentElement;
  if (craft === 'wood_ceramic') {
    root.dataset.boardCraft = 'wood_ceramic';
  } else {
    delete root.dataset.boardCraft;
  }
}

export function getAtmosphereForGame(
  mode: GameMode,
  levelId: number | null,
  dailyDateKey?: string | null,
): LevelAtmosphere {
  if (mode === 'level') {
    const safeLevel = levelId && levelId > 0 ? Math.floor(levelId) : 1;
    if (isWoodCeramicLevel(safeLevel)) {
      return WOOD_CERAMIC_ATMOSPHERES[(safeLevel - 1) % WOOD_CERAMIC_ATMOSPHERES.length];
    }
    const count = LEVEL_ATMOSPHERES.length;
    const zeroBased = safeLevel - 1;
    const worldIndex = Math.floor(zeroBased / count);
    const localIndex = zeroBased % count;
    const track = WORLD_ATMOSPHERE_TRACKS[worldIndex % WORLD_ATMOSPHERE_TRACKS.length];
    const idx = (track.startIndex + localIndex * track.stride) % count;
    return LEVEL_ATMOSPHERES[idx];
  }

  if (mode === 'daily') {
    const key =
      dailyDateKey && dailyDateKey.trim().length > 0
        ? dailyDateKey.trim()
        : new Date().toISOString().slice(0, 10);
    const idx = hashDateKey(key) % LEVEL_ATMOSPHERES.length;
    return LEVEL_ATMOSPHERES[idx];
  }

  if (mode === 'subgrid') {
    return MODE_ATMOSPHERES.subgrid;
  }

  if (mode === 'blitz') {
    return MODE_ATMOSPHERES.blitz;
  }

  return MODE_ATMOSPHERES.endless;
}

export function applyAtmosphereToDocument(atmosphere: LevelAtmosphere): void {
  if (typeof document === 'undefined') {
    return;
  }

  const root = document.documentElement;
  root.dataset.surface = 'matte';
  root.dataset.levelMood = atmosphere.id;

  const vars: Record<string, string> = {
    '--bg-deep': atmosphere.bgBase,
    '--bg-canvas': atmosphere.bgCanvas,
    '--ambient-top': atmosphere.ambientTop,
    '--ambient-bottom': atmosphere.ambientBottom,
    '--ambient-accent': atmosphere.ambientAccent,
    '--board-frame': atmosphere.boardFrame,
    '--board-frame-edge': atmosphere.boardFrameEdge,
    '--board-well': atmosphere.boardWell,
    '--cell-empty': atmosphere.cellEmpty,
    '--cell-empty-alt': atmosphere.cellEmptyAlt,
    '--cell-box-alt': atmosphere.cellBoxAlt,
    '--cell-border': atmosphere.cellBorder,
    '--cell-empty-inset': atmosphere.cellEmptyInset,
    '--text-primary': atmosphere.textPrimary,
    '--text-secondary': atmosphere.textSecondary,
    '--text-muted': atmosphere.textMuted,
    '--gold-primary': atmosphere.goldPrimary,
    '--gold-bright': atmosphere.goldBright,
    '--gold-deep': atmosphere.goldDeep,
    '--accent-secondary': atmosphere.accentSecondary,
    '--border-subtle': atmosphere.borderSubtle,
    '--border-gold': atmosphere.borderGold,
    '--bg-glass': atmosphere.bgGlass,
    '--bg-glass-strong': atmosphere.bgGlassStrong,
    '--tray-bg': atmosphere.trayBg,
  };

  for (const [varName, value] of Object.entries(vars)) {
    root.style.setProperty(varName, value);
  }

  const themeColorMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.content = atmosphere.bgBase;
  }
}
