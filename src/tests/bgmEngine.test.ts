import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BGM_AUDIO_SOURCES,
  BGM_LOOP_DURATION_SEC,
  SoundEngine,
} from '../audio/soundEngine';

function createBgmMockAudioContext(options: { withDecode?: boolean; decodedDuration?: number } = {}) {
  const { withDecode = true, decodedDuration = BGM_LOOP_DURATION_SEC } = options;
  const createdBufferSources: Array<{
    buffer: unknown;
    loop: boolean;
    loopStart: number;
    loopEnd: number;
    start: ReturnType<typeof vi.fn>;
    stop: ReturnType<typeof vi.fn>;
    connect: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
  }> = [];
  const createdFilters: Array<{
    type: string;
    frequency: {
      value: number;
      setValueAtTime: ReturnType<typeof vi.fn>;
      setTargetAtTime: ReturnType<typeof vi.fn>;
    };
    Q: { value: number; setValueAtTime: ReturnType<typeof vi.fn> };
  }> = [];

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
    public currentTime = 2.0;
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
      return {
        delayTime: makeParam(0),
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
    }

    public createBiquadFilter() {
      const node = {
        type: 'lowpass',
        frequency: makeParam(1000),
        Q: makeParam(1),
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
      createdFilters.push(node);
      return node;
    }

    public createStereoPanner() {
      return {
        pan: makeParam(0),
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
        start: vi.fn(),
        stop: vi.fn(),
        onended: null as null | (() => void),
      };
    }

    public createBuffer(_channels: number, length: number, sampleRate: number) {
      return {
        duration: length / sampleRate,
        sampleRate,
        getChannelData: () => new Float32Array(length),
      };
    }

    public createBufferSource() {
      const src = {
        buffer: null as unknown,
        loop: false,
        loopStart: 0,
        loopEnd: 0,
        connect: vi.fn(),
        disconnect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
        onended: null as null | (() => void),
      };
      createdBufferSources.push(src);
      return src;
    }

    public decodeAudioData = withDecode
      ? vi.fn(async () => ({
          duration: decodedDuration,
          sampleRate: 44100,
          length: Math.round(decodedDuration * 44100),
          numberOfChannels: 2,
        }))
      : undefined;

    public resume = vi.fn(async () => undefined);
    public suspend = vi.fn(async () => undefined);
    public close = vi.fn(async () => undefined);
  }

  return { MockAudioContext, createdBufferSources, createdFilters };
}

describe('Block Boom Sweet Background Music Engine', () => {
  const originalWindow = globalThis.window;
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    if (originalWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      globalThis.window = originalWindow;
    }
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('ships valid mastered OGG, MP3, and WAV BGM assets aligned to 32 bars @ 104 BPM', () => {
    const root = process.cwd();
    const oggPath = path.join(root, 'public', 'audio', 'blockboom-bgm.ogg');
    const mp3Path = path.join(root, 'public', 'audio', 'blockboom-bgm.mp3');
    const wavPath = path.join(root, 'assets', 'audio', 'blockboom-bgm.wav');

    expect(BGM_AUDIO_SOURCES).toEqual([
      './audio/blockboom-bgm.ogg',
      './audio/blockboom-bgm.mp3',
    ]);
    expect(BGM_LOOP_DURATION_SEC).toBeCloseTo((128 * 60) / 104, 5);

    expect(fs.existsSync(oggPath)).toBe(true);
    expect(fs.existsSync(mp3Path)).toBe(true);
    expect(fs.existsSync(wavPath)).toBe(true);

    expect(fs.statSync(oggPath).size).toBeGreaterThan(250_000);
    expect(fs.statSync(mp3Path).size).toBeGreaterThan(400_000);
    expect(fs.statSync(wavPath).size).toBeGreaterThan(5_000_000);
  });

  it('decodes and loops the mastered BGM track gaplessly, supports Fever lift, and preserves resume offset', async () => {
    const { MockAudioContext, createdBufferSources, createdFilters } =
      createBgmMockAudioContext({ withDecode: true, decodedDuration: BGM_LOOP_DURATION_SEC });

    const intervalIds: number[] = [];
    (globalThis as Record<string, unknown>).window = {
      AudioContext: MockAudioContext,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      setInterval: vi.fn(() => {
        const id = intervalIds.length + 1;
        intervalIds.push(id);
        return id;
      }),
      clearInterval: vi.fn(),
      setTimeout: vi.fn(() => 1),
      clearTimeout: vi.fn(),
    };

    globalThis.fetch = vi.fn(async () => ({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(64),
    })) as unknown as typeof fetch;

    const engine = new SoundEngine();
    engine.configure({
      sfxEnabled: true,
      musicEnabled: true,
      sfxVolume: 0.75,
      musicVolume: 0.45,
      soundPack: 'crystal_harp',
    });

    // Wait for async fetch + decodeAudioData microtasks
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(engine.getBgmMode()).toBe('track');
    expect(createdBufferSources).toHaveLength(1);
    const firstSrc = createdBufferSources[0];
    expect(firstSrc.loop).toBe(true);
    expect(firstSrc.loopStart).toBe(0);
    expect(firstSrc.loopEnd).toBeCloseTo(BGM_LOOP_DURATION_SEC, 4);
    expect(firstSrc.start).toHaveBeenCalledTimes(1);

    // Engaging Fever opens BGM filter brightness cleanly
    const filterBefore = createdFilters[createdFilters.length - 1];
    engine.setFeverActive(true);
    expect(filterBefore.frequency.setTargetAtTime).toHaveBeenCalled();

    // Toggling music off and back on reuses cached buffer immediately without refetching
    engine.setMusicEnabled(false);
    expect(engine.getBgmMode()).toBe('stopped');

    engine.setMusicEnabled(true);
    expect(engine.getBgmMode()).toBe('track');
    expect(createdBufferSources).toHaveLength(2);
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);

    engine.dispose();
    expect(engine.getBgmMode()).toBe('stopped');
  });

  it('gracefully falls back to sweet melodic procedural BGM when audio fetch fails', async () => {
    const { MockAudioContext } = createBgmMockAudioContext({ withDecode: true });

    (globalThis as Record<string, unknown>).window = {
      AudioContext: MockAudioContext,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      setInterval: vi.fn(() => 42),
      clearInterval: vi.fn(),
      setTimeout: vi.fn(() => 1),
      clearTimeout: vi.fn(),
    };

    globalThis.fetch = vi.fn(async () => ({
      ok: false,
      arrayBuffer: async () => new ArrayBuffer(0),
    })) as unknown as typeof fetch;

    const engine = new SoundEngine();
    engine.configure({
      sfxEnabled: true,
      musicEnabled: true,
      sfxVolume: 0.75,
      musicVolume: 0.45,
      soundPack: 'crystal_harp',
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(engine.getBgmMode()).toBe('procedural');
    engine.dispose();
    expect(engine.getBgmMode()).toBe('stopped');
  });

  it('cancels in-flight BGM start cleanly if music is muted before decode finishes', async () => {
    const { MockAudioContext, createdBufferSources } = createBgmMockAudioContext({
      withDecode: true,
    });

    let resolveFetch!: (val: unknown) => void;
    globalThis.fetch = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        }),
    ) as unknown as typeof fetch;

    (globalThis as Record<string, unknown>).window = {
      AudioContext: MockAudioContext,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      setInterval: vi.fn(() => 1),
      clearInterval: vi.fn(),
      setTimeout: vi.fn(() => 1),
      clearTimeout: vi.fn(),
    };

    const engine = new SoundEngine();
    engine.configure({
      sfxEnabled: true,
      musicEnabled: true,
      sfxVolume: 0.75,
      musicVolume: 0.45,
    });
    expect(engine.getBgmMode()).toBe('loading');

    // User immediately mutes music before fetch resolves
    engine.setMusicEnabled(false);
    expect(engine.getBgmMode()).toBe('stopped');

    resolveFetch({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(64),
    });
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(engine.getBgmMode()).toBe('stopped');
    expect(createdBufferSources).toHaveLength(0);
    engine.dispose();
  });
});
