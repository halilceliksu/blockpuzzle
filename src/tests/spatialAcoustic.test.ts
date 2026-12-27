import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CHOREOGRAPHY_GEM_DELAY_MS,
  CHOREOGRAPHY_LINE_DELAY_MS,
  computePieceMassProfile,
  computeSpatialPan,
  COURTYARD_REFLECTION_DELAY_SEC,
  MAX_STEREO_PAN,
  SoundEngine,
} from '../audio/soundEngine';
import {
  getAtmosphereForGame,
  getBoardCraftForLevel,
  isWoodCeramicLevel,
  WOOD_CERAMIC_ATMOSPHERES,
} from '../data/levelAtmospheres';
import {
  ADVENTURE_WORLDS,
  ALL_ARCHETYPES,
  ARCHITECTURAL_BLUEPRINTS,
  getWorldForLevel,
} from '../data/worldCatalog';

function createMockAudioContext() {
  const scheduledStartTimes: number[] = [];
  const panValues: number[] = [];
  const delayValues: number[] = [];

  const makeParam = (initial = 0) => ({
    value: initial,
    setValueAtTime: vi.fn((val: number) => {
      void val;
    }),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  });

  class MockAudioContext {
    public state = 'running';
    public currentTime = 1.0;
    public sampleRate = 44100;
    public destination = { connect: vi.fn(), disconnect: vi.fn() };
    public onstatechange: (() => void) | null = null;

    public createDynamicsCompressor() {
      return {
        threshold: makeParam(-14),
        knee: makeParam(18),
        ratio: makeParam(6),
        attack: makeParam(0.003),
        release: makeParam(0.14),
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
    }

    public createGain() {
      return {
        gain: makeParam(1),
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
    }

    public createDelay() {
      const delayParam = makeParam(0);
      const node = {
        delayTime: new Proxy(delayParam, {
          set(target, prop, value) {
            if (prop === 'value' && typeof value === 'number') {
              delayValues.push(value);
            }
            (target as Record<string | symbol, unknown>)[prop] = value;
            return true;
          },
        }),
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
      return node;
    }

    public createBiquadFilter() {
      return {
        type: 'lowpass',
        frequency: makeParam(1000),
        Q: makeParam(1),
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
    }

    public createStereoPanner() {
      const panParam = makeParam(0);
      panParam.setValueAtTime = vi.fn((val: number) => {
        panValues.push(val);
      });
      return {
        pan: panParam,
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
    }

    public createOscillator() {
      return {
        type: 'sine',
        frequency: makeParam(440),
        detune: makeParam(0),
        connect: vi.fn(),
        disconnect: vi.fn(),
        start: vi.fn((t: number) => {
          scheduledStartTimes.push(t);
        }),
        stop: vi.fn(),
        onended: null as null | (() => void),
      };
    }

    public createBuffer(_channels: number, length: number, sampleRate: number) {
      const data = new Float32Array(length);
      return {
        sampleRate,
        getChannelData: () => data,
      };
    }

    public createBufferSource() {
      return {
        buffer: null,
        connect: vi.fn(),
        disconnect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
        onended: null as null | (() => void),
      };
    }

    public resume = vi.fn(async () => undefined);
    public suspend = vi.fn(async () => undefined);
    public close = vi.fn(async () => undefined);
  }

  return { MockAudioContext, scheduledStartTimes, panValues, delayValues };
}

describe('Enhancement 7.2 — Spatial Wood-Ceramic Acoustic Synthesis & Architectural Structure', () => {
  const originalWindow = globalThis.window;

  afterEach(() => {
    if (originalWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      globalThis.window = originalWindow;
    }
  });

  it('maps board columns cleanly to ±0.65 stereo pan', () => {
    expect(computeSpatialPan(0, 8)).toBe(-MAX_STEREO_PAN);
    expect(computeSpatialPan(7, 8)).toBe(MAX_STEREO_PAN);
    expect(computeSpatialPan(3.5, 8)).toBe(0);
    expect(computeSpatialPan(-5, 8)).toBe(-MAX_STEREO_PAN);
    expect(computeSpatialPan(20, 8)).toBe(MAX_STEREO_PAN);
  });

  it('scales placement pitch & body resonance smoothly with piece mass (1..9 cells)', () => {
    const dot = computePieceMassProfile(1);
    const medium = computePieceMassProfile(3);
    const grand = computePieceMassProfile(9);

    expect(dot.pitchScale).toBeGreaterThan(medium.pitchScale);
    expect(medium.pitchScale).toBeGreaterThan(grand.pitchScale);
    expect(dot.decayScale).toBeLessThan(grand.decayScale);
    expect(dot.bodyGainScale).toBeLessThan(grand.bodyGainScale);
  });

  it('includes Wood & Ceramic Atelier (ceramic_atelier) as a 30-brick structure across the 500 worlds', () => {
    expect(ALL_ARCHETYPES).toContain('ceramic_atelier');
    const bp = ARCHITECTURAL_BLUEPRINTS.ceramic_atelier;
    expect(bp.bricks).toHaveLength(30);
    expect(bp.cols).toBe(7);
    expect(bp.rows).toBe(6);

    const atelierWorlds = ADVENTURE_WORLDS.filter((w) => w.archetype === 'ceramic_atelier');
    expect(atelierWorlds.length).toBeGreaterThanOrEqual(15);
    expect(ADVENTURE_WORLDS[6].archetype).toBe('ceramic_atelier');
    expect(ADVENTURE_WORLDS[6].nameTr).toContain('Seramik');
  });

  it('blends Wood-Ceramic Acoustic Craft on Atelier worlds and selected campaign levels while preserving standard style on other levels', () => {
    const woodCeramicIds = new Set(WOOD_CERAMIC_ATMOSPHERES.map((a) => a.id));

    // World 1 mixes BOTH styles right away ("bazı bölümlerde o şekilde, bazı bölümlerde şimdiki gibi")
    expect(isWoodCeramicLevel(1)).toBe(false);
    expect(getBoardCraftForLevel(1)).toBe('standard');
    expect(woodCeramicIds.has(getAtmosphereForGame('level', 1).id)).toBe(false);

    expect(isWoodCeramicLevel(2)).toBe(false);
    expect(isWoodCeramicLevel(3)).toBe(true);
    expect(getBoardCraftForLevel(3)).toBe('wood_ceramic');
    expect(woodCeramicIds.has(getAtmosphereForGame('level', 3).id)).toBe(true);

    expect(isWoodCeramicLevel(4)).toBe(false);
    expect(isWoodCeramicLevel(7)).toBe(true);

    // Every single level inside World 7 (Wood & Ceramic Atelier: Levels 181..210) uses Wood-Ceramic Craft
    // and smoothly rotates across the 6 Wood-Ceramic Atelier palettes without consecutive repeats!
    const world7 = ADVENTURE_WORLDS[6];
    expect(world7.archetype).toBe('ceramic_atelier');
    let prevId = '';
    for (let id = world7.startLevel; id <= world7.endLevel; id += 1) {
      expect(getWorldForLevel(id).archetype).toBe('ceramic_atelier');
      expect(isWoodCeramicLevel(id)).toBe(true);
      const mood = getAtmosphereForGame('level', id);
      expect(woodCeramicIds.has(mood.id)).toBe(true);
      expect(mood.id).not.toBe(prevId);
      prevId = mood.id;
    }
  });

  it('wires 38ms courtyard reflection, ±0.65 stereo panning, per-level override, and 0->55->180ms choreography in SoundEngine', () => {
    const { MockAudioContext, scheduledStartTimes, panValues, delayValues } =
      createMockAudioContext();

    (globalThis as Record<string, unknown>).window = {
      AudioContext: MockAudioContext,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      clearTimeout: vi.fn(),
    };

    const engine = new SoundEngine();
    engine.configure({
      sfxEnabled: true,
      musicEnabled: false,
      sfxVolume: 0.8,
      musicVolume: 0,
      soundPack: 'crystal_harp',
    });

    // User's persisted pack stays crystal_harp while level override engages glazed_ceramic
    expect(engine.getSoundPack()).toBe('crystal_harp');
    expect(engine.getEffectiveSoundPack()).toBe('crystal_harp');

    engine.setLevelSoundPackOverride('glazed_ceramic');
    expect(engine.getSoundPack()).toBe('crystal_harp');
    expect(engine.getEffectiveSoundPack()).toBe('glazed_ceramic');

    // Placement on left edge (col 0) & right edge (col 7)
    engine.playPlace({ cellCount: 1, colCenter: 0, boardSize: 8 });
    engine.playPlace({ cellCount: 9, colCenter: 7, boardSize: 8 });

    expect(delayValues).toContain(COURTYARD_REFLECTION_DELAY_SEC);
    expect(panValues).toContain(-MAX_STEREO_PAN);
    expect(panValues).toContain(MAX_STEREO_PAN);

    // Choreography: line clear scheduled at +55ms, gem cascade scheduled at +180ms
    scheduledStartTimes.length = 0;
    engine.playLineClear(2, 3, { colCenter: 4, boardSize: 8 });
    const earliestLine = Math.min(...scheduledStartTimes);
    expect(earliestLine).toBeCloseTo(1.0 + CHOREOGRAPHY_LINE_DELAY_MS / 1000, 3);

    scheduledStartTimes.length = 0;
    engine.playGemCascade(['ruby', 'emerald'], { colCenter: 5, boardSize: 8 });
    const earliestGem = Math.min(...scheduledStartTimes);
    expect(earliestGem).toBeCloseTo(1.0 + CHOREOGRAPHY_GEM_DELAY_MS / 1000, 3);

    // Universal pack cues execute cleanly without errors
    expect(() => {
      engine.playPickup();
      engine.playUiClick();
      engine.playHint();
      engine.playStarStamp(3);
      engine.playVictory();
      engine.playScoreRollup(5);
      engine.playSoundPackPreview('glazed_ceramic');
    }).not.toThrow();

    // Clearing level override restores standard player sound pack cleanly
    engine.setLevelSoundPackOverride(null);
    expect(engine.getEffectiveSoundPack()).toBe('crystal_harp');

    engine.dispose();
  });
});
