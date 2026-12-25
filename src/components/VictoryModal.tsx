import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { formatNumber, t } from '../data/i18n';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import type { GemType, Language, LevelConfig, MoveGrade } from '../types/game';
import { vfxEngine } from '../vfx/vfxEngine';

export interface VictoryModalProps {
  level: LevelConfig;
  score: number;
  stars: number;
  goldEarned: number;
  collectedGems: Record<GemType, number>;
  hasNextLevel: boolean;
  language: Language;
  moves?: number;
  parMoves?: number;
  bestMovePoints?: number;
  maxStreak?: number;
  linesCleared?: number;
  grade?: MoveGrade;
  isDaily?: boolean;
  dailyDateKey?: string | null;
  xpEarned?: number;
  onNextLevel: () => void;
  onReplay: () => void;
  onBackToMap: () => void;
}

const SCORE_ROLL_MS = 960;
const AUTO_RETURN_MS = 3000;

const SPARKLE_SEEDS = [
  { left: '14%', delay: '0.06s', duration: '1.08s', size: 13 },
  { left: '28%', delay: '0.26s', duration: '1.16s', size: 10 },
  { left: '46%', delay: '0.12s', duration: '1.00s', size: 15 },
  { left: '64%', delay: '0.30s', duration: '1.12s', size: 11 },
  { left: '78%', delay: '0.18s', duration: '1.04s', size: 14 },
  { left: '88%', delay: '0.40s', duration: '1.10s', size: 10 },
];

const ZEN_VICTORY_STYLES = `
@keyframes aureliaVictoryScoreLift {
  0% {
    opacity: 0;
    transform: translateY(20px) scale(0.86);
  }
  58% {
    opacity: 1;
    transform: translateY(-4px) scale(1.06);
  }
  100% {
    opacity: 1;
    transform: translateY(0px) scale(1);
  }
}

@keyframes aureliaVictorySparkRise {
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
    transform: translateY(-46px) scale(0.6) rotate(72deg);
  }
}

@keyframes aureliaVictoryExitFill {
  0% { width: 0%; }
  100% { width: 100%; }
}

.zen-victory-card {
  position: relative;
  max-width: 316px !important;
  padding: 28px 24px 26px !important;
  border-radius: 28px !important;
  text-align: center;
  cursor: pointer;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.zen-victory__stars {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 10px;
  margin-bottom: 2px;
}

.zen-victory__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.52rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  line-height: 1.15;
}

.zen-victory__score-stage {
  position: relative;
  width: 100%;
  padding: 14px 10px 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.zen-victory__sparks {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: visible;
}

.zen-victory__spark {
  position: absolute;
  bottom: 10px;
  color: #f5c34c;
  filter: drop-shadow(0 0 6px rgba(245, 195, 76, 0.8));
  animation: aureliaVictorySparkRise var(--spark-dur, 1.08s) ease-out var(--spark-delay, 0s) infinite;
}

.zen-victory__score-num {
  position: relative;
  z-index: 2;
  font-family: var(--font-mono);
  font-size: 2.85rem;
  font-weight: 800;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  background: linear-gradient(180deg, #fff2b2 0%, #f5be3b 52%, #d48814 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 4px 12px rgba(212, 136, 20, 0.34));
  animation: aureliaVictoryScoreLift 540ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-victory__score-num {
  background: linear-gradient(180deg, #e09a16 0%, #b36b06 72%, #d99114 100%);
  -webkit-background-clip: text;
  background-clip: text;
}

.zen-victory__progress-track {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 4px;
  background: rgba(255, 255, 255, 0.14);
  overflow: hidden;
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-victory__progress-track {
  background: rgba(44, 33, 58, 0.1);
}

.zen-victory__progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #32d692, #f5c34c);
  animation: aureliaVictoryExitFill ${AUTO_RETURN_MS}ms linear forwards;
}

.reduced-motion .zen-victory__spark {
  animation: none;
  opacity: 0.45;
}
`;

const FacetedStarSvg: React.FC<{ earned: boolean; size: number; uid: string }> = ({
  earned,
  size,
  uid,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id={`${uid}-star-fill`} x1="12" y1="6" x2="52" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fff7d1" />
        <stop offset="40%" stopColor="#f7cf62" />
        <stop offset="82%" stopColor="#c78818" />
        <stop offset="100%" stopColor="#855107" />
      </linearGradient>
    </defs>
    <polygon
      points="32,5 39.8,21.4 58,23.8 44.6,36.4 48,54.5 32,45.6 16,54.5 19.4,36.4 6,23.8 24.2,21.4"
      fill={earned ? `url(#${uid}-star-fill)` : 'rgba(255,255,255,0.12)'}
      stroke={earned ? '#fff4c2' : 'rgba(255,255,255,0.28)'}
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    {earned && (
      <polygon
        points="32,5 32,33 19.4,36.4 6,23.8 24.2,21.4"
        fill="#ffffff"
        fillOpacity="0.28"
      />
    )}
  </svg>
);

export const VictoryModal: React.FC<VictoryModalProps> = ({
  score,
  stars,
  hasNextLevel,
  language,
  isDaily = false,
  onNextLevel,
  onBackToMap,
}) => {
  const uid = useId().replace(/:/g, '');
  const [rollTarget, setRollTarget] = useState<number>(0);
  const starRefs = useRef<Array<HTMLSpanElement | null>>([null, null, null]);
  const scoreRef = useRef<HTMLDivElement | null>(null);
  const exitedRef = useRef<boolean>(false);

  const reducedMotion =
    typeof document !== 'undefined' &&
    document.documentElement.classList.contains('reduced-motion');

  const clampedStars = Math.max(0, Math.min(3, Math.round(stars)));

  const exitToMap = useCallback(() => {
    if (exitedRef.current) return;
    exitedRef.current = true;
    if (!isDaily && hasNextLevel) {
      onNextLevel();
    } else {
      onBackToMap();
    }
  }, [hasNextLevel, isDaily, onBackToMap, onNextLevel]);

  // Roll score upward with sparkling chimes, celebrate with burst, then auto-return to Map in 3s
  useEffect(() => {
    setRollTarget(score);
    if (score > 0) {
      soundEngine.playScoreRollup(score >= 800 ? 8 : 6);
    }

    const timers: number[] = [];

    for (let idx = 1; idx <= clampedStars; idx += 1) {
      const starNum = idx as 1 | 2 | 3;
      const delayMs = 150 + (idx - 1) * 190;
      const starTimer = window.setTimeout(() => {
        soundEngine.playStarStamp(starNum);
        const node = starRefs.current[idx - 1];
        if (node) {
          const rect = node.getBoundingClientRect();
          vfxEngine.emitStarBurst(
            {
              x: rect.left + rect.width * 0.5,
              y: rect.top + rect.height * 0.5,
            },
            starNum
          );
        }
      }, delayMs);
      timers.push(starTimer);
    }

    const burstTimer = window.setTimeout(() => {
      const node = scoreRef.current;
      if (node) {
        const rect = node.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          vfxEngine.emitMilestoneBurst({
            x: rect.left + rect.width * 0.5,
            y: rect.top + rect.height * 0.45,
          });
        }
      }
    }, reducedMotion ? 160 : SCORE_ROLL_MS);
    timers.push(burstTimer);

    const exitTimer = window.setTimeout(() => {
      exitToMap();
    }, AUTO_RETURN_MS);
    timers.push(exitTimer);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [clampedStars, exitToMap, reducedMotion, score]);

  const animatedScore = useAnimatedNumber(rollTarget, {
    durationMs: SCORE_ROLL_MS,
    reducedMotion,
  });

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="aurelia-victory-title"
      onClick={exitToMap}
      data-testid="aurelia-victory-modal"
    >
      <style>{ZEN_VICTORY_STYLES}</style>

      <div
        className="modal-card zen-victory-card"
        onClick={exitToMap}
      >
        {/* Staggered 1–3 Gold Star Stamps */}
        <div
          className="zen-victory__stars"
          aria-label={`${clampedStars} / 3 ${t(language, 'stars')}`}
        >
          {[1, 2, 3].map((idx) => {
            const isEarned = clampedStars >= idx;
            const isCenter = idx === 2;
            return (
              <span
                key={idx}
                ref={(el) => {
                  starRefs.current[idx - 1] = el;
                }}
                className={[
                  'victory-star',
                  isCenter ? 'victory-star--center' : '',
                  isEarned ? 'victory-star--earned' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={
                  isEarned
                    ? { animationDelay: `${110 + (idx - 1) * 190}ms` }
                    : undefined
                }
              >
                <FacetedStarSvg
                  earned={isEarned}
                  size={isCenter ? 58 : 46}
                  uid={`${uid}-${idx}`}
                />
              </span>
            );
          })}
        </div>

        {/* Single Crisp Headline */}
        <h2 id="aurelia-victory-title" className="zen-victory__title gold-text">
          {t(language, 'victoryTitle')}
        </h2>

        {/* Sparkling Rolling Score */}
        <div ref={scoreRef} className="zen-victory__score-stage">
          {score > 0 && (
            <div className="zen-victory__sparks" aria-hidden="true">
              {SPARKLE_SEEDS.map((sp, idx) => (
                <Sparkles
                  key={idx}
                  size={sp.size}
                  className="zen-victory__spark"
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
            className="zen-victory__score-num"
            data-testid="aurelia-victory-score"
          >
            {formatNumber(language, animatedScore)}
          </div>
        </div>

        {/* 3-Second Auto-Return Progress Hairline */}
        <div className="zen-victory__progress-track" aria-hidden="true">
          <div className="zen-victory__progress-fill" />
        </div>
      </div>
    </div>
  );
};

export default VictoryModal;
