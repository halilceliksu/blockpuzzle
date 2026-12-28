import type {
  BlockColor,
  BoardTension,
  BoosterType,
  GemType,
  SpecialTileType,
} from '../types/game';
import { LIVING_FRUIT_POP_SVG_URI } from '../components/LivingFruitCharacter';

export type Point2D = {
  x: number;
  y: number;
};

export interface Rect2D {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BlockColorPalette {
  primary: string;
  light: string;
  dark: string;
  glow: string;
  spark: string;
}

export interface GemColorPalette {
  core: string;
  facetLight: string;
  facetMid: string;
  facetDark: string;
  glow: string;
  trail: string;
  ring: string;
}

export const BLOCK_COLOR_PALETTE: Record<BlockColor, BlockColorPalette> = {
  amber: {
    primary: '#ffd13b',
    light: '#fff2a8',
    dark: '#b86200',
    glow: '#ffd95e',
    spark: '#fff7cc',
  },
  crimson: {
    primary: '#ff4763',
    light: '#ffadb8',
    dark: '#960e30',
    glow: '#ff6b85',
    spark: '#ffdbe2',
  },
  emerald: {
    primary: '#26db7d',
    light: '#a3ffd0',
    dark: '#087547',
    glow: '#4ff09d',
    spark: '#dbffed',
  },
  sapphire: {
    primary: '#3aa6ff',
    light: '#a8e0ff',
    dark: '#1444ad',
    glow: '#66c0ff',
    spark: '#dff2ff',
  },
  amethyst: {
    primary: '#bc63ff',
    light: '#ebbaff',
    dark: '#5719a8',
    glow: '#d48cff',
    spark: '#f5e3ff',
  },
  cyan: {
    primary: '#2ce8f2',
    light: '#b5fcff',
    dark: '#07708a',
    glow: '#62f2fa',
    spark: '#e0feff',
  },
  rose: {
    primary: '#ff63ba',
    light: '#ffc4e8',
    dark: '#99185e',
    glow: '#ff91cf',
    spark: '#ffe6f5',
  },
  obsidian: {
    primary: '#5a6c94',
    light: '#d8e4ff',
    dark: '#1d263b',
    glow: '#ffd13b',
    spark: '#ffec9e',
  },
};

export const GEM_COLOR_PALETTE: Record<GemType, GemColorPalette> = {
  // Tropical Golden Pineapple (Ananas)
  diamond: {
    core: '#fffce0',
    facetLight: '#fff08a',
    facetMid: '#ffd43b',
    facetDark: '#b87600',
    glow: '#ffe066',
    trail: '#fff3a8',
    ring: '#ffd94a',
  },
  // Juicy Tangerine Orange (Portakal)
  gold: {
    core: '#fff4e0',
    facetLight: '#ffc970',
    facetMid: '#ff8c1a',
    facetDark: '#b34700',
    glow: '#ffa438',
    trail: '#ffd594',
    ring: '#ff9a26',
  },
  // Glossy Crimson Strawberry (Çilek)
  ruby: {
    core: '#ffebef',
    facetLight: '#ff8da1',
    facetMid: '#ff2f55',
    facetDark: '#940c29',
    glow: '#ff4d6d',
    trail: '#ffa6b6',
    ring: '#ff5c7a',
  },
  // Fresh Orchard Green Pear (Armut)
  emerald: {
    core: '#f2ffe3',
    facetLight: '#c8f772',
    facetMid: '#7ed932',
    facetDark: '#337a0c',
    glow: '#92eb44',
    trail: '#d4fc9a',
    ring: '#a2f054',
  },
  // Lush Royal Vineyard Grape (Üzüm)
  sapphire: {
    core: '#f5ebff',
    facetLight: '#cfa3ff',
    facetMid: '#944ef5',
    facetDark: '#471594',
    glow: '#ae72ff',
    trail: '#dec2ff',
    ring: '#ba85ff',
  },
};

export interface FlyingGemParams {
  from: Point2D;
  to: Point2D;
  gem: GemType;
  onArrive?: () => void;
}

export interface FlyingColorTileParams {
  from: Point2D;
  to: Point2D;
  color: BlockColor;
  onArrive?: () => void;
}

export interface FloatingTextParams {
  pos: Point2D;
  text: string;
  subtext?: string;
  color?: string;
  scale?: number;
}

interface BeamColorTheme {
  auraZero: string;
  auraSoft: string;
  auraMid: string;
  prismTopZero: string;
  prismTop: string;
  prismMid: string;
  prismBottom: string;
  prismBottomZero: string;
  flareMid: string;
  flareZero: string;
  sparkPrimary: string;
  sparkSecondary: string;
}

type ParticleShape = 'dot' | 'diamond' | 'star' | 'spark' | 'ribbon' | 'block';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  drag: number;
  size: number;
  sizeEnd: number;
  rotation: number;
  vRot: number;
  color: string;
  secondaryColor: string;
  alpha: number;
  age: number;
  life: number;
  delay: number;
  shape: ParticleShape;
  additive: boolean;
  twinkleFreq: number;
  twinklePhase: number;
  swayAmp: number;
  swayFreq: number;
  flipSpeed: number;
  flipPhase: number;
  // Optional orbital motion for Shuffle booster swirl
  orbitCenter?: Point2D;
  orbitRadius?: number;
  orbitRadiusVel?: number;
  orbitAngle?: number;
  orbitAngularVel?: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radiusStart: number;
  radiusEnd: number;
  lineWidthStart: number;
  lineWidthEnd: number;
  color: string;
  glowColor: string;
  alpha: number;
  age: number;
  life: number;
  delay: number;
  shape: 'circle' | 'square' | 'diamond' | 'starburst' | 'arc';
  rotation: number;
  vRot: number;
  additive: boolean;
  aspectRatio?: number;
  arcSweep?: number;
}

interface ClearBeam {
  start: Point2D;
  end: Point2D;
  orientation: 'row' | 'col';
  intensity: number;
  age: number;
  life: number;
  sparkleAccum: number;
  theme?: BeamColorTheme;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  subtext?: string;
  color: string;
  scale: number;
  age: number;
  life: number;
  riseDistance: number;
  isNumeric: boolean;
  reducedMotionMode: boolean;
}

interface ArcStreak {
  from: Point2D;
  control: Point2D;
  to: Point2D;
  age: number;
  life: number;
  trail: Point2D[];
  sparkleAccum: number;
  color: string;
  coreColor: string;
}

interface CuteBombPop {
  kind: SpecialTileType;
  x: number;
  y: number;
  baseSize: number;
  age: number;
  swellLife: number;
  blastCellCenters: Point2D[];
  boardRect?: Rect2D;
}

interface FlyingGem {
  from: Point2D;
  control: Point2D;
  to: Point2D;
  gem: GemType;
  age: number;
  swellLife: number;
  popBurstDone: boolean;
  life: number;
  spin: number;
  trail: Point2D[];
  sparkleAccum: number;
  onArrive?: () => void;
  reducedMotionMode: boolean;
}

interface FlyingColorTile {
  from: Point2D;
  control: Point2D;
  to: Point2D;
  color: BlockColor;
  age: number;
  life: number;
  rotation: number;
  vRot: number;
  trail: Point2D[];
  sparkleAccum: number;
  onArrive?: () => void;
  reducedMotionMode: boolean;
}

const GOLD_PRIMARY = '#f2c96b';
const GOLD_BRIGHT = '#ffe69c';
const GOLD_WHITE = '#fff9e6';
const PRISM_CYAN = '#5de2e7';
const PRISM_ROSE = '#ffb3d9';

const DEFAULT_GOLD_BEAM_THEME: BeamColorTheme = {
  auraZero: 'rgba(242, 201, 107, 0)',
  auraSoft: 'rgba(242, 201, 107, 0.34)',
  auraMid: 'rgba(255, 234, 168, 0.72)',
  prismTopZero: 'rgba(93, 226, 231, 0)',
  prismTop: 'rgba(93, 226, 231, 0.45)',
  prismMid: 'rgba(255, 244, 210, 0.85)',
  prismBottom: 'rgba(255, 179, 217, 0.42)',
  prismBottomZero: 'rgba(255, 179, 217, 0)',
  flareMid: 'rgba(255, 230, 156, 0.65)',
  flareZero: 'rgba(242, 201, 107, 0)',
  sparkPrimary: GOLD_BRIGHT,
  sparkSecondary: PRISM_CYAN,
};

const RUBY_LASER_BEAM_THEME: BeamColorTheme = {
  auraZero: 'rgba(239, 63, 100, 0)',
  auraSoft: 'rgba(239, 63, 100, 0.4)',
  auraMid: 'rgba(255, 133, 162, 0.82)',
  prismTopZero: 'rgba(255, 110, 145, 0)',
  prismTop: 'rgba(255, 110, 145, 0.52)',
  prismMid: 'rgba(255, 236, 242, 0.92)',
  prismBottom: 'rgba(255, 198, 107, 0.48)',
  prismBottomZero: 'rgba(255, 198, 107, 0)',
  flareMid: 'rgba(255, 138, 168, 0.78)',
  flareZero: 'rgba(239, 63, 100, 0)',
  sparkPrimary: '#ff7a98',
  sparkSecondary: GOLD_BRIGHT,
};

const AZURE_LASER_BEAM_THEME: BeamColorTheme = {
  auraZero: 'rgba(45, 117, 245, 0)',
  auraSoft: 'rgba(45, 117, 245, 0.4)',
  auraMid: 'rgba(138, 196, 255, 0.82)',
  prismTopZero: 'rgba(93, 226, 231, 0)',
  prismTop: 'rgba(93, 226, 231, 0.56)',
  prismMid: 'rgba(236, 250, 255, 0.94)',
  prismBottom: 'rgba(115, 178, 255, 0.5)',
  prismBottomZero: 'rgba(115, 178, 255, 0)',
  flareMid: 'rgba(148, 226, 255, 0.78)',
  flareZero: 'rgba(45, 117, 245, 0)',
  sparkPrimary: '#8ac4ff',
  sparkSecondary: PRISM_CYAN,
};

function makePrismRayTheme(r: number, g: number, b: number, hex: string): BeamColorTheme {
  return {
    auraZero: `rgba(${r}, ${g}, ${b}, 0)`,
    auraSoft: `rgba(${r}, ${g}, ${b}, 0.36)`,
    auraMid: `rgba(${r}, ${g}, ${b}, 0.78)`,
    prismTopZero: `rgba(${r}, ${g}, ${b}, 0)`,
    prismTop: `rgba(${r}, ${g}, ${b}, 0.52)`,
    prismMid: 'rgba(255, 255, 255, 0.9)',
    prismBottom: 'rgba(255, 234, 168, 0.45)',
    prismBottomZero: 'rgba(255, 234, 168, 0)',
    flareMid: `rgba(${r}, ${g}, ${b}, 0.7)`,
    flareZero: `rgba(${r}, ${g}, ${b}, 0)`,
    sparkPrimary: hex,
    sparkSecondary: GOLD_WHITE,
  };
}

const PRISM_SPECTRUM: Array<{ r: number; g: number; b: number; hex: string }> = [
  { r: 239, g: 63, b: 100, hex: '#ff6b8b' }, // Ruby
  { r: 245, g: 166, b: 56, hex: '#ffc966' }, // Amber Gold
  { r: 242, g: 201, b: 107, hex: '#ffe69c' }, // Warm Gold
  { r: 42, g: 214, b: 138, hex: '#6ef5b4' }, // Emerald
  { r: 93, g: 226, b: 231, hex: '#8df5ff' }, // Diamond Cyan
  { r: 64, g: 138, b: 247, hex: '#8ac4ff' }, // Sapphire
  { r: 172, g: 92, b: 247, hex: '#d4a6ff' }, // Amethyst
  { r: 244, g: 114, b: 182, hex: '#ffa8d8' }, // Rose Quartz
];

const MAX_PARTICLES = 160;
const MAX_RINGS = 22;
const MAX_BEAMS = 14;
const MAX_FLYING_GEMS = 18;
const MAX_FLYING_COLOR_TILES = 18;
const MAX_FLOATING_TEXTS = 12;
const MAX_ARC_STREAKS = 10;
const MAX_EMBERS = 24;

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function easeOutCubic(t: number): number {
  const inv = 1 - t;
  return 1 - inv * inv * inv;
}

function easeOutQuart(t: number): number {
  const inv = 1 - t;
  return 1 - inv * inv * inv * inv;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function evalQuadraticBezier(p0: Point2D, p1: Point2D, p2: Point2D, t: number): Point2D {
  const inv = 1 - t;
  const invSq = inv * inv;
  const twoInvT = 2 * inv * t;
  const tSq = t * t;
  return {
    x: invSq * p0.x + twoInvT * p1.x + tSq * p2.x,
    y: invSq * p0.y + twoInvT * p1.y + tSq * p2.y,
  };
}

export class VfxEngine {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private viewportWidth = 0;
  private viewportHeight = 0;
  private dpr = 1;
  private reducedMotion = false;

  private particles: Particle[] = [];
  private embers: Particle[] = [];
  private rings: ShockwaveRing[] = [];
  private beams: ClearBeam[] = [];
  private flyingGems: FlyingGem[] = [];
  private flyingColorTiles: FlyingColorTile[] = [];
  private floatingTexts: FloatingText[] = [];
  private arcStreaks: ArcStreak[] = [];
  private cuteBombPops: CuteBombPop[] = [];

  private feverMode = false;
  private feverSpawnAccum = 0;

  private tension: BoardTension = 'safe';
  private tensionBlend = 0;
  private tensionPulsePhase = 0;

  private detachCurrentCanvas: (() => void) | null = null;
  private flightCurveToggle = 1;
  private fruitSpriteCache: Partial<Record<GemType, HTMLImageElement>> = {};

  private getFruitPopSprite(gem: GemType): HTMLImageElement | null {
    if (typeof Image === 'undefined') return null;
    let img = this.fruitSpriteCache[gem];
    if (!img) {
      img = new Image();
      img.src = LIVING_FRUIT_POP_SVG_URI[gem];
      this.fruitSpriteCache[gem] = img;
    }
    return img.complete && img.naturalWidth > 0 ? img : null;
  }

  public attachCanvas(canvas: HTMLCanvasElement): () => void {
    if (this.detachCurrentCanvas) {
      this.detachCurrentCanvas();
    }

    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true });

    const resize = (): void => {
      if (!this.canvas || !this.ctx) return;
      const width =
        this.canvas.clientWidth ||
        (typeof window !== 'undefined' ? window.innerWidth : 0);
      const height =
        this.canvas.clientHeight ||
        (typeof window !== 'undefined' ? window.innerHeight : 0);
      const rawDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;

      // Cap at 1.5x DPR for mobile GPU fill-rate efficiency (saves ~44% pixels on 3.5x-4x OLED screens)
      this.dpr = clamp(rawDpr, 1, 1.5);
      this.viewportWidth = Math.max(1, width);
      this.viewportHeight = Math.max(1, height);

      const pixelW = Math.round(this.viewportWidth * this.dpr);
      const pixelH = Math.round(this.viewportHeight * this.dpr);

      if (this.canvas.width !== pixelW || this.canvas.height !== pixelH) {
        this.canvas.width = pixelW;
        this.canvas.height = pixelH;
      }

      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    };

    resize();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas);
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('resize', resize, { passive: true });
      window.visualViewport?.addEventListener('resize', resize, { passive: true });
    }

    const detach = (): void => {
      resizeObserver?.disconnect();
      if (typeof window !== 'undefined') {
        window.removeEventListener('resize', resize);
        window.visualViewport?.removeEventListener('resize', resize);
      }
      if (this.canvas === canvas) {
        if (this.ctx) {
          this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
          this.ctx.clearRect(0, 0, this.viewportWidth, this.viewportHeight);
        }
        this.stopLoop();
        this.canvas = null;
        this.ctx = null;
        this.detachCurrentCanvas = null;
      }
    };

    this.detachCurrentCanvas = detach;

    if (this.hasActiveEffects()) {
      this.ensureLoopRunning();
    }

    return detach;
  }

  public setReducedMotion(enabled: boolean): void {
    this.reducedMotion = Boolean(enabled);
    if (this.reducedMotion) {
      this.tensionBlend = 0;
      this.embers.length = 0;
      this.feverSpawnAccum = 0;
    } else if ((this.feverMode || this.tension === 'critical') && this.canvas) {
      this.ensureLoopRunning();
    }
  }

  public setTension(tension: BoardTension): void {
    const next: BoardTension =
      tension === 'critical' || tension === 'caution' ? tension : 'safe';
    if (this.tension === next) return;
    this.tension = next;

    if (this.tension === 'critical' && !this.reducedMotion && this.canvas) {
      this.ensureLoopRunning();
    } else if (this.tensionBlend > 0.002 && this.canvas) {
      // Ensure loop runs briefly to fade vignette smoothly back to zero
      this.ensureLoopRunning();
    }
  }

  public setFeverMode(active: boolean): void {
    const next = Boolean(active);
    if (this.feverMode === next) return;
    this.feverMode = next;
    this.feverSpawnAccum = 0;

    if (this.feverMode && !this.reducedMotion) {
      // Seed a few delicate bottom-edge golden sparkles immediately so Golden Rush feels alive
      for (let i = 0; i < 6; i++) {
        this.spawnFeverEmber(true);
      }
      this.ensureLoopRunning();
    }
  }

  public emitBoardIntroShimmer(cellCenters: Point2D[]): void {
    if (cellCenters.length === 0) return;

    if (this.reducedMotion) {
      for (let i = 0; i < cellCenters.length; i++) {
        const pt = cellCenters[i];
        this.pushRing({
          x: pt.x,
          y: pt.y,
          radiusStart: 14,
          radiusEnd: 18,
          lineWidthStart: 1.8,
          lineWidthEnd: 0.4,
          color: GOLD_BRIGHT,
          glowColor: GOLD_PRIMARY,
          alpha: 0.42,
          age: 0,
          life: 0.24,
          delay: 0,
          shape: 'square',
          rotation: 0,
          vRot: 0,
          additive: true,
        });
      }
      this.ensureLoopRunning();
      return;
    }

    // Project onto top-left -> bottom-right diagonal for a sweeping entrance shimmer wave
    let minDiag = Infinity;
    let maxDiag = -Infinity;
    for (let i = 0; i < cellCenters.length; i++) {
      const diag = cellCenters[i].x + cellCenters[i].y;
      if (diag < minDiag) minDiag = diag;
      if (diag > maxDiag) maxDiag = diag;
    }

    const diagSpan = Math.max(1, maxDiag - minDiag);
    const waveDuration = 0.42;
    const glintsPerCell = cellCenters.length > 32 ? 1 : 2;

    for (let i = 0; i < cellCenters.length; i++) {
      const pt = cellCenters[i];
      const diagNorm =
        cellCenters.length > 1
          ? (pt.x + pt.y - minDiag) / diagSpan
          : 0;
      const delay = diagNorm * waveDuration;

      // Delicate warm-gold crystal glint frame
      this.pushRing({
        x: pt.x,
        y: pt.y,
        radiusStart: 10,
        radiusEnd: 26,
        lineWidthStart: 2.2,
        lineWidthEnd: 0.3,
        color: GOLD_WHITE,
        glowColor: GOLD_PRIMARY,
        alpha: 0.72,
        age: 0,
        life: 0.36,
        delay,
        shape: 'square',
        rotation: 0,
        vRot: 0,
        additive: true,
      });

      // Staggered 4-point diamond shimmer glints
      for (let g = 0; g < glintsPerCell; g++) {
        const offsetAngle = randRange(0, Math.PI * 2);
        const offsetR = randRange(2, 11);
        this.pushParticle({
          x: pt.x + Math.cos(offsetAngle) * offsetR,
          y: pt.y + Math.sin(offsetAngle) * offsetR,
          vx: randRange(-14, 14),
          vy: -randRange(12, 30),
          ax: 0,
          ay: -8,
          drag: 0.94,
          size: g === 0 ? randRange(3.4, 5.8) : randRange(2.2, 4.0),
          sizeEnd: 0.25,
          rotation: randRange(0, Math.PI),
          vRot: randRange(-2.6, 2.6),
          color: g === 0 ? GOLD_BRIGHT : GOLD_WHITE,
          secondaryColor: '#ffffff',
          alpha: 0.92,
          age: 0,
          life: randRange(0.4, 0.62),
          delay: delay + g * 0.035,
          shape: 'star',
          additive: true,
          twinkleFreq: randRange(12, 20),
          twinklePhase: i + g,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
        });
      }
    }

    this.ensureLoopRunning();
  }

  public emitHoldTrail(from: Point2D, to: Point2D): void {
    if (this.reducedMotion) {
      for (const pt of [from, to]) {
        this.pushRing({
          x: pt.x,
          y: pt.y,
          radiusStart: 8,
          radiusEnd: 24,
          lineWidthStart: 2.2,
          lineWidthEnd: 0.4,
          color: GOLD_BRIGHT,
          glowColor: GOLD_PRIMARY,
          alpha: 0.72,
          age: 0,
          life: 0.22,
          delay: 0,
          shape: 'circle',
          rotation: 0,
          vRot: 0,
          additive: true,
        });
      }
      this.ensureLoopRunning();
      return;
    }

    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy);
    const invDist = dist > 1 ? 1 / dist : 0;
    const perpX = -dy * invDist;
    const perpY = dx * invDist;
    const curveSign = dx >= 0 ? -1 : 1;
    const arch = clamp(dist * 0.26, 36, 115);

    const control: Point2D = {
      x: (from.x + to.x) * 0.5 + perpX * arch * curveSign,
      y: (from.y + to.y) * 0.5 + perpY * arch * curveSign - clamp(dist * 0.12, 18, 56),
    };

    // Origin golden release shimmer
    this.pushRing({
      x: from.x,
      y: from.y,
      radiusStart: 6,
      radiusEnd: 28,
      lineWidthStart: 2.4,
      lineWidthEnd: 0.3,
      color: GOLD_WHITE,
      glowColor: GOLD_PRIMARY,
      alpha: 0.88,
      age: 0,
      life: 0.26,
      delay: 0,
      shape: 'diamond',
      rotation: 0,
      vRot: 2.2,
      additive: true,
    });

    this.pushArcStreak({
      from: { x: from.x, y: from.y },
      control,
      to: { x: to.x, y: to.y },
      age: 0,
      life: clamp(0.32 + dist / 2400, 0.32, 0.48),
      trail: [{ x: from.x, y: from.y }],
      sparkleAccum: 0,
      color: GOLD_PRIMARY,
      coreColor: GOLD_WHITE,
    });

    this.ensureLoopRunning();
  }

  public emitRotateSpark(center: Point2D): void {
    if (this.reducedMotion) {
      this.pushRing({
        x: center.x,
        y: center.y,
        radiusStart: 16,
        radiusEnd: 22,
        lineWidthStart: 2.0,
        lineWidthEnd: 0.4,
        color: GOLD_BRIGHT,
        glowColor: GOLD_PRIMARY,
        alpha: 0.56,
        age: 0,
        life: 0.2,
        delay: 0,
        shape: 'circle',
        rotation: 0,
        vRot: 0,
        additive: true,
      });
      this.ensureLoopRunning();
      return;
    }

    // Sleek clockwise sweeping golden arc centered on the rotated tray piece
    this.pushRing({
      x: center.x,
      y: center.y,
      radiusStart: 20,
      radiusEnd: 36,
      lineWidthStart: 3.4,
      lineWidthEnd: 0.5,
      color: GOLD_WHITE,
      glowColor: GOLD_PRIMARY,
      alpha: 0.96,
      age: 0,
      life: 0.32,
      delay: 0,
      shape: 'arc',
      rotation: -Math.PI * 0.75,
      vRot: 8.2,
      additive: true,
      arcSweep: Math.PI * 1.18,
    });

    // Subtle trailing companion golden shimmer arc
    this.pushRing({
      x: center.x,
      y: center.y,
      radiusStart: 15,
      radiusEnd: 29,
      lineWidthStart: 2.0,
      lineWidthEnd: 0.3,
      color: GOLD_BRIGHT,
      glowColor: '#ffb84d',
      alpha: 0.72,
      age: 0,
      life: 0.28,
      delay: 0.03,
      shape: 'arc',
      rotation: Math.PI * 0.25,
      vRot: 7.4,
      additive: true,
      arcSweep: Math.PI * 0.85,
    });

    // 6 clockwise orbital crystal motes
    const moteColors = [GOLD_WHITE, GOLD_BRIGHT, GOLD_PRIMARY, PRISM_CYAN];
    for (let i = 0; i < 6; i++) {
      const startAngle = (Math.PI * 2 * i) / 6;
      const startRadius = randRange(16, 23);
      const isStar = i % 2 === 0;
      this.pushParticle({
        x: center.x + Math.cos(startAngle) * startRadius,
        y: center.y + Math.sin(startAngle) * startRadius,
        vx: 0,
        vy: 0,
        ax: 0,
        ay: 0,
        drag: 1,
        size: isStar ? randRange(3.6, 5.4) : randRange(2.8, 4.4),
        sizeEnd: 0.3,
        rotation: startAngle,
        vRot: 6.5,
        color: moteColors[i % moteColors.length],
        secondaryColor: '#ffffff',
        alpha: 0.95,
        age: 0,
        life: randRange(0.32, 0.46),
        delay: i * 0.01,
        shape: isStar ? 'star' : 'diamond',
        additive: isStar,
        twinkleFreq: 16,
        twinklePhase: i,
        swayAmp: 0,
        swayFreq: 0,
        flipSpeed: isStar ? 0 : 9,
        flipPhase: i,
        orbitCenter: { x: center.x, y: center.y },
        orbitRadius: startRadius,
        orbitRadiusVel: randRange(30, 58),
        orbitAngle: startAngle,
        orbitAngularVel: randRange(7.4, 9.8),
      });
    }

    this.ensureLoopRunning();
  }

  public emitDangerCue(boardRect: Rect2D): void {
    const cx = boardRect.x + boardRect.width * 0.5;
    const cy = boardRect.y + boardRect.height * 0.5;
    const halfW = Math.max(16, boardRect.width * 0.5);
    const halfH = Math.max(16, boardRect.height * 0.5);
    const aspectRatio = halfH / halfW;

    if (this.reducedMotion) {
      this.pushRing({
        x: cx,
        y: cy,
        radiusStart: halfW * 1.0,
        radiusEnd: halfW * 1.02,
        lineWidthStart: 2.6,
        lineWidthEnd: 0.5,
        color: '#ff6b85',
        glowColor: GOLD_PRIMARY,
        alpha: 0.62,
        age: 0,
        life: 0.28,
        delay: 0,
        shape: 'square',
        rotation: 0,
        vRot: 0,
        additive: true,
        aspectRatio,
      });
      this.ensureLoopRunning();
      return;
    }

    // Single crisp crimson-gold perimeter ripple around the board
    this.pushRing({
      x: cx,
      y: cy,
      radiusStart: halfW * 1.0,
      radiusEnd: halfW * 1.09,
      lineWidthStart: 4.0,
      lineWidthEnd: 0.5,
      color: '#ff6b85',
      glowColor: '#ef3f64',
      alpha: 0.92,
      age: 0,
      life: 0.52,
      delay: 0,
      shape: 'square',
      rotation: 0,
      vRot: 0,
      additive: true,
      aspectRatio,
    });

    // Delicate inner warm-gold hairline echo
    this.pushRing({
      x: cx,
      y: cy,
      radiusStart: halfW * 0.99,
      radiusEnd: halfW * 1.05,
      lineWidthStart: 2.0,
      lineWidthEnd: 0.3,
      color: GOLD_BRIGHT,
      glowColor: '#ef3f64',
      alpha: 0.66,
      age: 0,
      life: 0.44,
      delay: 0.04,
      shape: 'square',
      rotation: 0,
      vRot: 0,
      additive: true,
      aspectRatio,
    });

    // Subtle crimson-gold corner warning diamond glints
    const corners: Point2D[] = [
      { x: boardRect.x, y: boardRect.y },
      { x: boardRect.x + boardRect.width, y: boardRect.y },
      { x: boardRect.x + boardRect.width, y: boardRect.y + boardRect.height },
      { x: boardRect.x, y: boardRect.y + boardRect.height },
    ];
    for (let i = 0; i < corners.length; i++) {
      const pt = corners[i];
      const angle = Math.atan2(pt.y - cy, pt.x - cx);
      this.pushParticle({
        x: pt.x,
        y: pt.y,
        vx: Math.cos(angle) * 42,
        vy: Math.sin(angle) * 42,
        ax: 0,
        ay: 0,
        drag: 0.9,
        size: 6.2,
        sizeEnd: 0.6,
        rotation: 0,
        vRot: 2.5,
        color: '#ff758f',
        secondaryColor: GOLD_BRIGHT,
        alpha: 0.9,
        age: 0,
        life: 0.42,
        delay: 0,
        shape: 'star',
        additive: true,
        twinkleFreq: 14,
        twinklePhase: i,
        swayAmp: 0,
        swayFreq: 0,
        flipSpeed: 0,
        flipPhase: 0,
      });
    }

    this.ensureLoopRunning();
  }

  public emitUndoRewind(center: Point2D): void {
    if (this.reducedMotion) {
      this.pushRing({
        x: center.x,
        y: center.y,
        radiusStart: 32,
        radiusEnd: 18,
        lineWidthStart: 2.2,
        lineWidthEnd: 0.5,
        color: '#e8f2ff',
        glowColor: GOLD_BRIGHT,
        alpha: 0.72,
        age: 0,
        life: 0.26,
        delay: 0,
        shape: 'circle',
        rotation: 0,
        vRot: 0,
        additive: true,
      });
      this.ensureLoopRunning();
      return;
    }

    // Primary reverse-imploding silver-platinum crystalline ring
    this.pushRing({
      x: center.x,
      y: center.y,
      radiusStart: 94,
      radiusEnd: 10,
      lineWidthStart: 1.5,
      lineWidthEnd: 3.8,
      color: '#eaf4ff',
      glowColor: '#9ed2ff',
      alpha: 0.94,
      age: 0,
      life: 0.42,
      delay: 0,
      shape: 'circle',
      rotation: 0,
      vRot: 0,
      additive: true,
    });

    // Companion counter-clockwise imploding warm-gold diamond ring
    this.pushRing({
      x: center.x,
      y: center.y,
      radiusStart: 76,
      radiusEnd: 8,
      lineWidthStart: 1.4,
      lineWidthEnd: 3.2,
      color: GOLD_BRIGHT,
      glowColor: GOLD_PRIMARY,
      alpha: 0.9,
      age: 0,
      life: 0.38,
      delay: 0.04,
      shape: 'diamond',
      rotation: Math.PI / 4,
      vRot: -3.4,
      additive: true,
    });

    // Crisp focal snap glow when implosion converges at center
    this.pushRing({
      x: center.x,
      y: center.y,
      radiusStart: 6,
      radiusEnd: 32,
      lineWidthStart: 2.8,
      lineWidthEnd: 0.3,
      color: GOLD_WHITE,
      glowColor: GOLD_PRIMARY,
      alpha: 0.88,
      age: 0,
      life: 0.24,
      delay: 0.3,
      shape: 'starburst',
      rotation: 0,
      vRot: -1.8,
      additive: true,
    });

    // Counter-clockwise inward-spiraling silver-gold crystalline motes
    const rewindColors = ['#eaf4ff', GOLD_BRIGHT, '#b8dcff', GOLD_WHITE];
    for (let i = 0; i < 20; i++) {
      const startAngle = (Math.PI * 2 * i) / 20;
      const startRadius = randRange(48, 88);
      this.pushParticle({
        x: center.x + Math.cos(startAngle) * startRadius,
        y: center.y + Math.sin(startAngle) * startRadius,
        vx: 0,
        vy: 0,
        ax: 0,
        ay: 0,
        drag: 1,
        size: i % 2 === 0 ? randRange(3.6, 6.2) : randRange(2.2, 3.8),
        sizeEnd: 0.4,
        rotation: startAngle,
        vRot: -5.5,
        color: rewindColors[i % rewindColors.length],
        secondaryColor: '#ffffff',
        alpha: 0.95,
        age: 0,
        life: randRange(0.38, 0.58),
        delay: (i % 5) * 0.014,
        shape: i % 2 === 0 ? 'star' : 'dot',
        additive: true,
        twinkleFreq: 16,
        twinklePhase: i,
        swayAmp: 0,
        swayFreq: 0,
        flipSpeed: 0,
        flipPhase: 0,
        orbitCenter: { x: center.x, y: center.y },
        orbitRadius: startRadius,
        orbitRadiusVel: randRange(-145, -82),
        orbitAngle: startAngle,
        orbitAngularVel: randRange(-8.6, -5.4),
      });
    }

    this.ensureLoopRunning();
  }

  public emitStarBurst(pos: Point2D, starIndex: 1 | 2 | 3): void {
    const tier = clamp(starIndex, 1, 3);

    if (this.reducedMotion) {
      this.pushRing({
        x: pos.x,
        y: pos.y,
        radiusStart: 12,
        radiusEnd: 24 + tier * 10,
        lineWidthStart: 2.6 + tier * 0.4,
        lineWidthEnd: 0.4,
        color: tier === 3 ? GOLD_WHITE : GOLD_BRIGHT,
        glowColor: tier === 3 ? PRISM_CYAN : GOLD_PRIMARY,
        alpha: 0.82,
        age: 0,
        life: 0.34 + tier * 0.05,
        delay: 0,
        shape: 'starburst',
        rotation: 0,
        vRot: 0,
        additive: true,
      });

      const count = 4 + tier * 2;
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count;
        const r = 18 + tier * 7;
        this.pushParticle({
          x: pos.x + Math.cos(a) * r,
          y: pos.y + Math.sin(a) * r,
          vx: 0,
          vy: 0,
          ax: 0,
          ay: 0,
          drag: 1,
          size: 4.5 + tier,
          sizeEnd: 1.5,
          rotation: 0,
          vRot: 0,
          color: tier === 3 && i % 3 === 0 ? PRISM_CYAN : GOLD_BRIGHT,
          secondaryColor: GOLD_WHITE,
          alpha: 0.9,
          age: 0,
          life: 0.45,
          delay: 0,
          shape: 'star',
          additive: true,
          twinkleFreq: 6,
          twinklePhase: i,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
        });
      }

      this.ensureLoopRunning();
      return;
    }

    // Escalating primary starburst halo behind Victory star
    const baseRadius = 38 + tier * 20;
    this.pushRing({
      x: pos.x,
      y: pos.y,
      radiusStart: 8,
      radiusEnd: baseRadius,
      lineWidthStart: 3.2 + tier * 1.1,
      lineWidthEnd: 0.4,
      color: GOLD_WHITE,
      glowColor: GOLD_PRIMARY,
      alpha: 0.98,
      age: 0,
      life: 0.42 + tier * 0.08,
      delay: 0,
      shape: 'starburst',
      rotation: randRange(0, Math.PI / 4),
      vRot: 1.4 + tier * 0.4,
      additive: true,
    });

    // Second star+ adds a crisp rotating diamond halo
    if (tier >= 2) {
      this.pushRing({
        x: pos.x,
        y: pos.y,
        radiusStart: 10,
        radiusEnd: baseRadius * 0.82,
        lineWidthStart: 2.8,
        lineWidthEnd: 0.3,
        color: tier === 3 ? PRISM_CYAN : GOLD_BRIGHT,
        glowColor: GOLD_PRIMARY,
        alpha: 0.9,
        age: 0,
        life: 0.46,
        delay: 0.04,
        shape: 'diamond',
        rotation: Math.PI / 4,
        vRot: -1.8,
        additive: true,
      });
    }

    // Third star adds a grand sovereign outer shockwave
    if (tier === 3) {
      this.pushRing({
        x: pos.x,
        y: pos.y,
        radiusStart: 14,
        radiusEnd: baseRadius * 1.24,
        lineWidthStart: 3.4,
        lineWidthEnd: 0.3,
        color: GOLD_BRIGHT,
        glowColor: '#ffb84d',
        alpha: 0.85,
        age: 0,
        life: 0.58,
        delay: 0.08,
        shape: 'circle',
        rotation: 0,
        vRot: 0,
        additive: true,
      });
    }

    // Escalating radial golden & prismatic sparkles
    const sparkCount = tier === 1 ? 14 : tier === 2 ? 22 : 34;
    for (let i = 0; i < sparkCount; i++) {
      const angle = (Math.PI * 2 * i) / sparkCount + randRange(-0.14, 0.14);
      const speed = randRange(75 + tier * 25, 175 + tier * 55);
      const isDiamond = tier >= 2 && i % 5 === 0;
      const isStar = !isDiamond && i % 2 === 0;
      const color =
        tier === 3 && i % 4 === 0
          ? PRISM_CYAN
          : i % 3 === 0
            ? GOLD_WHITE
            : GOLD_BRIGHT;

      this.pushParticle({
        x: pos.x + Math.cos(angle) * randRange(2, 8),
        y: pos.y + Math.sin(angle) * randRange(2, 8),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - randRange(8, 28),
        ax: 0,
        ay: isDiamond ? 175 : 55,
        drag: 0.925,
        size: isDiamond
          ? randRange(4.4, 7.6)
          : isStar
            ? randRange(3.6, 5.8 + tier * 1.2)
            : randRange(2.4, 4.4),
        sizeEnd: 0.3,
        rotation: angle,
        vRot: isStar || isDiamond ? randRange(-6, 6) : 0,
        color,
        secondaryColor: '#ffffff',
        alpha: 1,
        age: 0,
        life: randRange(0.42, 0.68 + tier * 0.12),
        delay: randRange(0, 0.03),
        shape: isDiamond ? 'diamond' : isStar ? 'star' : 'spark',
        additive: !isDiamond,
        twinkleFreq: randRange(12, 22),
        twinklePhase: i,
        swayAmp: 0,
        swayFreq: 0,
        flipSpeed: isDiamond ? randRange(7, 13) : 0,
        flipPhase: i,
      });
    }

    this.ensureLoopRunning();
  }

  public emitFloatingText(params: FloatingTextParams): void {
    const text = params.text.trim();
    if (!text) return;

    const scale = clamp(params.scale ?? 1, 0.65, 2.2);
    const color = params.color || GOLD_BRIGHT;
    const isNumeric = /^[+\-×x0-9.,%\s]+$/i.test(text);

    // Subtle overlap avoidance when rapid popups trigger near the same cell
    let spawnX = params.pos.x;
    let spawnY = params.pos.y;
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const existing = this.floatingTexts[i];
      if (existing.age < 0.25) {
        const dist = Math.hypot(existing.x - spawnX, existing.y - spawnY);
        if (dist < 36) {
          spawnY -= 22;
          spawnX += (this.floatingTexts.length % 2 === 0 ? 1 : -1) * 14;
          break;
        }
      }
    }

    if (this.viewportWidth > 80) {
      spawnX = clamp(spawnX, 56, this.viewportWidth - 56);
    }
    if (this.viewportHeight > 80) {
      spawnY = clamp(spawnY, 44, this.viewportHeight - 36);
    }

    this.pushFloatingText({
      x: spawnX,
      y: spawnY,
      text,
      subtext: params.subtext?.trim() || undefined,
      color,
      scale,
      age: 0,
      life: this.reducedMotion ? 0.68 : 1.08,
      riseDistance: this.reducedMotion ? 0 : 58 * clamp(scale, 0.85, 1.35),
      isNumeric,
      reducedMotionMode: this.reducedMotion,
    });

    this.ensureLoopRunning();
  }

  public emitSubgridBurst(rect: Rect2D): void {
    const cx = rect.x + rect.width * 0.5;
    const cy = rect.y + rect.height * 0.5;
    const halfW = Math.max(12, rect.width * 0.5);
    const halfH = Math.max(12, rect.height * 0.5);
    const aspectRatio = halfH / halfW;

    const corners: Point2D[] = [
      { x: rect.x, y: rect.y },
      { x: rect.x + rect.width, y: rect.y },
      { x: rect.x + rect.width, y: rect.y + rect.height },
      { x: rect.x, y: rect.y + rect.height },
    ];

    if (this.reducedMotion) {
      this.pushRing({
        x: cx,
        y: cy,
        radiusStart: halfW * 0.96,
        radiusEnd: halfW * 1.08,
        lineWidthStart: 3.2,
        lineWidthEnd: 0.6,
        color: GOLD_BRIGHT,
        glowColor: '#4ae8a2',
        alpha: 0.78,
        age: 0,
        life: 0.3,
        delay: 0,
        shape: 'square',
        rotation: 0,
        vRot: 0,
        additive: true,
        aspectRatio,
      });

      for (const corner of corners) {
        this.pushParticle({
          x: corner.x,
          y: corner.y,
          vx: 0,
          vy: 0,
          ax: 0,
          ay: 0,
          drag: 1,
          size: 7.5,
          sizeEnd: 3,
          rotation: 0,
          vRot: 0,
          color: GOLD_BRIGHT,
          secondaryColor: GOLD_WHITE,
          alpha: 0.9,
          age: 0,
          life: 0.32,
          delay: 0,
          shape: 'star',
          additive: true,
          twinkleFreq: 8,
          twinklePhase: 0,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
        });
      }

      this.ensureLoopRunning();
      return;
    }

    // Primary expanding golden square perimeter shockwave
    this.pushRing({
      x: cx,
      y: cy,
      radiusStart: halfW * 0.92,
      radiusEnd: halfW * 1.36,
      lineWidthStart: 5.2,
      lineWidthEnd: 0.5,
      color: GOLD_WHITE,
      glowColor: GOLD_PRIMARY,
      alpha: 0.98,
      age: 0,
      life: 0.52,
      delay: 0,
      shape: 'square',
      rotation: 0,
      vRot: 0,
      additive: true,
      aspectRatio,
    });

    // Companion emerald-gold crystalline secondary perimeter wave
    this.pushRing({
      x: cx,
      y: cy,
      radiusStart: halfW * 0.78,
      radiusEnd: halfW * 1.18,
      lineWidthStart: 3.4,
      lineWidthEnd: 0.4,
      color: '#6ef5b4',
      glowColor: GOLD_PRIMARY,
      alpha: 0.82,
      age: 0,
      life: 0.44,
      delay: 0.04,
      shape: 'square',
      rotation: 0,
      vRot: 0,
      additive: true,
      aspectRatio,
    });

    // Subtle edge shimmer motes along the 4 sides of the 3x3 subgrid
    for (let edge = 0; edge < 4; edge++) {
      const a = corners[edge];
      const b = corners[(edge + 1) % 4];
      for (let s = 1; s <= 3; s++) {
        const u = s / 4;
        const px = lerp(a.x, b.x, u);
        const py = lerp(a.y, b.y, u);
        const outAngle = Math.atan2(py - cy, px - cx);
        const speed = randRange(38, 92);
        this.pushParticle({
          x: px,
          y: py,
          vx: Math.cos(outAngle) * speed,
          vy: Math.sin(outAngle) * speed,
          ax: 0,
          ay: 18,
          drag: 0.93,
          size: randRange(3.2, 5.4),
          sizeEnd: 0.3,
          rotation: randRange(0, Math.PI),
          vRot: randRange(-4, 4),
          color: s === 2 ? '#6ef5b4' : GOLD_BRIGHT,
          secondaryColor: GOLD_WHITE,
          alpha: 0.92,
          age: 0,
          life: randRange(0.32, 0.54),
          delay: 0.02,
          shape: 'star',
          additive: true,
          twinkleFreq: 16,
          twinklePhase: edge + s,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
        });
      }
    }

    // 4 Corner diamond spark bursts
    for (let c = 0; c < corners.length; c++) {
      const corner = corners[c];
      const diagAngle = Math.atan2(corner.y - cy, corner.x - cx);

      this.pushRing({
        x: corner.x,
        y: corner.y,
        radiusStart: 4,
        radiusEnd: 28,
        lineWidthStart: 2.8,
        lineWidthEnd: 0.3,
        color: GOLD_WHITE,
        glowColor: GOLD_PRIMARY,
        alpha: 0.95,
        age: 0,
        life: 0.36,
        delay: c * 0.015,
        shape: 'diamond',
        rotation: 0,
        vRot: 2.4,
        additive: true,
      });

      for (let j = 0; j < 7; j++) {
        const spread = diagAngle + randRange(-0.85, 0.85);
        const speed = randRange(85, 225);
        const isDiamondShard = j % 3 === 0;
        const isStar = j % 3 === 1;
        this.pushParticle({
          x: corner.x,
          y: corner.y,
          vx: Math.cos(spread) * speed,
          vy: Math.sin(spread) * speed - randRange(8, 28),
          ax: 0,
          ay: isDiamondShard ? 180 : 60,
          drag: 0.92,
          size: isDiamondShard ? randRange(4.8, 7.6) : randRange(3.2, 6.2),
          sizeEnd: 0.4,
          rotation: spread,
          vRot: isStar || isDiamondShard ? randRange(-8, 8) : 0,
          color: j % 4 === 0 ? '#6ef5b4' : j % 2 === 0 ? GOLD_BRIGHT : GOLD_WHITE,
          secondaryColor: GOLD_WHITE,
          alpha: 0.98,
          age: 0,
          life: randRange(0.36, 0.64),
          delay: c * 0.015,
          shape: isDiamondShard ? 'diamond' : isStar ? 'star' : 'spark',
          additive: !isDiamondShard,
          twinkleFreq: 16,
          twinklePhase: c * 7 + j,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: isDiamondShard ? randRange(7, 13) : 0,
          flipPhase: j,
        });
      }
    }

    this.ensureLoopRunning();
  }

  /**
   * Sweet cartoon 5×5 detonation sequence for Block Boom's living cute eye-bomb:
   * Phase 1 (0–360ms): Rapidly swells bigger -> bigger -> HUGE (1× -> 1.65× -> 2.75×)
   *   with excited cartoon wobble, wide eyes, hands thrown up & glowing fiery core!
   * Phase 2 (360ms): KABOOM! White-gold flash starburst, triple shockwaves, fluffy
   *   cartoon cloud puffs, golden stars, rainbow mini-brick confetti, "BOOM!" pop,
   *   and staggered 2-ring domino ripple across the 5×5 blast zone.
   */
  public emitCuteBombBlast(
    center: Point2D,
    blastCellCenters: Point2D[] = [],
    boardRect?: Rect2D,
  ): void {
    const cellSpan = boardRect ? boardRect.width / 8 : 42;
    const pop: CuteBombPop = {
      kind: 'cute_bomb',
      x: center.x,
      y: center.y,
      baseSize: cellSpan,
      age: 0,
      swellLife: this.reducedMotion ? 0.08 : 0.36,
      blastCellCenters: blastCellCenters.map((pt) => ({ x: pt.x, y: pt.y })),
      boardRect,
    };

    if (this.reducedMotion) {
      this.triggerCuteBombDetonation(pop);
    } else {
      this.cuteBombPops.push(pop);
    }
    this.ensureLoopRunning();
  }

  private triggerCuteBombDetonation(pop: CuteBombPop): void {
    const center = { x: pop.x, y: pop.y };
    const cellSpan = pop.baseSize;
    const blastRadius = clamp(cellSpan * 2.65, 92, 168);

    // 1. Bright center flash starburst + triple cartoon shockwaves covering 5×5 zone
    this.pushRing({
      x: center.x,
      y: center.y,
      radiusStart: 10,
      radiusEnd: this.reducedMotion ? blastRadius * 0.65 : blastRadius * 1.04,
      lineWidthStart: 7.5,
      lineWidthEnd: 0.6,
      color: '#ffffff',
      glowColor: '#ff962e',
      alpha: 1,
      age: 0,
      life: this.reducedMotion ? 0.26 : 0.46,
      delay: 0,
      shape: 'starburst',
      rotation: 0,
      vRot: this.reducedMotion ? 0 : 2.1,
      additive: true,
    });

    this.pushRing({
      x: center.x,
      y: center.y,
      radiusStart: 14,
      radiusEnd: this.reducedMotion ? blastRadius * 0.55 : blastRadius * 1.18,
      lineWidthStart: 5.2,
      lineWidthEnd: 0.5,
      color: '#ffd866',
      glowColor: '#ff4f2e',
      alpha: 0.96,
      age: 0,
      life: this.reducedMotion ? 0.26 : 0.54,
      delay: 0.03,
      shape: 'circle',
      rotation: 0,
      vRot: 0,
      additive: true,
    });

    this.pushRing({
      x: center.x,
      y: center.y,
      radiusStart: 18,
      radiusEnd: this.reducedMotion ? blastRadius * 0.45 : blastRadius * 0.84,
      lineWidthStart: 4.0,
      lineWidthEnd: 0.4,
      color: '#ff7043',
      glowColor: '#ffd166',
      alpha: 0.88,
      age: 0,
      life: 0.42,
      delay: 0.06,
      shape: 'circle',
      rotation: 0,
      vRot: 0,
      additive: true,
    });

    // 2. Giant cheerful "BOOM!" cartoon floating text pop
    this.emitFloatingText({
      pos: { x: center.x, y: center.y - 12 },
      text: 'BOOM!',
      color: '#ffe066',
      scale: 1.24,
    });

    if (!this.reducedMotion) {
      // 3. Fluffy pastel-cream & warm-peach cartoon cloud puffs billowing outward
      const puffCount = 16;
      for (let i = 0; i < puffCount; i++) {
        const angle = (Math.PI * 2 * i) / puffCount + randRange(-0.16, 0.16);
        const speed = randRange(85, 225);
        const isWarmPeach = i % 3 === 0;
        const isGoldFlash = i % 5 === 0;
        this.pushParticle({
          x: center.x + Math.cos(angle) * randRange(4, 14),
          y: center.y + Math.sin(angle) * randRange(4, 14),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - randRange(12, 36),
          ax: 0,
          ay: -20,
          drag: 0.9,
          size: randRange(12, 20),
          sizeEnd: randRange(22, 32),
          rotation: 0,
          vRot: 0,
          color: isGoldFlash ? '#ffe184' : isWarmPeach ? '#ffd6ad' : '#faf6ff',
          secondaryColor: isWarmPeach ? '#fff4db' : '#ffffff',
          alpha: 0.78,
          age: 0,
          life: randRange(0.44, 0.7),
          delay: randRange(0, 0.035),
          shape: 'dot',
          additive: false,
          twinkleFreq: 0,
          twinklePhase: 0,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
        });
      }

      // 4. Playful golden cartoon stars & colorful brick confetti fountain
      const confettiPalette = ['#ff5940', '#ffbe33', '#3cd483', '#4da3ff', '#b86bff', '#ff73b9'];
      const sparkCount = 36;
      for (let i = 0; i < sparkCount; i++) {
        const angle = (Math.PI * 2 * i) / sparkCount + randRange(-0.12, 0.12);
        const speed = randRange(140, 370);
        const isStar = i % 2 === 0;
        const color = isStar
          ? i % 4 === 0
            ? '#fff085'
            : '#ff9d3b'
          : confettiPalette[i % confettiPalette.length];
        this.pushParticle({
          x: center.x,
          y: center.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - randRange(28, 82),
          ax: 0,
          ay: isStar ? 120 : 285,
          drag: 0.94,
          size: isStar ? randRange(5.5, 9.2) : randRange(5.0, 8.0),
          sizeEnd: 0.4,
          rotation: randRange(0, Math.PI * 2),
          vRot: randRange(-10, 10),
          color,
          secondaryColor: '#ffffff',
          alpha: 1,
          age: 0,
          life: randRange(0.48, 0.84),
          delay: randRange(0, 0.04),
          shape: isStar ? 'star' : i % 3 === 0 ? 'ribbon' : 'diamond',
          additive: isStar,
          twinkleFreq: isStar ? randRange(14, 22) : 0,
          twinklePhase: i,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: isStar ? 0 : randRange(7, 13),
          flipPhase: i,
        });
      }

      // 5. Staggered 2-ring domino ripple across the affected 5×5 surrounding tiles
      for (let i = 0; i < pop.blastCellCenters.length; i++) {
        const pt = pop.blastCellCenters[i];
        const distPx = Math.hypot(pt.x - center.x, pt.y - center.y);
        if (distPx < cellSpan * 0.35) continue;
        const isOuterRing = distPx > cellSpan * 1.55;
        const delay = isOuterRing ? 0.095 : 0.025;

        this.pushRing({
          x: pt.x,
          y: pt.y,
          radiusStart: 6,
          radiusEnd: cellSpan * 0.6,
          lineWidthStart: 2.8,
          lineWidthEnd: 0.3,
          color: isOuterRing ? '#ffbf66' : '#fff0b3',
          glowColor: '#ff6b35',
          alpha: 0.86,
          age: 0,
          life: 0.32,
          delay,
          shape: 'square',
          rotation: 0,
          vRot: 0,
          additive: true,
        });

        this.pushParticle({
          x: pt.x,
          y: pt.y,
          vx: ((pt.x - center.x) / Math.max(1, distPx)) * randRange(55, 135),
          vy: ((pt.y - center.y) / Math.max(1, distPx)) * randRange(55, 135) - 26,
          ax: 0,
          ay: 145,
          drag: 0.93,
          size: randRange(3.8, 6.2),
          sizeEnd: 0.3,
          rotation: randRange(0, Math.PI),
          vRot: randRange(-7, 7),
          color: isOuterRing ? '#ffd166' : '#fff5ba',
          secondaryColor: '#ffffff',
          alpha: 0.96,
          age: 0,
          life: 0.4,
          delay,
          shape: 'star',
          additive: true,
          twinkleFreq: 16,
          twinklePhase: i,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
        });
      }
    }
  }

  private triggerArrowLaserDetonation(pop: CuteBombPop): void {
    const center = { x: pop.x, y: pop.y };
    const boardRect = pop.boardRect;
    const isRow = pop.kind === 'row_blast';
    const fallbackHalfW =
      this.viewportWidth > 0 ? Math.min(260, this.viewportWidth * 0.44) : 220;
    const fallbackHalfH =
      this.viewportHeight > 0 ? Math.min(260, this.viewportHeight * 0.36) : 220;
    const beamLife = this.reducedMotion ? 0.26 : 0.58;

    if (isRow) {
      const leftX = boardRect ? boardRect.x : center.x - fallbackHalfW;
      const rightX = boardRect ? boardRect.x + boardRect.width : center.x + fallbackHalfW;
      this.pushBeam({
        start: { x: center.x, y: center.y },
        end: { x: leftX, y: center.y },
        orientation: 'row',
        intensity: 1.85,
        age: 0,
        life: beamLife,
        sparkleAccum: 0,
        theme: RUBY_LASER_BEAM_THEME,
      });
      this.pushBeam({
        start: { x: center.x, y: center.y },
        end: { x: rightX, y: center.y },
        orientation: 'row',
        intensity: 1.85,
        age: 0,
        life: beamLife,
        sparkleAccum: 0,
        theme: RUBY_LASER_BEAM_THEME,
      });
    } else {
      const topY = boardRect ? boardRect.y : center.y - fallbackHalfH;
      const bottomY = boardRect ? boardRect.y + boardRect.height : center.y + fallbackHalfH;
      this.pushBeam({
        start: { x: center.x, y: center.y },
        end: { x: center.x, y: topY },
        orientation: 'col',
        intensity: 1.85,
        age: 0,
        life: beamLife,
        sparkleAccum: 0,
        theme: AZURE_LASER_BEAM_THEME,
      });
      this.pushBeam({
        start: { x: center.x, y: center.y },
        end: { x: center.x, y: bottomY },
        orientation: 'col',
        intensity: 1.85,
        age: 0,
        life: beamLife,
        sparkleAccum: 0,
        theme: AZURE_LASER_BEAM_THEME,
      });
    }

    // Sweet center starburst + diamond shockwave ring
    this.pushRing({
      x: center.x,
      y: center.y,
      radiusStart: 10,
      radiusEnd: this.reducedMotion ? 44 : 88,
      lineWidthStart: 5.5,
      lineWidthEnd: 0.4,
      color: '#ffffff',
      glowColor: isRow ? '#ef3f64' : '#2d75f5',
      alpha: 0.98,
      age: 0,
      life: this.reducedMotion ? 0.26 : 0.44,
      delay: 0,
      shape: 'starburst',
      rotation: 0,
      vRot: this.reducedMotion ? 0 : isRow ? 2.2 : -2.2,
      additive: true,
    });

    this.pushRing({
      x: center.x,
      y: center.y,
      radiusStart: 12,
      radiusEnd: this.reducedMotion ? 36 : 68,
      lineWidthStart: 4,
      lineWidthEnd: 0.4,
      color: isRow ? '#ffe0e8' : '#e8f7ff',
      glowColor: isRow ? '#ef3f64' : '#2d75f5',
      alpha: 0.94,
      age: 0,
      life: this.reducedMotion ? 0.24 : 0.4,
      delay: 0.03,
      shape: 'diamond',
      rotation: 0,
      vRot: this.reducedMotion ? 0 : isRow ? -1.8 : 1.8,
      additive: true,
    });

    if (!this.reducedMotion) {
      // Cute pastel cartoon cloud puffs at pop center
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 * i) / 8 + randRange(-0.2, 0.2);
        const speed = randRange(55, 130);
        this.pushParticle({
          x: center.x,
          y: center.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 12,
          ax: 0,
          ay: -14,
          drag: 0.9,
          size: randRange(9, 14),
          sizeEnd: randRange(16, 22),
          rotation: 0,
          vRot: 0,
          color: isRow ? '#ffd9e3' : '#d6f5ff',
          secondaryColor: '#ffffff',
          alpha: 0.68,
          age: 0,
          life: randRange(0.36, 0.56),
          delay: 0,
          shape: 'dot',
          additive: false,
          twinkleFreq: 0,
          twinklePhase: 0,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
        });
      }

      // Directional star + spark blast down both ends of the row or column
      for (let i = 0; i < 24; i++) {
        const dir = i % 2 === 0 ? 1 : -1;
        this.pushParticle({
          x: center.x + randRange(-8, 8),
          y: center.y + randRange(-8, 8),
          vx: isRow ? dir * randRange(180, 460) : randRange(-75, 75),
          vy: isRow ? randRange(-75, 75) : dir * randRange(180, 460),
          ax: 0,
          ay: isRow ? 30 : 10,
          drag: 0.94,
          size: i % 3 === 0 ? randRange(4.6, 7.6) : randRange(3.0, 5.2),
          sizeEnd: 0.25,
          rotation: isRow ? (dir > 0 ? 0 : Math.PI) : dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
          vRot: i % 3 === 0 ? randRange(-6, 6) : 0,
          color: isRow
            ? i % 3 === 0
              ? GOLD_BRIGHT
              : '#ff698b'
            : i % 3 === 0
              ? PRISM_CYAN
              : '#73b2ff',
          secondaryColor: '#ffffff',
          alpha: 1,
          age: 0,
          life: randRange(0.34, 0.62),
          delay: 0,
          shape: i % 3 === 0 ? 'star' : 'spark',
          additive: true,
          twinkleFreq: 18,
          twinklePhase: i,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
        });
      }
    }
  }

  private triggerPrismDetonation(pop: CuteBombPop): void {
    const center = { x: pop.x, y: pop.y };
    const boardRect = pop.boardRect;
    const rayLength = boardRect
      ? clamp(Math.hypot(boardRect.width, boardRect.height) * 0.44, 125, 270)
      : 180;
    const beamLife = this.reducedMotion ? 0.24 : 0.6;
    const rayCount = this.reducedMotion ? 4 : 8;

    for (let rIdx = 0; rIdx < rayCount; rIdx++) {
      const angle = (Math.PI * 2 * rIdx) / rayCount;
      const spec = PRISM_SPECTRUM[(rIdx * (this.reducedMotion ? 2 : 1)) % PRISM_SPECTRUM.length];
      this.pushBeam({
        start: { x: center.x, y: center.y },
        end: {
          x: center.x + Math.cos(angle) * (this.reducedMotion ? rayLength * 0.65 : rayLength),
          y: center.y + Math.sin(angle) * (this.reducedMotion ? rayLength * 0.65 : rayLength),
        },
        orientation: rIdx % 2 === 0 ? 'row' : 'col',
        intensity: this.reducedMotion ? 0.78 : 1.32,
        age: 0,
        life: beamLife,
        sparkleAccum: 0,
        theme: makePrismRayTheme(spec.r, spec.g, spec.b, spec.hex),
      });
    }

    this.pushRing({
      x: center.x,
      y: center.y,
      radiusStart: 10,
      radiusEnd: this.reducedMotion ? 56 : 132,
      lineWidthStart: 5.5,
      lineWidthEnd: 0.4,
      color: '#ffffff',
      glowColor: PRISM_CYAN,
      alpha: 0.98,
      age: 0,
      life: this.reducedMotion ? 0.3 : 0.52,
      delay: 0,
      shape: 'starburst',
      rotation: 0,
      vRot: this.reducedMotion ? 0 : 1.9,
      additive: true,
    });

    if (!this.reducedMotion) {
      this.pushRing({
        x: center.x,
        y: center.y,
        radiusStart: 12,
        radiusEnd: 98,
        lineWidthStart: 3.6,
        lineWidthEnd: 0.3,
        color: PRISM_ROSE,
        glowColor: GOLD_PRIMARY,
        alpha: 0.9,
        age: 0,
        life: 0.46,
        delay: 0.04,
        shape: 'diamond',
        rotation: Math.PI / 4,
        vRot: -1.7,
        additive: true,
      });

      // Soft pastel rainbow cartoon cloud puffs
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 * i) / 8 + randRange(-0.2, 0.2);
        const speed = randRange(50, 120);
        const spec = PRISM_SPECTRUM[i % PRISM_SPECTRUM.length];
        this.pushParticle({
          x: center.x,
          y: center.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 12,
          ax: 0,
          ay: -14,
          drag: 0.9,
          size: randRange(9, 14),
          sizeEnd: randRange(16, 22),
          rotation: 0,
          vRot: 0,
          color: spec.hex,
          secondaryColor: '#ffffff',
          alpha: 0.66,
          age: 0,
          life: randRange(0.36, 0.56),
          delay: 0,
          shape: 'dot',
          additive: false,
          twinkleFreq: 0,
          twinklePhase: 0,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
        });
      }

      for (let i = 0; i < 34; i++) {
        const angle = (Math.PI * 2 * i) / 34 + randRange(-0.1, 0.1);
        const speed = randRange(125, 355);
        const spec = PRISM_SPECTRUM[i % PRISM_SPECTRUM.length];
        const shape: ParticleShape =
          i % 3 === 0 ? 'diamond' : i % 3 === 1 ? 'star' : 'spark';
        this.pushParticle({
          x: center.x,
          y: center.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - randRange(8, 35),
          ax: 0,
          ay: shape === 'diamond' ? 185 : 50,
          drag: 0.93,
          size: shape === 'diamond' ? randRange(4.8, 8.2) : randRange(3.6, 7.2),
          sizeEnd: 0.35,
          rotation: angle,
          vRot: shape === 'spark' ? 0 : randRange(-8, 8),
          color: spec.hex,
          secondaryColor: '#ffffff',
          alpha: 1,
          age: 0,
          life: randRange(0.42, 0.76),
          delay: randRange(0, 0.04),
          shape,
          additive: shape !== 'diamond',
          twinkleFreq: randRange(12, 22),
          twinklePhase: i,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: shape === 'diamond' ? randRange(6, 12) : 0,
          flipPhase: i,
        });
      }
    }
  }

  private triggerMultiplierDetonation(pop: CuteBombPop): void {
    const center = { x: pop.x, y: pop.y };

    this.pushRing({
      x: center.x,
      y: center.y,
      radiusStart: 10,
      radiusEnd: this.reducedMotion ? 48 : 96,
      lineWidthStart: 5.2,
      lineWidthEnd: 0.4,
      color: GOLD_WHITE,
      glowColor: GOLD_PRIMARY,
      alpha: 0.98,
      age: 0,
      life: this.reducedMotion ? 0.3 : 0.5,
      delay: 0,
      shape: 'starburst',
      rotation: 0,
      vRot: this.reducedMotion ? 0 : 1.7,
      additive: true,
    });

    this.pushRing({
      x: center.x,
      y: center.y,
      radiusStart: 12,
      radiusEnd: this.reducedMotion ? 36 : 70,
      lineWidthStart: 3.4,
      lineWidthEnd: 0.3,
      color: GOLD_BRIGHT,
      glowColor: '#ffb338',
      alpha: 0.92,
      age: 0,
      life: this.reducedMotion ? 0.26 : 0.44,
      delay: 0.04,
      shape: 'circle',
      rotation: 0,
      vRot: 0,
      additive: true,
    });

    if (!this.reducedMotion) {
      // Soft golden-cream cartoon puff clouds
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI * 2 * i) / 6 + randRange(-0.2, 0.2);
        const speed = randRange(44, 104);
        this.pushParticle({
          x: center.x,
          y: center.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 12,
          ax: 0,
          ay: -14,
          drag: 0.9,
          size: randRange(9, 13.5),
          sizeEnd: randRange(15, 21),
          rotation: 0,
          vRot: 0,
          color: '#fff1b8',
          secondaryColor: '#ffffff',
          alpha: 0.7,
          age: 0,
          life: randRange(0.34, 0.52),
          delay: 0,
          shape: 'dot',
          additive: false,
          twinkleFreq: 0,
          twinklePhase: 0,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
        });
      }

      for (let i = 0; i < 24; i++) {
        const angle = (Math.PI * 2 * i) / 24 + randRange(-0.14, 0.14);
        const speed = randRange(85, 240);
        const isStar = i % 2 === 0;
        this.pushParticle({
          x: center.x,
          y: center.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - randRange(12, 38),
          ax: 0,
          ay: 55,
          drag: 0.92,
          size: isStar ? randRange(4.4, 8.0) : randRange(2.6, 4.8),
          sizeEnd: 0.25,
          rotation: angle,
          vRot: isStar ? randRange(-5, 5) : 0,
          color: i % 3 === 0 ? GOLD_WHITE : GOLD_BRIGHT,
          secondaryColor: GOLD_WHITE,
          alpha: 1,
          age: 0,
          life: randRange(0.38, 0.66),
          delay: 0,
          shape: isStar ? 'star' : 'spark',
          additive: true,
          twinkleFreq: 16,
          twinklePhase: i,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
        });
      }
    }

    this.emitFloatingText({
      pos: { x: center.x, y: center.y - 8 },
      text: '2×',
      color: GOLD_BRIGHT,
      scale: 1.32,
    });
  }

  public emitSpecialBlast(
    center: Point2D,
    type: SpecialTileType,
    boardRect?: Rect2D,
  ): void {
    if (type === 'cute_bomb') {
      this.emitCuteBombBlast(center, [], boardRect);
      return;
    }

    const cellSpan = boardRect ? boardRect.width / 8 : 42;
    const swellLife =
      type === 'multiplier2x'
        ? this.reducedMotion
          ? 0.04
          : 0.25
        : this.reducedMotion
          ? 0.04
          : 0.28;

    const pop: CuteBombPop = {
      kind: type,
      x: center.x,
      y: center.y,
      baseSize: cellSpan,
      age: 0,
      swellLife,
      blastCellCenters: [],
      boardRect,
    };

    if (this.reducedMotion) {
      if (type === 'prism') {
        this.triggerPrismDetonation(pop);
      } else if (type === 'multiplier2x') {
        this.triggerMultiplierDetonation(pop);
      } else {
        this.triggerArrowLaserDetonation(pop);
      }
    } else {
      this.cuteBombPops.push(pop);
    }

    this.ensureLoopRunning();
  }

  public emitMilestoneBurst(origin?: Point2D): void {
    const fallbackW =
      this.viewportWidth > 0
        ? this.viewportWidth
        : typeof window !== 'undefined'
          ? window.innerWidth
          : 640;
    const fallbackH =
      this.viewportHeight > 0
        ? this.viewportHeight
        : typeof window !== 'undefined'
          ? window.innerHeight
          : 740;
    const cx = origin?.x ?? fallbackW * 0.5;
    const cy = origin?.y ?? fallbackH * 0.44;

    if (this.reducedMotion) {
      this.pushRing({
        x: cx,
        y: cy,
        radiusStart: 18,
        radiusEnd: 92,
        lineWidthStart: 3.4,
        lineWidthEnd: 0.5,
        color: GOLD_BRIGHT,
        glowColor: GOLD_PRIMARY,
        alpha: 0.78,
        age: 0,
        life: 0.48,
        delay: 0,
        shape: 'starburst',
        rotation: 0,
        vRot: 0,
        additive: true,
      });

      for (let i = 0; i < 10; i++) {
        const angle = (Math.PI * 2 * i) / 10;
        const r = randRange(32, 86);
        this.pushParticle({
          x: cx + Math.cos(angle) * r,
          y: cy + Math.sin(angle) * r,
          vx: 0,
          vy: 0,
          ax: 0,
          ay: 0,
          drag: 1,
          size: randRange(5, 8.5),
          sizeEnd: 2.5,
          rotation: 0,
          vRot: 0,
          color: i % 3 === 0 ? PRISM_CYAN : GOLD_BRIGHT,
          secondaryColor: GOLD_WHITE,
          alpha: 0.9,
          age: 0,
          life: randRange(0.6, 0.95),
          delay: i * 0.03,
          shape: 'star',
          additive: true,
          twinkleFreq: 5,
          twinklePhase: i,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
        });
      }

      this.ensureLoopRunning();
      return;
    }

    // Sovereign Crown Rank-Up / Quest Claim / Chapter Chest triple halo
    this.pushRing({
      x: cx,
      y: cy,
      radiusStart: 12,
      radiusEnd: 156,
      lineWidthStart: 5.5,
      lineWidthEnd: 0.4,
      color: GOLD_WHITE,
      glowColor: GOLD_PRIMARY,
      alpha: 1,
      age: 0,
      life: 0.62,
      delay: 0,
      shape: 'starburst',
      rotation: 0,
      vRot: 1.2,
      additive: true,
    });

    this.pushRing({
      x: cx,
      y: cy,
      radiusStart: 18,
      radiusEnd: 122,
      lineWidthStart: 3.6,
      lineWidthEnd: 0.4,
      color: PRISM_CYAN,
      glowColor: GOLD_BRIGHT,
      alpha: 0.88,
      age: 0,
      life: 0.54,
      delay: 0.06,
      shape: 'diamond',
      rotation: Math.PI / 4,
      vRot: -1.3,
      additive: true,
    });

    this.pushRing({
      x: cx,
      y: cy,
      radiusStart: 24,
      radiusEnd: 184,
      lineWidthStart: 2.6,
      lineWidthEnd: 0.3,
      color: GOLD_BRIGHT,
      glowColor: GOLD_PRIMARY,
      alpha: 0.72,
      age: 0,
      life: 0.68,
      delay: 0.14,
      shape: 'circle',
      rotation: 0,
      vRot: 0,
      additive: true,
    });

    const jewelColors = [
      GEM_COLOR_PALETTE.gold.facetMid,
      GEM_COLOR_PALETTE.diamond.facetMid,
      GEM_COLOR_PALETTE.emerald.facetLight,
      GEM_COLOR_PALETTE.ruby.facetLight,
      '#d4a6ff',
    ];

    // Radiant golden 4-point crown sparkles
    for (let i = 0; i < 28; i++) {
      const angle = (Math.PI * 2 * i) / 28 + randRange(-0.12, 0.12);
      const speed = randRange(80, 310);
      this.pushParticle({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - randRange(25, 85),
        ax: 0,
        ay: 65,
        drag: 0.945,
        size: randRange(4.8, 9.6),
        sizeEnd: 0.5,
        rotation: randRange(0, Math.PI),
        vRot: randRange(-4, 4),
        color: i % 4 === 0 ? PRISM_CYAN : i % 2 === 0 ? GOLD_BRIGHT : GOLD_WHITE,
        secondaryColor: GOLD_WHITE,
        alpha: 1,
        age: 0,
        life: randRange(0.75, 1.38),
        delay: randRange(0, 0.1),
        shape: 'star',
        additive: true,
        twinkleFreq: randRange(12, 20),
        twinklePhase: i,
        swayAmp: 0,
        swayFreq: 0,
        flipSpeed: 0,
        flipPhase: 0,
      });
    }

    // Faceted royal jewel shards
    for (let i = 0; i < 22; i++) {
      const angle = randRange(0, Math.PI * 2);
      const speed = randRange(120, 340);
      this.pushParticle({
        x: cx + randRange(-10, 10),
        y: cy + randRange(-10, 10),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - randRange(40, 110),
        ax: 0,
        ay: randRange(190, 260),
        drag: 0.965,
        size: randRange(5.5, 9.2),
        sizeEnd: 2.2,
        rotation: randRange(0, Math.PI * 2),
        vRot: randRange(-9, 9),
        color: jewelColors[i % jewelColors.length],
        secondaryColor: '#ffffff',
        alpha: 0.98,
        age: 0,
        life: randRange(1.0, 1.75),
        delay: randRange(0, 0.08),
        shape: 'diamond',
        additive: false,
        twinkleFreq: 0,
        twinklePhase: 0,
        swayAmp: randRange(8, 22),
        swayFreq: randRange(2.5, 4.5),
        flipSpeed: randRange(6, 12),
        flipPhase: i,
      });
    }

    // Metallic gold-leaf celebration ribbons
    for (let i = 0; i < 18; i++) {
      const angle = randRange(-Math.PI * 0.92, -Math.PI * 0.08);
      const speed = randRange(150, 360);
      this.pushParticle({
        x: cx + randRange(-12, 12),
        y: cy + randRange(-8, 8),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - randRange(20, 75),
        ax: 0,
        ay: randRange(160, 225),
        drag: 0.972,
        size: randRange(6.2, 10.6),
        sizeEnd: 4.2,
        rotation: randRange(0, Math.PI * 2),
        vRot: randRange(-6, 6),
        color: i % 2 === 0 ? GOLD_PRIMARY : GOLD_BRIGHT,
        secondaryColor: GOLD_WHITE,
        alpha: 0.98,
        age: 0,
        life: randRange(1.25, 2.05),
        delay: randRange(0.02, 0.12),
        shape: 'ribbon',
        additive: false,
        twinkleFreq: 0,
        twinklePhase: 0,
        swayAmp: randRange(20, 46),
        swayFreq: randRange(3.2, 5.8),
        flipSpeed: randRange(5, 10),
        flipPhase: i,
      });
    }

    this.ensureLoopRunning();
  }

  public emitRankUpBurst(origin?: Point2D): void {
    this.emitMilestoneBurst(origin);
  }

  public emitPlacementRipple(points: Point2D[], colorHex: string): void {
    if (points.length === 0) return;

    const tint = colorHex || GOLD_PRIMARY;

    if (this.reducedMotion) {
      for (const pt of points) {
        this.pushRing({
          x: pt.x,
          y: pt.y,
          radiusStart: 16,
          radiusEnd: 20,
          lineWidthStart: 2,
          lineWidthEnd: 0.6,
          color: GOLD_BRIGHT,
          glowColor: tint,
          alpha: 0.45,
          age: 0,
          life: 0.22,
          delay: 0,
          shape: 'square',
          rotation: 0,
          vRot: 0,
          additive: true,
        });
      }
      this.ensureLoopRunning();
      return;
    }

    let sumX = 0;
    let sumY = 0;

    for (let i = 0; i < points.length; i++) {
      const pt = points[i];
      sumX += pt.x;
      sumY += pt.y;

      // Crisp crystal square ripple per placed cell
      this.pushRing({
        x: pt.x,
        y: pt.y,
        radiusStart: 12,
        radiusEnd: 34,
        lineWidthStart: 2.6,
        lineWidthEnd: 0.4,
        color: GOLD_BRIGHT,
        glowColor: tint,
        alpha: 0.78,
        age: 0,
        life: 0.34,
        delay: i * 0.014,
        shape: 'square',
        rotation: 0,
        vRot: 0,
        additive: true,
      });

      // Soft golden dust & crystal micro-sparkles radiating from cell edges
      const moteCount = points.length > 5 ? 4 : 6;
      for (let j = 0; j < moteCount; j++) {
        const angle = (Math.PI * 2 * j) / moteCount + randRange(-0.35, 0.35);
        const speed = randRange(32, 86);
        const isGoldSpark = j % 2 === 0;
        this.pushParticle({
          x: pt.x + Math.cos(angle) * randRange(6, 14),
          y: pt.y + Math.sin(angle) * randRange(6, 14),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - randRange(8, 24),
          ax: 0,
          ay: -18,
          drag: 0.91,
          size: isGoldSpark ? randRange(2.4, 4.4) : randRange(1.8, 3.4),
          sizeEnd: 0.2,
          rotation: randRange(0, Math.PI),
          vRot: randRange(-3, 3),
          color: isGoldSpark ? GOLD_BRIGHT : tint,
          secondaryColor: GOLD_WHITE,
          alpha: isGoldSpark ? 0.92 : 0.75,
          age: 0,
          life: randRange(0.32, 0.54),
          delay: i * 0.012,
          shape: isGoldSpark ? 'star' : 'dot',
          additive: true,
          twinkleFreq: randRange(10, 18),
          twinklePhase: randRange(0, Math.PI * 2),
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
        });
      }
    }

    // Subtle golden centroid shimmer for multi-cell pieces
    if (points.length >= 2) {
      const cx = sumX / points.length;
      const cy = sumY / points.length;
      this.pushRing({
        x: cx,
        y: cy,
        radiusStart: 18,
        radiusEnd: 54 + Math.min(points.length * 4, 24),
        lineWidthStart: 1.8,
        lineWidthEnd: 0.2,
        color: GOLD_PRIMARY,
        glowColor: GOLD_BRIGHT,
        alpha: 0.42,
        age: 0,
        life: 0.38,
        delay: 0.02,
        shape: 'circle',
        rotation: 0,
        vRot: 0,
        additive: true,
      });
    }

    this.ensureLoopRunning();
  }

  public emitLineClearBeam(
    start: Point2D,
    end: Point2D,
    orientation: 'row' | 'col',
    intensity = 1,
    ribbonColors?: readonly string[],
  ): void {
    const safeIntensity = clamp(intensity, 0.6, 3);
    const rainbowPalette = [
      '#ffd13b',
      '#ff5c77',
      '#3ee387',
      '#3ef0f5',
      '#c76eff',
      '#ff8c2b',
    ];
    const activeColors =
      ribbonColors && ribbonColors.length > 0 ? ribbonColors : rainbowPalette;

    this.pushBeam({
      start: { x: start.x, y: start.y },
      end: { x: end.x, y: end.y },
      orientation,
      intensity: safeIntensity,
      age: 0,
      life: this.reducedMotion ? 0.24 : 0.5 + Math.min(safeIntensity - 1, 1.5) * 0.08,
      sparkleAccum: 0,
    });

    if (!this.reducedMotion) {
      // Burst luminous end-caps, prismatic sparks & joyful multi-color confetti along the line
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const steps = Math.min(20, Math.round(10 + safeIntensity * 4));
      const isMultiRainbow = safeIntensity >= 1.25;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = start.x + dx * t;
        const py = start.y + dy * t;
        const perpX = orientation === 'row' ? 0 : randRange(-1, 1);
        const perpY = orientation === 'row' ? randRange(-1, 1) : 0;
        const burstSpeed = randRange(36, 118) * (0.85 + safeIntensity * 0.2);

        const colorChoice =
          safeIntensity >= 1.65 && i % 2 === 1
            ? rainbowPalette[i % rainbowPalette.length]
            : activeColors[i % activeColors.length] ??
              rainbowPalette[i % rainbowPalette.length];

        this.pushParticle({
          x: px + randRange(-4, 4),
          y: py + randRange(-4, 4),
          vx: perpX * burstSpeed + (orientation === 'row' ? randRange(-24, 24) : 0),
          vy: perpY * burstSpeed + (orientation === 'col' ? randRange(-24, 24) : 0),
          ax: 0,
          ay: 14,
          drag: 0.93,
          size: randRange(3.2, 6.2) * (0.85 + safeIntensity * 0.15),
          sizeEnd: 0.2,
          rotation: randRange(0, Math.PI),
          vRot: randRange(-4, 4),
          color: colorChoice,
          secondaryColor: GOLD_WHITE,
          alpha: 0.95,
          age: 0,
          life: randRange(0.35, 0.62),
          delay: t * 0.14,
          shape: i % 2 === 0 ? 'star' : 'spark',
          additive: true,
          twinkleFreq: randRange(12, 22),
          twinklePhase: randRange(0, Math.PI * 2),
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
        });

        // Multi-hue celebratory confetti ribbons on line & combo clears (Proposal #5)
        if (isMultiRainbow && i % 2 === 0) {
          const confettiColor =
            safeIntensity >= 1.65
              ? rainbowPalette[(i * 3) % rainbowPalette.length]
              : activeColors[(i * 3) % activeColors.length] ??
                rainbowPalette[i % rainbowPalette.length];
          this.pushParticle({
            x: px + randRange(-6, 6),
            y: py + randRange(-6, 6),
            vx: randRange(-58, 58),
            vy: randRange(-128, -42),
            ax: 0,
            ay: 245,
            drag: 0.96,
            size: randRange(4.8, 7.6),
            sizeEnd: 2.2,
            rotation: randRange(0, Math.PI * 2),
            vRot: randRange(-8, 8),
            color: confettiColor,
            secondaryColor: '#ffffff',
            alpha: 0.96,
            age: 0,
            life: randRange(0.55, 0.92),
            delay: t * 0.1,
            shape: 'ribbon',
            additive: false,
            twinkleFreq: 0,
            twinklePhase: 0,
            swayAmp: randRange(14, 28),
            swayFreq: randRange(5, 9),
            flipSpeed: randRange(7, 13),
            flipPhase: randRange(0, Math.PI * 2),
          });
        }
      }
    }

    this.ensureLoopRunning();
  }

  /**
   * Feature #1 — Translucent sugar-glass / morning-dew shell shatter + fruit awakening gleam!
   */
  public emitDewShellCrack(
    center: Point2D,
    gem?: GemType | null,
    delaySec = 0,
  ): void {
    const safeDelay = Math.max(0, Math.min(0.28, delaySec));
    const gemPalette = gem ? GEM_COLOR_PALETTE[gem] : null;
    const accentHex = gemPalette?.facetLight ?? '#b8f5ff';

    this.pushRing({
      x: center.x,
      y: center.y,
      radiusStart: 10,
      radiusEnd: this.reducedMotion ? 26 : 42,
      lineWidthStart: 3.4,
      lineWidthEnd: 0.3,
      color: '#ffffff',
      glowColor: '#9ceeff',
      alpha: 0.92,
      age: 0,
      life: this.reducedMotion ? 0.22 : 0.34,
      delay: safeDelay,
      shape: 'circle',
      rotation: 0,
      vRot: 0,
      additive: true,
    });

    if (!this.reducedMotion) {
      const shardPalette = ['#ffffff', '#c7f6ff', '#ffdff5', accentHex];
      for (let i = 0; i < 10; i += 1) {
        const ang = (Math.PI * 2 * i) / 10 + randRange(-0.24, 0.24);
        const speed = randRange(58, 148);
        this.pushParticle({
          x: center.x + Math.cos(ang) * randRange(2, 8),
          y: center.y + Math.sin(ang) * randRange(2, 8),
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - 22,
          ax: 0,
          ay: 210,
          drag: 0.93,
          size: i % 2 === 0 ? randRange(4.8, 7.6) : randRange(3.2, 5.4),
          sizeEnd: 0.5,
          rotation: randRange(0, Math.PI * 2),
          vRot: randRange(-10, 10),
          color: shardPalette[i % shardPalette.length],
          secondaryColor: '#ffffff',
          alpha: 0.96,
          age: 0,
          life: randRange(0.36, 0.58),
          delay: safeDelay,
          shape: i % 3 === 0 ? 'star' : i % 2 === 0 ? 'diamond' : 'dot',
          additive: true,
          twinkleFreq: randRange(12, 20),
          twinklePhase: i,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: randRange(7, 13),
          flipPhase: randRange(0, Math.PI * 2),
        });
      }
    }

    this.ensureLoopRunning();
  }

  public emitCellShatter(
    center: Point2D,
    color: BlockColor,
    isGem = false,
    delaySec = 0,
  ): void {
    const palette = BLOCK_COLOR_PALETTE[color] ?? BLOCK_COLOR_PALETTE.amber;
    const safeDelay = Math.max(0, Math.min(0.32, delaySec));

    if (this.reducedMotion) {
      this.pushRing({
        x: center.x,
        y: center.y,
        radiusStart: 10,
        radiusEnd: isGem ? 26 : 20,
        lineWidthStart: 2.2,
        lineWidthEnd: 0.4,
        color: isGem ? GOLD_BRIGHT : palette.light,
        glowColor: palette.glow,
        alpha: 0.6,
        age: 0,
        life: 0.22,
        delay: 0,
        shape: 'diamond',
        rotation: 0,
        vRot: 0,
        additive: true,
      });
      this.ensureLoopRunning();
      return;
    }

    // Crisp Block Blast impact flash square right on the cell as the domino wave arrives
    this.pushRing({
      x: center.x,
      y: center.y,
      radiusStart: 14,
      radiusEnd: isGem ? 32 : 24,
      lineWidthStart: isGem ? 4.2 : 3.2,
      lineWidthEnd: 0.4,
      color: '#ffffff',
      glowColor: isGem ? GOLD_BRIGHT : palette.light,
      alpha: 0.92,
      age: 0,
      life: 0.19,
      delay: safeDelay,
      shape: 'square',
      rotation: 0,
      vRot: 0,
      additive: true,
    });

    // Crisp crystalline burst ring
    this.pushRing({
      x: center.x,
      y: center.y,
      radiusStart: 6,
      radiusEnd: isGem ? 44 : 32,
      lineWidthStart: isGem ? 3.2 : 2.4,
      lineWidthEnd: 0.3,
      color: isGem ? GOLD_WHITE : palette.light,
      glowColor: isGem ? GOLD_PRIMARY : palette.glow,
      alpha: isGem ? 0.95 : 0.82,
      age: 0,
      life: isGem ? 0.34 : 0.26,
      delay: safeDelay,
      shape: isGem ? 'starburst' : 'diamond',
      rotation: randRange(0, Math.PI / 4),
      vRot: isGem ? 1.8 : 0.6,
      additive: true,
    });

    // Block Blast signature 3D beveled mini-cube shatter fragments tumbling outward!
    const cubeCount = isGem ? 6 : 5;
    for (let i = 0; i < cubeCount; i++) {
      const baseAngle = (Math.PI * 2 * i) / cubeCount + randRange(-0.35, 0.35);
      const speed = randRange(95, isGem ? 235 : 195);
      const useLightFacet = i % 3 === 0;

      this.pushParticle({
        x: center.x + randRange(-6, 6),
        y: center.y + randRange(-6, 6),
        vx: Math.cos(baseAngle) * speed,
        vy: Math.sin(baseAngle) * speed - randRange(45, 105),
        ax: 0,
        ay: 420,
        drag: 0.95,
        size: randRange(5.4, isGem ? 8.6 : 7.6),
        sizeEnd: 1.6,
        rotation: randRange(0, Math.PI * 2),
        vRot: randRange(-12, 12),
        color: useLightFacet ? palette.light : palette.primary,
        secondaryColor: palette.dark,
        alpha: 0.98,
        age: 0,
        life: randRange(0.38, 0.62),
        delay: safeDelay,
        shape: 'block',
        additive: false,
        twinkleFreq: 0,
        twinklePhase: 0,
        swayAmp: 0,
        swayFreq: 0,
        flipSpeed: 0,
        flipPhase: 0,
      });
    }

    // Faceted jewel shards (extra brilliance on gems)
    const shardCount = isGem ? 6 : 2;
    for (let i = 0; i < shardCount; i++) {
      const baseAngle = (Math.PI * 2 * i) / shardCount + randRange(-0.28, 0.28);
      const speed = randRange(90, isGem ? 245 : 190);
      const useLightFacet = i % 2 === 0;

      this.pushParticle({
        x: center.x + randRange(-5, 5),
        y: center.y + randRange(-5, 5),
        vx: Math.cos(baseAngle) * speed,
        vy: Math.sin(baseAngle) * speed - randRange(20, 65),
        ax: 0,
        ay: 260,
        drag: 0.94,
        size: randRange(4.0, isGem ? 7.6 : 5.8),
        sizeEnd: 0.8,
        rotation: randRange(0, Math.PI * 2),
        vRot: randRange(-10, 10),
        color: useLightFacet ? palette.light : palette.primary,
        secondaryColor: palette.spark,
        alpha: 0.95,
        age: 0,
        life: randRange(0.4, 0.66),
        delay: safeDelay,
        shape: 'diamond',
        additive: false,
        twinkleFreq: 0,
        twinklePhase: 0,
        swayAmp: 0,
        swayFreq: 0,
        flipSpeed: randRange(6, 13),
        flipPhase: randRange(0, Math.PI * 2),
      });
    }

    // Golden sparks & radiant glints
    const sparkCount = isGem ? 8 : 4;
    for (let i = 0; i < sparkCount; i++) {
      const angle = randRange(0, Math.PI * 2);
      const speed = randRange(75, isGem ? 260 : 185);
      const isStar = i % 2 === 0;
      this.pushParticle({
        x: center.x,
        y: center.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - randRange(12, 48),
        ax: 0,
        ay: 120,
        drag: 0.92,
        size: isStar ? randRange(3.2, isGem ? 6.6 : 5.0) : randRange(2.2, 4.0),
        sizeEnd: 0.2,
        rotation: angle,
        vRot: isStar ? randRange(-5, 5) : 0,
        color: i % 3 === 0 ? palette.glow : GOLD_BRIGHT,
        secondaryColor: GOLD_WHITE,
        alpha: 1,
        age: 0,
        life: randRange(0.32, 0.56),
        delay: safeDelay,
        shape: isStar ? 'star' : 'spark',
        additive: true,
        twinkleFreq: randRange(12, 22),
        twinklePhase: randRange(0, Math.PI * 2),
        swayAmp: 0,
        swayFreq: 0,
        flipSpeed: 0,
        flipPhase: 0,
      });
    }

    this.ensureLoopRunning();
  }

  public emitFlyingGem(params: FlyingGemParams): void {
    const { from, to, gem, onArrive } = params;
    const palette = GEM_COLOR_PALETTE[gem] ?? GEM_COLOR_PALETTE.gold;

    // Fallback when running outside a browser animation frame environment
    if (typeof requestAnimationFrame === 'undefined') {
      this.invokeArrivalCallback(onArrive);
      return;
    }

    if (this.reducedMotion) {
      // Gentle origin shimmer + swift understated arrival pulse without swooping motion
      this.pushRing({
        x: from.x,
        y: from.y,
        radiusStart: 8,
        radiusEnd: 22,
        lineWidthStart: 2,
        lineWidthEnd: 0.5,
        color: palette.facetLight,
        glowColor: palette.glow,
        alpha: 0.7,
        age: 0,
        life: 0.22,
        delay: 0,
        shape: 'circle',
        rotation: 0,
        vRot: 0,
        additive: true,
      });

      this.pushFlyingGem({
        from: { x: from.x, y: from.y },
        control: { x: (from.x + to.x) * 0.5, y: (from.y + to.y) * 0.5 },
        to: { x: to.x, y: to.y },
        gem,
        age: 0,
        swellLife: 0,
        popBurstDone: true,
        life: 0.22,
        spin: 0,
        trail: [],
        sparkleAccum: 0,
        onArrive,
        reducedMotionMode: true,
      });

      this.ensureLoopRunning();
      return;
    }

    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy);

    // Compute graceful curved Bezier control point fanning outward in an airy upward arc
    const midX = (from.x + to.x) * 0.5;
    const midY = (from.y + to.y) * 0.5;
    const invDist = dist > 1 ? 1 / dist : 0;
    const perpX = -dy * invDist;
    const perpY = dx * invDist;

    this.flightCurveToggle *= -1;
    const curveSign =
      Math.abs(dx) > 40 ? (dx > 0 ? -1 : 1) : this.flightCurveToggle;
    const arcStrength = clamp(dist * 0.28, 48, 150) * randRange(0.85, 1.2);

    const control: Point2D = {
      x: midX + perpX * arcStrength * curveSign + randRange(-18, 18),
      y: midY + perpY * arcStrength * curveSign - clamp(dist * 0.14, 24, 90),
    };

    // Prime cached living fruit sprite for 120 FPS canvas rendering
    this.getFruitPopSprite(gem);

    // Fruit-matched luminous splash ring + juicy color droplets at harvest origin (Proposal #5)
    this.pushRing({
      x: from.x,
      y: from.y,
      radiusStart: 8,
      radiusEnd: 34,
      lineWidthStart: 3.4,
      lineWidthEnd: 0.4,
      color: palette.facetLight,
      glowColor: palette.glow,
      alpha: 0.88,
      age: 0,
      life: 0.34,
      delay: 0,
      shape: 'circle',
      rotation: 0,
      vRot: 0,
      additive: true,
    });
    for (let d = 0; d < 5; d += 1) {
      const ang = (Math.PI * 2 * d) / 5 + randRange(-0.28, 0.28);
      const spd = randRange(46, 98);
      this.pushParticle({
        x: from.x,
        y: from.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 16,
        ax: 0,
        ay: 165,
        drag: 0.92,
        size: randRange(3.6, 5.8),
        sizeEnd: 0.6,
        rotation: ang,
        vRot: randRange(-4, 4),
        color: d % 2 === 0 ? palette.facetMid : palette.facetLight,
        secondaryColor: palette.core,
        alpha: 0.92,
        age: 0,
        life: randRange(0.32, 0.52),
        delay: 0,
        shape: d % 2 === 0 ? 'dot' : 'spark',
        additive: true,
        twinkleFreq: 14,
        twinklePhase: d,
        swayAmp: 0,
        swayFreq: 0,
        flipSpeed: 0,
        flipPhase: 0,
      });
    }

    const swellLife = 0.19;
    const duration = swellLife + clamp(0.48 + dist / 1800, 0.48, 0.72);

    this.pushFlyingGem({
      from: { x: from.x, y: from.y },
      control,
      to: { x: to.x, y: to.y },
      gem,
      age: 0,
      swellLife,
      popBurstDone: false,
      life: duration,
      spin: randRange(0, Math.PI * 2),
      trail: [{ x: from.x, y: from.y }],
      sparkleAccum: 0,
      onArrive,
      reducedMotionMode: false,
    });

    this.ensureLoopRunning();
  }

  public emitFlyingColorTile(params: FlyingColorTileParams): void {
    const { from, to, color, onArrive } = params;
    const palette = BLOCK_COLOR_PALETTE[color] ?? BLOCK_COLOR_PALETTE.amber;

    // Fallback when running outside a browser animation frame environment
    if (typeof requestAnimationFrame === 'undefined') {
      this.invokeArrivalCallback(onArrive);
      return;
    }

    if (this.reducedMotion) {
      // Understated origin square highlight + calm destination glow without swooping motion
      this.pushRing({
        x: from.x,
        y: from.y,
        radiusStart: 8,
        radiusEnd: 20,
        lineWidthStart: 2,
        lineWidthEnd: 0.4,
        color: palette.light,
        glowColor: palette.glow,
        alpha: 0.68,
        age: 0,
        life: 0.22,
        delay: 0,
        shape: 'square',
        rotation: 0,
        vRot: 0,
        additive: true,
      });

      this.pushFlyingColorTile({
        from: { x: from.x, y: from.y },
        control: { x: (from.x + to.x) * 0.5, y: (from.y + to.y) * 0.5 },
        to: { x: to.x, y: to.y },
        color,
        age: 0,
        life: 0.22,
        rotation: 0,
        vRot: 0,
        trail: [],
        sparkleAccum: 0,
        onArrive,
        reducedMotionMode: true,
      });

      this.ensureLoopRunning();
      return;
    }

    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy);

    // Graceful outward-fanning quadratic Bezier arc so full-row clears stream in a sleek ribbon
    const midX = (from.x + to.x) * 0.5;
    const midY = (from.y + to.y) * 0.5;
    const invDist = dist > 1 ? 1 / dist : 0;
    const perpX = -dy * invDist;
    const perpY = dx * invDist;

    this.flightCurveToggle *= -1;
    const curveSign =
      Math.abs(dx) > 36 ? (dx > 0 ? -1 : 1) : this.flightCurveToggle;
    const arcStrength = clamp(dist * 0.26, 42, 138) * randRange(0.82, 1.18);

    const control: Point2D = {
      x: midX + perpX * arcStrength * curveSign + randRange(-20, 20),
      y: midY + perpY * arcStrength * curveSign - clamp(dist * 0.14, 22, 86),
    };

    const duration = clamp(0.48 + dist / 1800, 0.5, 0.78) * randRange(0.94, 1.08);

    // Crisp colored launch square pulse at origin cell
    this.pushRing({
      x: from.x,
      y: from.y,
      radiusStart: 7,
      radiusEnd: 24,
      lineWidthStart: 2.2,
      lineWidthEnd: 0.35,
      color: palette.light,
      glowColor: palette.glow,
      alpha: 0.85,
      age: 0,
      life: 0.24,
      delay: 0,
      shape: 'square',
      rotation: 0,
      vRot: 0,
      additive: true,
    });

    this.pushFlyingColorTile({
      from: { x: from.x, y: from.y },
      control,
      to: { x: to.x, y: to.y },
      color,
      age: 0,
      life: duration,
      rotation: randRange(-0.4, 0.4),
      vRot: (this.flightCurveToggle > 0 ? 1 : -1) * randRange(6.5, 10.5),
      trail: [{ x: from.x, y: from.y }],
      sparkleAccum: 0,
      onArrive,
      reducedMotionMode: false,
    });

    this.ensureLoopRunning();
  }

  public emitVictoryCelebration(origin?: Point2D): void {
    const fallbackW =
      this.viewportWidth > 0
        ? this.viewportWidth
        : typeof window !== 'undefined'
          ? window.innerWidth
          : 640;
    const fallbackH =
      this.viewportHeight > 0
        ? this.viewportHeight
        : typeof window !== 'undefined'
          ? window.innerHeight
          : 740;
    const cx = origin?.x ?? fallbackW * 0.5;
    const cy = origin?.y ?? fallbackH * 0.38;

    if (this.reducedMotion) {
      this.pushRing({
        x: cx,
        y: cy,
        radiusStart: 24,
        radiusEnd: 110,
        lineWidthStart: 3,
        lineWidthEnd: 0.5,
        color: GOLD_BRIGHT,
        glowColor: GOLD_PRIMARY,
        alpha: 0.65,
        age: 0,
        life: 0.55,
        delay: 0,
        shape: 'circle',
        rotation: 0,
        vRot: 0,
        additive: true,
      });

      for (let i = 0; i < 12; i++) {
        const angle = (Math.PI * 2 * i) / 12;
        const radius = randRange(35, 110);
        this.pushParticle({
          x: cx + Math.cos(angle) * radius,
          y: cy + Math.sin(angle) * radius,
          vx: 0,
          vy: 0,
          ax: 0,
          ay: 0,
          drag: 1,
          size: randRange(5, 9),
          sizeEnd: 3,
          rotation: 0,
          vRot: 0,
          color: i % 3 === 0 ? PRISM_CYAN : GOLD_BRIGHT,
          secondaryColor: GOLD_WHITE,
          alpha: 0.85,
          age: 0,
          life: randRange(0.7, 1.1),
          delay: i * 0.04,
          shape: 'star',
          additive: true,
          twinkleFreq: 4,
          twinklePhase: i,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
        });
      }

      this.ensureLoopRunning();
      return;
    }

    const gemPaletteColors = [
      GEM_COLOR_PALETTE.diamond.facetMid,
      GEM_COLOR_PALETTE.gold.facetMid,
      GEM_COLOR_PALETTE.ruby.facetLight,
      GEM_COLOR_PALETTE.emerald.facetLight,
      GEM_COLOR_PALETTE.sapphire.facetLight,
    ];
    const goldLeafColors = [GOLD_PRIMARY, GOLD_BRIGHT, '#e8b343', '#fff0ba', '#d49a2a'];

    const waveOrigins: Array<{ x: number; y: number; delay: number; scale: number }> = [
      { x: cx, y: cy, delay: 0, scale: 1 },
      { x: cx - Math.min(130, fallbackW * 0.22), y: cy + 28, delay: 0.16, scale: 0.78 },
      { x: cx + Math.min(130, fallbackW * 0.22), y: cy + 28, delay: 0.3, scale: 0.78 },
    ];

    for (const wave of waveOrigins) {
      // Celebratory golden halo wave
      this.pushRing({
        x: wave.x,
        y: wave.y,
        radiusStart: 14,
        radiusEnd: 145 * wave.scale,
        lineWidthStart: 4 * wave.scale,
        lineWidthEnd: 0.4,
        color: GOLD_WHITE,
        glowColor: GOLD_PRIMARY,
        alpha: 0.9,
        age: 0,
        life: 0.62,
        delay: wave.delay,
        shape: 'starburst',
        rotation: randRange(0, Math.PI / 4),
        vRot: 0.9,
        additive: true,
      });

      // Gold-leaf fluttering ribbons
      const ribbonCount = Math.round(22 * wave.scale);
      for (let i = 0; i < ribbonCount; i++) {
        const angle = randRange(-Math.PI * 0.88, -Math.PI * 0.12);
        const speed = randRange(180, 440) * wave.scale;
        const primary = goldLeafColors[i % goldLeafColors.length];
        this.pushParticle({
          x: wave.x + randRange(-14, 14),
          y: wave.y + randRange(-10, 10),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - randRange(30, 90),
          ax: 0,
          ay: randRange(165, 240),
          drag: 0.975,
          size: randRange(6.5, 11.5),
          sizeEnd: 4.5,
          rotation: randRange(0, Math.PI * 2),
          vRot: randRange(-6, 6),
          color: primary,
          secondaryColor: GOLD_WHITE,
          alpha: 0.98,
          age: 0,
          life: randRange(1.5, 2.5),
          delay: wave.delay + randRange(0, 0.08),
          shape: 'ribbon',
          additive: false,
          twinkleFreq: 0,
          twinklePhase: 0,
          swayAmp: randRange(22, 52),
          swayFreq: randRange(3.2, 6.2),
          flipSpeed: randRange(5, 11),
          flipPhase: randRange(0, Math.PI * 2),
        });
      }

      // Jewel diamond confetti
      const jewelCount = Math.round(16 * wave.scale);
      for (let i = 0; i < jewelCount; i++) {
        const angle = randRange(-Math.PI * 0.95, -Math.PI * 0.05);
        const speed = randRange(150, 390) * wave.scale;
        const gemCol = gemPaletteColors[i % gemPaletteColors.length];
        this.pushParticle({
          x: wave.x + randRange(-12, 12),
          y: wave.y + randRange(-12, 12),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - randRange(20, 80),
          ax: 0,
          ay: randRange(190, 270),
          drag: 0.97,
          size: randRange(5.5, 9.5),
          sizeEnd: 2.5,
          rotation: randRange(0, Math.PI * 2),
          vRot: randRange(-8, 8),
          color: gemCol,
          secondaryColor: '#ffffff',
          alpha: 0.96,
          age: 0,
          life: randRange(1.3, 2.2),
          delay: wave.delay + randRange(0, 0.1),
          shape: 'diamond',
          additive: false,
          twinkleFreq: 0,
          twinklePhase: 0,
          swayAmp: randRange(10, 26),
          swayFreq: randRange(2.5, 5),
          flipSpeed: randRange(6, 12),
          flipPhase: randRange(0, Math.PI * 2),
        });
      }

      // Shimmering diamond starbursts
      const starCount = Math.round(14 * wave.scale);
      for (let i = 0; i < starCount; i++) {
        const angle = randRange(0, Math.PI * 2);
        const speed = randRange(60, 260) * wave.scale;
        this.pushParticle({
          x: wave.x,
          y: wave.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - randRange(20, 70),
          ax: 0,
          ay: 60,
          drag: 0.95,
          size: randRange(4.5, 9.5),
          sizeEnd: 0.6,
          rotation: randRange(0, Math.PI),
          vRot: randRange(-3, 3),
          color: i % 3 === 0 ? PRISM_CYAN : GOLD_BRIGHT,
          secondaryColor: GOLD_WHITE,
          alpha: 1,
          age: 0,
          life: randRange(0.85, 1.55),
          delay: wave.delay + randRange(0, 0.12),
          shape: 'star',
          additive: true,
          twinkleFreq: randRange(10, 18),
          twinklePhase: randRange(0, Math.PI * 2),
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
        });
      }
    }

    this.ensureLoopRunning();
  }

  public emitBoosterBlast(center: Point2D, type: BoosterType): void {
    if (this.reducedMotion) {
      const ringColor =
        type === 'bomb'
          ? '#ff7a6b'
          : type === 'shuffle' || type === 'undo'
            ? PRISM_CYAN
            : type === 'rotate'
              ? '#6ef5b4'
              : GOLD_BRIGHT;
      this.pushRing({
        x: center.x,
        y: center.y,
        radiusStart: 12,
        radiusEnd: type === 'bomb' ? 76 : 44,
        lineWidthStart: 3,
        lineWidthEnd: 0.5,
        color: ringColor,
        glowColor: GOLD_PRIMARY,
        alpha: 0.72,
        age: 0,
        life: 0.28,
        delay: 0,
        shape: type === 'bomb' ? 'starburst' : 'circle',
        rotation: 0,
        vRot: 0,
        additive: true,
      });
      this.ensureLoopRunning();
      return;
    }

    if (type === 'hammer') {
      // Golden impact shockwave + metallic gold sparks
      this.pushRing({
        x: center.x,
        y: center.y,
        radiusStart: 8,
        radiusEnd: 66,
        lineWidthStart: 4.5,
        lineWidthEnd: 0.4,
        color: GOLD_WHITE,
        glowColor: GOLD_PRIMARY,
        alpha: 0.96,
        age: 0,
        life: 0.36,
        delay: 0,
        shape: 'circle',
        rotation: 0,
        vRot: 0,
        additive: true,
      });

      this.pushRing({
        x: center.x,
        y: center.y,
        radiusStart: 6,
        radiusEnd: 46,
        lineWidthStart: 2.8,
        lineWidthEnd: 0.4,
        color: GOLD_BRIGHT,
        glowColor: '#ffaa3b',
        alpha: 0.85,
        age: 0,
        life: 0.3,
        delay: 0.04,
        shape: 'diamond',
        rotation: Math.PI / 4,
        vRot: 1.4,
        additive: true,
      });

      for (let i = 0; i < 20; i++) {
        const angle = (Math.PI * 2 * i) / 20 + randRange(-0.18, 0.18);
        const speed = randRange(120, 290);
        const isStar = i % 3 === 0;
        this.pushParticle({
          x: center.x,
          y: center.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - randRange(10, 40),
          ax: 0,
          ay: 230,
          drag: 0.92,
          size: isStar ? randRange(4.5, 7.5) : randRange(2.8, 5.2),
          sizeEnd: 0.3,
          rotation: angle,
          vRot: isStar ? randRange(-6, 6) : 0,
          color: i % 4 === 0 ? GOLD_WHITE : GOLD_PRIMARY,
          secondaryColor: GOLD_BRIGHT,
          alpha: 1,
          age: 0,
          life: randRange(0.36, 0.62),
          delay: 0,
          shape: isStar ? 'star' : 'spark',
          additive: true,
          twinkleFreq: 14,
          twinklePhase: i,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
        });
      }
    } else if (type === 'shuffle') {
      // Radiant orbital swirl sparkles in warm-gold, cyan, and amethyst
      this.pushRing({
        x: center.x,
        y: center.y,
        radiusStart: 16,
        radiusEnd: 92,
        lineWidthStart: 3,
        lineWidthEnd: 0.3,
        color: PRISM_CYAN,
        glowColor: GOLD_PRIMARY,
        alpha: 0.85,
        age: 0,
        life: 0.56,
        delay: 0,
        shape: 'circle',
        rotation: 0,
        vRot: 0,
        additive: true,
      });

      this.pushRing({
        x: center.x,
        y: center.y,
        radiusStart: 86,
        radiusEnd: 18,
        lineWidthStart: 2.2,
        lineWidthEnd: 0.4,
        color: GOLD_BRIGHT,
        glowColor: '#c482ff',
        alpha: 0.72,
        age: 0,
        life: 0.48,
        delay: 0.05,
        shape: 'circle',
        rotation: 0,
        vRot: 0,
        additive: true,
      });

      const swirlColors = [GOLD_BRIGHT, PRISM_CYAN, '#c88cff', GOLD_WHITE];
      for (let i = 0; i < 28; i++) {
        const startAngle = (Math.PI * 2 * i) / 28;
        const startRadius = randRange(12, 34);
        const color = swirlColors[i % swirlColors.length];
        this.pushParticle({
          x: center.x + Math.cos(startAngle) * startRadius,
          y: center.y + Math.sin(startAngle) * startRadius,
          vx: 0,
          vy: 0,
          ax: 0,
          ay: 0,
          drag: 1,
          size: i % 2 === 0 ? randRange(4.2, 7.6) : randRange(2.4, 4.4),
          sizeEnd: 0.3,
          rotation: startAngle,
          vRot: 5,
          color,
          secondaryColor: GOLD_WHITE,
          alpha: 0.96,
          age: 0,
          life: randRange(0.55, 0.86),
          delay: (i % 7) * 0.02,
          shape: i % 2 === 0 ? 'star' : 'dot',
          additive: true,
          twinkleFreq: randRange(12, 20),
          twinklePhase: i,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
          orbitCenter: { x: center.x, y: center.y },
          orbitRadius: startRadius,
          orbitRadiusVel: randRange(88, 175),
          orbitAngle: startAngle,
          orbitAngularVel: randRange(5.2, 8.8),
        });
      }
    } else if (type === 'undo') {
      // Graceful silver-gold rewind pulse & counter-clockwise stardust
      this.pushRing({
        x: center.x,
        y: center.y,
        radiusStart: 78,
        radiusEnd: 16,
        lineWidthStart: 3,
        lineWidthEnd: 0.4,
        color: '#dceeff',
        glowColor: PRISM_CYAN,
        alpha: 0.86,
        age: 0,
        life: 0.42,
        delay: 0,
        shape: 'circle',
        rotation: 0,
        vRot: 0,
        additive: true,
      });

      this.pushRing({
        x: center.x,
        y: center.y,
        radiusStart: 12,
        radiusEnd: 52,
        lineWidthStart: 2.2,
        lineWidthEnd: 0.3,
        color: GOLD_BRIGHT,
        glowColor: GOLD_PRIMARY,
        alpha: 0.72,
        age: 0,
        life: 0.36,
        delay: 0.05,
        shape: 'circle',
        rotation: 0,
        vRot: 0,
        additive: true,
      });

      for (let i = 0; i < 18; i++) {
        const startAngle = (Math.PI * 2 * i) / 18;
        const startRadius = randRange(36, 62);
        this.pushParticle({
          x: center.x + Math.cos(startAngle) * startRadius,
          y: center.y + Math.sin(startAngle) * startRadius,
          vx: 0,
          vy: 0,
          ax: 0,
          ay: 0,
          drag: 1,
          size: i % 2 === 0 ? randRange(3.6, 6) : randRange(2.2, 3.8),
          sizeEnd: 0.25,
          rotation: startAngle,
          vRot: -5,
          color: i % 2 === 0 ? PRISM_CYAN : GOLD_BRIGHT,
          secondaryColor: GOLD_WHITE,
          alpha: 0.92,
          age: 0,
          life: randRange(0.42, 0.64),
          delay: 0,
          shape: i % 2 === 0 ? 'star' : 'dot',
          additive: true,
          twinkleFreq: 14,
          twinklePhase: i,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
          orbitCenter: { x: center.x, y: center.y },
          orbitRadius: startRadius,
          orbitRadiusVel: randRange(-62, -32),
          orbitAngle: startAngle,
          orbitAngularVel: randRange(-7.4, -4.8),
        });
      }
    } else if (type === 'rotate') {
      // Crisp emerald-gold clockwise rotational spark burst
      this.pushRing({
        x: center.x,
        y: center.y,
        radiusStart: 12,
        radiusEnd: 58,
        lineWidthStart: 3.2,
        lineWidthEnd: 0.35,
        color: '#6ef5b4',
        glowColor: GOLD_PRIMARY,
        alpha: 0.9,
        age: 0,
        life: 0.38,
        delay: 0,
        shape: 'diamond',
        rotation: 0,
        vRot: 4.5,
        additive: true,
      });

      for (let i = 0; i < 16; i++) {
        const startAngle = (Math.PI * 2 * i) / 16;
        const startRadius = randRange(14, 28);
        this.pushParticle({
          x: center.x + Math.cos(startAngle) * startRadius,
          y: center.y + Math.sin(startAngle) * startRadius,
          vx: 0,
          vy: 0,
          ax: 0,
          ay: 0,
          drag: 1,
          size: i % 2 === 0 ? randRange(3.6, 6.2) : randRange(2.4, 4),
          sizeEnd: 0.25,
          rotation: startAngle,
          vRot: 5,
          color: i % 2 === 0 ? '#6ef5b4' : GOLD_BRIGHT,
          secondaryColor: GOLD_WHITE,
          alpha: 0.95,
          age: 0,
          life: randRange(0.38, 0.58),
          delay: 0,
          shape: i % 2 === 0 ? 'star' : 'spark',
          additive: true,
          twinkleFreq: 16,
          twinklePhase: i,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
          orbitCenter: { x: center.x, y: center.y },
          orbitRadius: startRadius,
          orbitRadiusVel: randRange(58, 118),
          orbitAngle: startAngle,
          orbitAngularVel: randRange(6.2, 9.2),
        });
      }
    } else {
      // 'bomb': Radiant 3x3 starburst shockwave with triple concentric rings & blazing jewel blast
      this.pushRing({
        x: center.x,
        y: center.y,
        radiusStart: 10,
        radiusEnd: 148,
        lineWidthStart: 6.5,
        lineWidthEnd: 0.5,
        color: GOLD_WHITE,
        glowColor: GOLD_PRIMARY,
        alpha: 1,
        age: 0,
        life: 0.48,
        delay: 0,
        shape: 'starburst',
        rotation: 0,
        vRot: 1.35,
        additive: true,
      });

      this.pushRing({
        x: center.x,
        y: center.y,
        radiusStart: 14,
        radiusEnd: 132,
        lineWidthStart: 4.5,
        lineWidthEnd: 0.3,
        color: '#ff9666',
        glowColor: '#ef3f64',
        alpha: 0.92,
        age: 0,
        life: 0.44,
        delay: 0.04,
        shape: 'circle',
        rotation: 0,
        vRot: 0,
        additive: true,
      });

      this.pushRing({
        x: center.x,
        y: center.y,
        radiusStart: 8,
        radiusEnd: 96,
        lineWidthStart: 3.5,
        lineWidthEnd: 0.3,
        color: GOLD_BRIGHT,
        glowColor: GOLD_WHITE,
        alpha: 0.9,
        age: 0,
        life: 0.36,
        delay: 0.08,
        shape: 'square',
        rotation: Math.PI / 4,
        vRot: -1.1,
        additive: true,
      });

      const blastColors = [GOLD_WHITE, GOLD_BRIGHT, '#ffb04f', '#ff5c7f', PRISM_CYAN];
      for (let i = 0; i < 38; i++) {
        const angle = (Math.PI * 2 * i) / 38 + randRange(-0.12, 0.12);
        const speed = randRange(140, 390);
        const shape: ParticleShape =
          i % 3 === 0 ? 'diamond' : i % 3 === 1 ? 'star' : 'spark';
        this.pushParticle({
          x: center.x + Math.cos(angle) * randRange(2, 12),
          y: center.y + Math.sin(angle) * randRange(2, 12),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - randRange(10, 45),
          ax: 0,
          ay: shape === 'diamond' ? 210 : 80,
          drag: 0.925,
          size: shape === 'diamond' ? randRange(5, 9) : randRange(3.5, 8.2),
          sizeEnd: 0.4,
          rotation: angle,
          vRot: shape === 'spark' ? 0 : randRange(-9, 9),
          color: blastColors[i % blastColors.length],
          secondaryColor: GOLD_WHITE,
          alpha: 1,
          age: 0,
          life: randRange(0.42, 0.78),
          delay: randRange(0, 0.04),
          shape,
          additive: shape !== 'diamond',
          twinkleFreq: randRange(12, 22),
          twinklePhase: i,
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: randRange(6, 12),
          flipPhase: i,
        });
      }
    }

    this.ensureLoopRunning();
  }

  public clearAll(): void {
    this.particles.length = 0;
    this.embers.length = 0;
    this.rings.length = 0;
    this.beams.length = 0;
    this.flyingGems.length = 0;
    this.flyingColorTiles.length = 0;
    this.floatingTexts.length = 0;
    this.arcStreaks.length = 0;
    this.cuteBombPops.length = 0;
    this.feverMode = false;
    this.feverSpawnAccum = 0;
    this.tension = 'safe';
    this.tensionBlend = 0;
    this.tensionPulsePhase = 0;
    this.stopLoop();
    if (this.ctx) {
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.ctx.clearRect(0, 0, this.viewportWidth, this.viewportHeight);
    }
  }

  private hasActiveEffects(): boolean {
    return (
      this.particles.length > 0 ||
      this.embers.length > 0 ||
      this.rings.length > 0 ||
      this.beams.length > 0 ||
      this.flyingGems.length > 0 ||
      this.flyingColorTiles.length > 0 ||
      this.floatingTexts.length > 0 ||
      this.arcStreaks.length > 0 ||
      this.cuteBombPops.length > 0 ||
      (this.feverMode && !this.reducedMotion && this.canvas !== null) ||
      ((this.tension === 'critical' || this.tensionBlend > 0.002) &&
        !this.reducedMotion &&
        this.canvas !== null)
    );
  }

  private ensureLoopRunning(): void {
    if (this.rafId !== null || typeof requestAnimationFrame === 'undefined') {
      return;
    }
    this.lastTimestamp = 0;
    this.rafId = requestAnimationFrame(this.tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(this.rafId);
    }
    this.rafId = null;
    this.lastTimestamp = 0;
  }

  private pushParticle(particle: Particle): void {
    if (this.particles.length >= MAX_PARTICLES) {
      this.particles.shift();
    }
    this.particles.push(particle);
  }

  private pushEmber(ember: Particle): void {
    if (this.embers.length >= MAX_EMBERS) {
      this.embers.shift();
    }
    this.embers.push(ember);
  }

  private pushRing(ring: ShockwaveRing): void {
    if (this.rings.length >= MAX_RINGS) {
      this.rings.shift();
    }
    this.rings.push(ring);
  }

  private pushBeam(beam: ClearBeam): void {
    if (this.beams.length >= MAX_BEAMS) {
      this.beams.shift();
    }
    this.beams.push(beam);
  }

  private pushFlyingGem(gem: FlyingGem): void {
    if (this.flyingGems.length >= MAX_FLYING_GEMS) {
      const evicted = this.flyingGems.shift();
      if (evicted) {
        this.invokeArrivalCallback(evicted.onArrive);
      }
    }
    this.flyingGems.push(gem);
  }

  private pushFlyingColorTile(tile: FlyingColorTile): void {
    if (this.flyingColorTiles.length >= MAX_FLYING_COLOR_TILES) {
      const evicted = this.flyingColorTiles.shift();
      if (evicted) {
        this.invokeArrivalCallback(evicted.onArrive);
      }
    }
    this.flyingColorTiles.push(tile);
  }

  private pushFloatingText(item: FloatingText): void {
    if (this.floatingTexts.length >= MAX_FLOATING_TEXTS) {
      this.floatingTexts.shift();
    }
    this.floatingTexts.push(item);
  }

  private pushArcStreak(streak: ArcStreak): void {
    if (this.arcStreaks.length >= MAX_ARC_STREAKS) {
      this.arcStreaks.shift();
    }
    this.arcStreaks.push(streak);
  }

  private spawnFeverEmber(seedOffset = false): void {
    const w =
      this.viewportWidth > 0
        ? this.viewportWidth
        : typeof window !== 'undefined'
          ? window.innerWidth
          : 400;
    const h =
      this.viewportHeight > 0
        ? this.viewportHeight
        : typeof window !== 'undefined'
          ? window.innerHeight
          : 800;

    // Favor outer left/right bottom margins so embers frame the board without blocking play visibility
    const roll = Math.random();
    let x: number;
    let maxRiseSpeed: number;
    let alpha: number;
    if (roll < 0.42) {
      x = randRange(8, Math.max(24, w * 0.22));
      maxRiseSpeed = 76;
      alpha = randRange(0.42, 0.72);
    } else if (roll < 0.84) {
      x = randRange(Math.min(w - 24, w * 0.78), Math.max(24, w - 8));
      maxRiseSpeed = 76;
      alpha = randRange(0.42, 0.72);
    } else {
      // Ultra-delicate low-altitude motes near the very bottom strip
      x = randRange(w * 0.2, w * 0.8);
      maxRiseSpeed = 46;
      alpha = randRange(0.22, 0.4);
    }

    const y = seedOffset ? h - randRange(6, Math.min(110, h * 0.16)) : h + randRange(2, 16);
    const isStar = Math.random() < 0.38;
    const emberPalette = [GOLD_PRIMARY, GOLD_BRIGHT, '#ffb94d', GOLD_WHITE];
    const color = emberPalette[Math.floor(Math.random() * emberPalette.length)];

    this.pushEmber({
      x,
      y,
      vx: randRange(-8, 8),
      vy: -randRange(32, maxRiseSpeed),
      ax: 0,
      ay: -6,
      drag: 0.995,
      size: isStar ? randRange(2.6, 5.2) : randRange(2.0, 4.0),
      sizeEnd: 0.4,
      rotation: randRange(0, Math.PI),
      vRot: isStar ? randRange(-1.6, 1.6) : 0,
      color,
      secondaryColor: GOLD_WHITE,
      alpha,
      age: 0,
      life: randRange(2.2, 3.8),
      delay: 0,
      shape: isStar ? 'star' : 'dot',
      additive: true,
      twinkleFreq: randRange(4.5, 9.5),
      twinklePhase: randRange(0, Math.PI * 2),
      swayAmp: randRange(8, 22),
      swayFreq: randRange(1.4, 2.8),
      flipSpeed: 0,
      flipPhase: randRange(0, Math.PI * 2),
    });
  }

  private emitColorTileArrivalBurst(position: Point2D, color: BlockColor): void {
    const palette = BLOCK_COLOR_PALETTE[color] ?? BLOCK_COLOR_PALETTE.amber;

    if (this.reducedMotion) {
      this.pushRing({
        x: position.x,
        y: position.y,
        radiusStart: 7,
        radiusEnd: 22,
        lineWidthStart: 2.2,
        lineWidthEnd: 0.4,
        color: palette.light,
        glowColor: palette.glow,
        alpha: 0.76,
        age: 0,
        life: 0.24,
        delay: 0,
        shape: 'square',
        rotation: 0,
        vRot: 0,
        additive: true,
      });
      return;
    }

    // Crisp colored impact square ring + bright inner pulse
    this.pushRing({
      x: position.x,
      y: position.y,
      radiusStart: 6,
      radiusEnd: 34,
      lineWidthStart: 3.0,
      lineWidthEnd: 0.3,
      color: palette.spark,
      glowColor: palette.glow,
      alpha: 0.96,
      age: 0,
      life: 0.32,
      delay: 0,
      shape: 'square',
      rotation: Math.PI / 4,
      vRot: 2.0,
      additive: true,
    });

    this.pushRing({
      x: position.x,
      y: position.y,
      radiusStart: 7,
      radiusEnd: 26,
      lineWidthStart: 2.0,
      lineWidthEnd: 0.3,
      color: palette.light,
      glowColor: palette.primary,
      alpha: 0.85,
      age: 0,
      life: 0.26,
      delay: 0.03,
      shape: 'circle',
      rotation: 0,
      vRot: 0,
      additive: true,
    });

    // Concise budget-friendly burst of colored sparkles & stars
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8 + randRange(-0.22, 0.22);
      const speed = randRange(52, 148);
      const isStar = i % 2 === 0;
      this.pushParticle({
        x: position.x,
        y: position.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        ax: 0,
        ay: 32,
        drag: 0.9,
        size: isStar ? randRange(3.2, 5.8) : randRange(2.0, 3.8),
        sizeEnd: 0.2,
        rotation: angle,
        vRot: isStar ? randRange(-5, 5) : 0,
        color: i % 3 === 0 ? palette.spark : palette.glow,
        secondaryColor: '#ffffff',
        alpha: 0.98,
        age: 0,
        life: randRange(0.24, 0.44),
        delay: 0,
        shape: isStar ? 'star' : 'spark',
        additive: true,
        twinkleFreq: 16,
        twinklePhase: i,
        swayAmp: 0,
        swayFreq: 0,
        flipSpeed: 0,
        flipPhase: 0,
      });
    }
  }

  private emitArrivalBurst(position: Point2D, gem: GemType): void {
    const palette = GEM_COLOR_PALETTE[gem] ?? GEM_COLOR_PALETTE.gold;

    if (this.reducedMotion) {
      this.pushRing({
        x: position.x,
        y: position.y,
        radiusStart: 8,
        radiusEnd: 26,
        lineWidthStart: 2.5,
        lineWidthEnd: 0.4,
        color: GOLD_BRIGHT,
        glowColor: palette.glow,
        alpha: 0.78,
        age: 0,
        life: 0.26,
        delay: 0,
        shape: 'circle',
        rotation: 0,
        vRot: 0,
        additive: true,
      });
      return;
    }

    // Twin golden + gem pulsing arrival rings
    this.pushRing({
      x: position.x,
      y: position.y,
      radiusStart: 5,
      radiusEnd: 44,
      lineWidthStart: 3.4,
      lineWidthEnd: 0.3,
      color: GOLD_WHITE,
      glowColor: palette.glow,
      alpha: 0.98,
      age: 0,
      life: 0.36,
      delay: 0,
      shape: 'starburst',
      rotation: randRange(0, Math.PI / 4),
      vRot: 2.4,
      additive: true,
    });

    this.pushRing({
      x: position.x,
      y: position.y,
      radiusStart: 8,
      radiusEnd: 34,
      lineWidthStart: 2.2,
      lineWidthEnd: 0.3,
      color: palette.facetLight,
      glowColor: GOLD_PRIMARY,
      alpha: 0.85,
      age: 0,
      life: 0.3,
      delay: 0.04,
      shape: 'circle',
      rotation: 0,
      vRot: 0,
      additive: true,
    });

    // Golden arrival starburst sparks
    for (let i = 0; i < 14; i++) {
      const angle = (Math.PI * 2 * i) / 14 + randRange(-0.2, 0.2);
      const speed = randRange(58, 175);
      const isStar = i % 2 === 0;
      this.pushParticle({
        x: position.x,
        y: position.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        ax: 0,
        ay: 35,
        drag: 0.9,
        size: isStar ? randRange(3.6, 6.8) : randRange(2.2, 4.2),
        sizeEnd: 0.2,
        rotation: angle,
        vRot: isStar ? randRange(-5, 5) : 0,
        color: i % 3 === 0 ? palette.facetLight : GOLD_BRIGHT,
        secondaryColor: GOLD_WHITE,
        alpha: 1,
        age: 0,
        life: randRange(0.28, 0.5),
        delay: 0,
        shape: isStar ? 'star' : 'spark',
        additive: true,
        twinkleFreq: 16,
        twinklePhase: i,
        swayAmp: 0,
        swayFreq: 0,
        flipSpeed: 0,
        flipPhase: 0,
      });
    }
  }

  private invokeArrivalCallback(onArrive?: () => void): void {
    if (!onArrive) return;
    try {
      onArrive();
    } catch {
      // Keep VFX loop resilient even if a consumer callback throws
    }
  }

  private readonly tick = (timestamp: number): void => {
    const dt =
      this.lastTimestamp === 0
        ? 1 / 60
        : clamp((timestamp - this.lastTimestamp) / 1000, 0.001, 0.033);
    this.lastTimestamp = timestamp;

    this.update(dt);

    if (this.ctx) {
      this.render(this.ctx);
    }

    if (this.hasActiveEffects()) {
      this.rafId = requestAnimationFrame(this.tick);
    } else {
      if (this.ctx) {
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        this.ctx.clearRect(0, 0, this.viewportWidth, this.viewportHeight);
      }
      this.rafId = null;
      this.lastTimestamp = 0;
    }
  };

  private update(dt: number): void {
    // 0. Update critical board tension peripheral vignette blend & breathing phase
    if (!this.reducedMotion && this.tension === 'critical') {
      this.tensionBlend = Math.min(1, this.tensionBlend + dt * 2.6);
      this.tensionPulsePhase += dt * 2.4;
    } else if (this.tensionBlend > 0) {
      this.tensionBlend = Math.max(0, this.tensionBlend - dt * 3.2);
      if (this.tensionBlend <= 0.002) {
        this.tensionBlend = 0;
        this.tensionPulsePhase = 0;
      } else {
        this.tensionPulsePhase += dt * 1.4;
      }
    }

    // 0b. Spawn ambient Fever Mode gold embers along bottom viewport margins
    if (this.feverMode && !this.reducedMotion && this.canvas !== null) {
      this.feverSpawnAccum += dt;
      const emberInterval = 0.095;
      while (this.feverSpawnAccum >= emberInterval) {
        this.feverSpawnAccum -= emberInterval;
        this.spawnFeverEmber(false);
      }
    }

    // 1. Update shockwave rings
    let ringWrite = 0;
    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      if (r.delay > 0) {
        r.delay -= dt;
        this.rings[ringWrite++] = r;
        continue;
      }
      r.age += dt;
      if (r.age < r.life) {
        r.rotation += r.vRot * dt;
        this.rings[ringWrite++] = r;
      }
    }
    this.rings.length = ringWrite;

    // 2. Update line-clear beams
    let beamWrite = 0;
    for (let i = 0; i < this.beams.length; i++) {
      const b = this.beams[i];
      b.age += dt;
      if (b.age < b.life) {
        if (!this.reducedMotion) {
          const t = b.age / b.life;
          if (t < 0.6) {
            b.sparkleAccum += dt;
            const interval = 0.028 / clamp(b.intensity, 0.8, 2);
            while (b.sparkleAccum >= interval) {
              b.sparkleAccum -= interval;
              const u = Math.random();
              const sx = lerp(b.start.x, b.end.x, u);
              const sy = lerp(b.start.y, b.end.y, u);
              const beamTheme = b.theme ?? DEFAULT_GOLD_BEAM_THEME;
              this.pushParticle({
                x: sx + randRange(-8, 8),
                y: sy + randRange(-8, 8),
                vx: randRange(-26, 26),
                vy: randRange(-36, 18),
                ax: 0,
                ay: -12,
                drag: 0.94,
                size: randRange(2.4, 5),
                sizeEnd: 0.2,
                rotation: randRange(0, Math.PI),
                vRot: randRange(-4, 4),
                color: Math.random() < 0.28 ? beamTheme.sparkSecondary : beamTheme.sparkPrimary,
                secondaryColor: GOLD_WHITE,
                alpha: 0.9,
                age: 0,
                life: randRange(0.24, 0.44),
                delay: 0,
                shape: 'star',
                additive: true,
                twinkleFreq: 16,
                twinklePhase: randRange(0, Math.PI * 2),
                swayAmp: 0,
                swayFreq: 0,
                flipSpeed: 0,
                flipPhase: 0,
              });
            }
          }
        }
        this.beams[beamWrite++] = b;
      }
    }
    this.beams.length = beamWrite;

    // 3. Update living fruits: Phase 1 swell-up POP on cell -> Phase 2 joyful Bezier flight to HUD
    let gemWrite = 0;
    for (let i = 0; i < this.flyingGems.length; i++) {
      const g = this.flyingGems[i];
      g.age += dt;
      const rawT = clamp(g.age / g.life, 0, 1);

      if (rawT >= 1) {
        this.emitArrivalBurst(g.to, g.gem);
        this.invokeArrivalCallback(g.onArrive);
        continue;
      }

      if (!g.reducedMotionMode) {
        if (g.age < g.swellLife) {
          // Swelling joyfully right on its cell before popping into flight
          g.spin += dt * 3.0;
        } else {
          if (!g.popBurstDone) {
            g.popBurstDone = true;
            const palette = GEM_COLOR_PALETTE[g.gem] ?? GEM_COLOR_PALETTE.gold;
            this.pushRing({
              x: g.from.x,
              y: g.from.y,
              radiusStart: 10,
              radiusEnd: 46,
              lineWidthStart: 4.2,
              lineWidthEnd: 0.4,
              color: palette.core,
              glowColor: palette.glow,
              alpha: 0.96,
              age: 0,
              life: 0.34,
              delay: 0,
              shape: 'starburst',
              rotation: randRange(0, Math.PI / 4),
              vRot: 2.0,
              additive: true,
            });
            for (let pIdx = 0; pIdx < 4; pIdx++) {
              const a = (Math.PI * 2 * pIdx) / 4 + randRange(-0.25, 0.25);
              const spd = randRange(36, 86);
              this.pushParticle({
                x: g.from.x,
                y: g.from.y,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd - 10,
                ax: 0,
                ay: -12,
                drag: 0.9,
                size: randRange(6.5, 10.5),
                sizeEnd: randRange(12, 16),
                rotation: 0,
                vRot: 0,
                color: palette.facetLight,
                secondaryColor: '#ffffff',
                alpha: 0.65,
                age: 0,
                life: randRange(0.26, 0.42),
                delay: 0,
                shape: 'dot',
                additive: false,
                twinkleFreq: 0,
                twinklePhase: 0,
                swayAmp: 0,
                swayFreq: 0,
                flipSpeed: 0,
                flipPhase: 0,
              });
            }
            for (let sIdx = 0; sIdx < 7; sIdx++) {
              const a = (Math.PI * 2 * sIdx) / 7 + randRange(-0.2, 0.2);
              const spd = randRange(75, 195);
              this.pushParticle({
                x: g.from.x,
                y: g.from.y,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd - 16,
                ax: 0,
                ay: 50,
                drag: 0.92,
                size: sIdx % 2 === 0 ? randRange(3.6, 6.2) : randRange(2.4, 4.2),
                sizeEnd: 0.25,
                rotation: a,
                vRot: randRange(-6, 6),
                color: sIdx % 2 === 0 ? palette.glow : GOLD_BRIGHT,
                secondaryColor: '#ffffff',
                alpha: 1,
                age: 0,
                life: randRange(0.28, 0.5),
                delay: 0,
                shape: sIdx % 2 === 0 ? 'star' : 'spark',
                additive: true,
                twinkleFreq: 18,
                twinklePhase: sIdx,
                swayAmp: 0,
                swayFreq: 0,
                flipSpeed: 0,
                flipPhase: 0,
              });
            }
          }

          const flightSpan = Math.max(0.01, g.life - g.swellLife);
          const flightT = clamp((g.age - g.swellLife) / flightSpan, 0, 1);
          const easedT = easeInOutCubic(flightT);
          const pos = evalQuadraticBezier(g.from, g.control, g.to, easedT);
          g.spin += dt * 4.5;
          if (g.trail.length >= 14) {
            const recycled = g.trail.shift()!;
            recycled.x = pos.x;
            recycled.y = pos.y;
            g.trail.push(recycled);
          } else {
            g.trail.push(pos);
          }

          // Emit luminous stardust behind flying fruit
          g.sparkleAccum += dt;
          const palette = GEM_COLOR_PALETTE[g.gem] ?? GEM_COLOR_PALETTE.gold;
          while (g.sparkleAccum >= 0.02) {
            g.sparkleAccum -= 0.02;
            this.pushParticle({
              x: pos.x + randRange(-5, 5),
              y: pos.y + randRange(-5, 5),
              vx: randRange(-26, 26),
              vy: randRange(-26, 26),
              ax: 0,
              ay: 14,
              drag: 0.92,
              size: randRange(2.2, 4.8),
              sizeEnd: 0.2,
              rotation: randRange(0, Math.PI),
              vRot: randRange(-5, 5),
              color: Math.random() < 0.55 ? palette.trail : GOLD_BRIGHT,
              secondaryColor: GOLD_WHITE,
              alpha: 0.92,
              age: 0,
              life: randRange(0.24, 0.44),
              delay: 0,
              shape: Math.random() < 0.5 ? 'star' : 'dot',
              additive: true,
              twinkleFreq: 16,
              twinklePhase: randRange(0, Math.PI * 2),
              swayAmp: 0,
              swayFreq: 0,
              flipSpeed: 0,
              flipPhase: 0,
            });
          }
        }
      }

      this.flyingGems[gemWrite++] = g;
    }
    this.flyingGems.length = gemWrite;

    // 3b. Update flying color tiles along quadratic Bezier arcs
    let tileWrite = 0;
    for (let i = 0; i < this.flyingColorTiles.length; i++) {
      const tile = this.flyingColorTiles[i];
      tile.age += dt;
      const rawT = clamp(tile.age / tile.life, 0, 1);

      if (rawT >= 1) {
        this.emitColorTileArrivalBurst(tile.to, tile.color);
        this.invokeArrivalCallback(tile.onArrive);
        continue;
      }

      if (!tile.reducedMotionMode) {
        const easedT = easeInOutCubic(rawT);
        const pos = evalQuadraticBezier(tile.from, tile.control, tile.to, easedT);
        tile.rotation += tile.vRot * dt;

        if (tile.trail.length >= 11) {
          const recycled = tile.trail.shift()!;
          recycled.x = pos.x;
          recycled.y = pos.y;
          tile.trail.push(recycled);
        } else {
          tile.trail.push(pos);
        }

        // Emit sparkling colored stardust trail behind flying tile
        tile.sparkleAccum += dt;
        const palette = BLOCK_COLOR_PALETTE[tile.color] ?? BLOCK_COLOR_PALETTE.amber;
        while (tile.sparkleAccum >= 0.024) {
          tile.sparkleAccum -= 0.024;
          this.pushParticle({
            x: pos.x + randRange(-4, 4),
            y: pos.y + randRange(-4, 4),
            vx: randRange(-22, 22),
            vy: randRange(-22, 22),
            ax: 0,
            ay: 14,
            drag: 0.92,
            size: randRange(2.0, 4.2),
            sizeEnd: 0.2,
            rotation: randRange(0, Math.PI),
            vRot: randRange(-4, 4),
            color: Math.random() < 0.65 ? palette.glow : palette.spark,
            secondaryColor: '#ffffff',
            alpha: 0.9,
            age: 0,
            life: randRange(0.2, 0.38),
            delay: 0,
            shape: Math.random() < 0.5 ? 'star' : 'dot',
            additive: true,
            twinkleFreq: 16,
            twinklePhase: randRange(0, Math.PI * 2),
            swayAmp: 0,
            swayFreq: 0,
            flipSpeed: 0,
            flipPhase: 0,
          });
        }
      }

      this.flyingColorTiles[tileWrite++] = tile;
    }
    this.flyingColorTiles.length = tileWrite;

    // 4. Update burst particles & ambient Fever embers (strict zero-GC in-place compaction)
    const frameScale = dt * 60;
    this.updateParticlePool(this.particles, dt, frameScale);
    this.updateParticlePool(this.embers, dt, frameScale);

    // 5. Update floating score popups
    let textWrite = 0;
    for (let i = 0; i < this.floatingTexts.length; i++) {
      const ft = this.floatingTexts[i];
      ft.age += dt;
      if (ft.age < ft.life) {
        this.floatingTexts[textWrite++] = ft;
      }
    }
    this.floatingTexts.length = textWrite;

    // 5b. Update swelling living characters (cute_bomb, row_blast, col_blast, prism, multiplier2x) and fire at peak swell!
    let popWrite = 0;
    for (let i = 0; i < this.cuteBombPops.length; i++) {
      const pop = this.cuteBombPops[i];
      pop.age += dt;
      if (pop.age >= pop.swellLife) {
        if (pop.kind === 'cute_bomb') {
          this.triggerCuteBombDetonation(pop);
        } else if (pop.kind === 'prism') {
          this.triggerPrismDetonation(pop);
        } else if (pop.kind === 'multiplier2x') {
          this.triggerMultiplierDetonation(pop);
        } else {
          this.triggerArrowLaserDetonation(pop);
        }
      } else {
        this.cuteBombPops[popWrite++] = pop;
      }
    }
    this.cuteBombPops.length = popWrite;

    // 6. Update Hold-Swap curved gold stardust streaks
    let arcWrite = 0;
    for (let i = 0; i < this.arcStreaks.length; i++) {
      const s = this.arcStreaks[i];
      s.age += dt;
      const rawT = clamp(s.age / s.life, 0, 1);

      if (rawT >= 1) {
        // Delicate arrival catch gleam at destination vault/slot
        this.pushRing({
          x: s.to.x,
          y: s.to.y,
          radiusStart: 5,
          radiusEnd: 28,
          lineWidthStart: 2.4,
          lineWidthEnd: 0.3,
          color: GOLD_WHITE,
          glowColor: GOLD_PRIMARY,
          alpha: 0.9,
          age: 0,
          life: 0.28,
          delay: 0,
          shape: 'diamond',
          rotation: 0,
          vRot: 2.4,
          additive: true,
        });

        for (let k = 0; k < 6; k++) {
          const a = (Math.PI * 2 * k) / 6 + randRange(-0.2, 0.2);
          const spd = randRange(42, 115);
          this.pushParticle({
            x: s.to.x,
            y: s.to.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            ax: 0,
            ay: 18,
            drag: 0.91,
            size: randRange(2.6, 4.6),
            sizeEnd: 0.2,
            rotation: a,
            vRot: randRange(-4, 4),
            color: k % 2 === 0 ? GOLD_BRIGHT : GOLD_WHITE,
            secondaryColor: '#ffffff',
            alpha: 0.95,
            age: 0,
            life: randRange(0.24, 0.42),
            delay: 0,
            shape: 'star',
            additive: true,
            twinkleFreq: 16,
            twinklePhase: k,
            swayAmp: 0,
            swayFreq: 0,
            flipSpeed: 0,
            flipPhase: 0,
          });
        }
        continue;
      }

      const pos = evalQuadraticBezier(s.from, s.control, s.to, easeInOutCubic(rawT));
      if (s.trail.length >= 12) {
        const recycled = s.trail.shift()!;
        recycled.x = pos.x;
        recycled.y = pos.y;
        s.trail.push(recycled);
      } else {
        s.trail.push(pos);
      }

      s.sparkleAccum += dt;
      while (s.sparkleAccum >= 0.016) {
        s.sparkleAccum -= 0.016;
        this.pushParticle({
          x: pos.x + randRange(-4, 4),
          y: pos.y + randRange(-4, 4),
          vx: randRange(-24, 24),
          vy: randRange(-24, 24),
          ax: 0,
          ay: 12,
          drag: 0.92,
          size: randRange(2.0, 4.2),
          sizeEnd: 0.2,
          rotation: randRange(0, Math.PI),
          vRot: randRange(-4, 4),
          color: Math.random() < 0.6 ? GOLD_BRIGHT : GOLD_WHITE,
          secondaryColor: '#ffffff',
          alpha: 0.9,
          age: 0,
          life: randRange(0.22, 0.38),
          delay: 0,
          shape: Math.random() < 0.5 ? 'star' : 'dot',
          additive: true,
          twinkleFreq: 16,
          twinklePhase: randRange(0, Math.PI * 2),
          swayAmp: 0,
          swayFreq: 0,
          flipSpeed: 0,
          flipPhase: 0,
        });
      }

      this.arcStreaks[arcWrite++] = s;
    }
    this.arcStreaks.length = arcWrite;
  }

  private updateParticlePool(pool: Particle[], dt: number, frameScale: number): void {
    let writeIdx = 0;
    for (let i = 0; i < pool.length; i++) {
      const p = pool[i];
      if (p.delay > 0) {
        p.delay -= dt;
        pool[writeIdx++] = p;
        continue;
      }

      p.age += dt;
      if (p.age >= p.life) {
        continue;
      }

      if (
        p.orbitCenter &&
        p.orbitRadius !== undefined &&
        p.orbitRadiusVel !== undefined &&
        p.orbitAngle !== undefined &&
        p.orbitAngularVel !== undefined
      ) {
        p.orbitAngle += p.orbitAngularVel * dt;
        p.orbitRadius += p.orbitRadiusVel * dt;
        p.orbitRadiusVel *= Math.pow(0.95, frameScale);
        p.x = p.orbitCenter.x + Math.cos(p.orbitAngle) * p.orbitRadius;
        p.y = p.orbitCenter.y + Math.sin(p.orbitAngle) * p.orbitRadius;
      } else {
        const dragFactor = p.drag < 1 ? Math.pow(p.drag, frameScale) : 1;
        p.vx = (p.vx + p.ax * dt) * dragFactor;
        p.vy = (p.vy + p.ay * dt) * dragFactor;

        const swayVx =
          p.swayAmp > 0 ? Math.cos(p.age * p.swayFreq + p.flipPhase) * p.swayAmp : 0;
        p.x += (p.vx + swayVx) * dt;
        p.y += p.vy * dt;
      }

      p.rotation += p.vRot * dt;
      pool[writeIdx++] = p;
    }
    pool.length = writeIdx;
  }

  private render(ctx: CanvasRenderingContext2D): void {
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.viewportWidth, this.viewportHeight);

    this.renderTensionVignette(ctx);
    this.renderParticlePool(ctx, this.embers);
    this.renderRings(ctx);
    this.renderBeams(ctx);
    this.renderParticlePool(ctx, this.particles);
    this.renderArcStreaks(ctx);
    this.renderFlyingColorTiles(ctx);
    this.renderFlyingGems(ctx);
    this.renderCuteBombPops(ctx);
    this.renderFloatingTexts(ctx);
  }

  /**
   * Draws each detonating cute bomb character swelling rapidly (1× -> 1.65× -> 2.75×)
   * with hands thrown up, wide sparkling eyes, excited "O" mouth, and glowing core!
   */
  private renderCuteBombPops(ctx: CanvasRenderingContext2D): void {
    for (let i = 0; i < this.cuteBombPops.length; i++) {
      const pop = this.cuteBombPops[i];
      const t = clamp(pop.age / pop.swellLife, 0, 1);

      // 3-step cartoonish inflation surge: POP -> brief coil -> BIG -> MEGA SWELL!
      let swellScale: number;
      if (t < 0.28) {
        swellScale = lerp(1.0, 1.62, easeOutCubic(t / 0.28));
      } else if (t < 0.42) {
        swellScale = lerp(1.62, 1.44, (t - 0.28) / 0.14);
      } else if (t < 0.74) {
        swellScale = lerp(1.44, 2.22, easeOutCubic((t - 0.42) / 0.32));
      } else {
        swellScale = lerp(2.22, 2.78, easeOutCubic((t - 0.74) / 0.26));
      }

      const stretchX = 1 + 0.08 * Math.sin(t * Math.PI * 5);
      const stretchY = 1 / stretchX;
      const wobble = Math.sin(t * 46) * (0.06 + t * 0.14);
      const unit = (pop.baseSize / 40) * swellScale;

      ctx.save();
      ctx.translate(pop.x, pop.y);

      // Radiant warm charging aura intensifying around the swelling living character
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const auraR = pop.baseSize * swellScale * 0.95;
      const auraGrad = ctx.createRadialGradient(0, 0, auraR * 0.1, 0, 0, auraR);
      if (pop.kind === 'col_blast') {
        auraGrad.addColorStop(0, `rgba(235, 252, 255, ${(0.38 + t * 0.55).toFixed(2)})`);
        auraGrad.addColorStop(0.45, `rgba(64, 198, 255, ${(0.28 + t * 0.45).toFixed(2)})`);
        auraGrad.addColorStop(1, 'rgba(30, 118, 245, 0)');
      } else if (pop.kind === 'row_blast') {
        auraGrad.addColorStop(0, `rgba(255, 244, 230, ${(0.38 + t * 0.55).toFixed(2)})`);
        auraGrad.addColorStop(0.45, `rgba(255, 84, 124, ${(0.28 + t * 0.45).toFixed(2)})`);
        auraGrad.addColorStop(1, 'rgba(220, 28, 72, 0)');
      } else if (pop.kind === 'prism') {
        auraGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.42 + t * 0.54).toFixed(2)})`);
        auraGrad.addColorStop(0.45, `rgba(196, 128, 255, ${(0.3 + t * 0.46).toFixed(2)})`);
        auraGrad.addColorStop(1, 'rgba(92, 224, 255, 0)');
      } else if (pop.kind === 'multiplier2x') {
        auraGrad.addColorStop(0, `rgba(255, 254, 224, ${(0.4 + t * 0.55).toFixed(2)})`);
        auraGrad.addColorStop(0.45, `rgba(255, 206, 64, ${(0.3 + t * 0.45).toFixed(2)})`);
        auraGrad.addColorStop(1, 'rgba(218, 134, 12, 0)');
      } else {
        auraGrad.addColorStop(0, `rgba(255, 250, 210, ${(0.35 + t * 0.55).toFixed(2)})`);
        auraGrad.addColorStop(0.45, `rgba(255, 148, 46, ${(0.25 + t * 0.45).toFixed(2)})`);
        auraGrad.addColorStop(1, 'rgba(255, 72, 24, 0)');
      }
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(0, 0, auraR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.rotate(wobble);
      ctx.scale(unit * stretchX, unit * stretchY);
      // Center local coordinate system around (24, 27) of the 48×48 character space
      ctx.translate(-24, -27);

      if (pop.kind === 'row_blast' || pop.kind === 'col_blast') {
        const isRow = pop.kind === 'row_blast';
        const strokeDark = isRow ? '#4d0618' : '#06244f';
        const armColor = isRow ? '#ff577b' : '#33b5ff';

        // Excited cartoon hands thrown UP in the air!
        ctx.lineCap = 'round';
        for (const side of [-1, 1]) {
          const sx = side < 0 ? 11 : 37;
          const hx = side < 0 ? -1 : 49;
          const hy = 12 - t * 4;
          ctx.strokeStyle = strokeDark;
          ctx.lineWidth = 4.4;
          ctx.beginPath();
          ctx.moveTo(sx, 27);
          ctx.quadraticCurveTo(sx + side * 7, 22, hx, hy);
          ctx.stroke();
          ctx.strokeStyle = armColor;
          ctx.lineWidth = 2.2;
          ctx.stroke();

          ctx.fillStyle = '#fff8ee';
          ctx.strokeStyle = strokeDark;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(hx, hy - 1.5, 4.0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Bold sculpted ↔ or ↕ arrowheads expanding along the firing axis!
        ctx.beginPath();
        if (isRow) {
          const stretch = t * 5;
          ctx.moveTo(-4 - stretch, 24);
          ctx.lineTo(13, 10.5);
          ctx.lineTo(12, 18.2);
          ctx.lineTo(36, 18.2);
          ctx.lineTo(35, 10.5);
          ctx.lineTo(52 + stretch, 24);
          ctx.lineTo(35, 37.5);
          ctx.lineTo(36, 29.8);
          ctx.lineTo(12, 29.8);
          ctx.lineTo(13, 37.5);
          ctx.closePath();
          const tipG = ctx.createLinearGradient(0, 12, 48, 36);
          tipG.addColorStop(0, '#fff4b8');
          tipG.addColorStop(0.5, '#ffbe42');
          tipG.addColorStop(1, '#e82b54');
          ctx.fillStyle = tipG;
        } else {
          const stretch = t * 5;
          ctx.moveTo(24, -4 - stretch);
          ctx.lineTo(37.5, 13);
          ctx.lineTo(29.8, 12);
          ctx.lineTo(29.8, 36);
          ctx.lineTo(37.5, 35);
          ctx.lineTo(24, 52 + stretch);
          ctx.lineTo(10.5, 35);
          ctx.lineTo(18.2, 36);
          ctx.lineTo(18.2, 12);
          ctx.lineTo(10.5, 13);
          ctx.closePath();
          const tipG = ctx.createLinearGradient(12, 0, 36, 48);
          tipG.addColorStop(0, '#ffffff');
          tipG.addColorStop(0.5, '#5ce6ff');
          tipG.addColorStop(1, '#1f7ae0');
          ctx.fillStyle = tipG;
        }
        ctx.fill();
        ctx.strokeStyle = strokeDark;
        ctx.lineWidth = 1.9;
        ctx.stroke();

        // Central swelling mascot hub
        const hubG = ctx.createLinearGradient(10, 10, 38, 38);
        if (isRow) {
          hubG.addColorStop(0, t > 0.7 ? '#ffe8ef' : '#ff96ad');
          hubG.addColorStop(0.45, '#ef2b57');
          hubG.addColorStop(1, '#990b2c');
        } else {
          hubG.addColorStop(0, t > 0.7 ? '#e6fcff' : '#9ef5ff');
          hubG.addColorStop(0.45, '#1fa0f7');
          hubG.addColorStop(1, '#0d4a9e');
        }
        this.traceRoundedRect(ctx, 10.2, 11.2, 27.6, 25.6, 10.5);
        ctx.fillStyle = hubG;
        ctx.fill();
        ctx.strokeStyle = strokeDark;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Wide excited cartoon eyes & "O" mouth
        for (const ex of [18.8, 29.2]) {
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = strokeDark;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(ex, 22.8, 4.5, 5.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#140c18';
          ctx.beginPath();
          ctx.arc(ex, 23.0, 2.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ex - 0.85, 21.7, 0.95, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = '#470914';
        ctx.strokeStyle = strokeDark;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(24, 31.2, 3.6 + t * 1.2, 4.0 + t * 1.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (t > 0.76) {
          const flashA = clamp((t - 0.76) / 0.24, 0, 1) * 0.78;
          this.traceRoundedRect(ctx, 10.2, 11.2, 27.6, 25.6, 10.5);
          ctx.fillStyle = `rgba(255, 255, 255, ${flashA.toFixed(2)})`;
          ctx.fill();
        }

        ctx.restore();
        continue;
      }

      if (pop.kind === 'prism') {
        // Swelling Rainbow Prism Diamond Mascot with hands thrown UP!
        ctx.lineCap = 'round';
        for (const side of [-1, 1]) {
          const sx = side < 0 ? 11 : 37;
          const hx = side < 0 ? -1.5 : 49.5;
          const hy = 11 - t * 4;
          ctx.strokeStyle = '#2b0d59';
          ctx.lineWidth = 4.4;
          ctx.beginPath();
          ctx.moveTo(sx, 27);
          ctx.quadraticCurveTo(sx + side * 7, 21, hx, hy);
          ctx.stroke();
          ctx.strokeStyle = side < 0 ? '#b580ff' : '#5ce0ff';
          ctx.lineWidth = 2.2;
          ctx.stroke();

          ctx.fillStyle = '#fff9f2';
          ctx.strokeStyle = '#2b0d59';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(hx, hy - 1.5, 4.0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Expanding iridescent rainbow diamond
        const sp = t * 3.5;
        ctx.beginPath();
        ctx.moveTo(24, 2 - sp);
        ctx.lineTo(44 + sp, 24);
        ctx.lineTo(24, 46 + sp);
        ctx.lineTo(4 - sp, 24);
        ctx.closePath();
        const pGrad = ctx.createLinearGradient(4, 4, 44, 44);
        pGrad.addColorStop(0, '#ff88e8');
        pGrad.addColorStop(0.28, '#ffe878');
        pGrad.addColorStop(0.56, '#6bffc2');
        pGrad.addColorStop(0.82, '#5ee2ff');
        pGrad.addColorStop(1, '#b885ff');
        ctx.fillStyle = pGrad;
        ctx.fill();
        ctx.strokeStyle = '#2b0d59';
        ctx.lineWidth = 1.9;
        ctx.stroke();

        // Wide excited eyes & "O" mouth
        for (const ex of [18.8, 29.2]) {
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#260c4d';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(ex, 22.8, 4.4, 5.1, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#170a2e';
          ctx.beginPath();
          ctx.arc(ex, 23.0, 2.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ex - 0.85, 21.7, 0.95, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = '#470c38';
        ctx.strokeStyle = '#260c4d';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(24, 31.2, 3.6 + t * 1.2, 4.0 + t * 1.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (t > 0.74) {
          const flashA = clamp((t - 0.74) / 0.26, 0, 1) * 0.82;
          ctx.beginPath();
          ctx.moveTo(24, 2 - sp);
          ctx.lineTo(44 + sp, 24);
          ctx.lineTo(24, 46 + sp);
          ctx.lineTo(4 - sp, 24);
          ctx.closePath();
          ctx.fillStyle = `rgba(255, 255, 255, ${flashA.toFixed(2)})`;
          ctx.fill();
        }

        ctx.restore();
        continue;
      }

      if (pop.kind === 'multiplier2x') {
        // Swelling Golden 2x Coin Mascot with hands thrown UP!
        ctx.lineCap = 'round';
        for (const side of [-1, 1]) {
          const sx = side < 0 ? 10 : 38;
          const hx = side < 0 ? -1.5 : 49.5;
          const hy = 12 - t * 4;
          ctx.strokeStyle = '#572c04';
          ctx.lineWidth = 4.4;
          ctx.beginPath();
          ctx.moveTo(sx, 28);
          ctx.quadraticCurveTo(sx + side * 7, 22, hx, hy);
          ctx.stroke();
          ctx.strokeStyle = '#ffbd38';
          ctx.lineWidth = 2.2;
          ctx.stroke();

          ctx.fillStyle = '#fff9f0';
          ctx.strokeStyle = '#572c04';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(hx, hy - 1.5, 4.0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Swollen 24k golden octagon body
        ctx.beginPath();
        ctx.moveTo(15.5, 12.5);
        ctx.lineTo(32.5, 12.5);
        ctx.lineTo(41.2, 21.2);
        ctx.lineTo(41.2, 35.8);
        ctx.lineTo(32.5, 44.5);
        ctx.lineTo(15.5, 44.5);
        ctx.lineTo(6.8, 35.8);
        ctx.lineTo(6.8, 21.2);
        ctx.closePath();
        const gGrad = ctx.createLinearGradient(8, 12, 40, 45);
        gGrad.addColorStop(0, t > 0.7 ? '#ffffff' : '#fff7b8');
        gGrad.addColorStop(0.42, '#ffd042');
        gGrad.addColorStop(1, '#a65c06');
        ctx.fillStyle = gGrad;
        ctx.fill();
        ctx.strokeStyle = '#572c04';
        ctx.lineWidth = 1.9;
        ctx.stroke();

        // Glowing 2x crown-crest badge lifting up!
        ctx.save();
        ctx.translate(0, -t * 2.5);
        this.traceRoundedRect(ctx, 9.5, -3.2, 29, 16.4, 6.5);
        ctx.fillStyle = '#2b1605';
        ctx.fill();
        ctx.strokeStyle = '#ffe375';
        ctx.lineWidth = 2.3;
        ctx.stroke();
        ctx.fillStyle = '#fff6bd';
        ctx.font = '900 13.8px "Plus Jakarta Sans", Georgia, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('2×', 24, 5.2);
        ctx.restore();

        // Wide excited eyes & "O" mouth
        for (const ex of [18.6, 29.4]) {
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#3b1b04';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(ex, 27.0, 4.5, 5.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#1f0e04';
          ctx.beginPath();
          ctx.arc(ex, 27.2, 2.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ex - 0.85, 25.8, 0.95, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = '#4f1407';
        ctx.strokeStyle = '#3b1b04';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(24, 35.6, 3.6 + t * 1.2, 4.0 + t * 1.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (t > 0.74) {
          const flashA = clamp((t - 0.74) / 0.26, 0, 1) * 0.78;
          ctx.beginPath();
          ctx.moveTo(15.5, 12.5);
          ctx.lineTo(32.5, 12.5);
          ctx.lineTo(41.2, 21.2);
          ctx.lineTo(41.2, 35.8);
          ctx.lineTo(32.5, 44.5);
          ctx.lineTo(15.5, 44.5);
          ctx.lineTo(6.8, 35.8);
          ctx.lineTo(6.8, 21.2);
          ctx.closePath();
          ctx.fillStyle = `rgba(255, 252, 224, ${flashA.toFixed(2)})`;
          ctx.fill();
        }

        ctx.restore();
        continue;
      }

      // Cute hands thrown UP high in excited surprise!
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        const sx = side < 0 ? 10 : 38;
        const hx = side < 0 ? -2 : 50;
        const hy = 11 - t * 4;
        ctx.strokeStyle = '#6e110d';
        ctx.lineWidth = 4.6;
        ctx.beginPath();
        ctx.moveTo(sx, 26);
        ctx.quadraticCurveTo(sx + side * 8, 21, hx, hy);
        ctx.stroke();

        ctx.strokeStyle = '#ff6a33';
        ctx.lineWidth = 2.4;
        ctx.stroke();

        ctx.fillStyle = '#fff8ee';
        ctx.strokeStyle = '#5c100c';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(hx, hy - 1.5, 4.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Fuse + blazing enlarged spark starburst
      ctx.strokeStyle = '#753d12';
      ctx.lineWidth = 3.1;
      ctx.beginPath();
      ctx.moveTo(25.8, 12);
      ctx.quadraticCurveTo(29, 4.5, 36.8, 4.8);
      ctx.stroke();

      ctx.save();
      ctx.translate(38, 5);
      ctx.rotate(t * 6);
      this.drawFourPointStar(ctx, 7.5 + t * 5.5, '#ffbe33', '#ffffff');
      ctx.restore();

      // Swollen plump fiery cube-bomb body
      const bodyGrad = ctx.createLinearGradient(8, 12, 40, 44);
      bodyGrad.addColorStop(0, t > 0.72 ? '#fff0a3' : '#ffa047');
      bodyGrad.addColorStop(0.45, t > 0.72 ? '#ff6a2b' : '#f23e22');
      bodyGrad.addColorStop(1, '#a61114');
      this.traceRoundedRect(ctx, 8, 12.5, 32, 30.5, 9.5);
      ctx.fillStyle = bodyGrad;
      ctx.fill();
      ctx.strokeStyle = '#590909';
      ctx.lineWidth = 1.9;
      ctx.stroke();

      // Tilted Golden Crown bouncing on top-left
      ctx.save();
      ctx.translate(14, 11 - t * 2.5);
      ctx.rotate(-0.3);
      ctx.beginPath();
      ctx.moveTo(-7.2, 3.5);
      ctx.lineTo(-8.4, -4.8);
      ctx.lineTo(-3.2, -1.0);
      ctx.lineTo(0.2, -6.4);
      ctx.lineTo(3.6, -1.0);
      ctx.lineTo(8.8, -4.8);
      ctx.lineTo(7.6, 3.5);
      ctx.closePath();
      ctx.fillStyle = '#f7be2e';
      ctx.fill();
      ctx.strokeStyle = '#693804';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.restore();

      // Big wide excited cartoon eyes
      for (const ex of [18.4, 29.6]) {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#360908';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(ex, 25.4, 4.9, 5.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#1a0b0e';
        ctx.beginPath();
        ctx.arc(ex, 25.6, 2.35, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 0.9, 24.2, 1.05, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rosy puffed cheeks + wide excited "O" mouth right before BOOM!
      ctx.fillStyle = 'rgba(255, 165, 190, 0.8)';
      ctx.beginPath();
      ctx.ellipse(12.6, 30.8, 3.2, 2.1, 0, 0, Math.PI * 2);
      ctx.ellipse(35.4, 30.8, 3.2, 2.1, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#4f0a0e';
      ctx.strokeStyle = '#360908';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(24, 34.8, 4.1 + t * 1.4, 4.5 + t * 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // White-hot pop flash overlay during final 22% before explosion!
      if (t > 0.78) {
        const flashA = clamp((t - 0.78) / 0.22, 0, 1) * 0.75;
        this.traceRoundedRect(ctx, 8, 12.5, 32, 30.5, 9.5);
        ctx.fillStyle = `rgba(255, 252, 224, ${flashA.toFixed(2)})`;
        ctx.fill();
      }

      ctx.restore();
    }
  }

  private renderTensionVignette(ctx: CanvasRenderingContext2D): void {
    if (this.reducedMotion || this.tensionBlend <= 0.004) return;
    const w = this.viewportWidth;
    const h = this.viewportHeight;
    if (w < 2 || h < 2) return;

    const breath = 0.65 + 0.35 * Math.sin(this.tensionPulsePhase);
    const intensity = this.tensionBlend * breath;

    const cx = w * 0.5;
    const cy = h * 0.5;
    const outerRadius = Math.hypot(cx, cy);
    const innerClearRadius = outerRadius * 0.62;

    ctx.save();
    // Subtle peripheral crimson-gold breathing radial vignette keeping center board 100% crisp
    const radial = ctx.createRadialGradient(
      cx,
      cy,
      innerClearRadius,
      cx,
      cy,
      outerRadius,
    );
    radial.addColorStop(0, 'rgba(180, 28, 56, 0)');
    radial.addColorStop(0.55, `rgba(196, 36, 68, ${(0.11 * intensity).toFixed(4)})`);
    radial.addColorStop(0.84, `rgba(222, 92, 68, ${(0.22 * intensity).toFixed(4)})`);
    radial.addColorStop(1, `rgba(148, 16, 44, ${(0.34 * intensity).toFixed(4)})`);

    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, w, h);

    // Whisper-thin rose-gold luminous outer perimeter sheen
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(242, 164, 107, ${(0.2 * intensity).toFixed(4)})`;
    ctx.lineWidth = 3;
    ctx.strokeRect(1.5, 1.5, w - 3, h - 3);
    ctx.restore();
  }

  private renderArcStreaks(ctx: CanvasRenderingContext2D): void {
    for (let i = 0; i < this.arcStreaks.length; i++) {
      const s = this.arcStreaks[i];
      if (s.trail.length < 2) continue;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let k = 1; k < s.trail.length; k++) {
        const segT = k / (s.trail.length - 1);
        const prev = s.trail[k - 1];
        const curr = s.trail[k];

        ctx.strokeStyle = s.color;
        ctx.globalAlpha = segT * 0.62;
        ctx.lineWidth = 1.6 + segT * 8.5;
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.stroke();

        ctx.strokeStyle = s.coreColor;
        ctx.globalAlpha = segT * 0.85;
        ctx.lineWidth = 0.8 + segT * 3.0;
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.stroke();
      }

      // Luminous leading diamond star at streak head
      const head = s.trail[s.trail.length - 1];
      ctx.translate(head.x, head.y);
      ctx.globalAlpha = 0.96;
      this.drawFourPointStar(ctx, 8.5, GOLD_BRIGHT, '#ffffff');
      ctx.restore();
    }
  }

  private renderRings(ctx: CanvasRenderingContext2D): void {
    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      if (r.delay > 0) continue;

      const t = clamp(r.age / r.life, 0, 1);
      const eased = easeOutCubic(t);
      const radius = lerp(r.radiusStart, r.radiusEnd, eased);
      const lineWidth = lerp(r.lineWidthStart, r.lineWidthEnd, eased);
      const alpha = r.alpha * (1 - t * t);

      if (alpha <= 0.005 || radius <= 0.5) continue;

      ctx.save();
      ctx.globalCompositeOperation = r.additive ? 'lighter' : 'source-over';
      ctx.globalAlpha = alpha;
      ctx.translate(r.x, r.y);
      ctx.rotate(r.rotation);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = lineWidth;

      if (r.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = alpha * 0.28;
        ctx.strokeStyle = r.glowColor;
        ctx.lineWidth = lineWidth * 2.2;
        ctx.stroke();
      } else if (r.shape === 'square') {
        const halfW = radius;
        const halfH = radius * (r.aspectRatio ?? 1);
        const corner = Math.min(10, Math.min(halfW, halfH) * 0.26);
        this.traceRoundedRect(ctx, -halfW, -halfH, halfW * 2, halfH * 2, corner);
        ctx.stroke();
      } else if (r.shape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(0, -radius);
        ctx.lineTo(radius, 0);
        ctx.lineTo(0, radius);
        ctx.lineTo(-radius, 0);
        ctx.closePath();
        ctx.stroke();
      } else if (r.shape === 'arc') {
        const sweep = r.arcSweep ?? Math.PI * 1.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, sweep);
        ctx.stroke();

        // Luminous diamond spark tip at the leading clockwise edge of the arc
        const tipX = Math.cos(sweep) * radius;
        const tipY = Math.sin(sweep) * radius;
        ctx.translate(tipX, tipY);
        ctx.globalAlpha = clamp(alpha * 1.1, 0, 1);
        this.drawFourPointStar(ctx, Math.max(3.5, lineWidth * 2.1), GOLD_BRIGHT, '#ffffff');
      } else {
        // 'starburst': radiant 8-point crystalline ring
        ctx.beginPath();
        const points = 8;
        const inner = radius * 0.58;
        for (let k = 0; k < points * 2; k++) {
          const rad = k % 2 === 0 ? radius : inner;
          const a = (Math.PI * k) / points;
          const px = Math.cos(a) * rad;
          const py = Math.sin(a) * rad;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();

        // Companion outer thin halo ring
        ctx.globalAlpha = alpha * 0.55;
        ctx.lineWidth = Math.max(0.6, lineWidth * 0.45);
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.92, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  private renderBeams(ctx: CanvasRenderingContext2D): void {
    for (let i = 0; i < this.beams.length; i++) {
      const b = this.beams[i];
      const t = clamp(b.age / b.life, 0, 1);

      const sweepProgress = this.reducedMotion ? 1 : easeOutQuart(clamp(t / 0.34, 0, 1));
      const fadeEnvelope =
        t < 0.14 ? t / 0.14 : Math.pow(1 - (t - 0.14) / 0.86, 1.35);
      const alpha = clamp(fadeEnvelope, 0, 1) * (this.reducedMotion ? 0.72 : 1);

      if (alpha <= 0.005) continue;

      const curEndX = lerp(b.start.x, b.end.x, sweepProgress);
      const curEndY = lerp(b.start.y, b.end.y, sweepProgress);

      const dx = curEndX - b.start.x;
      const dy = curEndY - b.start.y;
      const length = Math.hypot(dx, dy);
      if (length < 1) continue;

      const angle = Math.atan2(dy, dx);
      const thicknessScale = 1 + (b.intensity - 1) * 0.35;
      const outerHalfW = (24 * thicknessScale) * (0.55 + 0.45 * alpha);
      const prismHalfW = (11 * thicknessScale) * (0.4 + 0.6 * alpha);
      const coreHalfW = (4.2 * thicknessScale) * alpha;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(b.start.x, b.start.y);
      ctx.rotate(angle);

      const theme = b.theme ?? DEFAULT_GOLD_BEAM_THEME;

      // Layer 1: Wide luminous outer aura
      const auraGrad = ctx.createLinearGradient(0, -outerHalfW, 0, outerHalfW);
      auraGrad.addColorStop(0, theme.auraZero);
      auraGrad.addColorStop(0.28, theme.auraSoft);
      auraGrad.addColorStop(0.5, theme.auraMid);
      auraGrad.addColorStop(0.72, theme.auraSoft);
      auraGrad.addColorStop(1, theme.auraZero);

      ctx.globalAlpha = alpha * 0.9;
      ctx.fillStyle = auraGrad;
      ctx.fillRect(-10, -outerHalfW, length + 20, outerHalfW * 2);

      // Layer 2: Prismatic iridescent spectral ribbon
      const prismGrad = ctx.createLinearGradient(0, -prismHalfW, 0, prismHalfW);
      prismGrad.addColorStop(0, theme.prismTopZero);
      prismGrad.addColorStop(0.26, theme.prismTop);
      prismGrad.addColorStop(0.5, theme.prismMid);
      prismGrad.addColorStop(0.74, theme.prismBottom);
      prismGrad.addColorStop(1, theme.prismBottomZero);

      ctx.globalAlpha = alpha * 0.78;
      ctx.fillStyle = prismGrad;
      ctx.fillRect(-4, -prismHalfW, length + 8, prismHalfW * 2);

      // Layer 3: Incandescent diamond-white core
      const coreGrad = ctx.createLinearGradient(0, 0, length, 0);
      coreGrad.addColorStop(0, 'rgba(255, 250, 235, 0.25)');
      coreGrad.addColorStop(0.2, 'rgba(255, 255, 255, 0.98)');
      coreGrad.addColorStop(0.85, 'rgba(255, 255, 255, 1)');
      coreGrad.addColorStop(1, 'rgba(255, 238, 178, 0.4)');

      ctx.globalAlpha = alpha;
      ctx.fillStyle = coreGrad;
      ctx.fillRect(0, -coreHalfW, length, coreHalfW * 2);

      // Layer 4: Traveling luminous sweep flare head
      if (!this.reducedMotion && t < 0.65) {
        const headT = easeOutCubic(clamp(t / 0.55, 0, 1));
        const headX = length * headT;
        const headRadius = 26 * thicknessScale * (1 - headT * 0.45);
        const headGrad = ctx.createRadialGradient(headX, 0, 0, headX, 0, headRadius);
        headGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        headGrad.addColorStop(0.35, theme.flareMid);
        headGrad.addColorStop(1, theme.flareZero);
        ctx.globalAlpha = alpha * (1 - t * 0.8);
        ctx.fillStyle = headGrad;
        ctx.beginPath();
        ctx.arc(headX, 0, headRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  private renderParticlePool(ctx: CanvasRenderingContext2D, pool: Particle[]): void {
    for (let i = 0; i < pool.length; i++) {
      const p = pool[i];
      if (p.delay > 0) continue;

      const t = clamp(p.age / p.life, 0, 1);
      const fadeIn = t < 0.12 ? t / 0.12 : 1;
      const fadeOut = 1 - Math.pow(t, 1.5);
      let alpha = p.alpha * fadeIn * fadeOut;

      if (p.twinkleFreq > 0) {
        const twinkle = 0.62 + 0.38 * Math.sin(p.age * p.twinkleFreq + p.twinklePhase);
        alpha *= twinkle;
      }

      if (alpha <= 0.01) continue;

      const size = lerp(p.size, p.sizeEnd, t);
      if (size <= 0.15) continue;

      ctx.save();
      ctx.globalCompositeOperation = p.additive ? 'lighter' : 'source-over';
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.translate(p.x, p.y);

      if (p.shape === 'dot') {
        ctx.globalAlpha = clamp(alpha * 0.34, 0, 1);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, size * 1.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = clamp(alpha, 0, 1);
        ctx.fillStyle = p.secondaryColor;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.72, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'star') {
        ctx.rotate(p.rotation);
        this.drawFourPointStar(ctx, size, p.color, p.secondaryColor);
      } else if (p.shape === 'spark') {
        const speedAngle =
          Math.abs(p.vx) + Math.abs(p.vy) > 1 ? Math.atan2(p.vy, p.vx) : p.rotation;
        ctx.rotate(speedAngle);
        const streakLen = clamp(Math.hypot(p.vx, p.vy) * 0.045, size * 1.4, size * 4.4);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(streakLen, 0);
        ctx.lineTo(0, size * 0.42);
        ctx.lineTo(-streakLen * 0.7, 0);
        ctx.lineTo(0, -size * 0.42);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = p.secondaryColor;
        ctx.beginPath();
        ctx.arc(streakLen * 0.25, 0, size * 0.28, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'block') {
        // Block Blast tactile 3D beveled mini-cube tumbling outward
        ctx.rotate(p.rotation);
        const half = size * 0.78;
        const full = half * 2;
        const corner = Math.max(1.4, half * 0.28);

        this.traceRoundedRect(ctx, -half, -half, full, full, corner);
        ctx.fillStyle = p.color;
        ctx.fill();

        // Crisp top-left highlight bevel
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.fillRect(-half + 1, -half + 1, full - 2, Math.max(1.6, full * 0.24));
        ctx.fillRect(-half + 1, -half + 1, Math.max(1.5, full * 0.22), full - 2);

        // Subtle bottom-right shadow bevel
        ctx.fillStyle = p.secondaryColor || 'rgba(0, 0, 0, 0.34)';
        ctx.globalAlpha = clamp(alpha * 0.42, 0, 1);
        ctx.fillRect(-half + 1, half - Math.max(1.6, full * 0.26), full - 2, Math.max(1.6, full * 0.26));
      } else if (p.shape === 'diamond') {
        ctx.rotate(p.rotation);
        const flipScaleX =
          p.flipSpeed > 0 ? 0.35 + 0.65 * Math.abs(Math.cos(p.age * p.flipSpeed + p.flipPhase)) : 1;
        ctx.scale(flipScaleX, 1);

        // Faceted jewel shard
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.lineTo(size * 0.72, 0);
        ctx.lineTo(0, size);
        ctx.lineTo(-size * 0.72, 0);
        ctx.closePath();
        ctx.fillStyle = p.color;
        ctx.fill();

        // Top-left specular highlight facet
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.lineTo(size * 0.72, 0);
        ctx.lineTo(0, -size * 0.08);
        ctx.lineTo(-size * 0.72, 0);
        ctx.closePath();
        ctx.globalAlpha = clamp(alpha * 0.52, 0, 1);
        ctx.fillStyle = p.secondaryColor;
        ctx.fill();
      } else {
        // 'ribbon': metallic fluttering gold-leaf ribbon
        ctx.rotate(p.rotation);
        const flipScaleY =
          0.22 + 0.78 * Math.abs(Math.cos(p.age * p.flipSpeed + p.flipPhase));
        ctx.scale(1, flipScaleY);

        const w = size * 1.5;
        const h = size * 0.56;
        const grad = ctx.createLinearGradient(-w * 0.5, -h * 0.5, w * 0.5, h * 0.5);
        grad.addColorStop(0, p.color);
        grad.addColorStop(0.5, p.secondaryColor);
        grad.addColorStop(1, p.color);
        ctx.fillStyle = grad;
        ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
      }

      ctx.restore();
    }
  }

  private renderFlyingColorTiles(ctx: CanvasRenderingContext2D): void {
    for (let i = 0; i < this.flyingColorTiles.length; i++) {
      const tile = this.flyingColorTiles[i];
      const rawT = clamp(tile.age / tile.life, 0, 1);
      const palette = BLOCK_COLOR_PALETTE[tile.color] ?? BLOCK_COLOR_PALETTE.amber;

      if (tile.reducedMotionMode) {
        const alpha = Math.sin(rawT * Math.PI);
        ctx.save();
        ctx.globalAlpha = alpha * 0.9;
        this.drawBeveledColorTile(ctx, tile.to.x, tile.to.y, 8.5, palette, 0);
        ctx.restore();
        continue;
      }

      const easedT = easeInOutCubic(rawT);
      const pos = evalQuadraticBezier(tile.from, tile.control, tile.to, easedT);

      // 1. Silky colored stardust comet ribbon
      if (tile.trail.length >= 2) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let k = 1; k < tile.trail.length; k++) {
          const segT = k / (tile.trail.length - 1);
          const prev = tile.trail[k - 1];
          const curr = tile.trail[k];

          ctx.strokeStyle = palette.glow;
          ctx.globalAlpha = segT * 0.52;
          ctx.lineWidth = 1.4 + segT * 8.0;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();

          ctx.strokeStyle = palette.spark;
          ctx.globalAlpha = segT * 0.68;
          ctx.lineWidth = 0.7 + segT * 2.8;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2. Spinning glowing 3D beveled mini-square tile
      const scalePulse = 1 + 0.16 * Math.sin(rawT * Math.PI);
      const halfSize = 9.0 * scalePulse;

      ctx.save();
      this.drawBeveledColorTile(ctx, pos.x, pos.y, halfSize, palette, tile.rotation);
      ctx.restore();
    }
  }

  private drawBeveledColorTile(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    half: number,
    palette: BlockColorPalette,
    rotation: number,
  ): void {
    ctx.translate(x, y);

    // Outer luminous colored halo
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(0, 0, half * 0.25, 0, 0, half * 2.35);
    halo.addColorStop(0, palette.spark);
    halo.addColorStop(0.35, palette.glow);
    halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, half * 2.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Spinning 3D beveled jewel square body (outer halo already provides glow without costly shadowBlur)
    ctx.save();
    ctx.rotate(rotation);

    const size = half * 2;
    const corner = Math.max(2.4, half * 0.34);

    // Base rich diagonal gradient face
    const faceGrad = ctx.createLinearGradient(-half, -half, half, half);
    faceGrad.addColorStop(0, palette.light);
    faceGrad.addColorStop(0.45, palette.primary);
    faceGrad.addColorStop(1, palette.dark);

    this.traceRoundedRect(ctx, -half, -half, size, size, corner);
    ctx.fillStyle = faceGrad;
    ctx.fill();

    // Crisp illuminated rim border
    ctx.strokeStyle = palette.spark;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // Top-left 3D specular bevel facet
    const inset = half * 0.3;
    ctx.beginPath();
    ctx.moveTo(-half + corner * 0.4, -half + 1);
    ctx.lineTo(half - corner * 0.4, -half + 1);
    ctx.lineTo(half - inset, -half + inset);
    ctx.lineTo(-half + inset, -half + inset);
    ctx.lineTo(-half + inset, half - inset);
    ctx.lineTo(-half + 1, half - corner * 0.4);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.44)';
    ctx.fill();

    // Bottom-right 3D recessed shadow bevel
    ctx.beginPath();
    ctx.moveTo(half - 1, -half + corner * 0.4);
    ctx.lineTo(half - 1, half - corner * 0.4);
    ctx.lineTo(-half + corner * 0.4, half - 1);
    ctx.lineTo(-half + inset, half - inset);
    ctx.lineTo(half - inset, half - inset);
    ctx.lineTo(half - inset, -half + inset);
    ctx.closePath();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fill();

    // Center polished jewel table facet
    const innerHalf = half * 0.52;
    const innerGrad = ctx.createLinearGradient(-innerHalf, -innerHalf, innerHalf, innerHalf);
    innerGrad.addColorStop(0, palette.spark);
    innerGrad.addColorStop(0.55, palette.primary);
    innerGrad.addColorStop(1, palette.dark);
    this.traceRoundedRect(
      ctx,
      -innerHalf,
      -innerHalf,
      innerHalf * 2,
      innerHalf * 2,
      Math.max(1.2, innerHalf * 0.28),
    );
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = innerGrad;
    ctx.fill();
    ctx.restore();

    // Crisp star glint on upper-left shoulder
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(-half * 0.42, -half * 0.42);
    ctx.rotate(rotation * 0.5);
    this.drawFourPointStar(ctx, half * 0.45, palette.spark, '#ffffff');
    ctx.restore();
  }

  private renderFlyingGems(ctx: CanvasRenderingContext2D): void {
    for (let i = 0; i < this.flyingGems.length; i++) {
      const g = this.flyingGems[i];
      const rawT = clamp(g.age / g.life, 0, 1);
      const palette = GEM_COLOR_PALETTE[g.gem] ?? GEM_COLOR_PALETTE.gold;
      const sprite = this.getFruitPopSprite(g.gem);

      if (g.reducedMotionMode) {
        const alpha = Math.sin(rawT * Math.PI);
        ctx.save();
        ctx.globalAlpha = alpha * 0.92;
        if (sprite) {
          ctx.drawImage(sprite, g.to.x - 16, g.to.y - 16, 32, 32);
        } else {
          ctx.globalCompositeOperation = 'lighter';
          this.drawJewelOrb(ctx, g.to.x, g.to.y, 11, g.gem, palette, 0);
        }
        ctx.restore();
        continue;
      }

      // Phase 1: Joyful Cartoon Swell-Up Pop right on its cell before zipping up to the HUD!
      if (g.swellLife > 0 && g.age < g.swellLife) {
        const st = clamp(g.age / g.swellLife, 0, 1);
        const swellScale =
          st < 0.45
            ? lerp(1.0, 1.82, easeOutCubic(st / 0.45))
            : lerp(1.82, 2.22, easeOutCubic((st - 0.45) / 0.55));
        const stretchX = 1 + 0.09 * Math.sin(st * Math.PI * 4);
        const stretchY = 1 / stretchX;
        const wobble = Math.sin(st * 40) * 0.14;
        const baseDraw = 46;

        ctx.save();
        ctx.translate(g.from.x, g.from.y);

        // Radiant fruit charging glow aura
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const auraR = 26 * swellScale;
        const halo = ctx.createRadialGradient(0, 0, auraR * 0.12, 0, 0, auraR);
        halo.addColorStop(0, palette.core);
        halo.addColorStop(0.42, palette.glow);
        halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.globalAlpha = 0.48 + st * 0.42;
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, auraR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.rotate(wobble);
        ctx.scale(swellScale * stretchX, swellScale * stretchY);
        if (sprite) {
          ctx.drawImage(sprite, -baseDraw * 0.5, -baseDraw * 0.5, baseDraw, baseDraw);
        } else {
          this.drawJewelOrb(ctx, 0, 0, 13, g.gem, palette, g.spin);
        }
        ctx.restore();
        continue;
      }

      // Phase 2: Curved Stardust Flight of the Beaming Living Fruit up to the HUD Counter!
      const flightSpan = Math.max(0.01, g.life - g.swellLife);
      const flightT = clamp((g.age - g.swellLife) / flightSpan, 0, 1);
      const easedT = easeInOutCubic(flightT);
      const pos = evalQuadraticBezier(g.from, g.control, g.to, easedT);

      // 1. Silky luminous stardust comet tail
      if (g.trail.length >= 2) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let k = 1; k < g.trail.length; k++) {
          const segT = k / (g.trail.length - 1);
          const prev = g.trail[k - 1];
          const curr = g.trail[k];

          ctx.strokeStyle = palette.glow;
          ctx.globalAlpha = segT * 0.5;
          ctx.lineWidth = 1.5 + segT * 9.0;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();

          ctx.strokeStyle = GOLD_WHITE;
          ctx.globalAlpha = segT * 0.62;
          ctx.lineWidth = 0.8 + segT * 3.2;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2. Flying joyful living fruit sprite + outer luminous aura
      const flyScale = lerp(1.32, 0.82, easeOutCubic(flightT));
      const drawSize = 44 * flyScale;

      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const auraR = drawSize * 0.56;
      const halo = ctx.createRadialGradient(0, 0, auraR * 0.15, 0, 0, auraR);
      halo.addColorStop(0, palette.core);
      halo.addColorStop(0.45, palette.glow);
      halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, auraR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.rotate(Math.sin(g.spin) * 0.22);
      if (sprite) {
        ctx.drawImage(sprite, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
      } else {
        this.drawJewelOrb(ctx, 0, 0, 12.5 * flyScale, g.gem, palette, g.spin);
      }
      ctx.restore();
    }
  }

  private renderFloatingTexts(ctx: CanvasRenderingContext2D): void {
    for (let i = 0; i < this.floatingTexts.length; i++) {
      const ft = this.floatingTexts[i];
      const t = clamp(ft.age / ft.life, 0, 1);

      let popScale: number;
      if (ft.reducedMotionMode) {
        popScale = 1;
      } else if (t < 0.16) {
        // Snappy spring overshoot
        popScale = lerp(0.45, 1.18, easeOutCubic(t / 0.16));
      } else if (t < 0.28) {
        popScale = lerp(1.18, 1.0, (t - 0.16) / 0.12);
      } else {
        popScale = lerp(1.0, 1.06, (t - 0.28) / 0.72);
      }

      const alphaIn = t < 0.1 ? t / 0.1 : 1;
      const alphaOut = t > 0.64 ? 1 - easeOutCubic((t - 0.64) / 0.36) : 1;
      const alpha = clamp(alphaIn * alphaOut, 0, 1);
      if (alpha <= 0.01) continue;

      const riseY = ft.y - ft.riseDistance * easeOutCubic(t);
      const mainFontSize = Math.round(22 * ft.scale);
      const subFontSize = Math.round(11 * ft.scale);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(ft.x, riseY);
      ctx.scale(popScale, popScale);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.font = ft.isNumeric
        ? `900 ${mainFontSize}px "Plus Jakarta Sans", "JetBrains Mono", system-ui, sans-serif`
        : `900 ${mainFontSize}px "Plus Jakarta Sans", "Cinzel", system-ui, sans-serif`;

      // Crisp thick cartoon dark-indigo stroke for punchy Block Blast pop
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(4.4, mainFontSize * 0.24);
      ctx.strokeStyle = 'rgba(14, 18, 36, 0.94)';
      ctx.strokeText(ft.text, 0, 0);

      // Luminous glossy gradient fill
      const textGrad = ctx.createLinearGradient(0, -mainFontSize * 0.6, 0, mainFontSize * 0.6);
      textGrad.addColorStop(0, '#ffffff');
      textGrad.addColorStop(0.45, ft.color);
      textGrad.addColorStop(1, GOLD_PRIMARY);
      ctx.fillStyle = textGrad;
      ctx.fillText(ft.text, 0, 0);

      // Optional crisp Block Blast subtext (e.g. KOMBO ×3) beneath primary score pop
      if (ft.subtext) {
        const subY = mainFontSize * 0.84;
        ctx.font = `900 ${Math.round(subFontSize * 1.15)}px "Plus Jakarta Sans", -apple-system, sans-serif`;
        ctx.lineWidth = Math.max(3.2, subFontSize * 0.3);
        ctx.strokeStyle = 'rgba(14, 18, 36, 0.94)';
        ctx.strokeText(ft.subtext, 0, subY);

        ctx.fillStyle = '#ffe875';
        ctx.fillText(ft.subtext, 0, subY);
      }

      ctx.restore();
    }
  }

  private drawJewelOrb(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    radius: number,
    gem: GemType,
    palette: GemColorPalette,
    spin: number,
  ): void {
    ctx.translate(x, y);

    // Additive radiant halo
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(0, 0, radius * 0.15, 0, 0, radius * 2.4);
    halo.addColorStop(0, palette.core);
    halo.addColorStop(0.32, palette.glow);
    halo.addColorStop(0.68, 'rgba(242, 201, 107, 0.25)');
    halo.addColorStop(1, 'rgba(242, 201, 107, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Faceted gem silhouette (additive radial halo above already creates smooth glow without shadowBlur)
    ctx.save();
    ctx.rotate(Math.sin(spin) * 0.18);

    if (gem === 'diamond') {
      // Classic brilliant-cut diamond
      ctx.beginPath();
      ctx.moveTo(-radius * 0.56, -radius * 0.72);
      ctx.lineTo(radius * 0.56, -radius * 0.72);
      ctx.lineTo(radius * 0.98, -radius * 0.18);
      ctx.lineTo(0, radius * 0.98);
      ctx.lineTo(-radius * 0.98, -radius * 0.18);
      ctx.closePath();

      const bodyGrad = ctx.createLinearGradient(0, -radius, 0, radius);
      bodyGrad.addColorStop(0, palette.core);
      bodyGrad.addColorStop(0.45, palette.facetMid);
      bodyGrad.addColorStop(1, palette.facetDark);
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // Crown specular facet
      ctx.beginPath();
      ctx.moveTo(-radius * 0.42, -radius * 0.66);
      ctx.lineTo(radius * 0.42, -radius * 0.66);
      ctx.lineTo(radius * 0.54, -radius * 0.18);
      ctx.lineTo(-radius * 0.54, -radius * 0.18);
      ctx.closePath();
      ctx.fillStyle = palette.core;
      ctx.globalAlpha = 0.78;
      ctx.fill();

      ctx.strokeStyle = palette.core;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (gem === 'gold') {
      // Octagonal royal 24k gold sovereign gem
      this.traceOctagon(ctx, radius * 0.92);
      const goldGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
      goldGrad.addColorStop(0, palette.core);
      goldGrad.addColorStop(0.45, palette.facetMid);
      goldGrad.addColorStop(1, palette.facetDark);
      ctx.fillStyle = goldGrad;
      ctx.fill();

      ctx.strokeStyle = palette.facetLight;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Inner bevel
      this.traceOctagon(ctx, radius * 0.54);
      ctx.fillStyle = palette.facetLight;
      ctx.globalAlpha = 0.55;
      ctx.fill();
    } else if (gem === 'emerald') {
      // Emerald step-cut octagon
      const w = radius * 0.78;
      const h = radius * 0.95;
      const cut = radius * 0.28;
      ctx.beginPath();
      ctx.moveTo(-w + cut, -h);
      ctx.lineTo(w - cut, -h);
      ctx.lineTo(w, -h + cut);
      ctx.lineTo(w, h - cut);
      ctx.lineTo(w - cut, h);
      ctx.lineTo(-w + cut, h);
      ctx.lineTo(-w, h - cut);
      ctx.lineTo(-w, -h + cut);
      ctx.closePath();

      const emGrad = ctx.createLinearGradient(-w, -h, w, h);
      emGrad.addColorStop(0, palette.facetLight);
      emGrad.addColorStop(0.5, palette.facetMid);
      emGrad.addColorStop(1, palette.facetDark);
      ctx.fillStyle = emGrad;
      ctx.fill();

      ctx.strokeStyle = palette.core;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = palette.core;
      ctx.globalAlpha = 0.42;
      ctx.fillRect(-w * 0.45, -h * 0.55, w * 0.9, h * 1.1);
    } else {
      // Ruby & Sapphire radiant kite-cut jewel
      ctx.beginPath();
      ctx.moveTo(0, -radius);
      ctx.lineTo(radius * 0.82, 0);
      ctx.lineTo(0, radius);
      ctx.lineTo(-radius * 0.82, 0);
      ctx.closePath();

      const gemGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
      gemGrad.addColorStop(0, palette.core);
      gemGrad.addColorStop(0.35, palette.facetLight);
      gemGrad.addColorStop(0.68, palette.facetMid);
      gemGrad.addColorStop(1, palette.facetDark);
      ctx.fillStyle = gemGrad;
      ctx.fill();

      // Inner bright core kite
      ctx.beginPath();
      ctx.moveTo(0, -radius * 0.52);
      ctx.lineTo(radius * 0.42, 0);
      ctx.lineTo(0, radius * 0.52);
      ctx.lineTo(-radius * 0.42, 0);
      ctx.closePath();
      ctx.fillStyle = palette.core;
      ctx.globalAlpha = 0.5;
      ctx.fill();

      ctx.strokeStyle = palette.facetLight;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();

    // Crisp glint star on gem shoulder
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(-radius * 0.34, -radius * 0.36);
    ctx.rotate(spin * 0.7);
    this.drawFourPointStar(ctx, radius * 0.48, palette.core, '#ffffff');
    ctx.restore();
  }

  private drawFourPointStar(
    ctx: CanvasRenderingContext2D,
    radius: number,
    outerColor: string,
    innerColor: string,
  ): void {
    const inner = radius * 0.24;
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.quadraticCurveTo(0, 0, radius, 0);
    ctx.quadraticCurveTo(0, 0, 0, radius);
    ctx.quadraticCurveTo(0, 0, -radius, 0);
    ctx.quadraticCurveTo(0, 0, 0, -radius);
    ctx.closePath();
    ctx.fillStyle = outerColor;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, inner, 0, Math.PI * 2);
    ctx.fillStyle = innerColor;
    ctx.fill();
  }

  private traceRoundedRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number,
  ): void {
    const r = Math.min(radius, width * 0.5, height * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  private traceOctagon(ctx: CanvasRenderingContext2D, radius: number): void {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8 + Math.PI / 8;
      const px = Math.cos(a) * radius;
      const py = Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
}

export const vfxEngine = new VfxEngine();
