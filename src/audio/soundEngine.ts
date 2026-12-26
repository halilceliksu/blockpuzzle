import type { BoosterType, GemType, SoundPackId } from '../types/game';

export interface SoundEngineSettings {
  sfxEnabled: boolean;
  musicEnabled: boolean;
  sfxVolume: number;
  musicVolume: number;
  soundPack?: SoundPackId;
}

interface ToneOptions {
  freq: number;
  endFreq?: number;
  type?: OscillatorType;
  startTime: number;
  attack: number;
  duration: number;
  gain: number;
  filterFreq?: number;
  filterQ?: number;
  detune?: number;
  destination?: AudioNode;
}

interface AmbientNodes {
  oscillators: OscillatorNode[];
  voiceGains: GainNode[];
  feverOsc: OscillatorNode;
  feverGain: GainNode;
  filter: BiquadFilterNode;
  breathGain: GainNode;
  padGain: GainNode;
  lfo: OscillatorNode;
  lfoFilterGain: GainNode;
  lfoAmpGain: GainNode;
}

interface SoundPackProfile {
  ambientFilterCutoff: number;
  ambientLfoDepth: number;
  ambientDetuneCents: number;
  decayScale: number;
  filterCutoff: number;
  filterQ: number;
}

const SOUND_PACK_PROFILES: Record<SoundPackId, SoundPackProfile> = {
  crystal_harp: {
    ambientFilterCutoff: 520,
    ambientLfoDepth: 160,
    ambientDetuneCents: 4,
    decayScale: 1.0,
    filterCutoff: 3600,
    filterQ: 0.75,
  },
  artisan_wood: {
    ambientFilterCutoff: 390,
    ambientLfoDepth: 110,
    ambientDetuneCents: 2,
    decayScale: 0.72,
    filterCutoff: 1480,
    filterQ: 1.85,
  },
  celestial_synth: {
    ambientFilterCutoff: 660,
    ambientLfoDepth: 220,
    ambientDetuneCents: 8,
    decayScale: 1.28,
    filterCutoff: 2550,
    filterQ: 1.15,
  },
};

/**
 * Extended C Major Pentatonic ladder covering 12 dynamic combo streak anchors
 * (E4 -> G6) plus upper shimmering extension notes for multi-line arpeggios.
 */
const PENTATONIC_COMBO_LADDER = [
  329.63,  // 1: E4
  392.0,   // 2: G4
  440.0,   // 3: A4
  523.25,  // 4: C5
  587.33,  // 5: D5
  659.25,  // 6: E5
  783.99,  // 7: G5
  880.0,   // 8: A5
  1046.5,  // 9: C6
  1174.66, // 10: D6
  1318.51, // 11: E6
  1567.98, // 12: G6
  1760.0,  // ext: A6
  2093.0,  // ext: C7
  2349.32, // ext: D7
  2637.02, // ext: E7
] as const;

const AMBIENT_CHORDS: ReadonlyArray<readonly [number, number, number, number]> = [
  [130.81, 196.0, 293.66, 329.63], // Cmaj9 pentatonic
  [110.0, 196.0, 246.94, 329.63],  // Am9 pentatonic
  [174.61, 220.0, 261.63, 329.63], // Fmaj9 pentatonic
  [146.83, 196.0, 261.63, 329.63], // G6sus4 pentatonic
];

const AMBIENT_CHORD_INTERVAL_MS = 7500;
const GAIN_FLOOR = 0.0001;
const TENSION_CUE_COOLDOWN_MS = 3000;
const GEM_CASCADE_STAGGER_SEC = 0.042;
const GEM_CASCADE_MAX_VOICES = 8;
const GEM_CASCADE_SEMITONES = [0, 2, 4, 7, 9, 12, 14, 16] as const;

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/**
 * Perceptual exponential volume curve (v^1.8) for natural loudness scaling
 * across the entire 0..1 slider range.
 */
function perceptualVolume(value: number): number {
  const v = clamp01(value);
  return v <= 0 ? 0 : Math.pow(v, 1.8);
}

function isValidSoundPack(pack: unknown): pack is SoundPackId {
  return pack === 'crystal_harp' || pack === 'artisan_wood' || pack === 'celestial_synth';
}

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const win = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

function isAudioContextPaused(ctx: AudioContext): boolean {
  const state = ctx.state as string;
  return state === 'suspended' || state === 'interrupted';
}

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private sfxMasterGain: GainNode | null = null;
  private musicMasterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private sfxEnabled = true;
  private musicEnabled = false;
  private sfxVolume = 0.75;
  private musicVolume = 0.35;
  private soundPack: SoundPackId = 'crystal_harp';
  private feverActive = false;

  private ambientNodes: AmbientNodes | null = null;
  private ambientTimerId: number | null = null;
  private ambientChordIndex = 0;
  private readonly cleanupTimers = new Set<number>();

  private gestureListenersAttached = false;
  private visibilityListenerAttached = false;
  private pausedByVisibility = false;
  private lastTensionCueMs = 0;

  private readonly handleFirstGesture = (): void => {
    this.unlock();
  };

  private readonly handleVisibilityChange = (): void => {
    if (typeof document === 'undefined') return;
    if (document.hidden) {
      this.pausedByVisibility = true;
      this.stopAmbientPad(false);
      if (this.ctx && this.ctx.state === 'running') {
        try {
          void this.ctx.suspend().catch(() => undefined);
        } catch {
          // Ignore suspend failures
        }
      }
    } else if (this.pausedByVisibility) {
      this.pausedByVisibility = false;
      if (this.ctx && isAudioContextPaused(this.ctx)) {
        this.resume();
      } else if (this.ctx && this.ctx.state === 'running' && this.musicEnabled) {
        this.startAmbientPad();
      }
    }
  };

  constructor() {
    this.attachGestureUnlockListeners();
    this.attachVisibilityListener();
  }

  public configure(settings: SoundEngineSettings): void {
    const prevMusicEnabled = this.musicEnabled;
    const prevSoundPack = this.soundPack;

    this.sfxEnabled = Boolean(settings.sfxEnabled);
    this.musicEnabled = Boolean(settings.musicEnabled);
    this.sfxVolume = clamp01(settings.sfxVolume);
    this.musicVolume = clamp01(settings.musicVolume);
    if (settings.soundPack && isValidSoundPack(settings.soundPack)) {
      this.soundPack = settings.soundPack;
    }

    this.syncMasterGains();
    if (prevSoundPack !== this.soundPack) {
      this.syncAmbientCharacter();
    }

    if (this.musicEnabled && !this.isDocumentHidden()) {
      if (this.ctx && this.ctx.state === 'running') {
        this.startAmbientPad();
      } else if (!prevMusicEnabled) {
        // Attempt lazy start if a context is already unlocked or can run immediately
        const ctx = this.ensureContext(false);
        if (ctx && ctx.state === 'running') {
          this.startAmbientPad();
        }
      }
    } else {
      this.stopAmbientPad();
    }
  }

  public setSfxEnabled(enabled: boolean): void {
    this.configure({
      sfxEnabled: enabled,
      musicEnabled: this.musicEnabled,
      sfxVolume: this.sfxVolume,
      musicVolume: this.musicVolume,
      soundPack: this.soundPack,
    });
  }

  public setMusicEnabled(enabled: boolean): void {
    this.configure({
      sfxEnabled: this.sfxEnabled,
      musicEnabled: enabled,
      sfxVolume: this.sfxVolume,
      musicVolume: this.musicVolume,
      soundPack: this.soundPack,
    });
  }

  public setSfxVolume(volume: number): void {
    this.configure({
      sfxEnabled: this.sfxEnabled,
      musicEnabled: this.musicEnabled,
      sfxVolume: volume,
      musicVolume: this.musicVolume,
      soundPack: this.soundPack,
    });
  }

  public setMusicVolume(volume: number): void {
    this.configure({
      sfxEnabled: this.sfxEnabled,
      musicEnabled: this.musicEnabled,
      sfxVolume: this.sfxVolume,
      musicVolume: volume,
      soundPack: this.soundPack,
    });
  }

  public setSoundPack(pack: SoundPackId): void {
    if (!isValidSoundPack(pack)) return;
    this.soundPack = pack;
    this.syncAmbientCharacter();
  }

  public getSoundPack(): SoundPackId {
    return this.soundPack;
  }

  public setFeverActive(active: boolean): void {
    const next = Boolean(active);
    if (this.feverActive === next) return;
    this.feverActive = next;
    this.syncAmbientCharacter();
  }

  public isFeverActive(): boolean {
    return this.feverActive;
  }

  public unlock(): void {
    const ctx = this.ensureContext(true);
    if (!ctx) return;

    if (ctx.state === 'running') {
      this.detachGestureUnlockListeners();
      if (this.musicEnabled && !this.isDocumentHidden()) {
        this.startAmbientPad();
      }
      return;
    }

    if (isAudioContextPaused(ctx)) {
      this.resume();
    }
  }

  /**
   * Resumes a suspended or mobile-OS 'interrupted' AudioContext safely and
   * restarts the ambient soundscape when permitted.
   */
  public resume(): void {
    const ctx = this.ctx;
    if (!ctx || this.isDocumentHidden()) return;
    if ((ctx.state as string) !== 'suspended' && (ctx.state as string) !== 'interrupted') {
      return;
    }
    try {
      void ctx
        .resume()
        .then(() => {
          if (this.ctx && this.ctx.state === 'running') {
            this.detachGestureUnlockListeners();
            if (this.musicEnabled && !this.isDocumentHidden()) {
              this.startAmbientPad();
            }
          }
        })
        .catch(() => undefined);
    } catch {
      // Safely ignore locked/interrupted context resume errors
    }
  }

  public dispose(): void {
    this.detachGestureUnlockListeners();
    this.detachVisibilityListener();
    this.stopAmbientPad(true);
    if (typeof window !== 'undefined') {
      this.cleanupTimers.forEach((timerId) => window.clearTimeout(timerId));
    }
    this.cleanupTimers.clear();
    if (this.compressor) {
      try {
        this.compressor.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    }
    if (this.ctx) {
      try {
        void this.ctx.close().catch(() => undefined);
      } catch {
        // Ignore close errors
      }
    }
    this.ctx = null;
    this.compressor = null;
    this.sfxMasterGain = null;
    this.musicMasterGain = null;
    this.noiseBuffer = null;
    this.pausedByVisibility = false;
    this.lastTensionCueMs = 0;
  }

  /**
   * Plays a pleasant 3-note signature motif so Settings lets players audition each pack live.
   */
  public playSoundPackPreview(pack: SoundPackId): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const activePack = isValidSoundPack(pack) ? pack : this.soundPack;
    const now = ctx.currentTime;

    const motif = [523.25, 659.25, 783.99] as const; // C5 -> E5 -> G5
    const step = activePack === 'artisan_wood' ? 0.092 : activePack === 'celestial_synth' ? 0.115 : 0.098;

    motif.forEach((freq, idx) => {
      const t = now + idx * step;
      const isFinal = idx === motif.length - 1;
      this.playPackNote({
        freq,
        startTime: t,
        duration: isFinal ? 0.56 : 0.3,
        gain: isFinal ? 0.175 : 0.145,
        pack: activePack,
        brightness: isFinal ? 0.6 : 0.4,
      });
    });

    // Subtle pack-signature flourish on the final chord
    const finishTime = now + step * 2 + 0.015;
    if (activePack === 'crystal_harp') {
      this.playCrystalBell(1046.5, finishTime, 0.085, 0.52, 0.62);
    } else if (activePack === 'artisan_wood') {
      this.playTone({
        freq: 261.63,
        type: 'triangle',
        startTime: now,
        attack: 0.003,
        duration: 0.22,
        gain: 0.14,
        filterFreq: 860,
        filterQ: 1.9,
      });
      this.playFilteredNoise({
        startTime: finishTime,
        duration: 0.018,
        filterType: 'bandpass',
        startFreq: 980,
        endFreq: 680,
        q: 2.8,
        gain: 0.055,
      });
    } else {
      // Celestial synth lush fifth-octave halo
      this.playTone({
        freq: 1046.5,
        detune: -7,
        type: 'triangle',
        startTime: finishTime,
        attack: 0.035,
        duration: 0.72,
        gain: 0.065,
        filterFreq: 2600,
      });
      this.playTone({
        freq: 1046.5,
        detune: 7,
        type: 'sine',
        startTime: finishTime,
        attack: 0.035,
        duration: 0.72,
        gain: 0.06,
      });
    }
  }

  /**
   * Silky soft ascending lift tailored to the active sound pack & Fever brilliance.
   */
  public playPickup(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const feverBoost = this.feverActive ? 1.12 : 1.0;

    if (this.soundPack === 'artisan_wood') {
      // Warm hollow bamboo lift tap
      this.playTone({
        freq: 340,
        endFreq: 470,
        type: 'triangle',
        startTime: now,
        attack: 0.003,
        duration: 0.105,
        gain: 0.2,
        filterFreq: 1280 * feverBoost,
        filterQ: 2.0,
      });
      this.playTone({
        freq: 680,
        endFreq: 860,
        type: 'sine',
        startTime: now + 0.003,
        attack: 0.003,
        duration: 0.07,
        gain: 0.065,
        filterFreq: 1900,
      });
      this.playFilteredNoise({
        startTime: now,
        duration: 0.014,
        filterType: 'bandpass',
        startFreq: 960,
        endFreq: 720,
        q: 3.0,
        gain: 0.045,
      });
    } else if (this.soundPack === 'celestial_synth') {
      // Ethereal dual-detuned synth lift
      this.playTone({
        freq: 493.88,
        endFreq: 659.25,
        detune: -7,
        type: 'triangle',
        startTime: now,
        attack: 0.014,
        duration: 0.19,
        gain: 0.12,
        filterFreq: 2500 * feverBoost,
      });
      this.playTone({
        freq: 493.88,
        endFreq: 659.25,
        detune: 7,
        type: 'sine',
        startTime: now,
        attack: 0.014,
        duration: 0.21,
        gain: 0.11,
      });
    } else {
      // Crystal harp: silky soft ascending crystal pluck (520Hz -> 680Hz)
      this.playTone({
        freq: 520,
        endFreq: 680,
        type: 'sine',
        startTime: now,
        attack: 0.006,
        duration: 0.145,
        gain: 0.18,
        filterFreq: 3400 * feverBoost,
      });

      this.playTone({
        freq: 1040,
        endFreq: 1360,
        type: 'sine',
        startTime: now + 0.004,
        attack: 0.005,
        duration: 0.095,
        gain: 0.06,
        filterFreq: 3800 * feverBoost,
      });
    }

    if (this.feverActive) {
      this.playTone({
        freq: 1318.51,
        endFreq: 1567.98,
        type: 'sine',
        startTime: now + 0.006,
        attack: 0.006,
        duration: 0.12,
        gain: 0.04,
        filterFreq: 4400,
      });
    }
  }

  /**
   * Satisfying tactile placement click adapted for soundPack & Fever harmonic lift.
   */
  public playPlace(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const feverLift = this.feverActive ? 1.18 : 1.0;

    if (this.soundPack === 'artisan_wood') {
      // Woodoku-inspired resonant hollow rosewood block knock
      this.playTone({
        freq: 178,
        endFreq: 128,
        type: 'triangle',
        startTime: now,
        attack: 0.002,
        duration: 0.095,
        gain: 0.28,
        filterFreq: 560 * feverLift,
        filterQ: 2.1,
      });
      this.playTone({
        freq: 392,
        endFreq: 356,
        type: 'triangle',
        startTime: now + 0.002,
        attack: 0.002,
        duration: 0.082,
        gain: 0.155,
        filterFreq: 1350 * feverLift,
        filterQ: 2.2,
      });
      this.playTone({
        freq: 1560,
        type: 'sine',
        startTime: now,
        attack: 0.001,
        duration: 0.032,
        gain: 0.05,
        filterFreq: 2200,
      });
      this.playFilteredNoise({
        startTime: now,
        duration: 0.02,
        filterType: 'bandpass',
        startFreq: 860,
        endFreq: 540,
        q: 2.9,
        gain: 0.085,
      });
    } else if (this.soundPack === 'celestial_synth') {
      // Tetris Effect-inspired velvety warm synth-marimba pulse
      this.playTone({
        freq: 210,
        endFreq: 152,
        type: 'sine',
        startTime: now,
        attack: 0.004,
        duration: 0.145,
        gain: 0.24,
      });
      this.playTone({
        freq: 523.25,
        detune: -7,
        type: 'triangle',
        startTime: now + 0.002,
        attack: 0.008,
        duration: 0.175,
        gain: 0.11,
        filterFreq: 2200 * feverLift,
      });
      this.playTone({
        freq: 523.25,
        detune: 7,
        type: 'sine',
        startTime: now + 0.002,
        attack: 0.008,
        duration: 0.19,
        gain: 0.1,
      });
      this.playTone({
        freq: 783.99,
        type: 'sine',
        startTime: now + 0.005,
        attack: 0.01,
        duration: 0.15,
        gain: 0.045,
        filterFreq: 3200,
      });
    } else {
      // Classic AURELIA crystal harp: warm 190Hz woody thump + 540Hz glassy overtone
      this.playTone({
        freq: 215,
        endFreq: 160,
        type: 'triangle',
        startTime: now,
        attack: 0.003,
        duration: 0.11,
        gain: 0.24,
        filterFreq: 640 * feverLift,
        filterQ: 0.9,
      });

      this.playTone({
        freq: 190,
        endFreq: 142,
        type: 'sine',
        startTime: now,
        attack: 0.003,
        duration: 0.125,
        gain: 0.22,
      });

      this.playTone({
        freq: 540,
        endFreq: 534,
        type: 'sine',
        startTime: now + 0.002,
        attack: 0.003,
        duration: 0.115,
        gain: 0.14,
        filterFreq: 2800 * feverLift,
      });

      this.playTone({
        freq: 1080,
        type: 'sine',
        startTime: now + 0.002,
        attack: 0.002,
        duration: 0.065,
        gain: 0.045,
      });

      this.playFilteredNoise({
        startTime: now,
        duration: 0.018,
        filterType: 'bandpass',
        startFreq: 1350,
        endFreq: 900,
        q: 2.0,
        gain: 0.055,
      });
    }

    // Aurelia Fever golden harmonic lift on placement
    if (this.feverActive) {
      this.playCrystalBell(1046.5, now + 0.006, 0.048, 0.18, 0.55);
      this.playTone({
        freq: 1567.98,
        type: 'sine',
        startTime: now + 0.014,
        attack: 0.006,
        duration: 0.15,
        gain: 0.032,
        filterFreq: 4800,
      });
    }
  }

  /**
   * Gentle muted low thud (140Hz -> 105Hz) — never annoying or harsh.
   */
  public playInvalid(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    this.playTone({
      freq: 140,
      endFreq: 105,
      type: 'sine',
      startTime: now,
      attack: 0.008,
      duration: 0.16,
      gain: 0.19,
      filterFreq: 320,
    });

    // Soft muted wooden tail tap
    this.playTone({
      freq: 118,
      endFreq: 96,
      type: 'triangle',
      startTime: now + 0.065,
      attack: 0.008,
      duration: 0.13,
      gain: 0.08,
      filterFreq: 250,
    });
  }

  /**
   * Whisper-quiet tactile wooden-glass double-tap (260Hz -> 210Hz) for
   * non-punishing soft declines (e.g., rotating symmetric O4/DOT1 or Hold already used).
   */
  public playSoftDeny(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // First gentle wooden-glass tap (260Hz -> 210Hz)
    this.playTone({
      freq: 260,
      endFreq: 210,
      type: 'triangle',
      startTime: now,
      attack: 0.004,
      duration: 0.068,
      gain: 0.095,
      filterFreq: 920,
      filterQ: 1.25,
    });
    this.playTone({
      freq: 520,
      endFreq: 420,
      type: 'sine',
      startTime: now,
      attack: 0.003,
      duration: 0.044,
      gain: 0.034,
      filterFreq: 1450,
    });

    // Subtle softer second double-tap echo (230Hz -> 195Hz)
    this.playTone({
      freq: 230,
      endFreq: 195,
      type: 'sine',
      startTime: now + 0.062,
      attack: 0.004,
      duration: 0.064,
      gain: 0.068,
      filterFreq: 760,
    });
  }

  /**
   * Crisp uplifting 2-note crystalline hourglass sparkle (A5 -> E6)
   * triggered when a Blitz line clear awards bonus seconds.
   */
  public playTimeBonus(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Delicate hourglass crystal sand shimmer
    this.playFilteredNoise({
      startTime: now,
      duration: 0.095,
      filterType: 'bandpass',
      startFreq: 2400,
      endFreq: 4800,
      q: 2.3,
      gain: 0.036,
    });

    // Uplifting 2-note crystalline fifth sparkle (A5 -> E6)
    this.playCrystalBell(880.0, now, 0.12, 0.26, 0.56);
    this.playCrystalBell(1318.51, now + 0.064, 0.132, 0.38, 0.66);

    // Subtle high hourglass glint
    this.playTone({
      freq: 2637.02,
      type: 'sine',
      startTime: now + 0.072,
      attack: 0.004,
      duration: 0.2,
      gain: 0.034,
      filterFreq: 5800,
    });
  }

  /**
   * 12-Step Dynamic Pitch-Climbing Combo Scale (Block Blast! / Tetris).
   * Smoothly ascends a 12-note major pentatonic ladder as streak climbs (1..12),
   * adding extra sparkling fifth/octave overtones for 2/3/4+ multi-clears and
   * warm pitch-ceiling filtering at towering 9x–12x streaks.
   */
  public playLineClear(linesCleared: number, streak: number): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const clampedLines = Math.max(1, Math.floor(linesCleared || 1));
    const clampedStreak = Math.min(12, Math.max(1, Math.floor(streak || 1)));
    const comboStep = clampedStreak - 1; // 0..11
    const anchorFreq = PENTATONIC_COMBO_LADDER[comboStep];

    // High-streak pitch-ceiling warmth: gently soften upper harmonics & warm cutoff for 9x–12x
    const highStreakRatio = clampedStreak >= 9 ? (clampedStreak - 8) / 4 : 0; // 0..1
    const warmCutoffScale = 1 - highStreakRatio * 0.28; // 1.0 -> 0.72
    const upperHarmonicScale = 1 - highStreakRatio * 0.38; // 1.0 -> 0.62
    const ceilingFilterFreq =
      clampedStreak >= 9 ? Math.round(4400 - highStreakRatio * 1200) : undefined;

    const noteCount =
      clampedLines === 1
        ? 4
        : clampedLines === 2
          ? 5
          : clampedLines === 3
            ? 6
            : 8;

    const stepSec =
      this.soundPack === 'artisan_wood'
        ? 0.044
        : clampedLines >= 3
          ? 0.046
          : 0.052;

    // Warm resonant foundation for 2+ multi-line clears
    if (clampedLines >= 2) {
      const rootFreq = Math.max(164.81, anchorFreq * 0.5);
      const foundationBoost = 1 + highStreakRatio * 0.12;
      this.playTone({
        freq: rootFreq,
        type: 'triangle',
        startTime: now,
        attack: 0.022,
        duration: 0.56 + Math.min(clampedLines, 4) * 0.11,
        gain: 0.115 * foundationBoost,
        filterFreq: (this.soundPack === 'artisan_wood' ? 680 : 960) * warmCutoffScale,
      });

      // Harmonic perfect fifth warmth
      this.playTone({
        freq: rootFreq * 1.4983,
        type: 'sine',
        startTime: now + 0.024,
        attack: 0.026,
        duration: 0.62 + Math.min(clampedLines, 4) * 0.11,
        gain: 0.088 * foundationBoost,
      });
    }

    // Climb smoothly along the 12-step major pentatonic ladder
    const maxStartIdx = PENTATONIC_COMBO_LADDER.length - noteCount;
    const arpeggioStart = Math.min(comboStep, Math.max(0, maxStartIdx));

    for (let i = 0; i < noteCount; i += 1) {
      const scaleIdx = Math.min(PENTATONIC_COMBO_LADDER.length - 1, arpeggioStart + i);
      const baseFreq = PENTATONIC_COMBO_LADDER[scaleIdx];
      const t = now + i * stepSec;
      const noteDuration = 0.32 + i * 0.038 + Math.min(clampedLines, 4) * 0.045;
      const noteGain = 0.138 + Math.min(clampedLines - 1, 3) * 0.014;

      this.playPackNote({
        freq: baseFreq,
        startTime: t,
        duration: noteDuration,
        gain: noteGain,
        brightness: (0.35 + (comboStep / 11) * 0.35) * upperHarmonicScale,
        warmCutoffScale,
        harmonicGainScale: upperHarmonicScale,
      });

      // 2+ line clears: sparkling perfect fifth overtone
      if (clampedLines >= 2 && baseFreq * 1.4983 < 3600) {
        this.playTone({
          freq: baseFreq * 1.4983,
          type: 'sine',
          startTime: t + 0.008,
          attack: 0.005,
          duration: noteDuration * 0.78,
          gain: (0.044 + Math.min(clampedLines - 2, 2) * 0.012) * upperHarmonicScale,
          filterFreq: (this.soundPack === 'artisan_wood' ? 2400 : 5400) * warmCutoffScale,
        });
      }

      // 3+ line clears (or pinnacle notes): shimmering octave chime
      if ((clampedLines >= 3 || i >= noteCount - 1) && baseFreq * 2 < 4400) {
        this.playCrystalBell(
          baseFreq * 2,
          t + 0.01,
          (0.042 + Math.min(clampedLines - 1, 3) * 0.014) * upperHarmonicScale,
          noteDuration * 0.8,
          (clampedLines >= 3 ? 0.58 : 0.35) * upperHarmonicScale,
          ceilingFilterFreq,
          upperHarmonicScale,
        );
      }
    }

    // Highlight the exact 12-step combo ladder pinnacle bell for unmistakable pitch-climb feedback
    if (comboStep >= 1) {
      const accentTime = now + (noteCount - 1) * stepSec + 0.02;
      const pinnacleFreq = Math.min(2637.02, anchorFreq * (comboStep >= 8 ? 1.5 : 2));
      this.playCrystalBell(
        pinnacleFreq,
        accentTime,
        (0.068 + (comboStep / 11) * 0.032) * upperHarmonicScale,
        0.48,
        (0.45 + (comboStep / 11) * 0.3) * upperHarmonicScale,
        ceilingFilterFreq,
        upperHarmonicScale,
      );
    }

    // Grand 4+ line radiant sparkle crown
    if (clampedLines >= 4) {
      const crownTime = now + noteCount * stepSec;
      const crownFreq = Math.min(2093.0, anchorFreq * 2);
      this.playCrystalBell(
        crownFreq,
        crownTime,
        0.105 * upperHarmonicScale,
        0.72,
        0.68 * upperHarmonicScale,
        ceilingFilterFreq,
        upperHarmonicScale,
      );
      this.playCrystalBell(
        Math.min(2793.83, crownFreq * 1.4983),
        crownTime + 0.055,
        0.08 * upperHarmonicScale,
        0.78,
        0.65 * upperHarmonicScale,
        ceilingFilterFreq,
        upperHarmonicScale,
      );
    }
  }

  /**
   * Geometric resonant harmonic chord chime for 3x3 Blockudoku subgrid clears.
   */
  public playSubgridClear(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Grounded 3x3 resonant root anchor
    this.playTone({
      freq: 261.63, // C4
      type: 'triangle',
      startTime: now,
      attack: 0.01,
      duration: 0.62,
      gain: 0.145,
      filterFreq: this.soundPack === 'artisan_wood' ? 880 : 1450,
    });

    // Interlocking geometric triad bloom (C5, G5, D6)
    const lockTriad = [523.25, 783.99, 1174.66] as const;
    lockTriad.forEach((freq, idx) => {
      this.playPackNote({
        freq,
        startTime: now + idx * 0.036,
        duration: 0.48 + idx * 0.06,
        gain: 0.135 - idx * 0.012,
        brightness: 0.55,
      });
    });

    // Sparkling 3-corner finish shimmer (E5 -> B5 -> E6)
    const sparkle = [659.25, 987.77, 1318.51] as const;
    sparkle.forEach((freq, idx) => {
      this.playCrystalBell(freq, now + 0.11 + idx * 0.042, 0.085 - idx * 0.01, 0.45, 0.62);
    });
  }

  /**
   * Radiant rising golden chord shimmer when Aurelia Fever activates (Tetris Effect).
   */
  public playFeverStart(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Silky rising air shimmer sweep
    this.playFilteredNoise({
      startTime: now,
      duration: 0.58,
      filterType: 'bandpass',
      startFreq: 340,
      endFreq: 3600,
      q: 1.3,
      gain: 0.095,
    });

    // Deep golden foundation swell (C3)
    this.playTone({
      freq: 130.81,
      type: 'sine',
      startTime: now,
      attack: 0.14,
      duration: 1.15,
      gain: 0.18,
    });

    // Rising lush major-9th golden chord sweep (C4, G4, D5, E5, B5, D6, G6)
    const riseNotes = [261.63, 392.0, 587.33, 659.25, 987.77, 1174.66, 1567.98] as const;
    riseNotes.forEach((freq, idx) => {
      const t = now + idx * 0.058;
      this.playTone({
        freq,
        detune: idx % 2 === 0 ? -5 : 5,
        type: idx < 3 ? 'triangle' : 'sine',
        startTime: t,
        attack: 0.055,
        duration: 0.92 - idx * 0.04,
        gain: 0.105 - idx * 0.006,
        filterFreq: 2800,
      });
    });

    // Radiant golden sparkle crest
    const crown = [1318.51, 1567.98, 1975.53, 2349.32] as const;
    crown.forEach((freq, idx) => {
      this.playCrystalBell(freq, now + 0.24 + idx * 0.06, 0.088 - idx * 0.01, 0.68, 0.72);
    });
  }

  /**
   * Cool silky 2-note descending-then-resolving rewind chime for Undo.
   */
  public playUndo(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Gentle silky reverse air brush
    this.playFilteredNoise({
      startTime: now,
      duration: 0.15,
      filterType: 'bandpass',
      startFreq: 1850,
      endFreq: 680,
      q: 1.5,
      gain: 0.042,
    });

    // Note 1: smooth silky descending rewind (E5 -> C5)
    this.playTone({
      freq: 659.25,
      endFreq: 523.25,
      type: 'sine',
      startTime: now,
      attack: 0.008,
      duration: 0.13,
      gain: 0.145,
      filterFreq: 2400,
    });

    // Note 2: gentle resolving settle (A4 -> C5)
    this.playTone({
      freq: 440.0,
      endFreq: 523.25,
      type: 'triangle',
      startTime: now + 0.088,
      attack: 0.01,
      duration: 0.21,
      gain: 0.125,
      filterFreq: 2100,
    });
    this.playTone({
      freq: 523.25,
      type: 'sine',
      startTime: now + 0.115,
      attack: 0.012,
      duration: 0.19,
      gain: 0.08,
    });
  }

  /**
   * Crisp mechanical luxury watch-bezel click for Piece Rotate.
   */
  public playRotate(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Precision escapement micro-transient
    this.playFilteredNoise({
      startTime: now,
      duration: 0.015,
      filterType: 'bandpass',
      startFreq: 2700,
      endFreq: 1850,
      q: 3.4,
      gain: 0.085,
    });

    // Primary crisp bezel tick
    this.playTone({
      freq: 1480,
      endFreq: 960,
      type: 'sine',
      startTime: now,
      attack: 0.001,
      duration: 0.026,
      gain: 0.115,
      filterFreq: 3800,
    });

    // Subtle secondary detent settle
    this.playTone({
      freq: 1880,
      endFreq: 1520,
      type: 'triangle',
      startTime: now + 0.022,
      attack: 0.001,
      duration: 0.02,
      gain: 0.055,
      filterFreq: 4200,
    });
  }

  /**
   * Soft velvet vault whoosh + chime for Hold / Swap Vault.
   */
  public playHoldSwap(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Velvet vault air sweep
    this.playFilteredNoise({
      startTime: now,
      duration: 0.2,
      filterType: 'bandpass',
      startFreq: 440,
      endFreq: 1620,
      q: 1.35,
      gain: 0.068,
    });

    // Glowing dual-note vault chime (D5 -> A5)
    this.playPackNote({
      freq: 587.33,
      startTime: now + 0.018,
      duration: 0.24,
      gain: 0.13,
      brightness: 0.42,
    });
    this.playPackNote({
      freq: 880.0,
      startTime: now + 0.082,
      duration: 0.32,
      gain: 0.145,
      brightness: 0.55,
    });
  }

  /**
   * Gentle crystalline ping for Smart Hint spotlight.
   */
  public playHint(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    this.playCrystalBell(1174.66, now, 0.115, 0.38, 0.58);
    this.playCrystalBell(1760.0, now + 0.056, 0.068, 0.34, 0.62);
  }

  /**
   * Clean soft horological clock tick for Blitz final 10 seconds.
   */
  public playTickWarning(urgent = false): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    this.playFilteredNoise({
      startTime: now,
      duration: 0.011,
      filterType: 'bandpass',
      startFreq: urgent ? 2800 : 2100,
      endFreq: urgent ? 1900 : 1400,
      q: 3.2,
      gain: urgent ? 0.07 : 0.045,
    });

    this.playTone({
      freq: urgent ? 1174.66 : 880,
      endFreq: urgent ? 920 : 660,
      type: 'sine',
      startTime: now,
      attack: 0.002,
      duration: urgent ? 0.048 : 0.036,
      gain: urgent ? 0.13 : 0.095,
      filterFreq: 3400,
    });

    if (urgent) {
      this.playTone({
        freq: 1760,
        endFreq: 1568,
        type: 'sine',
        startTime: now + 0.048,
        attack: 0.002,
        duration: 0.042,
        gain: 0.058,
        filterFreq: 4200,
      });
    }
  }

  /**
   * Playful swell-up -> joyful cartoon BOOM! synced to the 360ms cute eye-bomb growth animation.
   */
  public playCuteBombBlast(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const boomAt = now + 0.34;

    // 1. Rapid bubbly cartoon swell-up (0.00s -> 0.34s matching 1× -> 1.65× -> 2.75× inflation!)
    this.playTone({
      freq: 210,
      endFreq: 690,
      type: 'sine',
      startTime: now,
      attack: 0.012,
      duration: 0.33,
      gain: 0.14,
    });
    // Two cute elastic puff-up blips during inflation surges
    this.playTone({
      freq: 330,
      endFreq: 470,
      type: 'triangle',
      startTime: now + 0.08,
      attack: 0.004,
      duration: 0.08,
      gain: 0.11,
      filterFreq: 1800,
    });
    this.playTone({
      freq: 460,
      endFreq: 720,
      type: 'triangle',
      startTime: now + 0.2,
      attack: 0.004,
      duration: 0.1,
      gain: 0.13,
      filterFreq: 2400,
    });

    // 2. At 0.34s: Huge bouncy joyful cartoon BOOM!
    this.playTone({
      freq: 300,
      endFreq: 52,
      type: 'sine',
      startTime: boomAt,
      attack: 0.004,
      duration: 0.32,
      gain: 0.3,
    });
    this.playTone({
      freq: 210,
      endFreq: 76,
      type: 'triangle',
      startTime: boomAt + 0.008,
      attack: 0.005,
      duration: 0.25,
      gain: 0.18,
      filterFreq: 1300,
    });

    // 3. Soft airy cartoon cloud-puff burst
    this.playFilteredNoise({
      startTime: boomAt + 0.01,
      duration: 0.28,
      filterType: 'bandpass',
      startFreq: 1850,
      endFreq: 360,
      q: 1.05,
      gain: 0.18,
    });

    // 4. Cheerful ascending cartoon sparkle fanfare (C5 -> E5 -> G5 -> C6 -> E6)
    const sparkles = [523.25, 659.25, 783.99, 1046.5, 1318.51] as const;
    sparkles.forEach((freq, idx) => {
      this.playCrystalBell(freq, boomAt + 0.04 + idx * 0.034, 0.1 - idx * 0.01, 0.36, 0.68);
    });
  }

  /**
   * Playful swell-up -> radiant jewel-beam sweep for Row / Column living arrow characters!
   */
  public playLaserBlast(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const fireAt = now + 0.25;

    // Quick bubbly elastic swell-up charge (0.00s -> 0.25s)
    this.playTone({
      freq: 280,
      endFreq: 860,
      type: 'sine',
      startTime: now,
      attack: 0.008,
      duration: 0.24,
      gain: 0.12,
    });
    this.playTone({
      freq: 440,
      endFreq: 760,
      type: 'triangle',
      startTime: now + 0.1,
      attack: 0.004,
      duration: 0.09,
      gain: 0.1,
      filterFreq: 2400,
    });

    // Sleek luminous beam glide at peak swell (0.25s)
    this.playTone({
      freq: 1960,
      endFreq: 415,
      type: 'triangle',
      startTime: fireAt,
      attack: 0.006,
      duration: 0.3,
      gain: 0.19,
      filterFreq: 3600,
    });
    this.playTone({
      freq: 2940,
      endFreq: 622,
      type: 'sine',
      startTime: fireAt + 0.004,
      attack: 0.005,
      duration: 0.26,
      gain: 0.12,
      filterFreq: 4800,
    });
    // Warm sub pulse under beam
    this.playTone({
      freq: 240,
      endFreq: 90,
      type: 'sine',
      startTime: fireAt,
      attack: 0.005,
      duration: 0.24,
      gain: 0.21,
    });
    // Airy energy swoosh
    this.playFilteredNoise({
      startTime: fireAt,
      duration: 0.28,
      filterType: 'bandpass',
      startFreq: 2800,
      endFreq: 520,
      q: 1.4,
      gain: 0.14,
    });
    // Sparkling jewel tail
    this.playCrystalBell(1318.51, fireAt + 0.07, 0.085, 0.36, 0.65);
    this.playCrystalBell(2093.0, fireAt + 0.12, 0.068, 0.4, 0.7);
  }

  /**
   * Playful swell-up -> kaleidoscopic crystal burst for living Prism characters!
   */
  public playPrismShatter(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const burstAt = now + 0.25;

    // Sparkling elastic prism swell-up charge (0.00s -> 0.25s)
    this.playTone({
      freq: 340,
      endFreq: 1080,
      type: 'sine',
      startTime: now,
      attack: 0.008,
      duration: 0.24,
      gain: 0.11,
    });
    this.playCrystalBell(783.99, now + 0.08, 0.075, 0.16, 0.58);

    // Faceted crystalline crack burst at peak swell
    this.playFilteredNoise({
      startTime: burstAt,
      duration: 0.095,
      filterType: 'bandpass',
      startFreq: 3400,
      endFreq: 6400,
      q: 2.0,
      gain: 0.14,
    });

    // Warm prismatic anchor
    this.playTone({
      freq: 523.25,
      type: 'triangle',
      startTime: burstAt,
      attack: 0.006,
      duration: 0.48,
      gain: 0.13,
      filterFreq: 2600,
    });

    // Iridescent 5-bell rainbow cascade
    const spectrum = [1046.5, 1318.51, 1567.98, 1975.53, 2637.02] as const;
    spectrum.forEach((freq, idx) => {
      this.playCrystalBell(freq, burstAt + 0.015 + idx * 0.028, 0.105 - idx * 0.01, 0.46 + idx * 0.06, 0.72);
    });
  }

  /**
   * Bouncy golden swell-up -> bright royal 2× coin-fanfare chime!
   */
  public playMultiplierBlast(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const popAt = now + 0.22;

    // Quick playful golden inflation swell
    this.playTone({
      freq: 300,
      endFreq: 920,
      type: 'sine',
      startTime: now,
      attack: 0.008,
      duration: 0.21,
      gain: 0.11,
    });

    // Bright royal golden 2× pop chord (G5 -> B5 -> D6 -> G6)
    this.playTone({
      freq: 392.0,
      type: 'triangle',
      startTime: popAt,
      attack: 0.006,
      duration: 0.42,
      gain: 0.13,
      filterFreq: 2200,
    });
    const fanfare = [783.99, 987.77, 1174.66, 1567.98] as const;
    fanfare.forEach((freq, idx) => {
      this.playCrystalBell(freq, popAt + idx * 0.026, 0.105 - idx * 0.01, 0.42 + idx * 0.05, 0.72);
    });
  }

  /**
   * Escalating golden victory bell for sequential 1-2-3 Star Stamps.
   */
  public playStarStamp(starIndex: 1 | 2 | 3): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Tactile gold-seal stamp impact
    this.playTone({
      freq: 230 + starIndex * 24,
      endFreq: 132,
      type: 'triangle',
      startTime: now,
      attack: 0.003,
      duration: 0.12,
      gain: 0.19,
      filterFreq: 760,
    });

    if (starIndex === 1) {
      this.playCrystalBell(783.99, now + 0.008, 0.15, 0.46, 0.5);   // G5
      this.playCrystalBell(1174.66, now + 0.036, 0.09, 0.42, 0.55); // D6
    } else if (starIndex === 2) {
      this.playTone({
        freq: 493.88, // B4
        type: 'triangle',
        startTime: now,
        attack: 0.008,
        duration: 0.48,
        gain: 0.1,
        filterFreq: 1900,
      });
      this.playCrystalBell(987.77, now + 0.008, 0.155, 0.52, 0.58);  // B5
      this.playCrystalBell(1479.98, now + 0.038, 0.105, 0.48, 0.62); // F#6
    } else {
      // Star 3: Crowning radiant golden chord bell
      this.playTone({
        freq: 392.0, // G4
        type: 'triangle',
        startTime: now,
        attack: 0.01,
        duration: 0.85,
        gain: 0.135,
        filterFreq: 2100,
      });
      const crown = [1174.66, 1567.98, 1975.53, 2349.32] as const; // D6, G6, B6, D7
      crown.forEach((freq, idx) => {
        this.playCrystalBell(freq, now + 0.01 + idx * 0.032, 0.14 - idx * 0.016, 0.72 + idx * 0.08, 0.7);
      });
    }
  }

  /**
   * Signature shimmering bell chime tailored for each gem type.
   */
  public playGemCollect(gem: GemType): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    this.scheduleGemVoice(gem, ctx.currentTime, 1, 1);
  }

  /**
   * Staggered gem cascade polyphony (up to 8 gems, +42ms micro-staggering,
   * ascending pentatonic shimmer +0,+2,+4,+7,+9,+12 semitones) so rich gem clears
   * sparkle like a chandelier without harsh audio stacking.
   */
  public playGemCascade(gems: GemType[]): void {
    if (!Array.isArray(gems) || gems.length === 0) return;
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const batch = gems.slice(0, GEM_CASCADE_MAX_VOICES);
    batch.forEach((gem, idx) => {
      const semitones = GEM_CASCADE_SEMITONES[idx] ?? 12;
      const pitchRatio = Math.pow(2, semitones / 12);
      const gainScale = Math.max(0.72, 1 - idx * 0.032);
      this.scheduleGemVoice(gem, now + idx * GEM_CASCADE_STAGGER_SEC, pitchRatio, gainScale);
    });
  }

  /**
   * Welcoming 3-note warm luxury chord arpeggio on level/board entrance,
   * styled to the active soundPack.
   */
  public playLevelStart(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Soft velvet foundation (C4)
    this.playTone({
      freq: 261.63,
      type: 'triangle',
      startTime: now,
      attack: 0.018,
      duration: 0.68,
      gain: 0.105,
      filterFreq: this.soundPack === 'artisan_wood' ? 920 : 1550,
    });

    // Welcoming 3-note arpeggio (C5 -> G5 -> B5)
    const entranceNotes = [523.25, 783.99, 987.77] as const;
    const step = this.soundPack === 'artisan_wood' ? 0.072 : 0.08;
    entranceNotes.forEach((freq, idx) => {
      const isFinal = idx === entranceNotes.length - 1;
      this.playPackNote({
        freq,
        startTime: now + idx * step,
        duration: isFinal ? 0.62 : 0.36,
        gain: isFinal ? 0.15 : 0.13,
        brightness: isFinal ? 0.58 : 0.42,
      });
    });
  }

  /**
   * Heroic ascending octave-fifth crystal chime when surviving a tight board (Clutch Save).
   */
  public playClutchSave(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Subtle rising shimmer lift
    this.playFilteredNoise({
      startTime: now,
      duration: 0.24,
      filterType: 'bandpass',
      startFreq: 780,
      endFreq: 3100,
      q: 1.5,
      gain: 0.065,
    });

    // Grounded heroic foundation (D4)
    this.playTone({
      freq: 293.66,
      type: 'triangle',
      startTime: now,
      attack: 0.012,
      duration: 0.62,
      gain: 0.125,
      filterFreq: 1650,
    });

    // Ascending octave-fifth crystal leap (D5 -> A5 -> D6 -> A6)
    const fanfare = [587.33, 880.0, 1174.66, 1760.0] as const;
    fanfare.forEach((freq, idx) => {
      this.playCrystalBell(
        freq,
        now + idx * 0.056,
        0.135 - idx * 0.014,
        0.48 + idx * 0.08,
        0.58 + idx * 0.05,
      );
    });
  }

  /**
   * Lush shimmering pearl major-7th harmonic bell for Harmony Bonus clears.
   */
  public playHarmonyBonus(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Soft pearl Cmaj7 / Fmaj7 velvet bloom (F4, A4, C5, E5)
    const padVoices = [349.23, 440.0, 523.25, 659.25] as const;
    padVoices.forEach((freq, idx) => {
      this.playTone({
        freq,
        detune: idx % 2 === 0 ? -4 : 4,
        type: idx === 0 ? 'triangle' : 'sine',
        startTime: now + idx * 0.014,
        attack: 0.06,
        duration: 0.9,
        gain: 0.075,
        filterFreq: 2100,
      });
    });

    // Shimmering pearl major-7th crystal bells (C6, E6, G6, B6)
    const pearlBells = [1046.5, 1318.51, 1567.98, 1975.53] as const;
    pearlBells.forEach((freq, idx) => {
      this.playCrystalBell(
        freq,
        now + 0.02 + idx * 0.048,
        0.105 - idx * 0.012,
        0.64 + idx * 0.07,
        0.64,
      );
    });
  }

  /**
   * Subtle warm double low-pass heartbeat pulse for critical board tension.
   * Internally throttled to at most once every 3 seconds so it never spams.
   */
  public playTensionCue(): void {
    const nowMs = Date.now();
    if (nowMs - this.lastTensionCueMs < TENSION_CUE_COOLDOWN_MS) {
      return;
    }

    const ctx = this.prepareSfx();
    if (!ctx) return;
    this.lastTensionCueMs = nowMs;
    const now = ctx.currentTime;

    // First warm muffled heartbeat pulse ("lub")
    this.playTone({
      freq: 76,
      endFreq: 54,
      type: 'sine',
      startTime: now,
      attack: 0.016,
      duration: 0.21,
      gain: 0.2,
      filterFreq: 200,
    });
    this.playTone({
      freq: 112,
      endFreq: 78,
      type: 'triangle',
      startTime: now,
      attack: 0.018,
      duration: 0.16,
      gain: 0.075,
      filterFreq: 190,
    });

    // Second slightly softer heartbeat pulse ("dub")
    this.playTone({
      freq: 84,
      endFreq: 58,
      type: 'sine',
      startTime: now + 0.21,
      attack: 0.014,
      duration: 0.24,
      gain: 0.15,
      filterFreq: 230,
    });
  }

  /**
   * Delicate light metallic coin chime for score/gold roll-ups & chest claims.
   */
  public playCoinTick(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    this.playTone({
      freq: 1480,
      type: 'sine',
      startTime: now,
      attack: 0.002,
      duration: 0.078,
      gain: 0.09,
    });
    this.playTone({
      freq: 2217.46,
      type: 'sine',
      startTime: now + 0.003,
      attack: 0.002,
      duration: 0.058,
      gain: 0.052,
      filterFreq: 5600,
    });
    this.playTone({
      freq: 3580,
      type: 'triangle',
      startTime: now,
      attack: 0.001,
      duration: 0.026,
      gain: 0.022,
      filterFreq: 5200,
    });
  }

  /**
   * Ultra-subtle ascending silk-and-crystal cue when opening a luxury modal.
   */
  public playModalOpen(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    this.playFilteredNoise({
      startTime: now,
      duration: 0.095,
      filterType: 'bandpass',
      startFreq: 480,
      endFreq: 1380,
      q: 1.4,
      gain: 0.032,
    });

    this.playTone({
      freq: 440.0,
      endFreq: 659.25,
      type: 'sine',
      startTime: now,
      attack: 0.008,
      duration: 0.135,
      gain: 0.072,
      filterFreq: 2600,
    });

    this.playTone({
      freq: 1318.51,
      type: 'sine',
      startTime: now + 0.028,
      attack: 0.006,
      duration: 0.095,
      gain: 0.028,
      filterFreq: 3800,
    });
  }

  /**
   * Ultra-subtle gentle descending velvet cue when closing a modal.
   */
  public playModalClose(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    this.playFilteredNoise({
      startTime: now,
      duration: 0.082,
      filterType: 'bandpass',
      startFreq: 1150,
      endFreq: 420,
      q: 1.4,
      gain: 0.026,
    });

    this.playTone({
      freq: 587.33,
      endFreq: 440.0,
      type: 'sine',
      startTime: now,
      attack: 0.006,
      duration: 0.105,
      gain: 0.064,
      filterFreq: 2100,
    });
  }

  /**
   * Crisp airy luxury tab / segment switch micro-click.
   */
  public playTabSwitch(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    this.playTone({
      freq: 740,
      endFreq: 980,
      type: 'sine',
      startTime: now,
      attack: 0.002,
      duration: 0.038,
      gain: 0.068,
      filterFreq: 3200,
    });

    this.playTone({
      freq: 1920,
      type: 'sine',
      startTime: now,
      attack: 0.001,
      duration: 0.015,
      gain: 0.024,
      filterFreq: 3600,
    });
  }

  /**
   * Rewarding golden royal-seal chime for Daily Quest & Chest claims.
   */
  public playQuestClaim(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Tactile gold seal thump
    this.playTone({
      freq: 260,
      endFreq: 162,
      type: 'triangle',
      startTime: now,
      attack: 0.003,
      duration: 0.095,
      gain: 0.135,
      filterFreq: 780,
    });

    // Gleaming 4-note golden coin triumph (A5 -> C#6 -> E6 -> A6)
    const triumph = [880.0, 1108.73, 1318.51, 1760.0] as const;
    triumph.forEach((freq, idx) => {
      this.playCrystalBell(
        freq,
        now + 0.012 + idx * 0.05,
        0.115 - idx * 0.01,
        0.44 + idx * 0.07,
        0.62,
      );
    });
  }

  /**
   * Dramatic luxury sound effect for all boosters:
   * - hammer: crystalline crack
   * - shuffle: airy harp sweep
   * - bomb: deep resonant boom + golden sparkle
   * - undo: silky descending-resolving rewind
   * - rotate: crisp watch-bezel click
   */
  public playBooster(type: BoosterType): void {
    if (type === 'undo') {
      this.playUndo();
      return;
    }
    if (type === 'rotate') {
      this.playRotate();
      return;
    }

    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    switch (type) {
      case 'hammer': {
        // Tactile impact thud
        this.playTone({
          freq: 270,
          endFreq: 78,
          type: 'triangle',
          startTime: now,
          attack: 0.002,
          duration: 0.17,
          gain: 0.29,
          filterFreq: 780,
        });
        // Crisp crystalline crack burst
        this.playFilteredNoise({
          startTime: now + 0.004,
          duration: 0.11,
          filterType: 'bandpass',
          startFreq: 3200,
          endFreq: 5600,
          q: 1.8,
          gain: 0.16,
        });
        // Sparkling crystal shards
        const shards = [1760, 2349, 2793] as const;
        shards.forEach((freq, idx) => {
          this.playCrystalBell(freq, now + 0.016 + idx * 0.028, 0.095 - idx * 0.015, 0.24, 0.65);
        });
        break;
      }
      case 'shuffle': {
        // Soft airy swoosh
        this.playFilteredNoise({
          startTime: now,
          duration: 0.36,
          filterType: 'bandpass',
          startFreq: 620,
          endFreq: 2400,
          q: 1.4,
          gain: 0.09,
        });
        // Graceful ascending harp glissando
        const harpNotes = [392.0, 440.0, 523.25, 659.25, 783.99, 1046.5] as const;
        harpNotes.forEach((freq, idx) => {
          const t = now + idx * 0.036;
          this.playPackNote({
            freq,
            startTime: t,
            duration: 0.28,
            gain: 0.1,
            brightness: 0.45,
          });
        });
        break;
      }
      case 'bomb': {
        // Deep resonant cinematic sub-boom
        this.playTone({
          freq: 132,
          endFreq: 36,
          type: 'sine',
          startTime: now,
          attack: 0.005,
          duration: 0.52,
          gain: 0.38,
        });
        this.playTone({
          freq: 195,
          endFreq: 58,
          type: 'triangle',
          startTime: now,
          attack: 0.004,
          duration: 0.34,
          gain: 0.22,
          filterFreq: 360,
        });
        // Warm low-passed blast air
        this.playFilteredNoise({
          startTime: now,
          duration: 0.42,
          filterType: 'lowpass',
          startFreq: 540,
          endFreq: 95,
          q: 0.8,
          gain: 0.2,
        });
        // Golden sparkle cascade
        const sparkles = [1046.5, 1318.51, 1567.98, 2093.0, 2637.02] as const;
        sparkles.forEach((freq, idx) => {
          this.playCrystalBell(freq, now + 0.09 + idx * 0.048, 0.09 - idx * 0.008, 0.44, 0.7);
        });
        break;
      }
    }
  }

  /**
   * Radiant warm-gold fanfare arpeggio resolving into a warm major-9th chord.
   */
  public playVictory(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Ascending warm-gold arpeggio (C5, E5, G5, B5, D6, E6)
    const arpeggio = [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51] as const;
    arpeggio.forEach((freq, idx) => {
      const t = now + idx * 0.082;
      this.playCrystalBell(freq, t, 0.135, 0.52, 0.52);
      this.playTone({
        freq: freq * 0.5,
        type: 'triangle',
        startTime: t,
        attack: 0.008,
        duration: 0.42,
        gain: 0.075,
        filterFreq: 1800,
      });
    });

    // Warm Cmaj9 resolving bloom (C4, G4, B4, D5, E5, G5)
    const chordStart = now + 0.46;
    const maj9Chord = [261.63, 392.0, 493.88, 587.33, 659.25, 783.99] as const;
    maj9Chord.forEach((freq, idx) => {
      this.playTone({
        freq,
        type: idx < 2 ? 'triangle' : 'sine',
        startTime: chordStart + idx * 0.012,
        attack: 0.11,
        duration: 1.45,
        gain: idx === 0 ? 0.13 : 0.095,
        filterFreq: 2100,
        detune: idx % 2 === 0 ? -3 : 3,
      });
    });

    // Delicate golden sparkle crest
    this.playCrystalBell(1567.98, chordStart + 0.06, 0.075, 0.95, 0.65);
    this.playCrystalBell(1975.53, chordStart + 0.14, 0.06, 1.0, 0.65);
    this.playCrystalBell(2349.32, chordStart + 0.22, 0.05, 1.05, 0.6);
  }

  /**
   * Warm dignified descending minor cadence.
   */
  public playDefeat(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Gentle descending phrase: E5 -> D5 -> C5 -> A4
    const phrase = [659.25, 587.33, 523.25, 440.0] as const;
    phrase.forEach((freq, idx) => {
      const t = now + idx * 0.19;
      const isLast = idx === phrase.length - 1;
      this.playTone({
        freq,
        type: 'triangle',
        startTime: t,
        attack: 0.018,
        duration: isLast ? 0.95 : 0.36,
        gain: 0.125,
        filterFreq: 1450,
      });
      this.playTone({
        freq,
        type: 'sine',
        startTime: t,
        attack: 0.014,
        duration: isLast ? 1.05 : 0.4,
        gain: 0.1,
      });
    });

    // Warm A-minor cadence resolution chord (A3, E4, C5)
    const resolveTime = now + 0.57;
    const minorChord = [220.0, 329.63, 523.25] as const;
    minorChord.forEach((freq, idx) => {
      this.playTone({
        freq,
        type: 'sine',
        startTime: resolveTime + idx * 0.018,
        attack: 0.09,
        duration: 1.15,
        gain: 0.095,
        filterFreq: 1200,
      });
    });
  }

  /**
   * Ultra-subtle crisp tactile luxury button click.
   */
  public playUiClick(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (this.soundPack === 'artisan_wood') {
      this.playTone({
        freq: 640,
        endFreq: 460,
        type: 'triangle',
        startTime: now,
        attack: 0.001,
        duration: 0.026,
        gain: 0.095,
        filterFreq: 1500,
        filterQ: 2.0,
      });
      return;
    }

    this.playTone({
      freq: 920,
      endFreq: 620,
      type: 'sine',
      startTime: now,
      attack: 0.002,
      duration: 0.032,
      gain: 0.09,
      filterFreq: 3200,
    });

    this.playTone({
      freq: 2150,
      type: 'sine',
      startTime: now,
      attack: 0.001,
      duration: 0.016,
      gain: 0.032,
      filterFreq: 3600,
    });
  }

  /**
   * Alias for playUiClick() for ergonomic caller compatibility.
   */
  public playClick(): void {
    this.playUiClick();
  }

  /**
   * Celebratory golden reward chime.
   */
  public playUnlock(): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Warm golden foundation
    this.playTone({
      freq: 392.0, // G4
      type: 'triangle',
      startTime: now,
      attack: 0.015,
      duration: 0.72,
      gain: 0.105,
      filterFreq: 1600,
    });

    // Gleaming 4-note ascending chime (G5, B5, D6, G6)
    const chime = [783.99, 987.77, 1174.66, 1567.98] as const;
    chime.forEach((freq, idx) => {
      this.playCrystalBell(freq, now + idx * 0.068, 0.13 - idx * 0.01, 0.56 + idx * 0.08, 0.6);
    });
  }

  /**
   * Sparkling ascending crystalline chimes ("şıkır şıkır") as run points tally upward.
   */
  public playScoreRollup(steps = 7): void {
    const ctx = this.prepareSfx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 2349.32, 2637.02] as const;
    const count = Math.max(3, Math.min(notes.length, Math.round(steps)));

    for (let i = 0; i < count; i += 1) {
      const freq = notes[i];
      const isFinal = i === count - 1;
      this.playCrystalBell(
        freq,
        now + i * 0.095,
        isFinal ? 0.11 : 0.072,
        isFinal ? 0.42 : 0.22,
        isFinal ? 0.68 : 0.48,
      );
    }
  }

  // ---------------------------------------------------------------------------
  // Private audio graph & synthesis helpers
  // ---------------------------------------------------------------------------

  private isDocumentHidden(): boolean {
    return typeof document !== 'undefined' && Boolean(document.hidden);
  }

  private attachGestureUnlockListeners(): void {
    if (this.gestureListenersAttached || typeof window === 'undefined') {
      return;
    }
    try {
      window.addEventListener('pointerdown', this.handleFirstGesture, { passive: true });
      window.addEventListener('keydown', this.handleFirstGesture, { passive: true });
      window.addEventListener('touchstart', this.handleFirstGesture, { passive: true });
      this.gestureListenersAttached = true;
    } catch {
      // Ignore environments without standard DOM event targets
    }
  }

  private detachGestureUnlockListeners(): void {
    if (!this.gestureListenersAttached || typeof window === 'undefined') {
      return;
    }
    try {
      window.removeEventListener('pointerdown', this.handleFirstGesture);
      window.removeEventListener('keydown', this.handleFirstGesture);
      window.removeEventListener('touchstart', this.handleFirstGesture);
    } catch {
      // Ignore cleanup errors
    }
    this.gestureListenersAttached = false;
  }

  private attachVisibilityListener(): void {
    if (this.visibilityListenerAttached || typeof document === 'undefined') {
      return;
    }
    try {
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
      this.visibilityListenerAttached = true;
    } catch {
      // Ignore non-DOM environments
    }
  }

  private detachVisibilityListener(): void {
    if (!this.visibilityListenerAttached || typeof document === 'undefined') {
      return;
    }
    try {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    } catch {
      // Ignore cleanup errors
    }
    this.visibilityListenerAttached = false;
  }

  private ensureContext(shouldResume: boolean): AudioContext | null {
    if (!this.ctx) {
      const AudioCtx = getAudioContextConstructor();
      if (!AudioCtx) {
        return null;
      }

      try {
        const ctx = new AudioCtx();
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -14;
        compressor.knee.value = 18;
        compressor.ratio.value = 6;
        compressor.attack.value = 0.003;
        compressor.release.value = 0.14;
        compressor.connect(ctx.destination);

        const sfxMasterGain = ctx.createGain();
        sfxMasterGain.gain.value = this.sfxEnabled ? perceptualVolume(this.sfxVolume) : 0;
        sfxMasterGain.connect(compressor);

        const musicMasterGain = ctx.createGain();
        musicMasterGain.gain.value = this.musicEnabled
          ? perceptualVolume(this.musicVolume) * 0.24
          : 0;
        musicMasterGain.connect(compressor);

        this.ctx = ctx;
        this.compressor = compressor;
        this.sfxMasterGain = sfxMasterGain;
        this.musicMasterGain = musicMasterGain;

        try {
          ctx.onstatechange = () => {
            if (this.ctx && (this.ctx.state as string) === 'interrupted') {
              this.attachGestureUnlockListeners();
            }
          };
        } catch {
          // Ignore onstatechange binding issues in restricted environments
        }
      } catch {
        return null;
      }
    }

    if (shouldResume && isAudioContextPaused(this.ctx) && !this.isDocumentHidden()) {
      this.resume();
    }

    return this.ctx;
  }

  private syncMasterGains(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    try {
      if (this.sfxMasterGain) {
        const targetSfx = this.sfxEnabled ? perceptualVolume(this.sfxVolume) : 0;
        this.sfxMasterGain.gain.cancelScheduledValues(now);
        this.sfxMasterGain.gain.setTargetAtTime(targetSfx, now, 0.02);
      }
      if (this.musicMasterGain) {
        const targetMusic = this.musicEnabled ? perceptualVolume(this.musicVolume) * 0.24 : 0;
        this.musicMasterGain.gain.cancelScheduledValues(now);
        this.musicMasterGain.gain.setTargetAtTime(targetMusic, now, 0.08);
      }
    } catch {
      // Ignore scheduling errors in restricted contexts
    }
  }

  private prepareSfx(): AudioContext | null {
    if (!this.sfxEnabled || perceptualVolume(this.sfxVolume) <= 0) {
      return null;
    }
    return this.ensureContext(true);
  }

  private scheduleGemVoice(
    gem: GemType,
    startTime: number,
    pitchRatio: number,
    gainScale: number,
  ): void {
    const scaleFreq = (hz: number): number => Math.min(7200, hz * pitchRatio);

    switch (gem) {
      case 'diamond': {
        // High shimmering crystalline sparkle chord (1318Hz + 1975Hz + 2637Hz)
        const chord = [1318, 1975, 2637] as const;
        chord.forEach((freq, idx) => {
          this.playCrystalBell(
            scaleFreq(freq),
            startTime + idx * 0.024,
            (0.115 - idx * 0.015) * gainScale,
            0.48 + idx * 0.08,
            0.7,
          );
        });
        break;
      }
      case 'gold': {
        // Warm metallic gold coin chime (987Hz + 1480Hz)
        this.playTone({
          freq: scaleFreq(987),
          type: 'sine',
          startTime,
          attack: 0.003,
          duration: 0.34,
          gain: 0.16 * gainScale,
        });
        this.playTone({
          freq: scaleFreq(1480),
          type: 'sine',
          startTime: startTime + 0.028,
          attack: 0.003,
          duration: 0.42,
          gain: 0.145 * gainScale,
        });
        // Subtle warm metallic coin partial
        this.playTone({
          freq: Math.min(8200, 987 * 2.42 * pitchRatio),
          type: 'triangle',
          startTime,
          attack: 0.002,
          duration: 0.14,
          gain: 0.045 * gainScale,
          filterFreq: 4200,
        });
        break;
      }
      case 'ruby': {
        // Rich velvet harmonic chime (784Hz + 1175Hz)
        this.playTone({
          freq: scaleFreq(784),
          type: 'triangle',
          startTime,
          attack: 0.008,
          duration: 0.38,
          gain: 0.15 * gainScale,
          filterFreq: 2400,
        });
        this.playTone({
          freq: scaleFreq(784),
          type: 'sine',
          startTime,
          attack: 0.006,
          duration: 0.42,
          gain: 0.13 * gainScale,
        });
        this.playTone({
          freq: scaleFreq(1175),
          type: 'sine',
          startTime: startTime + 0.032,
          attack: 0.008,
          duration: 0.44,
          gain: 0.125 * gainScale,
          filterFreq: 3000,
        });
        break;
      }
      case 'emerald': {
        // Crisp jade chime (880Hz + 1318Hz)
        this.playCrystalBell(scaleFreq(880), startTime, 0.14 * gainScale, 0.36, 0.42);
        this.playCrystalBell(scaleFreq(1318), startTime + 0.03, 0.125 * gainScale, 0.42, 0.5);
        break;
      }
      case 'sapphire': {
        // Glassy azure bell (1046Hz + 1568Hz)
        this.playCrystalBell(scaleFreq(1046), startTime, 0.13 * gainScale, 0.44, 0.55);
        this.playCrystalBell(scaleFreq(1568), startTime + 0.028, 0.115 * gainScale, 0.5, 0.62);
        // Subtle detuned glassy aura
        this.playTone({
          freq: scaleFreq(1568),
          detune: 6,
          type: 'sine',
          startTime: startTime + 0.032,
          attack: 0.012,
          duration: 0.46,
          gain: 0.055 * gainScale,
        });
        break;
      }
    }
  }

  /**
   * Renders a pitched musical voice styled to the selected Sound Pack
   * (crystal_harp, artisan_wood, or celestial_synth) + subtle Fever brilliance.
   */
  private playPackNote(options: {
    freq: number;
    startTime: number;
    duration: number;
    gain: number;
    pack?: SoundPackId;
    brightness?: number;
    warmCutoffScale?: number;
    harmonicGainScale?: number;
  }): void {
    const pack = options.pack ?? this.soundPack;
    const profile = SOUND_PACK_PROFILES[pack];
    const feverBright = this.feverActive ? 1.18 : 1.0;
    const cutoffScale = options.warmCutoffScale ?? 1.0;
    const harmonicScale = options.harmonicGainScale ?? 1.0;
    const dur = options.duration * profile.decayScale;
    const brightness = options.brightness ?? 0.45;

    if (pack === 'artisan_wood') {
      // Hollow resonant marimba / rosewood bar
      this.playTone({
        freq: options.freq,
        type: 'triangle',
        startTime: options.startTime,
        attack: 0.003,
        duration: dur,
        gain: options.gain * 0.92,
        filterFreq: Math.min(2600, profile.filterCutoff * feverBright * cutoffScale),
        filterQ: profile.filterQ,
      });
      this.playTone({
        freq: options.freq,
        type: 'sine',
        startTime: options.startTime,
        attack: 0.002,
        duration: dur * 0.85,
        gain: options.gain * 0.72,
      });
      // Classic wooden marimba 4x partial ping
      if (options.freq * 3.98 < 6800) {
        this.playTone({
          freq: options.freq * 3.98,
          type: 'sine',
          startTime: options.startTime,
          attack: 0.002,
          duration: Math.min(0.065, dur * 0.25),
          gain: options.gain * 0.16 * harmonicScale,
          filterFreq: 3400 * cutoffScale,
        });
      }
      return;
    }

    if (pack === 'celestial_synth') {
      // Lush detuned warm triangle-pad chime (Tetris Effect inspired)
      this.playTone({
        freq: options.freq,
        detune: -7,
        type: 'triangle',
        startTime: options.startTime,
        attack: 0.015,
        duration: dur,
        gain: options.gain * 0.64,
        filterFreq: Math.min(4600, profile.filterCutoff * feverBright * cutoffScale),
        filterQ: profile.filterQ,
      });
      this.playTone({
        freq: options.freq,
        detune: 7,
        type: 'triangle',
        startTime: options.startTime,
        attack: 0.015,
        duration: dur * 1.06,
        gain: options.gain * 0.6,
        filterFreq: Math.min(4600, profile.filterCutoff * feverBright * cutoffScale),
        filterQ: profile.filterQ,
      });
      if (options.freq * 2 < 5200) {
        this.playTone({
          freq: options.freq * 2,
          type: 'sine',
          startTime: options.startTime + 0.008,
          attack: 0.022,
          duration: dur * 0.82,
          gain: options.gain * (0.2 + brightness * 0.16) * harmonicScale,
          filterFreq: 5200 * cutoffScale,
        });
      }
      return;
    }

    // Default: crystal_harp — silky harp body + shimmering bell overtone
    this.playTone({
      freq: options.freq,
      type: 'triangle',
      startTime: options.startTime,
      attack: 0.005,
      duration: dur,
      gain: options.gain * 0.72,
      filterFreq: Math.min(5400, profile.filterCutoff * feverBright * cutoffScale),
      filterQ: profile.filterQ,
    });
    this.playTone({
      freq: options.freq,
      type: 'sine',
      startTime: options.startTime,
      attack: 0.004,
      duration: dur * 1.12,
      gain: options.gain * 0.85,
      filterFreq: cutoffScale < 1 ? 5200 * cutoffScale : undefined,
    });
    if (options.freq * 2 < 6000) {
      this.playTone({
        freq: options.freq * 2,
        type: 'sine',
        startTime: options.startTime + 0.004,
        attack: 0.004,
        duration: dur * 0.65,
        gain: options.gain * (0.22 + brightness * 0.18) * harmonicScale,
        filterFreq: 6400 * cutoffScale,
      });
    }
  }

  private playTone(options: ToneOptions): void {
    const ctx = this.ctx;
    const targetNode = options.destination ?? this.sfxMasterGain;
    if (!ctx || !targetNode) return;

    try {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = options.type ?? 'sine';
      const safeStartFreq = Math.max(20, options.freq);
      osc.frequency.setValueAtTime(safeStartFreq, options.startTime);

      if (options.endFreq !== undefined) {
        const safeEndFreq = Math.max(20, options.endFreq);
        osc.frequency.exponentialRampToValueAtTime(
          safeEndFreq,
          options.startTime + Math.max(0.01, options.duration * 0.85),
        );
      }

      if (options.detune) {
        osc.detune.setValueAtTime(options.detune, options.startTime);
      }

      const attackEnd = options.startTime + Math.max(0.001, options.attack);
      const stopTime = options.startTime + Math.max(options.attack + 0.01, options.duration);
      const peakGain = Math.max(GAIN_FLOOR, options.gain);

      gainNode.gain.setValueAtTime(GAIN_FLOOR, options.startTime);
      gainNode.gain.linearRampToValueAtTime(peakGain, attackEnd);
      gainNode.gain.exponentialRampToValueAtTime(GAIN_FLOOR, stopTime);

      let filter: BiquadFilterNode | null = null;
      if (options.filterFreq !== undefined) {
        filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(options.filterFreq, options.startTime);
        filter.Q.setValueAtTime(options.filterQ ?? 0.7, options.startTime);
        osc.connect(filter);
        filter.connect(gainNode);
      } else {
        osc.connect(gainNode);
      }

      gainNode.connect(targetNode);
      osc.start(options.startTime);
      osc.stop(stopTime + 0.02);

      osc.onended = () => {
        try {
          osc.disconnect();
          if (filter) filter.disconnect();
          gainNode.disconnect();
        } catch {
          // Ignore disconnect errors
        }
      };
    } catch {
      // Never throw on Web Audio scheduling issues
    }
  }

  private playCrystalBell(
    freq: number,
    startTime: number,
    gain: number,
    duration: number,
    brightness = 0.5,
    maxFilterFreq?: number,
    harmonicGainScale = 1.0,
  ): void {
    // Pure crystal fundamental
    this.playTone({
      freq,
      type: 'sine',
      startTime,
      attack: 0.005,
      duration,
      gain,
      filterFreq: maxFilterFreq,
    });

    // Octave bell shimmer
    if (freq * 2 < 12000) {
      this.playTone({
        freq: freq * 2,
        type: 'sine',
        startTime: startTime + 0.002,
        attack: 0.004,
        duration: duration * 0.62,
        gain: gain * (0.28 + brightness * 0.2) * harmonicGainScale,
        filterFreq: maxFilterFreq ? Math.min(6800, maxFilterFreq) : 6800,
      });
    }

    // Subtle glassy bell overtone (2.756x partial, quiet & short)
    if (freq * 2.756 < 11000) {
      this.playTone({
        freq: freq * 2.756,
        type: 'sine',
        startTime,
        attack: 0.003,
        duration: duration * 0.26,
        gain: gain * (0.08 + brightness * 0.1) * harmonicGainScale,
        filterFreq: maxFilterFreq ? Math.min(8000, maxFilterFreq) : 8000,
      });
    }
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    try {
      const length = Math.floor(ctx.sampleRate * 0.6);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
      return buffer;
    } catch {
      return null;
    }
  }

  private playFilteredNoise(options: {
    startTime: number;
    duration: number;
    filterType: BiquadFilterType;
    startFreq: number;
    endFreq: number;
    q: number;
    gain: number;
  }): void {
    const ctx = this.ctx;
    const target = this.sfxMasterGain;
    if (!ctx || !target) return;

    const buffer = this.getNoiseBuffer(ctx);
    if (!buffer) return;

    try {
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = options.filterType;
      filter.Q.setValueAtTime(options.q, options.startTime);
      filter.frequency.setValueAtTime(Math.max(40, options.startFreq), options.startTime);
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(40, options.endFreq),
        options.startTime + options.duration,
      );

      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(GAIN_FLOOR, options.startTime);
      gainNode.gain.linearRampToValueAtTime(
        Math.max(GAIN_FLOOR, options.gain),
        options.startTime + Math.min(0.012, options.duration * 0.2),
      );
      gainNode.gain.exponentialRampToValueAtTime(
        GAIN_FLOOR,
        options.startTime + options.duration,
      );

      src.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(target);

      src.start(options.startTime);
      src.stop(options.startTime + options.duration + 0.02);

      src.onended = () => {
        try {
          src.disconnect();
          filter.disconnect();
          gainNode.disconnect();
        } catch {
          // Ignore disconnect errors
        }
      };
    } catch {
      // Ignore noise playback errors
    }
  }

  // ---------------------------------------------------------------------------
  // Subtle evolving warm low-passed pentatonic ambient pad (with Fever lift)
  // ---------------------------------------------------------------------------

  private syncAmbientCharacter(): void {
    if (!this.ambientNodes || !this.ctx) return;
    const now = this.ctx.currentTime;
    const profile = SOUND_PACK_PROFILES[this.soundPack];
    const targetCutoff = profile.ambientFilterCutoff + (this.feverActive ? 260 : 0);
    const targetLfoDepth = profile.ambientLfoDepth + (this.feverActive ? 65 : 0);
    const targetFeverGain = this.feverActive ? 0.14 : GAIN_FLOOR;

    try {
      this.ambientNodes.filter.frequency.setTargetAtTime(targetCutoff, now, 0.35);
      this.ambientNodes.lfoFilterGain.gain.setTargetAtTime(targetLfoDepth, now, 0.35);
      this.ambientNodes.feverGain.gain.setTargetAtTime(targetFeverGain, now, 0.3);
      this.ambientNodes.breathGain.gain.setTargetAtTime(this.feverActive ? 0.92 : 0.86, now, 0.35);
      this.ambientNodes.oscillators.forEach((osc, idx) => {
        const detune = (idx % 2 === 0 ? -1 : 1) * profile.ambientDetuneCents;
        osc.detune.setTargetAtTime(detune, now, 0.3);
      });
    } catch {
      // Ignore ambient modulation errors
    }
  }

  private startAmbientPad(): void {
    if (
      !this.musicEnabled ||
      this.ambientNodes ||
      !this.ctx ||
      !this.musicMasterGain ||
      this.isDocumentHidden()
    ) {
      return;
    }
    if (typeof window === 'undefined') {
      return;
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const profile = SOUND_PACK_PROFILES[this.soundPack];

    try {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(
        profile.ambientFilterCutoff + (this.feverActive ? 260 : 0),
        now,
      );
      filter.Q.setValueAtTime(0.7, now);

      // Dedicated breathing gain stage so fade-in/out never interacts with LFO phase
      const breathGain = ctx.createGain();
      breathGain.gain.setValueAtTime(this.feverActive ? 0.92 : 0.86, now);

      const padGain = ctx.createGain();
      padGain.gain.setValueAtTime(GAIN_FLOOR, now);
      padGain.gain.linearRampToValueAtTime(1.0, now + 1.8);

      // Slow breathing LFO gently pulsing filter warmth & soft volume
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.14, now);

      const lfoFilterGain = ctx.createGain();
      lfoFilterGain.gain.setValueAtTime(
        profile.ambientLfoDepth + (this.feverActive ? 65 : 0),
        now,
      );
      lfo.connect(lfoFilterGain);
      lfoFilterGain.connect(filter.frequency);

      const lfoAmpGain = ctx.createGain();
      lfoAmpGain.gain.setValueAtTime(0.12, now);
      lfo.connect(lfoAmpGain);
      lfoAmpGain.connect(breathGain.gain);

      const chord = AMBIENT_CHORDS[this.ambientChordIndex % AMBIENT_CHORDS.length];
      const voiceGains: GainNode[] = [];
      const oscillators: OscillatorNode[] = chord.map((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(
          (idx % 2 === 0 ? -1 : 1) * profile.ambientDetuneCents,
          now,
        );

        const voiceGain = ctx.createGain();
        voiceGain.gain.value = idx === 0 ? 0.34 : 0.22;
        osc.connect(voiceGain);
        voiceGain.connect(filter);
        osc.start(now);
        voiceGains.push(voiceGain);
        return osc;
      });

      // Harmonic upper shimmer voice awakened softly during Aurelia Fever
      const feverOsc = ctx.createOscillator();
      feverOsc.type = 'sine';
      feverOsc.frequency.setValueAtTime(chord[3] * 2, now);
      feverOsc.detune.setValueAtTime(5, now);

      const feverGain = ctx.createGain();
      feverGain.gain.setValueAtTime(this.feverActive ? 0.14 : GAIN_FLOOR, now);
      feverOsc.connect(feverGain);
      feverGain.connect(filter);
      feverOsc.start(now);

      filter.connect(breathGain);
      breathGain.connect(padGain);
      padGain.connect(this.musicMasterGain);
      lfo.start(now);

      this.ambientNodes = {
        oscillators,
        voiceGains,
        feverOsc,
        feverGain,
        filter,
        breathGain,
        padGain,
        lfo,
        lfoFilterGain,
        lfoAmpGain,
      };

      this.ambientTimerId = window.setInterval(() => {
        this.evolveAmbientChord();
      }, AMBIENT_CHORD_INTERVAL_MS);
    } catch {
      this.stopAmbientPad(true);
    }
  }

  private evolveAmbientChord(): void {
    if (!this.ambientNodes || !this.ctx || !this.musicEnabled) {
      return;
    }
    this.ambientChordIndex = (this.ambientChordIndex + 1) % AMBIENT_CHORDS.length;
    const nextChord = AMBIENT_CHORDS[this.ambientChordIndex];
    const now = this.ctx.currentTime;

    try {
      this.ambientNodes.oscillators.forEach((osc, idx) => {
        const targetFreq = nextChord[idx] ?? nextChord[0];
        osc.frequency.cancelScheduledValues(now);
        osc.frequency.setValueAtTime(Math.max(40, osc.frequency.value), now);
        osc.frequency.exponentialRampToValueAtTime(targetFreq, now + 2.8);
      });
      this.ambientNodes.feverOsc.frequency.cancelScheduledValues(now);
      this.ambientNodes.feverOsc.frequency.setValueAtTime(
        Math.max(80, this.ambientNodes.feverOsc.frequency.value),
        now,
      );
      this.ambientNodes.feverOsc.frequency.exponentialRampToValueAtTime(
        nextChord[3] * 2,
        now + 2.8,
      );
    } catch {
      // Ignore chord glide errors
    }
  }

  private stopAmbientPad(immediate = false): void {
    if (this.ambientTimerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.ambientTimerId);
      this.ambientTimerId = null;
    }

    const nodes = this.ambientNodes;
    this.ambientNodes = null;
    if (!nodes) return;

    const ctx = this.ctx;

    const cleanupNodes = (): void => {
      try {
        nodes.oscillators.forEach((osc) => {
          try {
            osc.stop();
          } catch {
            // Already stopped
          }
          osc.disconnect();
        });
        nodes.voiceGains.forEach((vg) => vg.disconnect());
        try {
          nodes.feverOsc.stop();
        } catch {
          // Already stopped
        }
        nodes.feverOsc.disconnect();
        nodes.feverGain.disconnect();
        try {
          nodes.lfo.stop();
        } catch {
          // Already stopped
        }
        nodes.lfo.disconnect();
        nodes.lfoFilterGain.disconnect();
        nodes.lfoAmpGain.disconnect();
        nodes.filter.disconnect();
        nodes.breathGain.disconnect();
        nodes.padGain.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    };

    if (immediate || !ctx || typeof window === 'undefined') {
      cleanupNodes();
      return;
    }

    try {
      const now = ctx.currentTime;
      nodes.padGain.gain.cancelScheduledValues(now);
      nodes.padGain.gain.setValueAtTime(Math.max(GAIN_FLOOR, nodes.padGain.gain.value), now);
      nodes.padGain.gain.exponentialRampToValueAtTime(GAIN_FLOOR, now + 0.45);
      const timerId = window.setTimeout(() => {
        this.cleanupTimers.delete(timerId);
        cleanupNodes();
      }, 500);
      this.cleanupTimers.add(timerId);
    } catch {
      cleanupNodes();
    }
  }
}

export const soundEngine = new SoundEngine();

export function playSoundPackPreview(pack: SoundPackId): void {
  soundEngine.playSoundPackPreview(pack);
}
