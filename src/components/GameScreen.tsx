import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Hammer,
  Map as MapIcon,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Settings,
  Shuffle,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { haptics } from '../audio/haptics';
import { soundEngine } from '../audio/soundEngine';
import { formatNumber, t } from '../data/i18n';
import { isWoodCeramicLevel } from '../data/levelAtmospheres';
import { getWorldForLevel, getWorldLocalizedName } from '../data/worldCatalog';
import {
  BLITZ_MODE_CONFIG,
  getDailyPuzzleConfig,
  getEndlessStarterPresets,
  getLevelById,
  getSubgridStarterPresets,
  SUBGRID_MODE_CONFIG,
  TOTAL_LEVELS,
} from '../data/levels';
import {
  applyPlacement,
  BOMB_ROAM_INTERVAL_MS,
  computeBoardFingerprint,
  computeBoardMetrics,
  computePlacementHeatmap,
  createGridFromPresets,
  createInitialGameState,
  findBestHintMove,
  hasAnyValidMove,
  holdOrSwapPiece,
  predictNextMoveDanger,
  stepRoamingCuteBombs,
  type RefillTrayFn,
} from '../engine/boardEngine';
import { canPieceMeaningfullyRotate } from '../engine/pieceLibrary';
import {
  applyBombBooster,
  applyHammerBooster,
  applyRotateBooster,
  applyShuffleBooster,
  applyUndoBooster,
  recommendRescueBooster,
  type DockBoosterType,
} from '../engine/boosters';
import {
  createStarterTrayFromSpecs,
  getSpawnOptionsForMode,
  spawnTrayPieces,
} from '../engine/pieceSpawner';
import { calculateBlitzTimeDelta, calculateMoveGrade } from '../engine/scoringEngine';
import { useDragController, type DragPoint } from '../hooks/useDragController';
import type {
  BlockColor,
  BoardTension,
  BoosterType,
  ClearedCellEvent,
  ClearedGemEvent,
  GameMode,
  GameState,
  GemType,
  HintMove,
  LevelConfig,
  LevelGoal,
  MoveGrade,
  PieceShapeId,
  PlayerProfile,
  SavedGameSession,
  TrayPiece,
} from '../types/game';
import { BLOCK_COLOR_PALETTE, vfxEngine } from '../vfx/vfxEngine';
import { ComboBanner, type ComboCalloutData } from './ComboBanner';
import {
  GameBoard,
  getBoardCellCenter,
  getBoardGridRect,
  getBoardLineEndpoints,
  getBoardSubgridRect,
  type ShakeTier,
} from './GameBoard';
import { GameHud } from './GameHud';
import { GameOverModal } from './GameOverModal';
import { OnboardingTip } from './OnboardingTip';
import { PiecePreview } from './PiecePreview';
import { PieceTray } from './PieceTray';
import { VictoryModal } from './VictoryModal';

export interface GameScreenProps {
  mode: GameMode;
  levelId: number | null;
  dailyDateKey?: string | null;
  resumeSession?: SavedGameSession | null;
  profile: PlayerProfile;
  runKey: number;
  onNavigateBack: () => void;
  onNextLevel: (nextLevelId: number) => void;
  onReplay: () => void;
  onOpenShop: () => void;
  onOpenSettings: () => void;
  onOpenHowToPlay?: () => void;
  onSaveSession?: (session: SavedGameSession | null) => void;
  onFeverStateChange?: (active: boolean) => void;
  onTensionChange?: (tension: BoardTension) => void;
  onRecordVictory: (params: {
    levelId: number;
    score: number;
    stars: number;
    goldEarned: number;
    collectedGems: Record<GemType, number>;
    linesCleared: number;
    blocksPlaced: number;
    maxStreak: number;
    maxMultiClear: number;
    moves?: number;
    subgridClears?: number;
    feverActivations?: number;
    clutchSaves?: number;
    bestMovePoints?: number;
  }) => string[];
  onRecordDailyVictory?: (params: {
    dateKey: string;
    score: number;
    goldEarned: number;
    collectedGems: Record<GemType, number>;
    linesCleared: number;
    blocksPlaced: number;
    maxStreak: number;
    maxMultiClear: number;
    subgridClears?: number;
    feverActivations?: number;
    clutchSaves?: number;
  }) => string[] | { newlyUnlockedAchievements: string[] } | void;
  onRecordRunEnded: (params: {
    mode: GameMode;
    levelId: number | null;
    score: number;
    collectedGems: Record<GemType, number>;
    linesCleared: number;
    blocksPlaced: number;
    maxStreak: number;
    maxMultiClear: number;
    subgridClears?: number;
    feverActivations?: number;
    clutchSaves?: number;
  }) => string[];
  onConsumeBooster: (booster: BoosterType) => boolean;
  onMarkOnboardingSeen: () => void;
}

type Cycle2VictoryModalProps = React.ComponentProps<typeof VictoryModal> & {
  grade?: MoveGrade;
  linesCleared?: number;
};

type Cycle2GameOverModalProps = React.ComponentProps<typeof GameOverModal> & {
  linesCleared?: number;
  collectedGems?: Record<GemType, number>;
};

const VictoryModalView: React.ComponentType<Cycle2VictoryModalProps> = VictoryModal;
const GameOverModalView: React.ComponentType<Cycle2GameOverModalProps> = GameOverModal;

const EMPTY_STRING_SET: ReadonlySet<string> = new Set<string>();

const GameScreenStaticStyles: React.FC = React.memo(function GameScreenStaticStyles() {
  return <style>{SCREEN_STYLES}</style>;
});

interface InlineToastState {
  id: number;
  text: string;
  variant: 'warn' | 'info' | 'success';
}

const BOARD_INLINE_TOAST_WRAPPER_STYLE: React.CSSProperties = {
  position: 'absolute',
  top: 8,
  left: '50%',
  transform: 'translateX(-50%)',
  zIndex: 42,
  pointerEvents: 'none',
  width: 'max-content',
  maxWidth: 'calc(100% - 16px)',
  display: 'flex',
  justifyContent: 'center',
};

const SR_ONLY_STYLE: React.CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

const SCREEN_STYLES = `
.game-screen-ribbon {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 10px;
  border-radius: var(--radius-md);
  font-size: 0.76rem;
  font-weight: 600;
  line-height: 1.25;
  animation: aureliaPopIn 200ms cubic-bezier(0.22, 1, 0.36, 1);
  flex-shrink: 0;
}

.game-screen-ribbon--booster {
  background: linear-gradient(135deg, rgba(242, 201, 107, 0.2), rgba(20, 26, 44, 0.92));
  border: 1px solid var(--gold-primary);
  color: var(--gold-bright);
  box-shadow: 0 6px 20px rgba(242, 201, 107, 0.22);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .game-screen-ribbon--booster {
  background: linear-gradient(135deg, rgba(235, 189, 82, 0.28), rgba(255, 252, 246, 0.96));
  color: #6b4306;
  box-shadow: 0 8px 22px rgba(138, 92, 16, 0.16);
}

.game-screen-ribbon--hint {
  background: var(--bg-glass);
  border: 1px solid var(--border-gold);
  color: var(--text-secondary);
}

.game-screen-ribbon__lead {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.game-screen-ribbon__cancel {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid var(--border-gold);
  color: var(--text-primary);
  font-size: 0.72rem;
  font-weight: 700;
  flex-shrink: 0;
  transition: background-color 140ms ease, transform 120ms ease;
}

.game-screen-ribbon__cancel:hover {
  background: rgba(242, 201, 107, 0.22);
}

.game-screen-ribbon__dismiss {
  width: 20px;
  height: 20px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  flex-shrink: 0;
  transition: color 140ms ease, background-color 140ms ease;
}

.game-screen-ribbon__dismiss:hover {
  color: var(--text-primary);
  background: rgba(255, 255, 255, 0.08);
}

.booster-bar--compact {
  gap: 6px;
  flex-wrap: nowrap;
}

.booster-bar--compact .booster-btn {
  padding: 6px 10px;
  gap: 5px;
  font-size: 0.76rem;
  min-width: 0;
}

.booster-btn__badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 19px;
  height: 19px;
  padding: 0 4px;
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 800;
  background: rgba(242, 201, 107, 0.18);
  border: 1px solid var(--border-gold);
  color: var(--gold-bright);
  flex-shrink: 0;
}

:is([data-theme='ivory_marble'], [data-surface='light']) .booster-btn__badge {
  background: rgba(197, 143, 36, 0.16);
  color: #7c4d08;
}

.booster-btn__badge--empty {
  background: rgba(93, 226, 231, 0.14);
  border-color: rgba(93, 226, 231, 0.45);
  color: var(--accent-secondary);
}

.booster-btn__label {
  white-space: nowrap;
}

.game-kbd-hint-bar {
  display: none;
  font-family: var(--font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  text-align: center;
  line-height: 1;
  margin-top: -2px;
}

@media (min-width: 900px) and (min-height: 780px) {
  .game-kbd-hint-bar {
    display: block;
  }
}

.pause-modal__header {
  text-align: center;
  margin-bottom: 18px;
}

.pause-modal__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: 0.05em;
}

.pause-modal__meta {
  margin: 6px 0 0;
  font-size: 0.88rem;
  color: var(--text-secondary);
}

.pause-modal__actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pause-modal__actions .gold-btn,
.pause-modal__actions .ghost-btn {
  width: 100%;
  padding: 12px 18px;
}

.pause-restart-confirm {
  padding: 12px;
  border-radius: var(--radius-md);
  background: rgba(244, 93, 114, 0.12);
  border: 1px solid rgba(244, 93, 114, 0.48);
  display: flex;
  flex-direction: column;
  gap: 10px;
  animation: aureliaPopIn 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.pause-restart-confirm__text {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1.35;
}

.pause-restart-confirm__row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.pause-restart-confirm__danger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 9px 14px;
  border-radius: var(--radius-md);
  font-size: 0.84rem;
  font-weight: 700;
  color: #ffffff;
  background: linear-gradient(180deg, #ff637c 0%, #c81d40 100%);
  border: 1px solid rgba(255, 190, 200, 0.5);
  box-shadow: 0 6px 16px rgba(200, 29, 64, 0.35);
}

.pause-restart-confirm__danger:hover {
  filter: brightness(1.08);
}

@media (max-width: 480px) {
  .booster-bar--compact {
    gap: 5px;
  }

  .booster-bar--compact .booster-btn {
    padding: 6px 8px;
    flex: 1;
  }

  .booster-btn__label {
    display: none;
  }
}
`;

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function createRefillTrayFn(
  mode: GameMode,
  level: LevelConfig | null,
  dailyDateKey: string | null,
  getLiveStats: () => {
    score: number;
    streak: number;
    previousShapeIds?: PieceShapeId[];
    consecutiveFails?: number;
    movesWithoutClear?: number;
  },
): RefillTrayFn {
  return (grid, goals, dealIndex) => {
    const live = getLiveStats();
    const spawnOpts = getSpawnOptionsForMode({
      mode,
      dealIndex,
      score: live.score,
      streak: live.streak,
      level,
      goals,
      dailyDateKey,
      previousShapeIds: dealIndex > 0 ? live.previousShapeIds : undefined,
      consecutiveFails: live.consecutiveFails,
      movesWithoutClear: live.movesWithoutClear,
    });

    if (mode === 'daily' && level?.gemSpawnWeights) {
      return spawnTrayPieces(grid, {
        ...spawnOpts,
        gemSpawnWeights: level.gemSpawnWeights,
      });
    }

    return spawnTrayPieces(grid, spawnOpts);
  };
}

function matchesResumeSession(
  session: SavedGameSession | null | undefined,
  mode: GameMode,
  levelId: number | null,
  dailyDateKey: string | null,
): session is SavedGameSession {
  if (!session || session.state.status !== 'playing') return false;
  if (session.mode !== mode) return false;
  if (mode === 'level' && session.levelId !== levelId) return false;
  if (mode === 'daily' && (session.state.dailyDateKey ?? null) !== dailyDateKey) {
    return false;
  }
  return true;
}

function buildInitialGameState(params: {
  mode: GameMode;
  level: LevelConfig | null;
  dailyDateKey: string | null;
  runKey: number;
  refillTrayFn: RefillTrayFn;
  resumeSession?: SavedGameSession | null;
}): GameState {
  const { mode, level, dailyDateKey, runKey, refillTrayFn, resumeSession } = params;

  if (matchesResumeSession(resumeSession, mode, level?.id ?? null, dailyDateKey)) {
    return {
      ...resumeSession.state,
      activeBooster: null,
    };
  }

  const boardSize = level
    ? level.boardSize
    : mode === 'subgrid'
      ? SUBGRID_MODE_CONFIG.boardSize
      : 8;

  const starterPresets =
    level != null
      ? level.presetCells
      : mode === 'subgrid'
        ? getSubgridStarterPresets(runKey - 1)
        : getEndlessStarterPresets(runKey - 1);

  const blockedCells = level?.blockedCells;
  const seedGrid = createGridFromPresets(boardSize, starterPresets, blockedCells);
  const initialGoals = level
    ? level.goals.map((goal) => ({ ...goal, current: 0 }))
    : [];
  const initialTray =
    level?.starterTray && level.starterTray.length > 0
      ? createStarterTrayFromSpecs(seedGrid, level.starterTray, 0)
      : refillTrayFn(seedGrid, initialGoals, 0);

  return createInitialGameState({
    mode,
    level,
    initialTray,
    boardSize,
    endlessPresetCells: level == null ? starterPresets : undefined,
    blockedCells,
    enableSubgridClear: mode === 'subgrid' ? true : level?.enableSubgridClear,
    blitzSecondsLeft: mode === 'blitz' ? BLITZ_MODE_CONFIG.initialSeconds : undefined,
    dailyDateKey: mode === 'daily' ? dailyDateKey : null,
  });
}

function computeCentroid(
  points: ReadonlyArray<{ x: number; y: number }>,
): { x: number; y: number } | null {
  if (points.length === 0) return null;
  let sx = 0;
  let sy = 0;
  for (const pt of points) {
    sx += pt.x;
    sy += pt.y;
  }
  return { x: sx / points.length, y: sy / points.length };
}

export const GameScreen: React.FC<GameScreenProps> = ({
  mode,
  levelId,
  dailyDateKey = null,
  resumeSession = null,
  profile,
  runKey,
  onNavigateBack,
  onNextLevel,
  onReplay,
  onOpenShop,
  onOpenSettings,
  onOpenHowToPlay,
  onSaveSession,
  onFeverStateChange,
  onTensionChange,
  onRecordVictory,
  onRecordDailyVictory,
  onRecordRunEnded,
  onConsumeBooster,
  onMarkOnboardingSeen,
}) => {
  const settings = profile.settings;
  const language = settings.language;

  const resolvedDailyDateKey = useMemo(
    () => (mode === 'daily' ? (dailyDateKey || getTodayDateKey()) : null),
    [mode, dailyDateKey],
  );

  const level: LevelConfig | null = useMemo(() => {
    if (mode === 'daily' && resolvedDailyDateKey) {
      return getDailyPuzzleConfig(resolvedDailyDateKey);
    }
    if (mode === 'level' && levelId !== null) {
      return getLevelById(levelId) ?? null;
    }
    return null;
  }, [mode, levelId, resolvedDailyDateKey]);

  const gameStateRef = useRef<GameState | null>(null);
  const consecutiveFailsRef = useRef<number>(
    level ? (profile.levels[level.id]?.consecutiveFails ?? 0) : 0,
  );
  consecutiveFailsRef.current = level
    ? (profile.levels[level.id]?.consecutiveFails ?? 0)
    : 0;
  const movesWithoutClearRef = useRef<number>(0);

  const refillTrayFn = useMemo(
    () =>
      createRefillTrayFn(mode, level, resolvedDailyDateKey, () => {
        const current = gameStateRef.current;
        const previousShapeIds =
          current && current.tray.length > 0
            ? current.tray.map((item) => item.shapeId)
            : undefined;
        return {
          score: current?.score ?? 0,
          streak: current?.streak ?? 0,
          previousShapeIds,
          consecutiveFails: consecutiveFailsRef.current,
          movesWithoutClear: movesWithoutClearRef.current,
        };
      }),
    [mode, level, resolvedDailyDateKey],
  );

  const consumedResumeKeyRef = useRef<string | null>(
    matchesResumeSession(resumeSession, mode, level?.id ?? null, resolvedDailyDateKey)
      ? resumeSession.savedAt
      : null,
  );

  const [gameState, setGameState] = useState<GameState>(() =>
    buildInitialGameState({
      mode,
      level,
      dailyDateKey: resolvedDailyDateKey,
      runKey,
      refillTrayFn,
      resumeSession,
    }),
  );
  gameStateRef.current = gameState;

  const [isPaused, setIsPaused] = useState(false);
  const [confirmRestartArmed, setConfirmRestartArmed] = useState(false);
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [showDefeatModal, setShowDefeatModal] = useState(false);
  const [noMovesRescue, setNoMovesRescue] = useState(false);
  const [isBlitzTimeout, setIsBlitzTimeout] = useState(false);
  const [callout, setCallout] = useState<ComboCalloutData | null>(null);
  const [inlineToast, setInlineToast] = useState<InlineToastState | null>(null);
  const [activeHint, setActiveHint] = useState<HintMove | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');
  const [shakeState, setShakeState] = useState<{ tier: ShakeTier; key: number }>({
    tier: 0,
    key: 0,
  });
  const [justPlacedKeys, setJustPlacedKeys] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [justAwakenedKeys, setJustAwakenedKeys] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [bombHopDeltas, setBombHopDeltas] = useState<
    ReadonlyMap<string, { dx: number; dy: number }>
  >(() => new Map());
  const dragAvoidCoordsRef = useRef<ReadonlySet<string>>(new Set());
  const [pulsingGoalKeys, setPulsingGoalKeys] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [hintDismissed, setHintDismissed] = useState(false);

  const boardFrameRef = useRef<HTMLDivElement | null>(null);
  const boardGridRef = useRef<HTMLDivElement | null>(null);
  const hudRef = useRef<HTMLDivElement | null>(null);
  const trayRef = useRef<HTMLDivElement | null>(null);
  const holdSlotRef = useRef<HTMLButtonElement | null>(null);

  const recordedOutcomeRef = useRef<boolean>(false);
  const blocksPlacedRef = useRef<number>(gameState.moves);
  const maxMultiClearRef = useRef<number>(0);
  const allClearCountRef = useRef<number>(0);
  const calloutSeqRef = useRef<number>(0);
  const toastSeqRef = useRef<number>(0);
  const toastTimerRef = useRef<number | null>(null);
  const hintCacheRef = useRef<{ key: string; move: HintMove | null } | null>(null);
  const timersRef = useRef<Set<number>>(new Set());
  const introPlayedRunRef = useRef<string | null>(null);

  const announce = useCallback((message: string) => {
    setLiveAnnouncement('');
    window.requestAnimationFrame(() => {
      setLiveAnnouncement(message);
    });
  }, []);

  const scheduleTimeout = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, delayMs);
    timersRef.current.add(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current.clear();
    toastTimerRef.current = null;
  }, []);

  const showInlineToast = useCallback(
    (text: string, variant: InlineToastState['variant'] = 'info', durationMs = 2100) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
        timersRef.current.delete(toastTimerRef.current);
        toastTimerRef.current = null;
      }
      toastSeqRef.current += 1;
      const nextId = toastSeqRef.current;
      setInlineToast({ id: nextId, text, variant });
      toastTimerRef.current = scheduleTimeout(() => {
        setInlineToast((prev) => (prev?.id === nextId ? null : prev));
        toastTimerRef.current = null;
      }, durationMs);
    },
    [scheduleTimeout],
  );

  const pendingSaveTimerRef = useRef<number | null>(null);
  const pendingSavePayloadRef = useRef<SavedGameSession | null | undefined>(undefined);
  const onSaveSessionRef = useRef(onSaveSession);
  onSaveSessionRef.current = onSaveSession;

  const flushPendingSessionSave = useCallback(() => {
    if (pendingSaveTimerRef.current !== null) {
      window.clearTimeout(pendingSaveTimerRef.current);
      pendingSaveTimerRef.current = null;
    }
    if (pendingSavePayloadRef.current !== undefined) {
      const payload = pendingSavePayloadRef.current;
      pendingSavePayloadRef.current = undefined;
      onSaveSessionRef.current?.(payload);
    }
  }, []);

  useEffect(() => {
    const handleFlush = () => {
      if (
        typeof document === 'undefined' ||
        document.visibilityState === 'hidden'
      ) {
        flushPendingSessionSave();
      }
    };
    window.addEventListener('pagehide', flushPendingSessionSave);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleFlush);
    }
    return () => {
      window.removeEventListener('pagehide', flushPendingSessionSave);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleFlush);
      }
      flushPendingSessionSave();
    };
  }, [flushPendingSessionSave]);

  const persistSession = useCallback(
    (nextState: GameState) => {
      if (!onSaveSessionRef.current) return;
      if (nextState.status === 'playing') {
        pendingSavePayloadRef.current = {
          savedAt: new Date().toISOString(),
          state: {
            ...nextState,
            activeBooster: null,
          },
          levelId: nextState.levelId,
          mode: nextState.mode,
        };
        if (pendingSaveTimerRef.current !== null) {
          window.clearTimeout(pendingSaveTimerRef.current);
        }
        // Defer synchronous JSON.stringify/localStorage & App profile update off the drop/VFX frame
        pendingSaveTimerRef.current = window.setTimeout(() => {
          pendingSaveTimerRef.current = null;
          flushPendingSessionSave();
        }, 420);
      } else if (nextState.status === 'victory' || nextState.status === 'defeat') {
        if (pendingSaveTimerRef.current !== null) {
          window.clearTimeout(pendingSaveTimerRef.current);
          pendingSaveTimerRef.current = null;
        }
        pendingSavePayloadRef.current = undefined;
        onSaveSessionRef.current(null);
      }
    },
    [flushPendingSessionSave],
  );

  // Re-initialize run cleanly whenever mode, levelId, dailyDateKey, or runKey changes
  const isFirstMountRef = useRef(true);
  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }

    clearAllTimers();
    if (pendingSaveTimerRef.current !== null) {
      window.clearTimeout(pendingSaveTimerRef.current);
      pendingSaveTimerRef.current = null;
    }
    pendingSavePayloadRef.current = undefined;
    vfxEngine.clearAll();
    recordedOutcomeRef.current = false;

    const canHydrateResume =
      resumeSession != null &&
      resumeSession.savedAt !== consumedResumeKeyRef.current &&
      matchesResumeSession(resumeSession, mode, level?.id ?? null, resolvedDailyDateKey);

    if (canHydrateResume && resumeSession) {
      consumedResumeKeyRef.current = resumeSession.savedAt;
    }

    const freshState = buildInitialGameState({
      mode,
      level,
      dailyDateKey: resolvedDailyDateKey,
      runKey,
      refillTrayFn,
      resumeSession: canHydrateResume ? resumeSession : null,
    });

    blocksPlacedRef.current = freshState.moves;
    maxMultiClearRef.current = 0;
    allClearCountRef.current = 0;
    movesWithoutClearRef.current = 0;
    introPlayedRunRef.current = null;
    hintCacheRef.current = null;

    gameStateRef.current = freshState;
    setGameState(freshState);
    setIsPaused(false);
    setConfirmRestartArmed(false);
    setShowVictoryModal(false);
    setShowDefeatModal(false);
    setNoMovesRescue(false);
    setIsBlitzTimeout(false);
    setCallout(null);
    setInlineToast(null);
    setActiveHint(null);
    setShakeState({ tier: 0, key: 0 });
    setJustPlacedKeys(new Set());
    setJustAwakenedKeys(new Set());
    setPulsingGoalKeys(new Set());
    setHintDismissed(false);
  }, [mode, level, resolvedDailyDateKey, runKey, refillTrayFn, resumeSession, clearAllTimers]);

  // Keep gameplay entry instant and clutter-free (guide remains accessible in the menu)
  const showOnboarding = false;

  // Board Intro Shimmer Wave & Level Start Sound (runs once per fresh run after layout paint)
  const runSignature = `${mode}-${levelId ?? 'none'}-${resolvedDailyDateKey ?? 'none'}-${runKey}`;
  useEffect(() => {
    if (showOnboarding || introPlayedRunRef.current === runSignature) {
      return;
    }
    introPlayedRunRef.current = runSignature;

    const rafId = window.requestAnimationFrame(() => {
      scheduleTimeout(() => {
        soundEngine.playLevelStart();

        if (settings.reducedMotion) return;
        const currentGrid = gameStateRef.current?.grid;
        const gridEl = boardGridRef.current;
        if (!currentGrid || !gridEl) return;

        const filledCoords: Array<{ r: number; c: number }> = [];
        for (let r = 0; r < currentGrid.length; r += 1) {
          for (let c = 0; c < currentGrid[r].length; c += 1) {
            if (currentGrid[r][c].filled && !currentGrid[r][c].blocked) {
              filledCoords.push({ r, c });
            }
          }
        }
        if (filledCoords.length === 0) return;

        // Sort diagonally (top-left -> bottom-right) for a shimmering diagonal curtain wave
        filledCoords.sort((a, b) => a.r + a.c - (b.r + b.c) || a.r - b.r);

        const centers = filledCoords
          .map(({ r, c }) => getBoardCellCenter(gridEl, r, c))
          .filter((pt): pt is { x: number; y: number } => pt !== null);

        if (centers.length > 0) {
          vfxEngine.emitBoardIntroShimmer(centers);
        }
      }, 60);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [runSignature, scheduleTimeout, settings.reducedMotion, showOnboarding]);

  // Real-Time Board Space Telemetry, Tension & Critical Scarcity Lookahead
  const boardMetrics = useMemo(
    () => computeBoardMetrics(gameState.grid),
    [gameState.grid],
  );
  const nextMoveDanger = useMemo(
    () =>
      gameState.status === 'playing'
        ? predictNextMoveDanger(gameState.grid, gameState.tray)
        : { totalValidPlacements: 0, criticalScarcity: false, playablePieceCount: 0 },
    [gameState.grid, gameState.tray, gameState.status],
  );
  const clutchCells = useMemo<ReadonlySet<string>>(() => {
    if (!nextMoveDanger.criticalScarcity || gameState.status !== 'playing') {
      return EMPTY_STRING_SET;
    }
    const heatmap = computePlacementHeatmap(gameState.grid, gameState.tray);
    const cells = new Set<string>();
    for (let r = 0; r < heatmap.length; r += 1) {
      const row = heatmap[r];
      for (let c = 0; c < row.length; c += 1) {
        if (row[c] > 0) {
          cells.add(`${r},${c}`);
        }
      }
    }
    return cells;
  }, [gameState.grid, gameState.tray, gameState.status, nextMoveDanger.criticalScarcity]);

  const rescueAdvice = useMemo(
    () =>
      gameState.status === 'playing'
        ? recommendRescueBooster(
            gameState.grid,
            gameState.tray,
            profile.boosters,
            nextMoveDanger.totalValidPlacements,
          )
        : {
            recommended: null,
            noMovesLeft: false,
            canRescueWithOwnedBooster: false,
            reason: 'none' as const,
          },
    [
      gameState.grid,
      gameState.tray,
      gameState.status,
      profile.boosters,
      nextMoveDanger.totalValidPlacements,
    ],
  );

  const isBoardCritical =
    boardMetrics.tension === 'critical' || nextMoveDanger.criticalScarcity || noMovesRescue;
  const prevCriticalRef = useRef<boolean>(isBoardCritical);

  useEffect(() => {
    onTensionChange?.(boardMetrics.tension);
    const enteredCritical =
      gameState.status === 'playing' && isBoardCritical && !prevCriticalRef.current;
    if (enteredCritical) {
      soundEngine.playTensionCue();
      const frameRect = boardFrameRef.current?.getBoundingClientRect();
      if (frameRect && frameRect.width > 0 && frameRect.height > 0) {
        vfxEngine.emitDangerCue({
          x: frameRect.left,
          y: frameRect.top,
          width: frameRect.width,
          height: frameRect.height,
        });
      } else {
        const gridRect = getBoardGridRect(boardGridRef.current);
        if (gridRect) {
          vfxEngine.emitDangerCue(gridRect);
        }
      }
    }
    prevCriticalRef.current = gameState.status === 'playing' && isBoardCritical;
  }, [boardMetrics.tension, gameState.status, isBoardCritical, onTensionChange]);

  // Synchronize Aurelia Fever Mode with audio engine, canvas VFX, and parent App
  const isFeverActive = (gameState.feverTurnsLeft ?? 0) > 0;
  useEffect(() => {
    soundEngine.setFeverActive(isFeverActive);
    vfxEngine.setFeverMode(isFeverActive);
    onFeverStateChange?.(isFeverActive);
  }, [isFeverActive, onFeverStateChange]);

  // Reset Pause restart confirmation whenever Pause modal closes
  useEffect(() => {
    if (!isPaused) {
      setConfirmRestartArmed(false);
    }
  }, [isPaused]);

  // Elusive Roaming Cute Bomb: every 5 seconds, hops 1 square (up/down/left/right/diagonal)
  // into a safe empty neighbor to dodge player traps unless boxed in or caught within 5s!
  useEffect(() => {
    if (
      gameState.status !== 'playing' ||
      isPaused ||
      showOnboarding ||
      noMovesRescue ||
      gameState.activeBooster !== null
    ) {
      return;
    }

    const hasRoamableBomb = gameState.grid.some((row) =>
      row.some(
        (cell) =>
          cell.filled &&
          !cell.blocked &&
          !cell.locked &&
          cell.iceLayers === 0 &&
          cell.special === 'cute_bomb',
      ),
    );
    if (!hasRoamableBomb) {
      return;
    }

    const timerId = window.setInterval(() => {
      const current = gameStateRef.current;
      if (!current || current.status !== 'playing' || current.activeBooster !== null) {
        return;
      }

      const { nextState, moves } = stepRoamingCuteBombs(current, {
        avoidCoords: dragAvoidCoordsRef.current,
      });
      if (moves.length === 0) {
        return;
      }

      gameStateRef.current = nextState;
      setGameState(nextState);
      setActiveHint(null);
      persistSession(nextState);

      const nextDeltas = new Map<string, { dx: number; dy: number }>();
      const puffPoints: Array<{ x: number; y: number }> = [];
      for (const mv of moves) {
        nextDeltas.set(`${mv.toRow},${mv.toCol}`, {
          dx: mv.fromCol - mv.toCol,
          dy: mv.fromRow - mv.toRow,
        });
        const fromPt = getBoardCellCenter(boardGridRef.current, mv.fromRow, mv.fromCol);
        if (fromPt) {
          puffPoints.push(fromPt);
        }
      }

      setBombHopDeltas(nextDeltas);
      if (puffPoints.length > 0) {
        vfxEngine.emitPlacementRipple(puffPoints, '#f7ad62');
      }
      soundEngine.playBombHop();

      scheduleTimeout(() => {
        setBombHopDeltas(new Map());
      }, 390);
    }, BOMB_ROAM_INTERVAL_MS);

    return () => {
      window.clearInterval(timerId);
    };
  }, [
    gameState.status,
    gameState.activeBooster,
    gameState.levelId,
    isPaused,
    showOnboarding,
    noMovesRescue,
    persistSession,
    scheduleTimeout,
  ]);

  // Clean up timers, Fever audio/VFX, tension & canvas on unmount
  useEffect(() => {
    return () => {
      clearAllTimers();
      soundEngine.setFeverActive(false);
      vfxEngine.setFeverMode(false);
      onFeverStateChange?.(false);
      onTensionChange?.('safe');
      vfxEngine.clearAll();
    };
  }, [clearAllTimers, onFeverStateChange, onTensionChange]);

  const triggerBoardShake = useCallback(
    (tier: ShakeTier) => {
      if (tier === 0) return;
      setShakeState((prev) => ({ tier, key: prev.key + 1 }));
      scheduleTimeout(() => {
        setShakeState((prev) => (prev.tier === tier ? { ...prev, tier: 0 } : prev));
      }, 390);
    },
    [scheduleTimeout],
  );

  const pulseGoalPill = useCallback(
    (goalKey: string) => {
      setPulsingGoalKeys((prev) => {
        const next = new Set(prev);
        next.add(goalKey);
        return next;
      });
      scheduleTimeout(() => {
        setPulsingGoalKeys((prev) => {
          if (!prev.has(goalKey)) return prev;
          const next = new Set(prev);
          next.delete(goalKey);
          return next;
        });
      }, 440);
    },
    [scheduleTimeout],
  );

  const resolveGoalTargetCenter = useCallback((goalKey: string) => {
    const hudEl = hudRef.current;
    const pillEl = hudEl?.querySelector<HTMLElement>(`[data-goal-key="${goalKey}"]`);
    if (pillEl) {
      const rect = pillEl.getBoundingClientRect();
      return {
        x: rect.left + rect.width * 0.5,
        y: rect.top + rect.height * 0.5,
      };
    }

    const scoreEl = hudEl?.querySelector<HTMLElement>('[data-hud-score="true"]');
    if (scoreEl) {
      const rect = scoreEl.getBoundingClientRect();
      return {
        x: rect.left + rect.width * 0.5,
        y: rect.top + rect.height * 0.5,
      };
    }

    return {
      x: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 200,
      y: 64,
    };
  }, []);

  const launchCollectedGemsVfx = useCallback(
    (collectedGems: ClearedGemEvent[]) => {
      if (collectedGems.length === 0) return;
      haptics.gemCollect();
      const avgCol =
        collectedGems.reduce((acc, g) => acc + g.col, 0) / collectedGems.length;
      soundEngine.playGemCascade(
        collectedGems.map((g) => g.gem),
        {
          colCenter: avgCol,
          boardSize: gameStateRef.current?.boardSize ?? 8,
        },
      );

      collectedGems.forEach((gemEvent) => {
        const goalKey = `gem:${gemEvent.gem}`;
        const from = getBoardCellCenter(
          boardGridRef.current,
          gemEvent.row,
          gemEvent.col,
        );
        const to = resolveGoalTargetCenter(goalKey);

        if (from) {
          vfxEngine.emitFlyingGem({
            from,
            to,
            gem: gemEvent.gem,
            onArrive: () => pulseGoalPill(goalKey),
          });
        } else {
          pulseGoalPill(goalKey);
        }
      });
    },
    [pulseGoalPill, resolveGoalTargetCenter],
  );

  const launchCollectedColorsVfx = useCallback(
    (clearedCells: ClearedCellEvent[], activeGoals: LevelGoal[]) => {
      if (clearedCells.length === 0 || activeGoals.length === 0) return;

      const targetColors = new Set<BlockColor>();
      for (const goal of activeGoals) {
        if (goal.type === 'color' && goal.color) {
          targetColors.add(goal.color);
        }
      }
      if (targetColors.size === 0) return;

      const matching = clearedCells.filter((cell) => targetColors.has(cell.color));
      if (matching.length === 0) return;

      haptics.gemCollect();
      matching.forEach((cell) => {
        const goalKey = `color:${cell.color}`;
        const from = getBoardCellCenter(
          boardGridRef.current,
          cell.row,
          cell.col,
        );
        const to = resolveGoalTargetCenter(goalKey);

        if (from) {
          vfxEngine.emitFlyingColorTile({
            from,
            to,
            color: cell.color,
            onArrive: () => pulseGoalPill(goalKey),
          });
        } else {
          pulseGoalPill(goalKey);
        }
      });
    },
    [pulseGoalPill, resolveGoalTargetCenter],
  );

  const handleOutcomeTransition = useCallback(
    (nextState: GameState, timedOut = false) => {
      if (nextState.status === 'victory' && !recordedOutcomeRef.current && level) {
        recordedOutcomeRef.current = true;
        persistSession(nextState);
        const wonByBomb = Boolean(
          nextState.lastPlacement?.specialTriggers?.some(
            (trigger) => trigger.type === 'cute_bomb',
          ),
        );
        const victorySoundDelay = wonByBomb ? (settings.reducedMotion ? 100 : 380) : 0;
        const victoryModalDelay = wonByBomb ? (settings.reducedMotion ? 320 : 880) : 550;

        if (victorySoundDelay > 0) {
          scheduleTimeout(() => {
            soundEngine.playVictory();
            haptics.victory();
          }, victorySoundDelay);
        } else {
          soundEngine.playVictory();
          haptics.victory();
        }

        const boardRect = boardFrameRef.current?.getBoundingClientRect();
        const origin = boardRect
          ? {
              x: boardRect.left + boardRect.width * 0.5,
              y: boardRect.top + boardRect.height * 0.45,
            }
          : undefined;
        if (victorySoundDelay > 0) {
          scheduleTimeout(() => {
            vfxEngine.emitVictoryCelebration(origin);
          }, victorySoundDelay);
        } else {
          vfxEngine.emitVictoryCelebration(origin);
        }

        const formattedScore = formatNumber(language, nextState.score);
        announce(
          t(language, 'announceVictory', {
            title: t(language, 'victoryTitle'),
            score: formattedScore,
            stars: nextState.starsEarned,
          }),
        );

        if (nextState.mode === 'daily' && resolvedDailyDateKey && onRecordDailyVictory) {
          onRecordDailyVictory({
            dateKey: resolvedDailyDateKey,
            score: nextState.score,
            goldEarned: nextState.goldEarnedThisRun,
            collectedGems: nextState.collectedGems,
            linesCleared: nextState.totalLinesCleared,
            blocksPlaced: blocksPlacedRef.current,
            maxStreak: nextState.maxStreak,
            maxMultiClear: maxMultiClearRef.current,
            subgridClears: nextState.subgridClearsThisRun ?? 0,
            feverActivations: nextState.feverActivationsThisRun ?? 0,
            clutchSaves: nextState.clutchSavesThisRun ?? 0,
          });
        } else {
          onRecordVictory({
            levelId: level.id,
            score: nextState.score,
            stars: nextState.starsEarned,
            goldEarned: nextState.goldEarnedThisRun,
            collectedGems: nextState.collectedGems,
            linesCleared: nextState.totalLinesCleared,
            blocksPlaced: blocksPlacedRef.current,
            maxStreak: nextState.maxStreak,
            maxMultiClear: maxMultiClearRef.current,
            moves: nextState.moves,
            subgridClears: nextState.subgridClearsThisRun ?? 0,
            feverActivations: nextState.feverActivationsThisRun ?? 0,
            clutchSaves: nextState.clutchSavesThisRun ?? 0,
            bestMovePoints: nextState.bestMovePoints ?? 0,
          });
        }

        scheduleTimeout(() => {
          setShowVictoryModal(true);
        }, victoryModalDelay);
      } else if (nextState.status === 'defeat' && !recordedOutcomeRef.current) {
        if (!timedOut) {
          const rescue = recommendRescueBooster(
            nextState.grid,
            nextState.tray,
            profile.boosters,
            0,
          );
          if (rescue.canRescueWithOwnedBooster) {
            const rescueLiveState: GameState = {
              ...nextState,
              status: 'playing',
              activeBooster: null,
            };
            gameStateRef.current = rescueLiveState;
            setGameState(rescueLiveState);
            setNoMovesRescue(true);
            soundEngine.playTensionCue();
            haptics.softDeny();
            return;
          }
        }

        setNoMovesRescue(false);
        recordedOutcomeRef.current = true;
        persistSession(nextState);
        soundEngine.playDefeat();
        haptics.defeat();

        const formattedScore = formatNumber(language, nextState.score);
        announce(
          timedOut
            ? `${t(language, 'blitzTimeUp')} ${t(language, 'score')}: ${formattedScore}.`
            : `${t(language, 'defeatTitle')}. ${t(language, 'defeatSubtitle')} ${t(language, 'score')}: ${formattedScore}.`,
        );

        onRecordRunEnded({
          mode: nextState.mode,
          levelId: nextState.levelId,
          score: nextState.score,
          collectedGems: nextState.collectedGems,
          linesCleared: nextState.totalLinesCleared,
          blocksPlaced: blocksPlacedRef.current,
          maxStreak: nextState.maxStreak,
          maxMultiClear: maxMultiClearRef.current,
          subgridClears: nextState.subgridClearsThisRun ?? 0,
          feverActivations: nextState.feverActivationsThisRun ?? 0,
          clutchSaves: nextState.clutchSavesThisRun ?? 0,
        });

        scheduleTimeout(() => {
          setShowDefeatModal(true);
        }, 650);
      }
    },
    [
      announce,
      language,
      level,
      onRecordDailyVictory,
      onRecordRunEnded,
      onRecordVictory,
      persistSession,
      profile.boosters,
      resolvedDailyDateKey,
      scheduleTimeout,
    ],
  );

  const handleGiveUpFromRescue = useCallback(() => {
    const current = gameStateRef.current;
    if (!current || recordedOutcomeRef.current) return;
    setNoMovesRescue(false);
    const defeatState: GameState = {
      ...current,
      status: 'defeat',
      activeBooster: null,
    };
    gameStateRef.current = defeatState;
    setGameState(defeatState);
    recordedOutcomeRef.current = true;
    persistSession(defeatState);
    soundEngine.playDefeat();
    haptics.defeat();

    onRecordRunEnded({
      mode: defeatState.mode,
      levelId: defeatState.levelId,
      score: defeatState.score,
      collectedGems: defeatState.collectedGems,
      linesCleared: defeatState.totalLinesCleared,
      blocksPlaced: blocksPlacedRef.current,
      maxStreak: defeatState.maxStreak,
      maxMultiClear: maxMultiClearRef.current,
      subgridClears: defeatState.subgridClearsThisRun ?? 0,
      feverActivations: defeatState.feverActivationsThisRun ?? 0,
      clutchSaves: defeatState.clutchSavesThisRun ?? 0,
    });

    scheduleTimeout(() => {
      setShowDefeatModal(true);
    }, 300);
  }, [onRecordRunEnded, persistSession, scheduleTimeout]);

  // 2-Minute Blitz Countdown Timer
  const blitzRunning =
    mode === 'blitz' &&
    gameState.status === 'playing' &&
    !isPaused &&
    !showOnboarding &&
    !showVictoryModal &&
    !showDefeatModal;

  useEffect(() => {
    if (!blitzRunning) return;

    const intervalId = window.setInterval(() => {
      if (
        typeof document !== 'undefined' &&
        (document.hidden ||
          document.querySelector('[role="dialog"][aria-modal="true"]') !== null)
      ) {
        return;
      }
      const current = gameStateRef.current;
      if (!current || current.status !== 'playing' || current.mode !== 'blitz') return;

      const currentSecs = current.blitzSecondsLeft ?? BLITZ_MODE_CONFIG.initialSeconds;
      const nextSecs = Math.max(0, currentSecs - 1);

      if (nextSecs > 0 && nextSecs <= 10) {
        soundEngine.playTickWarning(nextSecs <= 5);
        haptics.tickWarning(nextSecs <= 5);
      }

      if (nextSecs <= 0) {
        const timedOutState: GameState = {
          ...current,
          blitzSecondsLeft: 0,
          status: 'defeat',
          activeBooster: null,
        };
        gameStateRef.current = timedOutState;
        setGameState(timedOutState);
        setIsBlitzTimeout(true);
        setActiveHint(null);
        handleOutcomeTransition(timedOutState, true);
      } else {
        const tickedState: GameState = {
          ...current,
          blitzSecondsLeft: nextSecs,
        };
        gameStateRef.current = tickedState;
        setGameState(tickedState);
      }
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [blitzRunning, handleOutcomeTransition]);

  const handlePlacePiece = useCallback(
    (pieceUid: string, row: number, col: number): boolean => {
      soundEngine.unlock();
      const current = gameStateRef.current;
      if (
        !current ||
        current.status !== 'playing' ||
        isPaused ||
        current.activeBooster !== null
      ) {
        return false;
      }

      const { nextState: rawNextState, result } = applyPlacement(
        current,
        pieceUid,
        row,
        col,
        refillTrayFn,
        level?.starThresholds,
        level?.rewardGold,
      );

      if (!result.valid) {
        return false;
      }

      if (result.allClearBonus) {
        allClearCountRef.current += 1;
      }

      // Use result.blitzTimeAdded directly from applyPlacement in Blitz mode
      const blitzBonusSecs =
        rawNextState.mode === 'blitz'
          ? (result.blitzTimeAdded ??
            calculateBlitzTimeDelta(result.linesCleared, result.allClearBonus))
          : 0;

      const nextState: GameState =
        rawNextState.mode === 'blitz' && blitzBonusSecs > 0
          ? {
              ...rawNextState,
              blitzSecondsLeft: Math.min(
                BLITZ_MODE_CONFIG.maxSeconds,
                (rawNextState.blitzSecondsLeft ?? BLITZ_MODE_CONFIG.initialSeconds) +
                  blitzBonusSecs,
              ),
            }
          : rawNextState;

      blocksPlacedRef.current += 1;
      maxMultiClearRef.current = Math.max(
        maxMultiClearRef.current,
        result.linesCleared,
      );

      gameStateRef.current = nextState;
      setGameState(nextState);
      setActiveHint(null);
      persistSession(nextState);

      // Placement tactile audio (Enhancement 7.2 spatial column pan + piece mass), haptic & ripple VFX
      const placedColCenter =
        result.placedCells.length > 0
          ? result.placedCells.reduce((sum, cell) => sum + cell.col, 0) /
            result.placedCells.length
          : (nextState.boardSize - 1) / 2;
      soundEngine.playPlace({
        cellCount: result.placedCells.length,
        colCenter: placedColCenter,
        boardSize: nextState.boardSize,
      });
      haptics.place();

      const clearedCoordKeys = new Set(
        result.clearedCells.map((cell) => `${cell.row},${cell.col}`),
      );
      const placedRemaining = new Set(
        result.placedCells
          .map((cell) => `${cell.row},${cell.col}`)
          .filter((key) => !clearedCoordKeys.has(key)),
      );
      setJustPlacedKeys(placedRemaining);
      scheduleTimeout(() => {
        setJustPlacedKeys(new Set());
      }, 280);

      // Feature #7 — Silent mid-run dry-move tracker for invisible Flow DDA
      if (result.linesCleared > 0) {
        movesWithoutClearRef.current = 0;
      } else {
        movesWithoutClearRef.current += 1;
      }

      const placedPoints = result.placedCells
        .map((cell) => getBoardCellCenter(boardGridRef.current, cell.row, cell.col))
        .filter((pt): pt is { x: number; y: number } => pt !== null);

      const placedColor = result.placedCells[0]?.color ?? 'amber';
      const rippleColor = isWoodCeramicLevel(levelId)
        ? '#f2d9aa'
        : (BLOCK_COLOR_PALETTE[placedColor]?.primary ?? '#f2c96b');
      if (placedPoints.length > 0) {
        vfxEngine.emitPlacementRipple(placedPoints, rippleColor);
      }

      const clearedSubgrids = result.clearedSubgrids ?? [];
      const specialTriggers = result.specialTriggers ?? [];
      const isClutchSave = Boolean(result.clutchSave);
      const isHarmonyBonus = Boolean(result.harmonyBonus);
      const activeCombo = Math.max(result.streakCount, result.comboChain ?? 0);

      // Bouncy 3-piece Block Blast deal chime whenever a fresh tray pops in
      if (result.trayRefilled && nextState.status === 'playing') {
        scheduleTimeout(() => {
          soundEngine.playTrayDeal();
        }, 70);
      }

      // Line clear beams, 3x3 subgrid bursts, special blasts, clutch/harmony & floating points
      if (result.linesCleared > 0 || specialTriggers.length > 0) {
        if (result.linesCleared > 0) {
          soundEngine.playLineClear(result.linesCleared, activeCombo, {
            colCenter: placedColCenter,
            boardSize: nextState.boardSize,
          });
          haptics.lineClear(result.linesCleared);
          if (activeCombo >= 2) {
            haptics.combo(activeCombo);
          }
        }

        if (clearedSubgrids.length > 0) {
          soundEngine.playSubgridClear();
          haptics.subgridClear();
          for (const subgrid of clearedSubgrids) {
            const subRect = getBoardSubgridRect(
              boardGridRef.current,
              subgrid.boxRow,
              subgrid.boxCol,
            );
            if (subRect) {
              vfxEngine.emitSubgridBurst(subRect);
            }
          }
        }

        const beamIntensity = Math.min(3, 0.95 + result.linesCleared * 0.45);
        for (const r of result.clearedRows) {
          const endpoints = getBoardLineEndpoints(
            boardGridRef.current,
            'row',
            r,
            current.boardSize,
            current.grid,
          );
          if (endpoints) {
            const rowRibbonColors = Array.from(
              new Set(
                result.clearedCells
                  .filter((cell) => cell.row === r)
                  .map((cell) => BLOCK_COLOR_PALETTE[cell.color]?.primary)
                  .filter((hex): hex is string => Boolean(hex)),
              ),
            );
            vfxEngine.emitLineClearBeam(
              endpoints.start,
              endpoints.end,
              'row',
              beamIntensity,
              rowRibbonColors,
            );
          }
        }
        for (const c of result.clearedCols) {
          const endpoints = getBoardLineEndpoints(
            boardGridRef.current,
            'col',
            c,
            current.boardSize,
            current.grid,
          );
          if (endpoints) {
            const colRibbonColors = Array.from(
              new Set(
                result.clearedCells
                  .filter((cell) => cell.col === c)
                  .map((cell) => BLOCK_COLOR_PALETTE[cell.color]?.primary)
                  .filter((hex): hex is string => Boolean(hex)),
              ),
            );
            vfxEngine.emitLineClearBeam(
              endpoints.start,
              endpoints.end,
              'col',
              beamIntensity,
              colRibbonColors,
            );
          }
        }

        const impactRow =
          result.placedCells.length > 0
            ? result.placedCells.reduce((sum, cell) => sum + cell.row, 0) /
              result.placedCells.length
            : (current.boardSize - 1) / 2;
        const impactCol =
          result.placedCells.length > 0
            ? result.placedCells.reduce((sum, cell) => sum + cell.col, 0) /
              result.placedCells.length
            : (current.boardSize - 1) / 2;

        const clearedPoints: Array<{ x: number; y: number }> = [];
        const awakenedSet = new Set<string>();
        for (const clearedCell of result.clearedCells) {
          const center = getBoardCellCenter(
            boardGridRef.current,
            clearedCell.row,
            clearedCell.col,
          );
          if (center) {
            clearedPoints.push(center);
            const manhattanDist =
              Math.abs(clearedCell.row - impactRow) +
              Math.abs(clearedCell.col - impactCol);
            const dominoDelaySec = Math.min(0.22, manhattanDist * 0.022);
            if (clearedCell.dewShellCracked) {
              vfxEngine.emitDewShellCrack(center, clearedCell.gem, dominoDelaySec);
              const postCell = nextState.grid[clearedCell.row]?.[clearedCell.col];
              if (postCell?.filled && !postCell.dewShell) {
                awakenedSet.add(`${clearedCell.row},${clearedCell.col}`);
              } else {
                vfxEngine.emitCellShatter(
                  center,
                  clearedCell.color,
                  clearedCell.gem !== null,
                  dominoDelaySec,
                );
              }
            } else {
              vfxEngine.emitCellShatter(
                center,
                clearedCell.color,
                clearedCell.gem !== null,
                dominoDelaySec,
              );
            }
          }
        }

        if ((result.dewShellsCrackedCount ?? 0) > 0) {
          soundEngine.playDewShellCrack();
        }
        if (awakenedSet.size > 0) {
          setJustAwakenedKeys(awakenedSet);
          scheduleTimeout(() => {
            setJustAwakenedKeys(new Set());
          }, 560);
        }

        // Special Power-Tile VFX & audio
        if (specialTriggers.length > 0) {
          const boardRect = getBoardGridRect(boardGridRef.current) ?? undefined;
          let playedLaser = false;
          let playedPrism = false;
          let playedCuteBomb = false;
          let playedMultiplier = false;

          for (const trigger of specialTriggers) {
            const center = getBoardCellCenter(
              boardGridRef.current,
              trigger.row,
              trigger.col,
            );
            if (center) {
              if (trigger.type === 'cute_bomb') {
                // Full-board mega blast VFX across EVERY cleared cell on the board!
                const blastCenters: Array<{ x: number; y: number }> = [];
                for (const clearedCell of result.clearedCells) {
                  const pt = getBoardCellCenter(
                    boardGridRef.current,
                    clearedCell.row,
                    clearedCell.col,
                  );
                  if (pt) blastCenters.push(pt);
                }
                vfxEngine.emitCuteBombBlast(center, blastCenters, boardRect);
              } else {
                vfxEngine.emitSpecialBlast(center, trigger.type, boardRect);
              }
            }

            if (trigger.type === 'cute_bomb' && !playedCuteBomb) {
              soundEngine.playCuteBombBlast();
              const boomDelay = settings.reducedMotion ? 80 : 340;
              scheduleTimeout(() => {
                haptics.booster();
                triggerBoardShake(3);
              }, boomDelay);
              playedCuteBomb = true;
            } else if (trigger.type === 'prism' && !playedPrism) {
              soundEngine.playPrismShatter();
              const prismDelay = settings.reducedMotion ? 40 : 260;
              scheduleTimeout(() => {
                haptics.booster();
                triggerBoardShake(2);
              }, prismDelay);
              playedPrism = true;
            } else if (trigger.type === 'multiplier2x' && !playedMultiplier) {
              soundEngine.playMultiplierBlast();
              const multDelay = settings.reducedMotion ? 40 : 230;
              scheduleTimeout(() => {
                haptics.booster();
                triggerBoardShake(1);
              }, multDelay);
              playedMultiplier = true;
            } else if (
              (trigger.type === 'row_blast' || trigger.type === 'col_blast') &&
              !playedLaser
            ) {
              soundEngine.playLaserBlast();
              const laserDelay = settings.reducedMotion ? 40 : 260;
              scheduleTimeout(() => {
                haptics.booster();
                triggerBoardShake(2);
              }, laserDelay);
              playedLaser = true;
            }
          }
        }

        const scoreAnchor =
          computeCentroid(clearedPoints) ?? computeCentroid(placedPoints);

        // Clean Block Blast Callout Decision:
        // - Big clears (2+ lines, All Clear, or Combo ×3+): show glossy floating ComboBanner ONLY (zero duplicate text!)
        // - Standard 1-line / Combo ×2 clears: show crisp floating +SCORE (and KOMBO ×2) right at impact centroid!
        const shouldShowBanner =
          result.allClearBonus || result.linesCleared >= 2 || activeCombo >= 3;

        if (!shouldShowBanner && scoreAnchor && result.linesCleared > 0 && result.pointsEarned > 0) {
          const comboSubtext =
            activeCombo >= 2
              ? t(language, 'comboBadge', { count: activeCombo })
              : undefined;
          vfxEngine.emitFloatingText({
            pos: scoreAnchor,
            text: `+${formatNumber(language, result.pointsEarned)}`,
            subtext: comboSubtext,
            color: activeCombo >= 2 ? '#ffe875' : '#ffffff',
            scale: Math.min(1.28, 1.0 + (activeCombo >= 2 ? 0.14 : 0)),
          });
        }

        // Clutch Save audio + haptics
        if (isClutchSave) {
          soundEngine.playClutchSave();
          haptics.clutchSave();
        }

        // Harmony Bonus audio + haptics
        if (isHarmonyBonus) {
          soundEngine.playHarmonyBonus();
          haptics.harmonyBonus();
        }

        // Blitz floating time bonus popup + hourglass audio/haptics
        if (blitzBonusSecs > 0) {
          soundEngine.playTimeBonus();
          haptics.timeBonus();
          if (scoreAnchor) {
            vfxEngine.emitFloatingText({
              pos: { x: scoreAnchor.x, y: scoreAnchor.y - 28 },
              text: t(language, 'blitzTimeBonus', { sec: blitzBonusSecs }),
              color: '#5de2e7',
              scale: 1.04,
            });
          }
        }

        // Fever Activation burst & audio
        if (result.feverTriggered) {
          soundEngine.playFeverStart();
          haptics.feverStart();
          const boardRect = boardFrameRef.current?.getBoundingClientRect();
          if (boardRect) {
            vfxEngine.emitMilestoneBurst({
              x: boardRect.left + boardRect.width * 0.5,
              y: boardRect.top + boardRect.height * 0.5,
            });
          }
        }

        const shakeTier: ShakeTier =
          result.allClearBonus ||
          result.feverTriggered ||
          result.linesCleared >= 4 ||
          clearedSubgrids.length >= 2 ||
          activeCombo >= 5 ||
          isClutchSave
            ? 3
            : result.linesCleared >= 2 ||
                clearedSubgrids.length === 1 ||
                activeCombo >= 3 ||
                isHarmonyBonus
              ? 2
              : 1;
        triggerBoardShake(shakeTier);

        if (result.iceMeltedCount > 0) {
          pulseGoalPill('clear_ice');
        }
        pulseGoalPill('clear_lines');

        // Block Blast Floating Glossy Callout (triggered for 2+ lines, All Clear, or Combo ×3+)
        if (shouldShowBanner) {
          calloutSeqRef.current += 1;
          let title = '';
          let subtitle: string | undefined;
          let tier: ComboCalloutData['tier'] = 'great';

          if (result.allClearBonus) {
            title = t(language, 'blastAllClear');
            tier = 'allclear';
          } else if (result.linesCleared >= 4 || activeCombo >= 6) {
            title = t(language, 'blastUnbelievable');
            tier = 'legendary';
          } else if (result.linesCleared === 3 || activeCombo >= 4) {
            title = t(language, 'blastAmazing');
            tier = 'epic';
          } else if (result.linesCleared === 2) {
            title = t(language, 'blastGreat');
            tier = 'great';
          } else {
            title = t(language, 'blastGood');
            tier = 'good';
          }

          if (activeCombo >= 2) {
            subtitle = t(language, 'comboBadge', { count: activeCombo });
          }

          setCallout({
            id: calloutSeqRef.current,
            title,
            subtitle,
            pointsText: `+${formatNumber(language, result.pointsEarned)}`,
            tier,
          });
        }

        // Screen-reader live announcement for clears, gems, and Fever activation
        if (nextState.status === 'playing') {
          const parts: string[] = [];
          if (result.linesCleared > 0) {
            parts.push(
              t(language, 'announceClear', {
                lines: result.linesCleared,
                points: formatNumber(language, result.pointsEarned),
              }),
            );
          }
          if (result.collectedGems.length > 0) {
            parts.push(
              t(language, 'announceFruits', {
                count: result.collectedGems.length,
              }),
            );
          }
          if (result.feverTriggered) {
            parts.push(t(language, 'feverActive'));
          }
          if (parts.length > 0) {
            announce(parts.join(' '));
          }
        }
      }

      if (result.collectedGems.length > 0) {
        launchCollectedGemsVfx(result.collectedGems);
      }
      if (result.clearedCells.length > 0) {
        launchCollectedColorsVfx(result.clearedCells, current.goals);
      }

      handleOutcomeTransition(nextState);
      return true;
    },
    [
      announce,
      handleOutcomeTransition,
      isPaused,
      language,
      launchCollectedColorsVfx,
      launchCollectedGemsVfx,
      level,
      persistSession,
      pulseGoalPill,
      refillTrayFn,
      scheduleTimeout,
      triggerBoardShake,
    ],
  );

  const handlePickup = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playPickup();
    haptics.pickup();
  }, []);

  const handleInvalidDrop = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playInvalid();
    haptics.invalid();
  }, []);

  const handleSelectPiece = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playUiClick();
  }, []);

  const isBoardInteractionLocked =
    gameState.status !== 'playing' ||
    isPaused ||
    showOnboarding ||
    gameState.activeBooster !== null;

  // Hold / Reserve Piece Vault core executor (shared by click, quick-hold, keyboard H, and drag-to-hold!)
  const executeHoldSwap = useCallback(
    (explicitPieceUid?: string, explicitFromCenter?: DragPoint): boolean => {
      soundEngine.unlock();
      const current = gameStateRef.current;
      if (
        !current ||
        current.status !== 'playing' ||
        isPaused ||
        showOnboarding ||
        current.activeBooster !== null
      ) {
        return false;
      }

      if (current.holdUsedThisDeal) {
        soundEngine.playSoftDeny();
        haptics.softDeny();
        showInlineToast(t(language, 'holdUsed'), 'info', 1800);
        return false;
      }

      const unplaced = current.tray.filter((piece) => !piece.placed);
      if (unplaced.length === 0) return false;

      let targetUid = explicitPieceUid ?? null;

      if (!targetUid) {
        if (unplaced.length === 1) {
          targetUid = unplaced[0].uid;
        } else if (current.heldPiece) {
          const stuckPiece = unplaced.find((piece) => !piece.canFit);
          targetUid = (stuckPiece ?? unplaced[0]).uid;
        } else {
          return false;
        }
      }

      const sourceSlotEl = trayRef.current?.querySelector<HTMLElement>(
        `[data-piece-uid="${targetUid}"]`,
      );
      const sourceRect = sourceSlotEl?.getBoundingClientRect();
      const fromCenter: DragPoint | null =
        explicitFromCenter ??
        (sourceRect
          ? {
              x: sourceRect.left + sourceRect.width * 0.5,
              y: sourceRect.top + sourceRect.height * 0.5,
            }
          : null);

      const outcome = holdOrSwapPiece(current, targetUid, refillTrayFn);
      if (!outcome.swapped) {
        soundEngine.playInvalid();
        haptics.invalid();
        return false;
      }

      gameStateRef.current = outcome.nextState;
      setGameState(outcome.nextState);
      setActiveHint(null);
      persistSession(outcome.nextState);

      soundEngine.playHoldSwap();
      haptics.holdSwap();

      const holdRect = holdSlotRef.current?.getBoundingClientRect();
      if (holdRect) {
        const toCenter: DragPoint = {
          x: holdRect.left + holdRect.width * 0.5,
          y: holdRect.top + holdRect.height * 0.5,
        };
        if (fromCenter) {
          vfxEngine.emitHoldTrail(fromCenter, toCenter);
        } else {
          vfxEngine.emitPlacementRipple([toCenter], '#f2c96b');
        }
      }

      handleOutcomeTransition(outcome.nextState);
      return true;
    },
    [
      handleOutcomeTransition,
      isPaused,
      language,
      persistSession,
      refillTrayFn,
      showInlineToast,
      showOnboarding,
    ],
  );

  const canHoldPieceNow = !gameState.holdUsedThisDeal && !isBoardInteractionLocked;

  const handleDropOnHoldVault = useCallback(
    (pieceUid: string, fromCenter: DragPoint) => executeHoldSwap(pieceUid, fromCenter),
    [executeHoldSwap],
  );

  const handleHoverSnap = useCallback(
    (_origin: { row: number; col: number }, willClear: boolean) => {
      soundEngine.playHoverTick(willClear);
      haptics.hoverSnap(willClear);
    },
    [],
  );

  const drag = useDragController({
    grid: gameState.grid,
    tray: gameState.tray,
    boardSize: gameState.boardSize,
    enableSubgridClear: Boolean(gameState.enableSubgridClear),
    boardGridRef,
    holdVaultRef: holdSlotRef,
    canHoldPiece: canHoldPieceNow,
    disabled: isBoardInteractionLocked,
    onPlacePiece: handlePlacePiece,
    onDropOnHoldVault: handleDropOnHoldVault,
    onPickup: handlePickup,
    onHoverSnap: handleHoverSnap,
    onInvalidDrop: handleInvalidDrop,
    onSelectPiece: handleSelectPiece,
  });

  // Keep currently hovered ghost cells synced for the roaming bomb avoidance check
  dragAvoidCoordsRef.current = useMemo(() => {
    const set = new Set<string>();
    if (drag.clearPreview?.valid) {
      for (const cell of drag.clearPreview.cells) {
        set.add(`${cell.row},${cell.col}`);
      }
    }
    return set;
  }, [drag.clearPreview]);

  // Click / Keyboard Hold handler (guides player to select a piece if tray has multiple pieces & Hold is empty)
  const handleHoldClick = useCallback(
    (explicitPieceUid?: string) => {
      const current = gameStateRef.current;
      if (
        !current ||
        current.status !== 'playing' ||
        isPaused ||
        showOnboarding ||
        current.activeBooster !== null
      ) {
        return;
      }

      if (current.holdUsedThisDeal) {
        soundEngine.playSoftDeny();
        haptics.softDeny();
        showInlineToast(t(language, 'holdUsed'), 'info', 1800);
        return;
      }

      const resolvedUid = explicitPieceUid ?? drag.selectedPieceUid ?? undefined;
      const unplaced = current.tray.filter((piece) => !piece.placed);

      if (!resolvedUid && !current.heldPiece && unplaced.length > 1) {
        const fitting = unplaced.find((piece) => piece.canFit) ?? unplaced[0];
        if (fitting) {
          drag.selectPieceByUid(fitting.uid);
          const holdRect = holdSlotRef.current?.getBoundingClientRect();
          if (holdRect) {
            vfxEngine.emitFloatingText({
              pos: {
                x: holdRect.left + holdRect.width * 0.5,
                y: holdRect.top - 8,
              },
              text: t(language, 'holdSlot'),
              color: '#ffe69c',
              scale: 0.88,
            });
          }
        }
        return;
      }

      const ok = executeHoldSwap(resolvedUid);
      if (ok) {
        drag.clearSelection();
      }
    },
    [drag, executeHoldSwap, isPaused, language, showInlineToast, showOnboarding],
  );

  // Undo Booster handler (with signature Undo Rewind VFX!)
  const executeUndo = useCallback(
    (allowFromDefeat: boolean) => {
      soundEngine.unlock();
      const current = gameStateRef.current;
      if (!current) return;
      if (!allowFromDefeat && (current.status !== 'playing' || isPaused || showOnboarding)) {
        return;
      }
      if ((current.undoStack?.length ?? 0) === 0) {
        soundEngine.playInvalid();
        haptics.invalid();
        return;
      }

      const undoCount = profile.boosters.undo ?? 0;
      if (undoCount <= 0) {
        soundEngine.playUiClick();
        onOpenShop();
        return;
      }

      const outcome = applyUndoBooster(current);
      if (!outcome.undone) {
        soundEngine.playInvalid();
        haptics.invalid();
        return;
      }

      const consumed = onConsumeBooster('undo');
      if (!consumed) return;

      recordedOutcomeRef.current = false;
      setShowDefeatModal(false);
      setIsBlitzTimeout(false);
      setActiveHint(null);
      drag.clearSelection();

      gameStateRef.current = outcome.nextState;
      setGameState(outcome.nextState);
      persistSession(outcome.nextState);

      soundEngine.playUndo();
      haptics.undo();

      const boardRect = boardFrameRef.current?.getBoundingClientRect();
      if (boardRect) {
        vfxEngine.emitUndoRewind({
          x: boardRect.left + boardRect.width * 0.5,
          y: boardRect.top + boardRect.height * 0.5,
        });
      }
    },
    [
      drag,
      isPaused,
      onConsumeBooster,
      onOpenShop,
      persistSession,
      profile.boosters.undo,
      showOnboarding,
    ],
  );

  // Rotate specific piece (refuses to waste charge on rotationally symmetric shapes!)
  const executeRotatePiece = useCallback(
    (piece: TrayPiece, slotEl: HTMLElement | null, openShopWhenEmpty = true) => {
      soundEngine.unlock();
      const current = gameStateRef.current;
      if (!current || current.status !== 'playing' || isPaused || showOnboarding) return;

      if (!canPieceMeaningfullyRotate(piece)) {
        soundEngine.playSoftDeny();
        haptics.softDeny();
        showInlineToast(t(language, 'symmetricNoRotate'), 'info', 2100);
        return;
      }

      if ((profile.boosters.rotate ?? 0) <= 0) {
        if (openShopWhenEmpty) {
          soundEngine.playUiClick();
          onOpenShop();
        } else {
          soundEngine.playSoftDeny();
          haptics.softDeny();
        }
        return;
      }

      const outcome = applyRotateBooster(current, piece.uid);
      if (!outcome.rotated) {
        soundEngine.playSoftDeny();
        haptics.softDeny();
        return;
      }

      const consumed = onConsumeBooster('rotate');
      if (!consumed) return;

      gameStateRef.current = outcome.nextState;
      setGameState(outcome.nextState);
      setActiveHint(null);
      persistSession(outcome.nextState);

      soundEngine.playRotate();
      haptics.rotate();

      const targetRect =
        slotEl?.getBoundingClientRect() ?? trayRef.current?.getBoundingClientRect();
      if (targetRect) {
        vfxEngine.emitRotateSpark({
          x: targetRect.left + targetRect.width * 0.5,
          y: targetRect.top + targetRect.height * 0.5,
        });
      }

      if (hasAnyValidMove(outcome.nextState.grid, outcome.nextState.tray)) {
        setNoMovesRescue(false);
      } else if (noMovesRescue) {
        handleOutcomeTransition({ ...outcome.nextState, status: 'defeat' });
      }
    },
    [
      handleOutcomeTransition,
      isPaused,
      language,
      noMovesRescue,
      onConsumeBooster,
      onOpenShop,
      persistSession,
      profile.boosters.rotate,
      showInlineToast,
      showOnboarding,
    ],
  );

  // Right-Click Quick Rotate on Tray Piece or Board (when a piece is selected)
  const handlePieceRightClick = useCallback(
    (piece: TrayPiece, slotEl: HTMLElement | null) => {
      const current = gameStateRef.current;
      if (!current || current.status !== 'playing' || isPaused || showOnboarding) return;
      if (current.activeBooster !== null && current.activeBooster !== 'rotate') return;
      executeRotatePiece(piece, slotEl, false);
    },
    [executeRotatePiece, isPaused, showOnboarding],
  );

  const handleBoardRightClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      const current = gameStateRef.current;
      if (!current || current.status !== 'playing' || isPaused || showOnboarding) return;
      if (!drag.selectedPieceUid) return;
      event.preventDefault();

      const selected = current.tray.find(
        (item) => item.uid === drag.selectedPieceUid && !item.placed,
      );
      if (!selected) return;

      const slotEl =
        trayRef.current?.querySelector<HTMLElement>(
          `[data-piece-uid="${selected.uid}"]`,
        ) ?? null;
      executeRotatePiece(selected, slotEl, false);
    },
    [drag.selectedPieceUid, executeRotatePiece, isPaused, showOnboarding],
  );

  // Smart Best-Move Hint Assistant (Free, memoized by board fingerprint!)
  const handleRequestHint = useCallback(() => {
    soundEngine.unlock();
    const current = gameStateRef.current;
    if (!current || current.status !== 'playing' || isPaused || showOnboarding) return;

    if (activeHint !== null) {
      soundEngine.playUiClick();
      setActiveHint(null);
      return;
    }

    if (current.activeBooster !== null) {
      setGameState((prev) => ({ ...prev, activeBooster: null }));
    }

    const fingerprint = computeBoardFingerprint(current.grid);
    const traySig = current.tray
      .map((item) => `${item.uid}:${item.placed ? 1 : 0}:${item.rotationSteps ?? 0}`)
      .join('|');
    const goalsSig = current.goals
      .map((goal) => `${goal.type}:${goal.gem ?? goal.color ?? ''}:${goal.current}/${goal.target}`)
      .join('|');
    const cacheKey = `${fingerprint}#${traySig}#${goalsSig}#${current.score}`;

    let bestMove: HintMove | null;
    if (hintCacheRef.current && hintCacheRef.current.key === cacheKey) {
      bestMove = hintCacheRef.current.move;
    } else {
      bestMove = findBestHintMove(current);
      hintCacheRef.current = { key: cacheKey, move: bestMove };
    }

    if (!bestMove) {
      soundEngine.playSoftDeny();
      haptics.softDeny();
      return;
    }

    setActiveHint(bestMove);
    drag.selectPieceByUid(bestMove.pieceUid);
    soundEngine.playHint();
    haptics.hint();
  }, [activeHint, drag, isPaused, showOnboarding]);

  // Booster Bar Handlers
  const handleToggleBooster = useCallback(
    (booster: BoosterType) => {
      soundEngine.unlock();
      const current = gameStateRef.current;
      if (!current || current.status !== 'playing' || isPaused || showOnboarding) return;

      if (booster === 'undo') {
        executeUndo(false);
        return;
      }

      const count = profile.boosters[booster] ?? 0;
      if (count <= 0) {
        soundEngine.playUiClick();
        onOpenShop();
        return;
      }

      if (booster === 'rotate') {
        if (drag.selectedPieceUid) {
          const selected = current.tray.find(
            (item) => item.uid === drag.selectedPieceUid && !item.placed,
          );
          if (selected) {
            const slotEl =
              trayRef.current?.querySelector<HTMLElement>(
                `[data-piece-uid="${selected.uid}"]`,
              ) ?? null;
            executeRotatePiece(selected, slotEl, true);
            return;
          }
        }

        const rotatableUnplaced = current.tray.filter(
          (item) => !item.placed && canPieceMeaningfullyRotate(item),
        );
        if (rotatableUnplaced.length === 0) {
          soundEngine.playSoftDeny();
          haptics.softDeny();
          showInlineToast(t(language, 'symmetricNoRotate'), 'info', 2100);
          return;
        }

        // Single-tap ergonomic rotate when only 1 rotatable piece remains in tray
        if (rotatableUnplaced.length === 1) {
          const onlyPiece = rotatableUnplaced[0];
          const slotEl =
            trayRef.current?.querySelector<HTMLElement>(
              `[data-piece-uid="${onlyPiece.uid}"]`,
            ) ?? null;
          executeRotatePiece(onlyPiece, slotEl, true);
          return;
        }

        soundEngine.playUiClick();
        setActiveHint(null);
        setGameState((prev) => ({
          ...prev,
          activeBooster: prev.activeBooster === 'rotate' ? null : 'rotate',
        }));
        return;
      }

      if (booster === 'shuffle') {
        const preview = applyShuffleBooster(current, refillTrayFn);
        if (!preview.shuffled) {
          soundEngine.playInvalid();
          haptics.invalid();
          return;
        }

        const consumed = onConsumeBooster('shuffle');
        if (!consumed) return;

        gameStateRef.current = preview.nextState;
        setGameState(preview.nextState);
        setActiveHint(null);
        drag.clearSelection();
        persistSession(preview.nextState);

        soundEngine.playBooster('shuffle');
        haptics.booster();

        const trayRect = trayRef.current?.getBoundingClientRect();
        if (trayRect) {
          vfxEngine.emitBoosterBlast(
            {
              x: trayRect.left + trayRect.width * 0.5,
              y: trayRect.top + trayRect.height * 0.5,
            },
            'shuffle',
          );
        }

        if (preview.nextState.status === 'playing') {
          setNoMovesRescue(false);
        } else {
          handleOutcomeTransition(preview.nextState);
        }
        return;
      }

      soundEngine.playUiClick();
      setActiveHint(null);
      setGameState((prev) => ({
        ...prev,
        activeBooster: prev.activeBooster === booster ? null : booster,
      }));
    },
    [
      drag,
      executeRotatePiece,
      executeUndo,
      handleOutcomeTransition,
      isPaused,
      language,
      onConsumeBooster,
      onOpenShop,
      persistSession,
      profile.boosters,
      refillTrayFn,
      showInlineToast,
      showOnboarding,
    ],
  );

  const handleCancelBooster = useCallback(() => {
    soundEngine.playUiClick();
    setGameState((prev) => ({ ...prev, activeBooster: null }));
  }, []);

  const handleBoosterCellClick = useCallback(
    (row: number, col: number) => {
      soundEngine.unlock();
      const current = gameStateRef.current;
      if (!current || current.status !== 'playing' || isPaused || !current.activeBooster) {
        return;
      }

      if (current.activeBooster === 'hammer') {
        const outcome = applyHammerBooster(
          current,
          row,
          col,
          level?.starThresholds,
          level?.rewardGold,
        );
        if (!outcome.cleared) {
          soundEngine.playInvalid();
          haptics.invalid();
          return;
        }

        const consumed = onConsumeBooster('hammer');
        if (!consumed) {
          setGameState((prev) => ({ ...prev, activeBooster: null }));
          return;
        }

        gameStateRef.current = outcome.nextState;
        setGameState(outcome.nextState);
        setActiveHint(null);
        persistSession(outcome.nextState);

        soundEngine.playBooster('hammer');
        haptics.booster();
        triggerBoardShake(2);

        const center = getBoardCellCenter(boardGridRef.current, row, col);
        if (center) {
          vfxEngine.emitBoosterBlast(center, 'hammer');
          vfxEngine.emitCellShatter(
            center,
            outcome.cleared.color,
            outcome.cleared.gem !== null,
          );
        }

        if (outcome.cleared.hadIce) {
          pulseGoalPill('clear_ice');
        }
        if (outcome.collectedGem) {
          launchCollectedGemsVfx([outcome.collectedGem]);
        }
        launchCollectedColorsVfx([outcome.cleared], current.goals);

        if (outcome.nextState.status === 'playing') {
          setNoMovesRescue(false);
        }
        handleOutcomeTransition(outcome.nextState);
        return;
      }

      if (current.activeBooster === 'bomb') {
        const outcome = applyBombBooster(
          current,
          row,
          col,
          level?.starThresholds,
          level?.rewardGold,
        );
        if (outcome.clearedCells.length === 0) {
          soundEngine.playInvalid();
          haptics.invalid();
          return;
        }

        const consumed = onConsumeBooster('bomb');
        if (!consumed) {
          setGameState((prev) => ({ ...prev, activeBooster: null }));
          return;
        }

        gameStateRef.current = outcome.nextState;
        setGameState(outcome.nextState);
        setActiveHint(null);
        persistSession(outcome.nextState);

        soundEngine.playBooster('bomb');
        haptics.booster();
        triggerBoardShake(3);

        const center = getBoardCellCenter(boardGridRef.current, row, col);
        if (center) {
          vfxEngine.emitBoosterBlast(center, 'bomb');
        }

        let anyIceMelted = false;
        for (const clearedCell of outcome.clearedCells) {
          if (clearedCell.hadIce) anyIceMelted = true;
          const pt = getBoardCellCenter(
            boardGridRef.current,
            clearedCell.row,
            clearedCell.col,
          );
          if (pt) {
            vfxEngine.emitCellShatter(
              pt,
              clearedCell.color,
              clearedCell.gem !== null,
            );
          }
        }

        if (anyIceMelted) {
          pulseGoalPill('clear_ice');
        }
        if (outcome.collectedGems.length > 0) {
          launchCollectedGemsVfx(outcome.collectedGems);
        }
        if (outcome.clearedCells.length > 0) {
          launchCollectedColorsVfx(outcome.clearedCells, current.goals);
        }

        handleOutcomeTransition(outcome.nextState);
      }
    },
    [
      handleOutcomeTransition,
      isPaused,
      language,
      launchCollectedColorsVfx,
      launchCollectedGemsVfx,
      level,
      onConsumeBooster,
      persistSession,
      pulseGoalPill,
      triggerBoardShake,
    ],
  );

  // Revive from GameOverModal using a Shuffle booster
  const handleReviveWithShuffle = useCallback(() => {
    soundEngine.unlock();
    const current = gameStateRef.current;
    if (!current) return;
    if ((profile.boosters.shuffle ?? 0) <= 0) {
      onOpenShop();
      return;
    }

    const outcome = applyShuffleBooster(current, refillTrayFn);
    if (!outcome.shuffled) return;

    const consumed = onConsumeBooster('shuffle');
    if (!consumed) return;

    recordedOutcomeRef.current = false;
    setShowDefeatModal(false);
    setIsBlitzTimeout(false);
    setActiveHint(null);
    gameStateRef.current = outcome.nextState;
    setGameState(outcome.nextState);
    persistSession(outcome.nextState);

    soundEngine.playBooster('shuffle');
    haptics.booster();

    const trayRect = trayRef.current?.getBoundingClientRect();
    if (trayRect) {
      vfxEngine.emitBoosterBlast(
        {
          x: trayRect.left + trayRect.width * 0.5,
          y: trayRect.top + trayRect.height * 0.5,
        },
        'shuffle',
      );
    }

    if (outcome.nextState.status === 'defeat') {
      handleOutcomeTransition(outcome.nextState);
    }
  }, [
    handleOutcomeTransition,
    onConsumeBooster,
    onOpenShop,
    persistSession,
    profile.boosters.shuffle,
    refillTrayFn,
  ]);

  const handleReviveWithUndo = useCallback(() => {
    executeUndo(true);
  }, [executeUndo]);

  // Pro Keyboard Controls (1/2/3 select, R rotate, H hold, Z undo, ? hint, Esc cancel/pause)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (showVictoryModal || showDefeatModal || showOnboarding) return;
      const current = gameStateRef.current;
      if (!current) return;

      const key = event.key;

      if (key === 'Escape') {
        if (current.activeBooster !== null) {
          setGameState((prev) => ({ ...prev, activeBooster: null }));
          return;
        }
        if (activeHint !== null) {
          setActiveHint(null);
          return;
        }
        if (drag.selectedPieceUid !== null) {
          drag.clearSelection();
          return;
        }
        if (current.status === 'playing') {
          setIsPaused((prev) => !prev);
        }
        return;
      }

      if (isPaused || current.status !== 'playing') return;

      if (key === '1' || key === '2' || key === '3') {
        const idx = Number(key) - 1;
        const piece = current.tray[idx];
        if (!piece || piece.placed) return;
        event.preventDefault();
        if (current.activeBooster === 'rotate') {
          const slotEl =
            trayRef.current?.querySelector<HTMLElement>(
              `[data-piece-uid="${piece.uid}"]`,
            ) ?? null;
          executeRotatePiece(piece, slotEl, true);
          return;
        }
        if (current.activeBooster !== null) {
          setGameState((prev) => ({ ...prev, activeBooster: null }));
        }
        drag.toggleSelectPiece(piece);
        return;
      }

      if (key === 'r' || key === 'R') {
        if ((profile.boosters.rotate ?? 0) <= 0) return;
        event.preventDefault();
        handleToggleBooster('rotate');
        return;
      }

      if (key === 'h' || key === 'H') {
        event.preventDefault();
        handleHoldClick();
        return;
      }

      if (key === 'z' || key === 'Z') {
        if (
          (current.undoStack?.length ?? 0) > 0 &&
          (profile.boosters.undo ?? 0) > 0
        ) {
          event.preventDefault();
          executeUndo(false);
        }
        return;
      }

      if (key === '?' || key === '/') {
        event.preventDefault();
        handleRequestHint();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeHint,
    drag,
    executeRotatePiece,
    executeUndo,
    handleHoldClick,
    handleRequestHint,
    handleToggleBooster,
    isPaused,
    profile.boosters.rotate,
    profile.boosters.undo,
    showDefeatModal,
    showOnboarding,
    showVictoryModal,
  ]);

  // Tap-Outside-Board Selection & Active Booster Cancel (effortless neutral-space dismiss)
  const hasCancelableSelection =
    drag.selectedPieceUid !== null ||
    gameState.activeBooster !== null ||
    activeHint !== null;

  useEffect(() => {
    if (
      !hasCancelableSelection ||
      isPaused ||
      showVictoryModal ||
      showDefeatModal ||
      showOnboarding ||
      gameState.status !== 'playing'
    ) {
      return;
    }

    const handleOutsidePointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest(
          '.board-frame, .tray-dock, .zen-tray, .booster-bar, .zen-utility-bar, .hud-wrapper, .zen-hud, .game-screen-ribbon, .modal-backdrop, .modal-card',
        )
      ) {
        return;
      }

      if (drag.selectedPieceUid !== null) {
        drag.clearSelection();
      }
      if (activeHint !== null) {
        setActiveHint(null);
      }
      if (gameStateRef.current?.activeBooster !== null) {
        setGameState((prev) =>
          prev.activeBooster !== null ? { ...prev, activeBooster: null } : prev,
        );
      }
    };

    document.addEventListener('pointerdown', handleOutsidePointerDown);
    return () => document.removeEventListener('pointerdown', handleOutsidePointerDown);
  }, [
    activeHint,
    drag,
    gameState.status,
    hasCancelableSelection,
    isPaused,
    showDefeatModal,
    showOnboarding,
    showVictoryModal,
  ]);

  const handleCalloutComplete = useCallback((finishedId: number) => {
    setCallout((current) => (current?.id === finishedId ? null : current));
  }, []);

  const handleBackClick = useCallback(() => {
    soundEngine.playUiClick();
    if (gameStateRef.current?.status === 'playing') {
      persistSession(gameStateRef.current);
    }
    onNavigateBack();
  }, [onNavigateBack, persistSession]);

  const handlePauseClick = useCallback(() => {
    soundEngine.playUiClick();
    if (gameStateRef.current?.status === 'playing') {
      setIsPaused(true);
    }
  }, []);

  const handleSettingsClick = useCallback(() => {
    soundEngine.playUiClick();
    onOpenSettings();
  }, [onOpenSettings]);

  const handlePauseRestartRequest = useCallback(() => {
    soundEngine.playUiClick();
    const needsGuard = gameState.streak >= 2 || gameState.moves >= 6;
    if (needsGuard && !confirmRestartArmed) {
      setConfirmRestartArmed(true);
      return;
    }
    setConfirmRestartArmed(false);
    setIsPaused(false);
    onSaveSession?.(null);
    onReplay();
  }, [confirmRestartArmed, gameState.moves, gameState.streak, onReplay, onSaveSession]);

  const bestScore = (() => {
    if (mode === 'endless') {
      return Math.max(profile.stats.endlessBestScore, gameState.score);
    }
    if (mode === 'subgrid') {
      return Math.max(profile.stats.subgridBestScore ?? 0, gameState.score);
    }
    if (mode === 'blitz') {
      return Math.max(profile.stats.blitzBestScore ?? 0, gameState.score);
    }
    return Math.max(
      level ? (profile.levels[level.id]?.bestScore ?? 0) : 0,
      gameState.score,
    );
  })();

  const levelHintText =
    mode === 'level' && level && level.id <= 3 && !hintDismissed
      ? t(language, 'onboardingStep1')
      : undefined;

  const unplaceablePieces = useMemo(
    () => gameState.tray.filter((piece) => !piece.placed),
    [gameState.tray],
  );

  const hintPiece = useMemo(
    () =>
      activeHint
        ? (gameState.tray.find((p) => p.uid === activeHint.pieceUid && !p.placed) ?? null)
        : null,
    [activeHint, gameState.tray],
  );

  const targetColorSet = useMemo(() => {
    const colors = new Set<BlockColor>();
    for (const goal of gameState.goals) {
      if (goal.type === 'color' && goal.color) {
        colors.add(goal.color);
      }
    }
    return colors;
  }, [gameState.goals]);

  const victoryGrade: MoveGrade = useMemo(
    () =>
      calculateMoveGrade({
        moves: gameState.moves,
        parMoves: gameState.parMoves ?? level?.parMoves,
        stars: gameState.starsEarned,
        maxStreak: gameState.maxStreak,
        allClearCount: allClearCountRef.current,
      }),
    [
      gameState.maxStreak,
      gameState.moves,
      gameState.parMoves,
      gameState.starsEarned,
      level?.parMoves,
    ],
  );

  const canUndoMove = (gameState.undoStack?.length ?? 0) > 0;
  const undoCount = profile.boosters.undo ?? 0;

  const boosterItems: Array<{
    type: DockBoosterType;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      type: 'rotate',
      label: t(language, 'boosterRotate'),
      icon: <RotateCw size={23} strokeWidth={2.5} />,
    },
    {
      type: 'hammer',
      label: t(language, 'boosterHammer'),
      icon: <Hammer size={23} strokeWidth={2.4} />,
    },
    {
      type: 'shuffle',
      label: t(language, 'boosterShuffle'),
      icon: <Shuffle size={23} strokeWidth={2.4} />,
    },
  ];

  const activeBoosterPrompt =
    gameState.activeBooster === 'hammer'
      ? t(language, 'boosterSelectCell')
      : gameState.activeBooster === 'bomb'
        ? t(language, 'boosterSelectBombCell')
        : gameState.activeBooster === 'rotate'
          ? t(language, 'boosterSelectRotatePiece')
          : null;

  const handlePieceRotateClick = useCallback(
    (piece: TrayPiece, slotEl: HTMLElement | null) =>
      executeRotatePiece(piece, slotEl, true),
    [executeRotatePiece],
  );

  const showCriticalScarcityChip =
    nextMoveDanger.criticalScarcity && gameState.status === 'playing' && !isPaused;

  const boardOverlayChildren = useMemo(
    () => (
      <>
        {(inlineToast || showCriticalScarcityChip) && (
          <div style={BOARD_INLINE_TOAST_WRAPPER_STYLE}>
            {inlineToast ? (
              <div
                key={inlineToast.id}
                className={`aurelia-toast-inline aurelia-toast-inline--${inlineToast.variant}`}
                role="status"
                aria-live="polite"
                data-testid="aurelia-inline-toast"
              >
                <span>{inlineToast.text}</span>
              </div>
            ) : (
              <div
                className="aurelia-toast-inline aurelia-toast-inline--warn"
                role="status"
                aria-live="polite"
                data-testid="aurelia-critical-moves-chip"
              >
                <AlertTriangle size={13} strokeWidth={2.5} aria-hidden="true" />
                <span>
                  {t(language, 'criticalMovesLeft', {
                    count: nextMoveDanger.totalValidPlacements,
                  })}
                </span>
              </div>
            )}
          </div>
        )}
        <ComboBanner
          callout={callout}
          reducedMotion={settings.reducedMotion}
          onComplete={handleCalloutComplete}
        />
      </>
    ),
    [
      callout,
      handleCalloutComplete,
      inlineToast,
      language,
      nextMoveDanger.totalValidPlacements,
      settings.reducedMotion,
      showCriticalScarcityChip,
    ],
  );

  return (
    <main className="game-layout" data-testid="aurelia-game-screen">
      <GameScreenStaticStyles />

      {/* Screen-Reader Polite Live Announcements */}
      <div
        className="sr-only"
        style={SR_ONLY_STYLE}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-testid="aurelia-live-announcer"
      >
        {liveAnnouncement}
      </div>

      {/* Top Opulent HUD, Animated Score, Fever Gauge, Blitz Timer, Par Moves, Hint & Goals */}
      <GameHud
        mode={mode}
        level={level}
        score={gameState.score}
        bestScore={bestScore}
        moves={gameState.moves}
        parMoves={gameState.parMoves ?? level?.parMoves}
        streak={gameState.streak}
        comboChain={gameState.comboChain ?? 0}
        comboGraceMoves={gameState.comboGraceMoves ?? 0}
        feverMeter={gameState.feverMeter ?? 0}
        feverTurnsLeft={gameState.feverTurnsLeft ?? 0}
        blitzSecondsLeft={gameState.blitzSecondsLeft}
        goals={gameState.goals}
        collectedGems={gameState.collectedGems}
        pulsingGoalKeys={pulsingGoalKeys}
        hintActive={activeHint !== null}
        hintDisabled={gameState.status !== 'playing' || isPaused || showOnboarding}
        language={language}
        colorblindMode={settings.colorblindMode}
        reducedMotion={settings.reducedMotion}
        hudRef={hudRef}
        onBack={handleBackClick}
        onPause={handleSettingsClick}
        onOpenSettings={handleSettingsClick}
        onRequestHint={handleRequestHint}
      />

      {/* Contextual Active Booster Banner OR Last-Chance Rescue Ribbon */}
      {activeBoosterPrompt ? (
        <div
          className="game-screen-ribbon game-screen-ribbon--booster"
          role="status"
          aria-live="polite"
        >
          <span className="game-screen-ribbon__lead">
            {gameState.activeBooster === 'hammer' ? (
              <Hammer size={14} strokeWidth={2.3} />
            ) : gameState.activeBooster === 'rotate' ? (
              <RotateCw size={14} strokeWidth={2.3} />
            ) : (
              <Sun size={14} strokeWidth={2.3} />
            )}
            <span>{activeBoosterPrompt}</span>
          </span>
          <button
            type="button"
            className="game-screen-ribbon__cancel"
            onClick={handleCancelBooster}
          >
            <X size={12} strokeWidth={2.5} />
            <span>{t(language, 'boosterCancel')}</span>
          </button>
        </div>
      ) : noMovesRescue ? (
        <div
          className="game-screen-ribbon game-screen-ribbon--booster"
          role="status"
          aria-live="polite"
          data-testid="aurelia-rescue-ribbon"
        >
          <span className="game-screen-ribbon__lead">
            <AlertTriangle size={14} strokeWidth={2.4} />
            <span>{t(language, 'rescueNoMoves')}</span>
          </span>
          <button
            type="button"
            className="game-screen-ribbon__cancel"
            onClick={handleGiveUpFromRescue}
          >
            <span>{t(language, 'rescueEndRun')}</span>
          </button>
        </div>
      ) : null}

      {/* Central Luxury Jewel Board (8x8 Classic or 9x9 Subgrid Blockudoku) */}
      <GameBoard
        grid={gameState.grid}
        boardSize={gameState.boardSize}
        enableSubgridClear={Boolean(gameState.enableSubgridClear)}
        boardRef={boardFrameRef}
        gridRef={boardGridRef}
        clearPreview={drag.clearPreview}
        previewColor={drag.activePreviewPiece?.color ?? null}
        hintMove={activeHint}
        hintPiece={hintPiece}
        clutchCells={clutchCells}
        showPlacementHints={settings.showPlacementHints}
        justPlacedKeys={justPlacedKeys}
        justAwakenedKeys={justAwakenedKeys}
        bombHopDeltas={bombHopDeltas}
        activeBooster={gameState.activeBooster}
        hasSelectedPiece={drag.selectedPieceUid !== null}
        feverActive={isFeverActive}
        boardDanger={isBoardCritical}
        comboLevel={Math.max(gameState.streak, gameState.comboChain ?? 0)}
        isDraggingPiece={Boolean(drag.draggingPiece)}
        targetColors={targetColorSet}
        boardPurgeColor={level?.boardPurgeColor ?? null}
        colorblindMode={settings.colorblindMode}
        reducedMotion={settings.reducedMotion}
        boardAriaLabel={t(language, 'gameBoard')}
        shakeTier={shakeState.tier}
        shakeKey={shakeState.key}
        onCellHover={drag.handleBoardCellHover}
        onBoardLeave={drag.handleBoardLeave}
        onCellClick={drag.handleBoardCellClick}
        onBoosterCellClick={handleBoosterCellClick}
        onBoardContextMenu={handleBoardRightClick}
      >
        {boardOverlayChildren}
      </GameBoard>

      {/* Containerless Floating 3-Piece Tray (directly below board, open space!) */}
      <PieceTray
        tray={gameState.tray}
        dealIndex={gameState.dealIndex}
        heldPiece={gameState.heldPiece ?? null}
        holdUsedThisDeal={Boolean(gameState.holdUsedThisDeal)}
        isHoldDropTarget={drag.isHoveringHoldVault}
        draggingPieceUid={drag.draggingPiece?.uid ?? null}
        selectedPieceUid={drag.selectedPieceUid}
        hintPieceUid={activeHint?.pieceUid ?? null}
        rotateModeActive={gameState.activeBooster === 'rotate'}
        invalidFlashPieceUid={drag.invalidFlashPieceUid}
        disabled={isBoardInteractionLocked}
        targetColors={targetColorSet}
        colorblindMode={settings.colorblindMode}
        reducedMotion={settings.reducedMotion}
        showKeyboardHints={false}
        language={language}
        trayRef={trayRef}
        holdSlotRef={holdSlotRef}
        onPiecePointerDown={drag.handlePiecePointerDown}
        onPieceKeyboardSelect={drag.toggleSelectPiece}
        onHoldClick={handleHoldClick}
        onPieceRotateClick={handlePieceRotateClick}
        onPieceContextMenu={handlePieceRightClick}
      />

      {/* Clean 3-Button Tactile Booster Dock (Rotate, Hammer, Shuffle) with Smart Attention Pulse */}
      <div
        className="zen-utility-bar"
        role="toolbar"
        aria-label={t(language, 'boostersTab')}
        data-testid="aurelia-booster-dock"
      >
        {boosterItems.map(({ type, label, icon }) => {
          const count = profile.boosters[type] ?? 0;
          const isActive = gameState.activeBooster === type;
          const isRecommended =
            rescueAdvice.recommended === type &&
            gameState.activeBooster === null &&
            gameState.status === 'playing' &&
            !isPaused &&
            !showOnboarding;
          const disabled =
            gameState.status !== 'playing' || isPaused || showOnboarding;

          const isToggleBooster = type === 'hammer' || type === 'rotate';

          return (
            <button
              key={type}
              type="button"
              className={[
                'zen-utility-btn',
                `zen-utility-btn--${type}`,
                isActive ? 'zen-utility-btn--active' : '',
                isRecommended ? 'zen-utility-btn--pulse' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              disabled={disabled}
              aria-label={label}
              title={label}
              aria-pressed={isToggleBooster ? isActive : undefined}
              onClick={() => handleToggleBooster(type)}
              data-booster={type}
              data-recommended={isRecommended ? 'true' : undefined}
            >
              {icon}
              <span
                className={`zen-utility-btn__count${count <= 0 ? ' zen-utility-btn__count--empty' : ''}`}
              >
                {count > 0 ? count : <Plus size={11} strokeWidth={3} />}
              </span>
            </button>
          );
        })}
      </div>

      {/* 120fps Direct-DOM Floating Dragged Piece Synced to Exact Board Cell Size */}
      {drag.draggingPiece && drag.floatingPos && (
        <div
          ref={drag.floatingPieceRef}
          dir="ltr"
          aria-hidden="true"
          data-testid="aurelia-floating-piece"
          style={{
            position: 'fixed',
            left: 0,
            top: 0,
            transform: `translate3d(${drag.floatingPos.x}px, ${drag.floatingPos.y}px, 0) translate(-50%, -50%)`,
            pointerEvents: 'none',
            zIndex: 70,
            willChange: 'transform',
          }}
        >
          <div
            key={`float-pop-${drag.draggingPiece.uid}`}
            className={settings.reducedMotion ? undefined : 'aurelia-floating-piece-pop'}
          >
            <PiecePreview
              piece={drag.draggingPiece}
              cellSize={drag.boardCellSize}
              preserveColorFace={targetColorSet.has(drag.draggingPiece.color)}
              colorblindMode={settings.colorblindMode}
              floating
            />
          </div>
        </div>
      )}

      {/* Pause Overlay (with Mid-Streak 2-Step Restart Guard & Optional How to Play) */}
      {isPaused && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="aurelia-pause-title"
          onClick={() => setIsPaused(false)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="pause-modal__header">
              <h2 id="aurelia-pause-title" className="pause-modal__title gold-text">
                {t(language, 'pausedTitle')}
              </h2>
              <p className="pause-modal__meta">
                {mode === 'level' && level
                  ? `${t(language, 'levelNumber', { level: level.id })} — ${getWorldLocalizedName(
                      getWorldForLevel(level.id),
                      language,
                    )}`
                  : mode === 'daily'
                    ? t(language, 'dailyChallenge')
                    : mode === 'subgrid'
                      ? t(language, 'subgridMode')
                      : mode === 'blitz'
                        ? t(language, 'blitzMode')
                        : t(language, 'endlessMode')}{' '}
                ·{' '}
                <span className="font-mono">
                  {formatNumber(language, gameState.score)}
                </span>
              </p>
            </div>

            <div className="pause-modal__actions">
              <button
                type="button"
                className="gold-btn"
                onClick={() => {
                  soundEngine.playUiClick();
                  setIsPaused(false);
                }}
              >
                <Play size={17} strokeWidth={2.4} />
                <span>{t(language, 'resume')}</span>
              </button>

              {confirmRestartArmed ? (
                <div className="pause-restart-confirm" role="alert">
                  <div className="pause-restart-confirm__text">
                    <AlertTriangle size={17} color="#ff7a8f" style={{ flexShrink: 0 }} />
                    <span>{t(language, 'pauseRestartWarning')}</span>
                  </div>
                  <div className="pause-restart-confirm__row">
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setConfirmRestartArmed(false);
                      }}
                    >
                      {t(language, 'cancel')}
                    </button>
                    <button
                      type="button"
                      className="pause-restart-confirm__danger"
                      onClick={handlePauseRestartRequest}
                    >
                      <RotateCcw size={15} strokeWidth={2.3} />
                      <span>{t(language, 'confirm')}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={handlePauseRestartRequest}
                >
                  <RotateCcw size={16} strokeWidth={2.2} />
                  <span>{t(language, 'restart')}</span>
                </button>
              )}

              {onOpenHowToPlay && (
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onOpenHowToPlay();
                  }}
                >
                  <BookOpen size={16} strokeWidth={2.2} />
                  <span>{t(language, 'howToPlay')}</span>
                </button>
              )}

              <button
                type="button"
                className="ghost-btn"
                onClick={() => {
                  soundEngine.playUiClick();
                  onOpenSettings();
                }}
              >
                <Settings size={16} strokeWidth={2.2} />
                <span>{t(language, 'settings')}</span>
              </button>

              <button
                type="button"
                className="ghost-btn"
                onClick={() => {
                  soundEngine.playUiClick();
                  setIsPaused(false);
                  if (gameStateRef.current?.status === 'playing') {
                    persistSession(gameStateRef.current);
                  }
                  onNavigateBack();
                }}
              >
                <MapIcon size={16} strokeWidth={2.2} />
                <span>{t(language, 'quitToMap')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Level 1 Onboarding Modal */}
      {showOnboarding && (
        <OnboardingTip
          language={language}
          onDismiss={() => {
            soundEngine.unlock();
            onMarkOnboardingSeen();
          }}
        />
      )}

      {/* Victory Modal */}
      {showVictoryModal && level && (
        <VictoryModalView
          level={level}
          score={gameState.score}
          stars={gameState.starsEarned}
          goldEarned={gameState.goldEarnedThisRun}
          collectedGems={gameState.collectedGems}
          hasNextLevel={mode === 'level' && level.id < TOTAL_LEVELS}
          language={language}
          moves={gameState.moves}
          parMoves={gameState.parMoves ?? level.parMoves}
          bestMovePoints={gameState.bestMovePoints ?? 0}
          maxStreak={gameState.maxStreak}
          grade={victoryGrade}
          linesCleared={gameState.totalLinesCleared}
          isDaily={mode === 'daily'}
          dailyDateKey={resolvedDailyDateKey}
          onNextLevel={() => onNextLevel(level.id + 1)}
          onReplay={onReplay}
          onBackToMap={onNavigateBack}
        />
      )}

      {/* Game Over / Out of Moves / Blitz Time-Up Modal */}
      {showDefeatModal && (
        <GameOverModalView
          mode={mode}
          level={level}
          score={gameState.score}
          bestScore={bestScore}
          goals={gameState.goals}
          unplaceablePieces={unplaceablePieces}
          shuffleCount={profile.boosters.shuffle ?? 0}
          language={language}
          bestMovePoints={gameState.bestMovePoints ?? 0}
          maxStreak={gameState.maxStreak}
          linesCleared={gameState.totalLinesCleared}
          collectedGems={gameState.collectedGems}
          isBlitzTimeout={isBlitzTimeout}
          canUndo={canUndoMove && !isBlitzTimeout}
          undoCount={undoCount}
          onReviveWithUndo={handleReviveWithUndo}
          onReviveWithShuffle={handleReviveWithShuffle}
          onReplay={onReplay}
          onBackToMap={onNavigateBack}
        />
      )}
    </main>
  );
};

export default GameScreen;
