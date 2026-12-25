import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Sparkles, Timer } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { formatNumber, t } from '../data/i18n';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import type {
  GameMode,
  GemType,
  Language,
  LevelConfig,
  LevelGoal,
  TrayPiece,
} from '../types/game';
import { vfxEngine } from '../vfx/vfxEngine';

export interface GameOverModalProps {
  mode: GameMode;
  level: LevelConfig | null;
  score: number;
  bestScore: number;
  goals: LevelGoal[];
  unplaceablePieces: TrayPiece[];
  shuffleCount: number;
  language: Language;
  bestMovePoints?: number;
  maxStreak?: number;
  linesCleared?: number;
  collectedGems?: Record<GemType, number>;
  dailyDateKey?: string | null;
  isBlitzTimeout?: boolean;
  canUndo?: boolean;
  undoCount?: number;
  onReviveWithUndo?: () => void;
  onReviveWithShuffle: () => void;
  onReplay: () => void;
  onBackToMap: () => void;
}

const SCORE_ROLL_MS = 920;
const AUTO_EXIT_MS = 2350;

const SPARKLE_SEEDS = [
  { left: '16%', delay: '0.05s', duration: '1.05s', size: 12 },
  { left: '30%', delay: '0.22s', duration: '1.15s', size: 9 },
  { left: '46%', delay: '0.12s', duration: '0.98s', size: 14 },
  { left: '62%', delay: '0.32s', duration: '1.12s', size: 10 },
  { left: '76%', delay: '0.16s', duration: '1.08s', size: 13 },
  { left: '86%', delay: '0.42s', duration: '1.02s', size: 9 },
];

const ZEN_GAMEOVER_STYLES = `
@keyframes aureliaScoreLift {
  0% {
    opacity: 0;
    transform: translateY(22px) scale(0.86);
  }
  55% {
    opacity: 1;
    transform: translateY(-4px) scale(1.06);
  }
  100% {
    opacity: 1;
    transform: translateY(0px) scale(1);
  }
}

@keyframes aureliaSparkRise {
  0% {
    opacity: 0;
    transform: translateY(18px) scale(0.45) rotate(0deg);
  }
  28% {
    opacity: 1;
    transform: translateY(-4px) scale(1.05) rotate(24deg);
  }
  100% {
    opacity: 0;
    transform: translateY(-44px) scale(0.6) rotate(72deg);
  }
}

@keyframes aureliaAutoReturnFill {
  0% { width: 0%; }
  100% { width: 100%; }
}

.zen-gameover-card {
  position: relative;
  max-width: 312px !important;
  padding: 26px 24px 20px !important;
  border-radius: 28px !important;
  text-align: center;
  cursor: pointer;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.zen-gameover__badge {
  width: 52px;
  height: 52px;
  border-radius: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #ff99ab;
  background: rgba(224, 62, 92, 0.24);
  border: 1.5px solid rgba(255, 130, 152, 0.42);
  box-shadow: 0 8px 18px rgba(18, 10, 22, 0.28);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-gameover__badge {
  color: #c42947;
  background: rgba(235, 198, 206, 0.85);
  border-color: rgba(204, 52, 82, 0.34);
}

.zen-gameover__badge--timer {
  color: #ffe08a;
  background: rgba(235, 168, 42, 0.24);
  border-color: rgba(242, 193, 78, 0.44);
  box-shadow: 0 8px 18px rgba(18, 10, 22, 0.28);
}

.zen-gameover__title {
  margin: 2px 0 0;
  font-family: var(--font-display);
  font-size: 1.48rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: var(--text-primary);
  line-height: 1.15;
}

.zen-gameover__score-stage {
  position: relative;
  width: 100%;
  padding: 16px 12px 12px;
  margin-top: 2px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.zen-gameover__sparks {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: visible;
}

.zen-gameover__spark {
  position: absolute;
  bottom: 14px;
  color: #f2a922;
  filter: drop-shadow(0 0 6px rgba(245, 185, 56, 0.78));
  animation: aureliaSparkRise var(--spark-dur, 1.05s) ease-out var(--spark-delay, 0s) infinite;
}

.zen-gameover__score-num {
  position: relative;
  z-index: 2;
  font-family: var(--font-mono);
  font-size: 2.75rem;
  font-weight: 800;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  background: linear-gradient(180deg, #ffca47 0%, #d9820b 65%, #f5b62e 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 4px 10px rgba(217, 130, 11, 0.28));
  animation: aureliaScoreLift 520ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.zen-gameover__record {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 800;
  color: #8a5200;
  background: linear-gradient(135deg, rgba(255, 238, 174, 0.92), rgba(255, 222, 130, 0.78));
  border: 1px solid rgba(217, 140, 20, 0.42);
}

.zen-gameover__hint {
  margin: 4px 0 0;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--text-secondary);
  opacity: 0.85;
}

.zen-gameover__progress-track {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 4px;
  background: rgba(255, 255, 255, 0.14);
  overflow: hidden;
}

.zen-gameover__progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #32d692, #f5b938);
  animation: aureliaAutoReturnFill ${AUTO_EXIT_MS}ms linear forwards;
}

.reduced-motion .zen-gameover__spark {
  animation: none;
  opacity: 0.45;
}
`;

export const GameOverModal: React.FC<GameOverModalProps> = ({
  mode,
  score,
  bestScore,
  language,
  isBlitzTimeout = false,
  onBackToMap,
}) => {
  const [rollTarget, setRollTarget] = useState<number>(0);
  const scoreRef = useRef<HTMLDivElement | null>(null);
  const exitedRef = useRef<boolean>(false);

  const reducedMotion =
    typeof document !== 'undefined' &&
    document.documentElement.classList.contains('reduced-motion');

  const exitToMap = useCallback(() => {
    if (exitedRef.current) return;
    exitedRef.current = true;
    onBackToMap();
  }, [onBackToMap]);

  useEffect(() => {
    setRollTarget(score);
    if (score > 0) {
      soundEngine.playScoreRollup(score >= 500 ? 8 : 6);
    }

    const burstTimer = window.setTimeout(() => {
      if (score <= 0) return;
      const node = scoreRef.current;
      if (node) {
        const rect = node.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          vfxEngine.emitMilestoneBurst({
            x: rect.left + rect.width * 0.5,
            y: rect.top + rect.height * 0.4,
          });
        }
      }
    }, reducedMotion ? 120 : SCORE_ROLL_MS - 60);

    const exitTimer = window.setTimeout(() => {
      exitToMap();
    }, AUTO_EXIT_MS);

    return () => {
      window.clearTimeout(burstTimer);
      window.clearTimeout(exitTimer);
    };
  }, [exitToMap, reducedMotion, score]);

  const animatedScore = useAnimatedNumber(rollTarget, {
    durationMs: SCORE_ROLL_MS,
    reducedMotion,
  });

  const isNewRecord = score > 0 && score >= bestScore;
  const headline = isBlitzTimeout
    ? t(language, 'blitzTimeUp')
    : language === 'tr'
      ? 'Yer Kalmadı!'
      : 'Out of Space!';

  const returnHint =
    mode === 'level'
      ? language === 'tr'
        ? 'Haritaya geçiliyor…'
        : 'Returning to map…'
      : language === 'tr'
        ? 'Ana ekrana geçiliyor…'
        : 'Returning home…';

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="aurelia-gameover-title"
      onClick={exitToMap}
      data-testid="aurelia-gameover-modal"
    >
      <style>{ZEN_GAMEOVER_STYLES}</style>

      <div
        className="modal-card zen-gameover-card"
        onClick={exitToMap}
      >
        <div
          className={`zen-gameover__badge ${isBlitzTimeout ? 'zen-gameover__badge--timer' : ''}`}
          aria-hidden="true"
        >
          {isBlitzTimeout ? <Timer size={26} strokeWidth={2.3} /> : <AlertTriangle size={26} strokeWidth={2.3} />}
        </div>

        <h2 id="aurelia-gameover-title" className="zen-gameover__title">
          {headline}
        </h2>

        {/* Sparkling Upward-Rolling Score Showcase */}
        <div ref={scoreRef} className="zen-gameover__score-stage">
          {score > 0 && (
            <div className="zen-gameover__sparks" aria-hidden="true">
              {SPARKLE_SEEDS.map((sp, idx) => (
                <Sparkles
                  key={idx}
                  size={sp.size}
                  className="zen-gameover__spark"
                  style={
                    {
                      left: sp.left,
                      '--spark-delay': sp.delay,
                      '--spark-dur': sp.duration,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          )}

          <div
            className="zen-gameover__score-num"
            data-testid="aurelia-gameover-score"
          >
            +{formatNumber(language, animatedScore)}
          </div>

          {isNewRecord && (
            <span className="zen-gameover__record">
              <Sparkles size={11} />
              <span>{t(language, 'newRecord')}</span>
            </span>
          )}
        </div>

        <p className="zen-gameover__hint">{returnHint}</p>

        <div className="zen-gameover__progress-track" aria-hidden="true">
          <div className="zen-gameover__progress-fill" />
        </div>
      </div>
    </div>
  );
};

export default GameOverModal;
