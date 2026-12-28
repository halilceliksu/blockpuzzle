import type { ThemeId } from '../types/game';

export interface ThemeDefinition {
  id: ThemeId;
  nameTr: string;
  nameEn: string;
  descTr: string;
  descEn: string;
  priceGold: number;
  previewSwatches: [string, string, string, string];
  cssVars: Record<string, string>;
}

export const THEMES: ThemeDefinition[] = [
  {
    id: 'obsidian_gold',
    nameTr: 'Mat Kadife',
    nameEn: 'Matte Velvet',
    descTr: 'Dingin mat çivit-denim yüzeyler, derin mat tahta yuvası ve sıcak fildişi dokunuşlar.',
    descEn: 'Serene velvety matte denim-slate surfaces with warm ivory text and brushed gold.',
    priceGold: 0,
    previewSwatches: ['#4675c4', '#345ba3', '#1c3361', '#ffd13b'],
    cssVars: {
      '--bg-deep': '#345ba3',
      '--bg-canvas': 'linear-gradient(158deg, #4a7cd1 0%, #345ba3 52%, #244380 100%)',
      '--bg-surface': '#284785',
      '--bg-elevated': '#32569c',
      '--bg-glass': 'rgba(26, 46, 86, 0.88)',
      '--bg-glass-strong': 'rgba(26, 46, 86, 0.94)',

      '--board-frame': '#598ce0',
      '--board-frame-edge': 'rgba(255, 244, 214, 0.28)',
      '--board-well': '#182e57',
      '--cell-empty': '#223e73',
      '--cell-empty-alt': '#284885',
      '--cell-box-alt': '#315599',
      '--cell-border': 'rgba(255, 244, 224, 0.15)',
      '--cell-empty-inset': 'rgba(8, 16, 34, 0.36)',
      '--subgrid-divider': 'rgba(255, 209, 59, 0.6)',
      '--subgrid-divider-soft': 'rgba(255, 209, 59, 0.28)',

      '--gold-primary': '#ffd13b',
      '--gold-bright': '#ffea8a',
      '--gold-deep': '#cc880c',
      '--gold-glow': 'rgba(255, 209, 59, 0.36)',
      '--gold-btn-ink': '#211504',

      '--accent-primary': '#ffd13b',
      '--accent-secondary': '#82d2ff',
      '--danger': '#ff5c77',
      '--success': '#45e69a',

      '--text-primary': '#fffaf2',
      '--text-secondary': '#ebf0fa',
      '--text-muted': '#c9d4eb',

      '--border-subtle': 'rgba(255, 248, 236, 0.18)',
      '--border-gold': 'rgba(255, 209, 59, 0.46)',

      '--shadow-soft': '0 14px 34px rgba(10, 20, 44, 0.34)',
      '--shadow-gold': '0 0 24px rgba(255, 209, 59, 0.24)',

      '--ambient-top': 'rgba(176, 224, 255, 0.2)',
      '--ambient-bottom': 'rgba(14, 28, 62, 0.18)',
      '--ambient-accent': 'rgba(255, 214, 102, 0.12)',
      '--tray-bg': 'rgba(26, 46, 86, 0.8)',
      '--modal-backdrop': 'rgba(14, 24, 48, 0.56)',
    },
  },
  {
    id: 'emerald_palace',
    nameTr: 'Mat Adaçayı',
    nameEn: 'Matte Sage',
    descTr: 'Kadifemsi mat adaçayı ve okaliptüs tonlarıyla huzurlu seramik bahçe atmosferi.',
    descEn: 'Velvety matte sage-eucalyptus tones paired with a deep matte pine board.',
    priceGold: 350,
    previewSwatches: ['#507a64', '#416653', '#21382c', '#f2c14e'],
    cssVars: {
      '--bg-deep': '#416653',
      '--bg-canvas': 'linear-gradient(158deg, #507a64 0%, #416653 52%, #345444 100%)',
      '--bg-surface': '#315241',
      '--bg-elevated': '#3b614d',
      '--bg-glass': 'rgba(34, 58, 46, 0.88)',
      '--bg-glass-strong': 'rgba(34, 58, 46, 0.94)',

      '--board-frame': '#5e8a73',
      '--board-frame-edge': 'rgba(255, 240, 212, 0.24)',
      '--board-well': '#21382c',
      '--cell-empty': '#2c4a3a',
      '--cell-empty-alt': '#325442',
      '--cell-box-alt': '#3b614d',
      '--cell-border': 'rgba(255, 244, 224, 0.13)',
      '--cell-empty-inset': 'rgba(8, 20, 14, 0.34)',
      '--subgrid-divider': 'rgba(242, 193, 78, 0.56)',
      '--subgrid-divider-soft': 'rgba(134, 217, 173, 0.28)',

      '--gold-primary': '#f2c14e',
      '--gold-bright': '#ffe08a',
      '--gold-deep': '#bd8319',
      '--gold-glow': 'rgba(242, 193, 78, 0.32)',
      '--gold-btn-ink': '#1e1504',

      '--accent-primary': '#67d9a1',
      '--accent-secondary': '#f2c14e',
      '--danger': '#f2667c',
      '--success': '#67d9a1',

      '--text-primary': '#fffaf2',
      '--text-secondary': '#e8ded2',
      '--text-muted': '#cbbcae',

      '--border-subtle': 'rgba(255, 245, 232, 0.15)',
      '--border-gold': 'rgba(242, 193, 78, 0.42)',

      '--shadow-soft': '0 14px 34px rgba(12, 28, 20, 0.34)',
      '--shadow-gold': '0 0 24px rgba(103, 217, 161, 0.2)',

      '--ambient-top': 'rgba(206, 242, 222, 0.11)',
      '--ambient-bottom': 'rgba(16, 36, 26, 0.14)',
      '--ambient-accent': 'rgba(242, 193, 78, 0.08)',
      '--tray-bg': 'rgba(34, 58, 46, 0.8)',
      '--modal-backdrop': 'rgba(16, 32, 24, 0.56)',
    },
  },
  {
    id: 'midnight_sapphire',
    nameTr: 'Mat Deniz',
    nameEn: 'Matte Denim',
    descTr: 'Zengin mat çelik-kobalt yüzeyler, derin deniz mavisi tahta ve yumuşak altın ışık.',
    descEn: 'Grounded matte steel-cobalt ceramic tones with a deep denim board well.',
    priceGold: 450,
    previewSwatches: ['#466894', '#39577d', '#1e314a', '#f2c14e'],
    cssVars: {
      '--bg-deep': '#39577d',
      '--bg-canvas': 'linear-gradient(158deg, #466894 0%, #39577d 52%, #2e4769 100%)',
      '--bg-surface': '#2b4463',
      '--bg-elevated': '#345075',
      '--bg-glass': 'rgba(32, 48, 72, 0.88)',
      '--bg-glass-strong': 'rgba(32, 48, 72, 0.94)',

      '--board-frame': '#5578a6',
      '--board-frame-edge': 'rgba(255, 240, 212, 0.24)',
      '--board-well': '#1e314a',
      '--cell-empty': '#284161',
      '--cell-empty-alt': '#2e4a6e',
      '--cell-box-alt': '#36567f',
      '--cell-border': 'rgba(255, 244, 224, 0.13)',
      '--cell-empty-inset': 'rgba(8, 16, 28, 0.36)',
      '--subgrid-divider': 'rgba(242, 193, 78, 0.56)',
      '--subgrid-divider-soft': 'rgba(142, 196, 245, 0.28)',

      '--gold-primary': '#f2c14e',
      '--gold-bright': '#ffe08a',
      '--gold-deep': '#bd8319',
      '--gold-glow': 'rgba(242, 193, 78, 0.32)',
      '--gold-btn-ink': '#1e1404',

      '--accent-primary': '#82c2f7',
      '--accent-secondary': '#f2c14e',
      '--danger': '#f56982',
      '--success': '#5ce0a3',

      '--text-primary': '#fffaf2',
      '--text-secondary': '#e8ded2',
      '--text-muted': '#cbbcae',

      '--border-subtle': 'rgba(255, 245, 232, 0.15)',
      '--border-gold': 'rgba(242, 193, 78, 0.42)',

      '--shadow-soft': '0 14px 34px rgba(10, 20, 36, 0.36)',
      '--shadow-gold': '0 0 24px rgba(130, 194, 247, 0.2)',

      '--ambient-top': 'rgba(196, 224, 255, 0.11)',
      '--ambient-bottom': 'rgba(14, 26, 44, 0.14)',
      '--ambient-accent': 'rgba(242, 193, 78, 0.08)',
      '--tray-bg': 'rgba(32, 48, 72, 0.8)',
      '--modal-backdrop': 'rgba(14, 24, 40, 0.58)',
    },
  },
  {
    id: 'ivory_marble',
    nameTr: 'Mat Kum Taşı',
    nameEn: 'Matte Warm Stone',
    descTr: 'Doğal mat yulaf-kum taşı dokusu, koyu espresso yazılar ve sıcak mat kakao tahta.',
    descEn: 'Grounded matte oatmeal-sandstone surfaces, espresso ink, and a warm cocoa board.',
    priceGold: 600,
    previewSwatches: ['#d6c8b4', '#c9b9a3', '#5c4938', '#bd7e14'],
    cssVars: {
      '--bg-deep': '#c9b9a3',
      '--bg-canvas': 'linear-gradient(158deg, #d6c8b4 0%, #c9b9a3 52%, #bba991 100%)',
      '--bg-surface': '#dfd3c2',
      '--bg-elevated': '#ebe2d4',
      '--bg-glass': 'rgba(232, 222, 206, 0.9)',
      '--bg-glass-strong': 'rgba(240, 232, 218, 0.96)',

      '--board-frame': '#dfd2be',
      '--board-frame-edge': 'rgba(92, 70, 46, 0.28)',
      '--board-well': '#5c4938',
      '--cell-empty': '#6e5844',
      '--cell-empty-alt': '#78604b',
      '--cell-box-alt': '#846a53',
      '--cell-border': 'rgba(255, 244, 224, 0.15)',
      '--cell-empty-inset': 'rgba(28, 18, 10, 0.3)',
      '--subgrid-divider': 'rgba(245, 204, 114, 0.64)',
      '--subgrid-divider-soft': 'rgba(245, 204, 114, 0.32)',

      '--gold-primary': '#bd7e14',
      '--gold-bright': '#e5b242',
      '--gold-deep': '#875407',
      '--gold-glow': 'rgba(189, 126, 20, 0.28)',
      '--gold-btn-ink': '#211504',

      '--accent-primary': '#bd7e14',
      '--accent-secondary': '#187c85',
      '--danger': '#bd2b46',
      '--success': '#177c4e',

      '--text-primary': '#2b2016',
      '--text-secondary': '#524031',
      '--text-muted': '#6b5644',

      '--border-subtle': 'rgba(43, 32, 22, 0.16)',
      '--border-gold': 'rgba(176, 118, 24, 0.48)',

      '--shadow-soft': '0 12px 30px rgba(48, 34, 20, 0.16)',
      '--shadow-gold': '0 0 22px rgba(189, 126, 20, 0.2)',

      '--ambient-top': 'rgba(255, 248, 234, 0.18)',
      '--ambient-bottom': 'rgba(130, 104, 74, 0.14)',
      '--ambient-accent': 'rgba(220, 198, 166, 0.12)',
      '--tray-bg': 'rgba(226, 214, 196, 0.88)',
      '--modal-backdrop': 'rgba(40, 28, 18, 0.48)',
    },
  },
  {
    id: 'royal_amethyst',
    nameTr: 'Mat Erik',
    nameEn: 'Matte Plum',
    descTr: 'Zengin kadife mat erik yüzeyler, derin mor tahta yuvası ve yumuşak altın ışıltı.',
    descEn: 'Rich velvety matte plum surfaces with a deep violet board well and matte gold.',
    priceGold: 500,
    previewSwatches: ['#6e588c', '#5c4875', '#312342', '#f2c14e'],
    cssVars: {
      '--bg-deep': '#5c4875',
      '--bg-canvas': 'linear-gradient(158deg, #6e588c 0%, #5c4875 52%, #4b3a61 100%)',
      '--bg-surface': '#46365c',
      '--bg-elevated': '#54416e',
      '--bg-glass': 'rgba(48, 36, 66, 0.88)',
      '--bg-glass-strong': 'rgba(48, 36, 66, 0.94)',

      '--board-frame': '#7b6499',
      '--board-frame-edge': 'rgba(255, 240, 212, 0.24)',
      '--board-well': '#312342',
      '--cell-empty': '#3f2e54',
      '--cell-empty-alt': '#46345e',
      '--cell-box-alt': '#503c6b',
      '--cell-border': 'rgba(255, 244, 224, 0.14)',
      '--cell-empty-inset': 'rgba(14, 8, 24, 0.36)',
      '--subgrid-divider': 'rgba(242, 193, 78, 0.58)',
      '--subgrid-divider-soft': 'rgba(199, 166, 242, 0.28)',

      '--gold-primary': '#f2c14e',
      '--gold-bright': '#ffe08a',
      '--gold-deep': '#bd8319',
      '--gold-glow': 'rgba(242, 193, 78, 0.32)',
      '--gold-btn-ink': '#211404',

      '--accent-primary': '#c9a6f5',
      '--accent-secondary': '#f2c14e',
      '--danger': '#f5698a',
      '--success': '#5ce0a3',

      '--text-primary': '#fffaf2',
      '--text-secondary': '#e8ded2',
      '--text-muted': '#cbbcae',

      '--border-subtle': 'rgba(255, 245, 232, 0.15)',
      '--border-gold': 'rgba(242, 193, 78, 0.42)',

      '--shadow-soft': '0 14px 34px rgba(18, 10, 32, 0.36)',
      '--shadow-gold': '0 0 24px rgba(201, 166, 245, 0.2)',

      '--ambient-top': 'rgba(226, 206, 248, 0.11)',
      '--ambient-bottom': 'rgba(28, 16, 44, 0.14)',
      '--ambient-accent': 'rgba(242, 193, 78, 0.08)',
      '--tray-bg': 'rgba(48, 36, 66, 0.8)',
      '--modal-backdrop': 'rgba(24, 16, 38, 0.58)',
    },
  },
  {
    id: 'warm_walnut',
    nameTr: 'Mat Karamel',
    nameEn: 'Matte Caramel',
    descTr: 'Sıcak mat karamel ve kavruk kakao dokusuyla el yapımı seramik-ahşap hissi.',
    descEn: 'Rich warm matte caramel-cocoa tones with a deep walnut board well and brass trim.',
    priceGold: 550,
    previewSwatches: ['#9b6e50', '#855c41', '#4f3220', '#f2c14e'],
    cssVars: {
      '--bg-deep': '#855c41',
      '--bg-canvas': 'linear-gradient(158deg, #9b6e50 0%, #855c41 52%, #6f4b34 100%)',
      '--bg-surface': '#694630',
      '--bg-elevated': '#7a5239',
      '--bg-glass': 'rgba(68, 44, 29, 0.88)',
      '--bg-glass-strong': 'rgba(68, 44, 29, 0.94)',

      '--board-frame': '#a87a5b',
      '--board-frame-edge': 'rgba(255, 240, 212, 0.25)',
      '--board-well': '#4f3220',
      '--cell-empty': '#613f2a',
      '--cell-empty-alt': '#6a462f',
      '--cell-box-alt': '#764f36',
      '--cell-border': 'rgba(255, 244, 224, 0.14)',
      '--cell-empty-inset': 'rgba(20, 10, 4, 0.36)',
      '--subgrid-divider': 'rgba(242, 193, 78, 0.6)',
      '--subgrid-divider-soft': 'rgba(242, 193, 78, 0.28)',

      '--gold-primary': '#f2c14e',
      '--gold-bright': '#ffe08a',
      '--gold-deep': '#bd8319',
      '--gold-glow': 'rgba(242, 193, 78, 0.32)',
      '--gold-btn-ink': '#241504',

      '--accent-primary': '#f2c14e',
      '--accent-secondary': '#f0b682',
      '--danger': '#f26678',
      '--success': '#64db9a',

      '--text-primary': '#fffaf2',
      '--text-secondary': '#e8ded2',
      '--text-muted': '#cbbcae',

      '--border-subtle': 'rgba(255, 245, 232, 0.16)',
      '--border-gold': 'rgba(242, 193, 78, 0.44)',

      '--shadow-soft': '0 14px 34px rgba(28, 14, 6, 0.36)',
      '--shadow-gold': '0 0 24px rgba(242, 193, 78, 0.22)',

      '--ambient-top': 'rgba(255, 224, 186, 0.12)',
      '--ambient-bottom': 'rgba(48, 26, 12, 0.14)',
      '--ambient-accent': 'rgba(242, 193, 78, 0.08)',
      '--tray-bg': 'rgba(68, 44, 29, 0.8)',
      '--modal-backdrop': 'rgba(34, 18, 8, 0.56)',
    },
  },
];

export const THEMES_BY_ID: Record<ThemeId, ThemeDefinition> = {
  obsidian_gold: THEMES[0],
  emerald_palace: THEMES[1],
  midnight_sapphire: THEMES[2],
  ivory_marble: THEMES[3],
  royal_amethyst: THEMES[4],
  warm_walnut: THEMES[5],
};

export function applyThemeToDocument(themeId: ThemeId): void {
  if (typeof document === 'undefined') {
    return;
  }

  const theme = THEMES_BY_ID[themeId] ?? THEMES_BY_ID.obsidian_gold;
  const root = document.documentElement;

  for (const [varName, value] of Object.entries(theme.cssVars)) {
    root.style.setProperty(varName, value);
  }

  root.dataset.theme = theme.id;
  root.dataset.surface = theme.id === 'ivory_marble' ? 'light' : 'matte';
  delete root.dataset.levelMood;

  const themeColorMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (themeColorMeta && theme.cssVars['--bg-deep']) {
    themeColorMeta.content = theme.cssVars['--bg-deep'];
  }
}
