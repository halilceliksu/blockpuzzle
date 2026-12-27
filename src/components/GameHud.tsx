import React from 'react';
import {
  Check,
  ChevronLeft,
  Crown,
  Lightbulb,
  Rows3,
  Settings,
  Snowflake,
  Sparkles,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import type {
  GameMode,
  GemType,
  Language,
  LevelConfig,
  LevelGoal,
} from '../types/game';
import { formatNumber, t } from '../data/i18n';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import { ColorTileIcon } from './ColorTileIcon';
import { GemIcon } from './GemIcon';

export interface GameHudProps {
  mode: GameMode;
  level: LevelConfig | null;
  score: number;
  bestScore: number;
  moves?: number;
  parMoves?: number;
  streak: number;
  comboChain?: number;
  comboGraceMoves?: number;
  feverMeter?: number;
  feverTurnsLeft?: number;
  blitzSecondsLeft?: number;
  goals: LevelGoal[];
  collectedGems: Record<GemType, number>;
  pulsingGoalKeys: ReadonlySet<string>;
  hintActive?: boolean;
  hintDisabled?: boolean;
  language: Language;
  colorblindMode: boolean;
  reducedMotion: boolean;
  hudRef?: React.RefObject<HTMLDivElement | null>;
  onBack: () => void;
  onPause: () => void;
  onOpenSettings: () => void;
  onRequestHint?: () => void;
}

export function getGoalKey(goal: Pick<LevelGoal, 'type' | 'gem' | 'color'>): string {
  if (goal.type === 'gem' && goal.gem) {
    return `gem:${goal.gem}`;
  }
  if (goal.type === 'color' && goal.color) {
    return `color:${goal.color}`;
  }
  return goal.type;
}

function formatBlitzClock(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const ZEN_HUD_STYLES = `
@keyframes aureliaZenGoalPulse {
  0% { transform: scale(1); }
  42% { transform: scale(1.22); }
  100% { transform: scale(1); }
}

@keyframes aureliaZenUrgent {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.08); opacity: 0.84; }
}

.zen-hud {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  padding: 2px 2px 4px;
}

.zen-hud__nav {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 40px;
}

.zen-hud__nav-right {
  display: flex;
  align-items: center;
  gap: 6px;
}

.zen-hud__naked-btn {
  width: 40px;
  height: 40px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-primary);
  opacity: 0.88;
  background: transparent;
  border: none;
  transition: transform 140ms ease, opacity 140ms ease, color 140ms ease;
}

.zen-hud__naked-btn:hover:not(:disabled) {
  opacity: 1;
  color: var(--gold-bright);
  transform: scale(1.06);
}

.zen-hud__naked-btn:active:not(:disabled) {
  transform: scale(0.92);
}

.zen-hud__naked-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.zen-hud__naked-btn--hint-active {
  color: #6ef5b4;
  opacity: 1;
  filter: drop-shadow(0 0 8px rgba(69, 217, 150, 0.72));
}

.zen-hud__center-meta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 0;
}

.zen-hud__level-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-family: var(--font-display);
  font-size: 0.84rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--text-primary);
  opacity: 0.94;
  text-shadow: 0 2px 6px rgba(16, 10, 24, 0.45);
}

[data-surface='matte'] .zen-hud__naked-btn {
  color: #fffaf2;
  opacity: 0.92;
  filter: drop-shadow(0 1.5px 4px rgba(16, 10, 24, 0.34));
}

[data-surface='matte'] .zen-hud__level-tag {
  color: #fffaf2;
  opacity: 0.96;
  text-shadow: 0 2px 6px rgba(16, 10, 24, 0.45);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-hud__level-tag {
  color: var(--text-secondary);
  opacity: 0.9;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.75);
}

.zen-hud__blitz {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-family: var(--font-mono);
  font-size: 1rem;
  font-weight: 800;
  color: var(--text-primary);
  letter-spacing: 0.04em;
}

.zen-hud__blitz--warn {
  color: #ffd166;
}

.zen-hud__blitz--urgent {
  color: #ff6b81;
  animation: aureliaZenUrgent 0.7s ease-in-out infinite;
}

.zen-hud__streak {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(255, 212, 74, 0.28) 0%, rgba(212, 132, 16, 0.34) 100%);
  border: 1.5px solid rgba(255, 232, 148, 0.82);
  font-family: var(--font-sans);
  font-size: 0.8rem;
  font-weight: 900;
  color: #fff8d6;
  text-shadow: 0 1px 6px rgba(18, 12, 28, 0.72);
  box-shadow: 0 3px 12px rgba(242, 190, 62, 0.36);
}

.zen-hud__combo-pips {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin-left: 2px;
}

.zen-hud__combo-pip {
  width: 5px;
  height: 5px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.28);
}

.zen-hud__combo-pip--lit {
  background: #ffe875;
  box-shadow: 0 0 6px rgba(255, 232, 117, 0.9);
}

.zen-hud__fever-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  font-weight: 800;
  color: #ffe89e;
  letter-spacing: 0.04em;
  text-shadow: 0 0 12px rgba(255, 208, 76, 0.8);
}

/* Open, containerless hero goal gems (Exact reference clarity!) */
.zen-hud__goals {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 24px;
  min-height: 58px;
  padding: 2px 8px;
}

.zen-goal-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 44px;
  transition: transform 180ms ease, opacity 180ms ease;
}

.zen-goal-item--pulse {
  animation: aureliaZenGoalPulse 380ms cubic-bezier(0.22, 1, 0.36, 1);
}

.zen-goal-item--complete {
  opacity: 0.72;
}

.zen-goal-item__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.38));
}

.zen-goal-item__count {
  font-family: var(--font-sans);
  font-size: 1.06rem;
  font-weight: 800;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  color: #fffaf2;
  text-shadow: 0 2px 6px rgba(16, 10, 24, 0.45);
}

.zen-goal-item__done {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--success);
  filter: drop-shadow(0 0 6px rgba(69, 217, 150, 0.6));
}

/* Open containerless score hero for Endless / 9x9 / Blitz */
.zen-hud__score-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  min-height: 54px;
}

.zen-hud__score-num {
  font-family: var(--font-mono);
  font-size: 1.85rem;
  font-weight: 800;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  color: #fffaf2;
  letter-spacing: -0.02em;
  text-shadow: 0 2px 6px rgba(16, 10, 24, 0.45);
}

.zen-hud__score-best {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-family: var(--font-mono);
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--text-secondary);
  opacity: 0.88;
}

/* Whisper-thin Fever hairline ONLY when > 0% */
.zen-hud__fever-line {
  width: 92px;
  height: 3px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.2);
  overflow: hidden;
}

.zen-hud__fever-line-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #e09c2b, #ffe89e);
  transition: width 260ms cubic-bezier(0.22, 1, 0.36, 1);
}

[data-surface='matte'] .zen-goal-item__count,
[data-surface='matte'] .zen-hud__score-num {
  color: #fffaf2;
  text-shadow: 0 2px 6px rgba(16, 10, 24, 0.45);
}

[data-surface='matte'] .zen-hud__score-best {
  color: rgba(255, 250, 242, 0.86);
  text-shadow: 0 1px 4px rgba(16, 10, 24, 0.36);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-goal-item__count,
:is([data-theme='ivory_marble'], [data-surface='light']) .zen-hud__score-num {
  color: var(--text-primary);
  text-shadow:
    0 1px 0 rgba(255, 255, 255, 0.8),
    0 2px 6px rgba(40, 28, 56, 0.12);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-hud__fever-line {
  background: rgba(44, 33, 58, 0.14);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-hud__naked-btn:hover:not(:disabled) {
  color: var(--gold-deep, #9a640c);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-hud__naked-btn--hint-active {
  color: #0e8c58;
  filter: drop-shadow(0 0 6px rgba(14, 140, 88, 0.42));
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-hud__streak {
  color: #a86408;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.82);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-hud__fever-badge {
  color: #9e5804;
  text-shadow:
    0 1px 0 rgba(255, 255, 255, 0.86),
    0 0 10px rgba(242, 184, 52, 0.45);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-hud__blitz--warn {
  color: #b86a06;
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-hud__blitz--urgent {
  color: #c81e3d;
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-goal-item__icon {
  filter: drop-shadow(0 3px 6px rgba(44, 30, 62, 0.22));
}

@media (max-height: 700px) {
  .zen-hud {
    gap: 3px;
    padding: 0 2px 2px;
  }
  .zen-hud__nav {
    min-height: 34px;
  }
  .zen-hud__naked-btn {
    width: 36px;
    height: 36px;
  }
  .zen-hud__goals {
    gap: 18px;
    min-height: 50px;
  }
  .zen-goal-item__icon {
    width: 32px;
    height: 32px;
  }
  .zen-goal-item__count {
    font-size: 0.96rem;
  }
}
`;

const ZenHudStaticStyles: React.FC = React.memo(function ZenHudStaticStyles() {
  return <style>{ZEN_HUD_STYLES}</style>;
});

export const GameHud: React.FC<GameHudProps> = React.memo(function GameHud({
  mode,
  level,
  score,
  bestScore,
  streak,
  comboChain = 0,
  comboGraceMoves = 0,
  feverMeter = 0,
  feverTurnsLeft = 0,
  blitzSecondsLeft,
  goals,
  pulsingGoalKeys,
  hintActive = false,
  hintDisabled = false,
  language,
  colorblindMode,
  reducedMotion,
  hudRef,
  onBack,
  onPause,
  onOpenSettings,
  onRequestHint,
}) {
  const isGoalMode = mode === 'level' || mode === 'daily';

  const displayScore = useAnimatedNumber(score, {
    durationMs: 360,
    reducedMotion,
  });
  const displayBestScore = useAnimatedNumber(Math.max(bestScore, score), {
    durationMs: 360,
    reducedMotion,
  });

  const clampedFever = Math.max(0, Math.min(100, Math.round(feverMeter)));
  const isFeverActive = feverTurnsLeft > 0;
  const activeCombo = Math.max(streak, comboChain);
  const showBlitzTimer = mode === 'blitz' && typeof blitzSecondsLeft === 'number';
  const blitzSecs = blitzSecondsLeft ?? 0;
  const blitzStateClass =
    blitzSecs <= 10
      ? 'zen-hud__blitz--urgent'
      : blitzSecs <= 15
        ? 'zen-hud__blitz--warn'
        : '';

  return (
    <header ref={hudRef} className="zen-hud" data-testid="aurelia-game-hud">
      <ZenHudStaticStyles />

      {/* Row 1: Ultra-clean containerless navigation */}
      <div className="zen-hud__nav">
        <button
          type="button"
          className="zen-hud__naked-btn"
          onClick={onBack}
          aria-label={t(language, 'back')}
          title={t(language, 'backToMap')}
        >
          <ChevronLeft size={27} strokeWidth={2.4} className="rtl-flip-icon" />
        </button>

        <div className="zen-hud__center-meta">
          {showBlitzTimer ? (
            <span
              className={['zen-hud__blitz', blitzStateClass].filter(Boolean).join(' ')}
              data-testid="aurelia-blitz-timer"
              aria-label={t(language, 'blitzTimeLeft', { seconds: blitzSecs })}
            >
              <Timer size={16} strokeWidth={2.4} />
              <span>{formatBlitzClock(blitzSecs)}</span>
            </span>
          ) : isFeverActive ? (
            <span className="zen-hud__fever-badge" role="status" data-testid="aurelia-fever-hud">
              <Zap size={14} strokeWidth={2.5} />
              <span>2× · {feverTurnsLeft}</span>
            </span>
          ) : activeCombo >= 2 ? (
            <span
              className="zen-hud__streak"
              data-testid="aurelia-combo-hud"
              aria-label={t(language, 'callout_streak', { count: activeCombo })}
            >
              {activeCombo >= 4 ? (
                <Crown size={14} strokeWidth={2.5} />
              ) : (
                <Sparkles size={14} strokeWidth={2.5} />
              )}
              <span>×{activeCombo}</span>
              {comboGraceMoves > 0 && (
                <span className="zen-hud__combo-pips" aria-hidden="true">
                  {[1, 2, 3].map((pip) => (
                    <span
                      key={pip}
                      className={`zen-hud__combo-pip${pip <= comboGraceMoves ? ' zen-hud__combo-pip--lit' : ''}`}
                    />
                  ))}
                </span>
              )}
            </span>
          ) : mode === 'level' && level ? (
            <span className="zen-hud__level-tag">
              {level.isBoss && <Crown size={12} color="var(--gold-primary)" strokeWidth={2.4} />}
              <span>{t(language, 'levelNumber', { level: level.id })}</span>
            </span>
          ) : mode === 'daily' ? (
            <span className="zen-hud__level-tag">{t(language, 'dailyChallenge')}</span>
          ) : mode === 'subgrid' ? (
            <span className="zen-hud__level-tag">9×9</span>
          ) : null}
        </div>

        <div className="zen-hud__nav-right">
          {onRequestHint && (
            <button
              type="button"
              className={[
                'zen-hud__naked-btn',
                hintActive ? 'zen-hud__naked-btn--hint-active' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              disabled={hintDisabled}
              onClick={onRequestHint}
              aria-label={t(language, 'hint')}
              aria-pressed={hintActive}
              title={t(language, 'hint')}
              data-testid="aurelia-hint-btn"
            >
              <Lightbulb size={21} strokeWidth={2.1} />
            </button>
          )}

          <button
            type="button"
            className="zen-hud__naked-btn"
            onClick={onPause}
            onContextMenu={(e) => {
              e.preventDefault();
              onOpenSettings();
            }}
            aria-label={t(language, 'settings')}
            title={t(language, 'pausedTitle')}
          >
            <Settings size={22} strokeWidth={2.1} />
          </button>
        </div>
      </div>

      {/* Row 2: Hero Floating Goal Icons (Level/Daily) OR Open Score Hero (Endless/9x9/Blitz) */}
      {isGoalMode ? (
        <div
          className="zen-hud__goals"
          aria-label={t(language, 'goals')}
          data-hud-score="true"
        >
          {goals.map((goal) => {
            const goalKey = getGoalKey(goal);
            const effectiveCurrent = goal.type === 'score' ? score : goal.current;
            const remaining = Math.max(0, goal.target - effectiveCurrent);
            const isComplete = remaining === 0;
            const isPulsing = !reducedMotion && pulsingGoalKeys.has(goalKey);

            return (
              <div
                key={goal.id}
                className={[
                  'zen-goal-item',
                  isComplete ? 'zen-goal-item--complete' : '',
                  isPulsing ? 'zen-goal-item--pulse' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                data-goal-key={goalKey}
                data-goal-complete={isComplete ? 'true' : 'false'}
              >
                <span className="zen-goal-item__icon">
                  {goal.type === 'gem' && goal.gem && (
                    <GemIcon
                      gem={goal.gem}
                      size={36}
                      glow={!isComplete}
                      showSymbolBadge={colorblindMode}
                    />
                  )}
                  {goal.type === 'color' && goal.color && (
                    <ColorTileIcon
                      color={goal.color}
                      size={34}
                      glow={!isComplete}
                      showSymbolBadge={colorblindMode}
                    />
                  )}
                  {goal.type === 'clear_ice' && (
                    <Snowflake size={30} color="#8ee8ff" strokeWidth={2.2} />
                  )}
                  {goal.type === 'clear_lines' && (
                    <Rows3 size={30} color="var(--gold-primary)" strokeWidth={2.2} />
                  )}
                  {goal.type === 'score' && (
                    <Trophy size={28} color="var(--gold-primary)" strokeWidth={2.2} />
                  )}
                </span>

                {isComplete ? (
                  <span className="zen-goal-item__done" aria-label={t(language, 'goalDone')}>
                    <Check size={17} strokeWidth={3.2} />
                  </span>
                ) : (
                  <span className="zen-goal-item__count">
                    {goal.type === 'score' ? formatNumber(language, remaining) : remaining}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="zen-hud__score-hero" data-hud-score="true">
          <span className="zen-hud__score-num">{formatNumber(language, displayScore)}</span>
          <span className="zen-hud__score-best">
            <Trophy size={12} color="var(--gold-primary)" strokeWidth={2.2} />
            <span>{formatNumber(language, displayBestScore)}</span>
          </span>
        </div>
      )}

      {/* Whisper-thin Fever charge hairline ONLY when charging (> 0%) */}
      {!isFeverActive && clampedFever > 0 && (
        <div
          className="zen-hud__fever-line"
          data-testid="aurelia-fever-hud"
          role="progressbar"
          aria-valuenow={clampedFever}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t(language, 'feverCharge')}
        >
          <div
            className="zen-hud__fever-line-fill"
            style={{ width: `${clampedFever}%` }}
          />
        </div>
      )}
    </header>
  );
});
