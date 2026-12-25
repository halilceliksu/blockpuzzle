import React, { useMemo, useState } from 'react';
import {
  Award,
  Crown,
  Grid3X3,
  Infinity as InfinityIcon,
  Layers,
  Medal,
  Sparkles,
  Timer,
  Trophy,
  X,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  getEndlessMilestone,
  getSubgridStage,
  getSubgridStageProgress,
  SUBGRID_STAGES,
} from '../data/chapters';
import { formatNumber, t } from '../data/i18n';
import type { HallOfFameMode, MasterySummary } from '../store/storage';
import type { HallOfFameEntry, Language } from '../types/game';

export interface HallOfFameModalProps {
  language: Language;
  mastery: MasterySummary;
  subgridBestScore?: number;
  getHallOfFame: (mode: HallOfFameMode) => HallOfFameEntry[];
  onClose: () => void;
}

function formatEntryDate(lang: Language, isoDate: string): string {
  try {
    const parsed = new Date(isoDate);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(parsed);
  } catch {
    return isoDate;
  }
}

export const HallOfFameModal: React.FC<HallOfFameModalProps> = ({
  language,
  mastery,
  subgridBestScore,
  getHallOfFame,
  onClose,
}) => {
  const [activeMode, setActiveMode] = useState<HallOfFameMode>('endless');

  const entries = useMemo(
    () => getHallOfFame(activeMode),
    [activeMode, getHallOfFame]
  );

  const resolvedSubgridBest = useMemo(() => {
    const topFromList =
      activeMode === 'subgrid' ? (entries[0]?.score ?? 0) : 0;
    return Math.max(subgridBestScore ?? 0, topFromList);
  }, [activeMode, entries, subgridBestScore]);

  const subgridProgress = useMemo(
    () => getSubgridStageProgress(resolvedSubgridBest),
    [resolvedSubgridBest]
  );

  const handleClose = () => {
    soundEngine.playModalClose();
    onClose();
  };

  const handleTab = (mode: HallOfFameMode) => {
    if (mode !== activeMode) {
      soundEngine.playTabSwitch();
      setActiveMode(mode);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="aurelia-hof-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="modal-card aurelia-modal-card--wide">
        <div className="aurelia-modal-header" style={{ marginBottom: 12 }}>
          <div className="aurelia-modal-title-group">
            <span className="aurelia-modal-title-icon" aria-hidden="true">
              <Medal size={18} />
            </span>
            <div>
              <h2 id="aurelia-hof-title" className="aurelia-modal-title gold-text">
                {t(language, 'hallOfFameTitle')}
              </h2>
              <div
                style={{
                  fontSize: '0.74rem',
                  color: 'var(--text-secondary)',
                  marginTop: 2,
                }}
              >
                {t(language, 'hallOfFameSubtitle')}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="aurelia-icon-btn"
            onClick={handleClose}
            aria-label={t(language, 'close')}
          >
            <X size={18} />
          </button>
        </div>

        {/* Overall Mastery Summary Card */}
        <div className="hof-mastery-card">
          <div className="hof-mastery-head">
            <span className="hof-mastery-title">
              <Crown size={16} color="var(--gold-primary)" />
              <span>{t(language, 'masteryTitle')}</span>
            </span>
            <span className="hof-mastery-pct">
              {t(language, 'masteryPercent', { percent: mastery.overallPercent })}
            </span>
          </div>

          <div
            className="hof-mastery-bar"
            role="progressbar"
            aria-valuenow={mastery.overallPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="hof-mastery-bar__fill"
              style={{ width: `${mastery.overallPercent}%` }}
            />
          </div>

          <div className="hof-mastery-pills">
            <span className="hof-mastery-pill">
              ⭐{' '}
              {t(language, 'masteryStars', {
                done: mastery.starsEarned,
                total: mastery.maxStars,
              })}
            </span>
            <span className="hof-mastery-pill">
              🗺{' '}
              {t(language, 'masteryLevels', {
                done: mastery.levelsCompleted,
                total: mastery.totalLevels,
              })}
            </span>
            <span className="hof-mastery-pill">
              🏆{' '}
              {t(language, 'masteryAchievements', {
                done: mastery.achievementsUnlocked,
                total: mastery.totalAchievements,
              })}
            </span>
            <span className="hof-mastery-pill">
              🎨{' '}
              {t(language, 'masteryThemes', {
                done: mastery.themesUnlocked,
                total: mastery.totalThemes,
              })}
            </span>
            <span className="hof-mastery-pill">
              🎁{' '}
              {t(language, 'masteryChests', {
                done: mastery.chapterChestsClaimed,
                total: mastery.maxChapterChests,
              })}
            </span>
          </div>
        </div>

        {/* Mode Switcher Tabs: Endless / 9x9 Blockudoku / 2 Min Blitz */}
        <div className="hof-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'endless'}
            className={`aurelia-tab-btn ${activeMode === 'endless' ? 'aurelia-tab-btn--active' : ''}`}
            onClick={() => handleTab('endless')}
          >
            <InfinityIcon size={14} />
            <span>{t(language, 'endlessMode')}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'subgrid'}
            className={`aurelia-tab-btn ${activeMode === 'subgrid' ? 'aurelia-tab-btn--active' : ''}`}
            onClick={() => handleTab('subgrid')}
          >
            <Grid3X3 size={14} />
            <span>9×9</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'blitz'}
            className={`aurelia-tab-btn ${activeMode === 'blitz' ? 'aurelia-tab-btn--active' : ''}`}
            onClick={() => handleTab('blitz')}
          >
            <Timer size={14} />
            <span>{t(language, 'blitzMode')}</span>
          </button>
        </div>

        {/* 9x9 Subgrid Mastery Stage Showcase (Avlu / Köşk / Saray / İmparatorluk) */}
        {activeMode === 'subgrid' && (
          <div
            style={{
              padding: '11px 13px',
              marginBottom: 12,
              borderRadius: 'var(--radius-md)',
              background: 'rgba(255, 255, 255, 0.035)',
              border: `1px solid ${subgridProgress.current.accentColor}55`,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                marginBottom: 6,
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.82rem',
                  fontWeight: 800,
                  color: subgridProgress.current.accentColor,
                }}
              >
                <Grid3X3 size={14} />
                <span>
                  {language === 'tr' ? '9×9 Aşama' : '9×9 Stage'}:{' '}
                  {language === 'tr'
                    ? subgridProgress.current.titleTr
                    : subgridProgress.current.titleEn}
                </span>
              </span>
              <span
                className="font-mono"
                style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)' }}
              >
                {subgridProgress.next
                  ? `${formatNumber(language, resolvedSubgridBest)} / ${formatNumber(language, subgridProgress.next.minScore)}`
                  : `${formatNumber(language, resolvedSubgridBest)} · MAX`}
              </span>
            </div>

            <div
              style={{
                fontSize: '0.72rem',
                color: 'var(--text-secondary)',
                marginBottom: 8,
              }}
            >
              {language === 'tr'
                ? subgridProgress.current.subtitleTr
                : subgridProgress.current.subtitleEn}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                gap: 5,
              }}
            >
              {SUBGRID_STAGES.map((stage) => {
                const reached = resolvedSubgridBest >= stage.minScore;
                const isCurrent = stage.id === subgridProgress.current.id;
                return (
                  <span
                    key={stage.id}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '4px 4px',
                      borderRadius: 8,
                      fontSize: '0.66rem',
                      fontWeight: 800,
                      textAlign: 'center',
                      color: reached ? stage.accentColor : 'var(--text-muted)',
                      border: `1px solid ${isCurrent ? stage.accentColor : 'var(--border-subtle)'}`,
                      background: isCurrent
                        ? `${stage.accentColor}22`
                        : 'rgba(0, 0, 0, 0.2)',
                    }}
                  >
                    {language === 'tr' ? stage.titleTr : stage.titleEn}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Top 5 Personal Runs List */}
        <div className="hof-list" role="tabpanel">
          {entries.length === 0 ? (
            <div className="hof-empty">
              <Trophy
                size={26}
                color="var(--text-muted)"
                style={{ marginBottom: 8 }}
              />
              <div>{t(language, 'hallOfFameEmpty')}</div>
            </div>
          ) : (
            entries.map((entry, idx) => {
              const rank = idx + 1;
              const isSubgrid = activeMode === 'subgrid';
              const badgeInfo = isSubgrid
                ? getSubgridStage(entry.score)
                : getEndlessMilestone(entry.score);
              const badgeTitle =
                language === 'tr' ? badgeInfo.titleTr : badgeInfo.titleEn;

              return (
                <div
                  key={`${activeMode}-${entry.date}-${idx}`}
                  className={`hof-row ${rank <= 3 ? `hof-row--podium-${rank}` : ''}`}
                >
                  <span
                    className={`hof-medal ${rank <= 3 ? `hof-medal--${rank}` : ''}`}
                    aria-label={t(language, 'hallOfFameRank', { rank })}
                  >
                    {rank <= 3 ? (
                      <Award size={16} />
                    ) : (
                      t(language, 'hallOfFameRank', { rank })
                    )}
                  </span>

                  <div className="hof-row__main">
                    <div className="hof-row__top">
                      <span className="hof-row__score">
                        {formatNumber(language, entry.score)}
                      </span>
                      <span
                        className="hof-milestone-badge"
                        style={{ color: badgeInfo.accentColor }}
                      >
                        {isSubgrid ? <Grid3X3 size={10} /> : <Crown size={10} />}
                        <span>{badgeTitle}</span>
                      </span>
                    </div>

                    <div className="hof-row__meta">
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <Layers size={12} color="var(--gold-primary)" />
                        <span>
                          {t(language, 'hallOfFameLines', {
                            lines: formatNumber(language, entry.linesCleared),
                          })}
                        </span>
                      </span>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <Sparkles size={12} color="#f2c96b" />
                        <span>
                          {t(language, 'hallOfFameStreak', {
                            streak: entry.maxStreak,
                          })}
                        </span>
                      </span>
                      <span style={{ color: 'var(--text-muted)' }}>
                        {formatEntryDate(language, entry.date)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default HallOfFameModal;
