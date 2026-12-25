import React, { useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Crown,
  Play,
  Trophy,
  X,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { t } from '../data/i18n';
import { getDailyThemeInfo } from '../data/levels';
import {
  getMonthlyDailyProgress,
  getTodayDateKey,
} from '../store/storage';
import type { Language } from '../types/game';
import { GemIcon } from './GemIcon';

export interface DailyCalendarModalProps {
  completedDailyDates: string[];
  language: Language;
  onSelectDate: (dateKey: string) => void;
  onClose: () => void;
}

const WEEKDAYS_TR = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'] as const;
const WEEKDAYS_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

function formatDateKey(year: number, monthIndex: number, day: number): string {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export const DailyCalendarModal: React.FC<DailyCalendarModalProps> = ({
  completedDailyDates,
  language,
  onSelectDate,
  onClose,
}) => {
  const now = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => getTodayDateKey(now), [now]);
  const todayVault = useMemo(() => getDailyThemeInfo(todayKey), [todayKey]);
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  const [viewYear, setViewYear] = useState(currentYear);
  const [viewMonth, setViewMonth] = useState(currentMonth);

  const completedSet = useMemo(
    () => new Set(completedDailyDates),
    [completedDailyDates]
  );

  const yearMonthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
  const monthlyProgress = useMemo(
    () => getMonthlyDailyProgress(completedDailyDates, yearMonthPrefix),
    [completedDailyDates, yearMonthPrefix]
  );

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOffset = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;

  const isViewingCurrentMonth =
    viewYear === currentYear && viewMonth === currentMonth;

  const monthLabel = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(language === 'tr' ? 'tr-TR' : 'en-US', {
        month: 'long',
        year: 'numeric',
      }).format(new Date(viewYear, viewMonth, 1));
    } catch {
      return `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    }
  }, [language, viewYear, viewMonth]);

  const handlePrevMonth = () => {
    soundEngine.playTabSwitch();
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (isViewingCurrentMonth) return;
    soundEngine.playTabSwitch();
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelect = (dateKey: string) => {
    soundEngine.playUiClick();
    onSelectDate(dateKey);
  };

  const handleClose = () => {
    soundEngine.playModalClose();
    onClose();
  };

  const fillPct = Math.min(100, Math.round((monthlyProgress.count / 22) * 100));
  const weekdays = language === 'tr' ? WEEKDAYS_TR : WEEKDAYS_EN;
  const todayCompleted = completedSet.has(todayKey);
  const todayVaultTitle =
    language === 'tr' ? todayVault.titleTr : todayVault.titleEn;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="aurelia-daily-cal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="modal-card aurelia-modal-card--wide">
        <div className="aurelia-modal-header" style={{ marginBottom: 12 }}>
          <div className="aurelia-modal-title-group">
            <span className="aurelia-modal-title-icon" aria-hidden="true">
              <Calendar size={18} />
            </span>
            <h2 id="aurelia-daily-cal-title" className="aurelia-modal-title gold-text">
              {t(language, 'dailyCalendarTitle')}
            </h2>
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

        {/* Today's Named Daily Vault Spotlight */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            padding: '10px 13px',
            marginBottom: 12,
            borderRadius: 'var(--radius-md)',
            background:
              'linear-gradient(135deg, rgba(242, 201, 107, 0.13), rgba(255, 255, 255, 0.03))',
            border: `1px solid ${todayVault.accentHex}66`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <GemIcon gem={todayVault.emblemGem} size={24} glow />
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: '0.67rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: todayVault.accentHex,
                }}
              >
                {t(language, 'dailyVaultLabel')} · {todayKey}
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.96rem',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {todayVaultTitle}
              </div>
            </div>
          </div>

          {todayCompleted && (
            <span className="home-daily-banner__done-pill" style={{ flexShrink: 0 }}>
              <Crown size={11} />
              <span>{t(language, 'dailyCompletedBadge')}</span>
            </span>
          )}
        </div>

        {/* Monthly Bronze (5) / Silver (12) / Gold (22) Trophy Progress */}
        <div className="daily-cal-trophy-box">
          <div className="daily-cal-trophy-top">
            <span className="daily-cal-trophy-tier">
              <Trophy size={16} color="var(--gold-primary)" />
              <span>
                {t(language, 'dailyMonthlyTrophy')}:{' '}
                <strong style={{ color: 'var(--gold-primary)' }}>
                  {t(language, `trophy_${monthlyProgress.tier}`)}
                </strong>
              </span>
            </span>
            <span
              className="font-mono"
              style={{
                fontSize: '0.78rem',
                fontWeight: 800,
                color: 'var(--text-secondary)',
              }}
            >
              {t(language, 'dailyTrophyProgress', {
                count: monthlyProgress.count,
                target: monthlyProgress.nextTarget,
              })}
            </span>
          </div>

          <div className="daily-cal-milestones">
            <div
              className="daily-cal-bar"
              role="progressbar"
              aria-valuenow={monthlyProgress.count}
              aria-valuemin={0}
              aria-valuemax={22}
            >
              <div
                className="daily-cal-bar__fill"
                style={{ width: `${fillPct}%` }}
              />
            </div>

            <div className="daily-cal-tiers-row">
              <span
                className={`daily-cal-tier-pill daily-cal-tier-pill--bronze ${monthlyProgress.count >= 5 ? 'daily-cal-tier-pill--earned' : ''}`}
              >
                <Award size={13} />
                <span>5 · {language === 'tr' ? 'Bronz' : 'Bronze'}</span>
              </span>
              <span
                className={`daily-cal-tier-pill daily-cal-tier-pill--silver ${monthlyProgress.count >= 12 ? 'daily-cal-tier-pill--earned' : ''}`}
              >
                <Award size={13} />
                <span>12 · {language === 'tr' ? 'Gümüş' : 'Silver'}</span>
              </span>
              <span
                className={`daily-cal-tier-pill daily-cal-tier-pill--gold ${monthlyProgress.count >= 22 ? 'daily-cal-tier-pill--earned' : ''}`}
              >
                <Crown size={13} />
                <span>22 · {language === 'tr' ? 'Altın' : 'Gold'}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Month Navigation */}
        <div className="daily-cal-month-nav">
          <button
            type="button"
            className="aurelia-icon-btn"
            onClick={handlePrevMonth}
            aria-label={language === 'tr' ? 'Önceki Ay' : 'Previous Month'}
          >
            <ChevronLeft size={18} />
          </button>
          <span className="daily-cal-month-label">{monthLabel}</span>
          <button
            type="button"
            className="aurelia-icon-btn"
            onClick={handleNextMonth}
            disabled={isViewingCurrentMonth}
            style={
              isViewingCurrentMonth
                ? { opacity: 0.35, cursor: 'not-allowed' }
                : undefined
            }
            aria-label={language === 'tr' ? 'Sonraki Ay' : 'Next Month'}
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Weekday Headers */}
        <div className="daily-cal-weekdays" aria-hidden="true">
          {weekdays.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="daily-cal-grid">
          {Array.from({ length: firstDayOffset }).map((_, idx) => (
            <span
              key={`blank-${idx}`}
              className="daily-cal-cell daily-cal-cell--blank"
            />
          ))}

          {Array.from({ length: daysInMonth }, (_, idx) => idx + 1).map(
            (dayNum) => {
              const dateKey = formatDateKey(viewYear, viewMonth, dayNum);
              const isToday = dateKey === todayKey;
              const isFuture = dateKey > todayKey;
              const isCompleted = completedSet.has(dateKey);

              return (
                <button
                  key={dateKey}
                  type="button"
                  disabled={isFuture}
                  className={[
                    'daily-cal-cell',
                    isToday ? 'daily-cal-cell--today' : '',
                    isCompleted ? 'daily-cal-cell--completed' : '',
                    isFuture ? 'daily-cal-cell--future' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => handleSelect(dateKey)}
                  aria-label={`${dateKey}${isCompleted ? ` (${t(language, 'questCompleted')})` : ''}`}
                  title={
                    isFuture
                      ? undefined
                      : isCompleted
                        ? `${dateKey} · ${t(language, 'replay')}`
                        : `${dateKey} · ${t(language, 'playNow')}`
                  }
                >
                  <span>{dayNum}</span>
                  {isCompleted && (
                    <Crown
                      size={12}
                      fill="var(--gold-primary)"
                      color="var(--gold-primary)"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            }
          )}
        </div>

        {/* Play Today Quick CTA */}
        <button
          type="button"
          className="gold-btn"
          style={{ width: '100%', padding: '13px 18px', fontSize: '0.94rem' }}
          onClick={() => handleSelect(todayKey)}
        >
          <Play size={17} fill="currentColor" />
          <span>
            {todayCompleted
              ? language === 'tr'
                ? `${todayVaultTitle} · Tekrar Oyna`
                : `${todayVaultTitle} · Replay`
              : language === 'tr'
                ? `${todayVaultTitle} · Hemen Oyna`
                : `${todayVaultTitle} · Play Today`}
          </span>
        </button>
      </div>
    </div>
  );
};

export default DailyCalendarModal;
