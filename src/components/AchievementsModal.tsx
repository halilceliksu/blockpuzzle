import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Castle,
  Check,
  Coins,
  Crown,
  Diamond,
  Gem,
  Gift,
  Grid3X3,
  Infinity as InfinityIcon,
  Layers,
  LayoutGrid,
  Lock,
  Shield,
  Sparkles,
  Star,
  Timer,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { ACHIEVEMENTS, getCrownRank } from '../data/achievements';
import { t } from '../data/i18n';
import { TOTAL_LEVELS } from '../data/levels';
import { ALL_GEMS } from '../engine/gemCatalog';
import type { PlayerProfile } from '../types/game';
import { vfxEngine } from '../vfx/vfxEngine';
import { GemIcon } from './GemIcon';

export interface AchievementsModalProps {
  profile: PlayerProfile;
  onClose: () => void;
  onClaimAchievement: (achievementId: string) => { rewardGold: number };
}

type AchievementsTab = 'trophies' | 'stats';

const AchievementGlyph: React.FC<{ icon: string }> = ({ icon }) => {
  switch (icon) {
    case 'sparkles':
      return <Sparkles size={19} />;
    case 'castle':
      return <Castle size={19} />;
    case 'crown':
      return <Crown size={19} />;
    case 'gem':
      return <Gem size={19} />;
    case 'diamond':
      return <Diamond size={19} />;
    case 'coins':
      return <Coins size={19} />;
    case 'layers':
      return <Layers size={19} />;
    case 'grid':
      return <Grid3X3 size={19} />;
    case 'layout-grid':
      return <LayoutGrid size={19} />;
    case 'flame':
    case 'zap':
      return <Zap size={19} />;
    case 'star':
      return <Star size={19} />;
    case 'infinity':
      return <InfinityIcon size={19} />;
    case 'calendar':
      return <Calendar size={19} />;
    case 'timer':
      return <Timer size={19} />;
    case 'shield':
      return <Shield size={19} />;
    case 'gift':
      return <Gift size={19} />;
    default:
      return <Trophy size={19} />;
  }
};

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  profile,
  onClose,
  onClaimAchievement,
}) => {
  const [activeTab, setActiveTab] = useState<AchievementsTab>('trophies');
  const lang = profile.settings.language;
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US';
  const maxStars = TOTAL_LEVELS * 3;
  const crownRank = useMemo(() => getCrownRank(profile.xp ?? 0), [profile.xp]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        soundEngine.playUiClick();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const unclaimedCount = useMemo(
    () =>
      Object.values(profile.unlockedAchievements).filter((entry) => !entry.claimed)
        .length,
    [profile.unlockedAchievements]
  );

  const unlockedCount = useMemo(
    () => Object.keys(profile.unlockedAchievements).length,
    [profile.unlockedAchievements]
  );

  const sortedAchievements = useMemo(() => {
    return [...ACHIEVEMENTS].sort((a, b) => {
      const stateA = profile.unlockedAchievements[a.id];
      const stateB = profile.unlockedAchievements[b.id];
      const rank = (s?: { claimed: boolean }) => {
        if (s && !s.claimed) return 0; // Claimable first
        if (!s) return 1; // In-progress next
        return 2; // Already claimed last
      };
      return rank(stateA) - rank(stateB);
    });
  }, [profile.unlockedAchievements]);

  const handleClose = () => {
    soundEngine.playUiClick();
    onClose();
  };

  const handleTabChange = (tab: AchievementsTab) => {
    if (tab !== activeTab) {
      soundEngine.playUiClick();
      setActiveTab(tab);
    }
  };

  const handleClaim = (
    achievementId: string,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    const { rewardGold } = onClaimAchievement(achievementId);
    if (rewardGold > 0) {
      soundEngine.playUnlock();
      const rect = event.currentTarget.getBoundingClientRect();
      vfxEngine.emitMilestoneBurst({
        x: rect.left + rect.width * 0.5,
        y: rect.top + rect.height * 0.5,
      });
    }
  };

  const statTiles: Array<{ label: string; value: string }> = [
    {
      label: t(lang, 'statLevelsCompleted'),
      value: `${profile.stats.levelsCompleted} / ${TOTAL_LEVELS}`,
    },
    {
      label: t(lang, 'statTotalStars'),
      value: `${profile.stats.totalStars} / ${maxStars}`,
    },
    {
      label: t(lang, 'statDailyCompleted'),
      value: (profile.stats.dailyCompleted ?? 0).toLocaleString(locale),
    },
    {
      label: t(lang, 'statSubgridClears'),
      value: (profile.stats.subgridClears ?? 0).toLocaleString(locale),
    },
    {
      label: t(lang, 'statSubgridBest'),
      value: (profile.stats.subgridBestScore ?? 0).toLocaleString(locale),
    },
    {
      label: t(lang, 'statBlitzBest'),
      value: (profile.stats.blitzBestScore ?? 0).toLocaleString(locale),
    },
    {
      label: t(lang, 'statEndlessBest'),
      value: profile.stats.endlessBestScore.toLocaleString(locale),
    },
    {
      label: t(lang, 'statTotalLines'),
      value: profile.stats.totalLinesCleared.toLocaleString(locale),
    },
    {
      label: t(lang, 'statFeverActivations'),
      value: (profile.stats.feverActivations ?? 0).toLocaleString(locale),
    },
    {
      label: t(lang, 'statClutchSaves'),
      value: (profile.stats.clutchSaves ?? 0).toLocaleString(locale),
    },
    {
      label: t(lang, 'statMaxStreak'),
      value: `×${profile.stats.maxStreak}`,
    },
    {
      label: t(lang, 'statMaxMultiClear'),
      value: `${profile.stats.maxMultiClear}`,
    },
    {
      label: t(lang, 'statChapterChests'),
      value: (profile.stats.chapterChestsClaimed ?? 0).toLocaleString(locale),
    },
    {
      label: t(lang, 'statGamesPlayed'),
      value: profile.stats.gamesPlayed.toLocaleString(locale),
    },
  ];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="aurelia-ach-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="modal-card aurelia-modal-card--wide">
        <div className="aurelia-modal-header">
          <div className="aurelia-modal-title-group">
            <span className="aurelia-modal-title-icon" aria-hidden="true">
              <Trophy size={18} />
            </span>
            <h2 id="aurelia-ach-title" className="aurelia-modal-title gold-text">
              {t(lang, 'achievementsTitle')}
            </h2>
          </div>

          <div className="aurelia-modal-header-right">
            <div className="pill-badge" aria-label={t(lang, 'gold')}>
              <Coins size={16} color="var(--gold-primary)" strokeWidth={2.2} />
              <span className="font-mono">{profile.gold.toLocaleString(locale)}</span>
            </div>
            <button
              type="button"
              className="aurelia-icon-btn"
              onClick={handleClose}
              aria-label={t(lang, 'close')}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Trophies / Statistics Tabs */}
        <div className="aurelia-modal-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'trophies'}
            className={`aurelia-tab-btn ${activeTab === 'trophies' ? 'aurelia-tab-btn--active' : ''}`}
            onClick={() => handleTabChange('trophies')}
          >
            <Trophy size={15} />
            <span>{t(lang, 'trophiesTab')}</span>
            {unclaimedCount > 0 && (
              <span className="aurelia-tab-badge">{unclaimedCount}</span>
            )}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'stats'}
            className={`aurelia-tab-btn ${activeTab === 'stats' ? 'aurelia-tab-btn--active' : ''}`}
            onClick={() => handleTabChange('stats')}
          >
            <BarChart3 size={15} />
            <span>{t(lang, 'statsTab')}</span>
          </button>
        </div>

        {/* Trophies Tab (All 18 Achievements) */}
        {activeTab === 'trophies' && (
          <div role="tabpanel">
            <div className="ach-summary-bar">
              <span>
                {lang === 'tr' ? 'Açılan Başarımlar' : 'Unlocked Trophies'}
              </span>
              <span className="font-mono" style={{ color: 'var(--gold-primary)' }}>
                {unlockedCount} / {ACHIEVEMENTS.length}
              </span>
            </div>

            <div className="ach-list">
              {sortedAchievements.map((ach) => {
                const unlockState = profile.unlockedAchievements[ach.id];
                const isUnlocked = Boolean(unlockState);
                const isClaimed = Boolean(unlockState?.claimed);
                const isClaimable = isUnlocked && !isClaimed;
                const current = profile.stats[ach.statKey] ?? 0;
                const clampedCurrent = Math.min(current, ach.target);
                const pct = Math.min(100, Math.round((clampedCurrent / ach.target) * 100));

                return (
                  <div
                    key={ach.id}
                    className={[
                      'ach-card',
                      isClaimable ? 'ach-card--claimable' : '',
                      isClaimed ? 'ach-card--claimed' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <div className="ach-card__left">
                      <div className="ach-card__icon" aria-hidden="true">
                        <AchievementGlyph icon={ach.icon} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="ach-card__title">
                          {lang === 'tr' ? ach.titleTr : ach.titleEn}
                        </div>
                        <p className="ach-card__desc">
                          {lang === 'tr' ? ach.descTr : ach.descEn}
                        </p>
                        <div className="ach-progress-wrap">
                          <div className="ach-progress-track">
                            <div
                              className="ach-progress-fill"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="ach-progress-num">
                            {clampedCurrent.toLocaleString(locale)}/
                            {ach.target.toLocaleString(locale)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="ach-card__right">
                      {!isClaimed && (
                        <span className="ach-reward-pill">
                          <Coins size={12} color="var(--gold-primary)" strokeWidth={2.4} />
                          <span>+{ach.rewardGold}</span>
                        </span>
                      )}

                      {isClaimable ? (
                        <button
                          type="button"
                          className="gold-btn ach-claim-btn"
                          onClick={(e) => handleClaim(ach.id, e)}
                        >
                          {t(lang, 'claimReward')}
                        </button>
                      ) : isClaimed ? (
                        <span className="ach-claimed-pill">
                          <Check size={13} />
                          <span>{t(lang, 'claimed')}</span>
                        </span>
                      ) : (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            color: 'var(--text-muted)',
                          }}
                        >
                          <Lock size={12} />
                          <span>{t(lang, 'locked')}</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Player Statistics Tab */}
        {activeTab === 'stats' && (
          <div role="tabpanel">
            {/* Crown Rank Summary */}
            <div
              className="ach-summary-bar"
              style={{
                borderColor: 'var(--border-gold)',
                marginBottom: 12,
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: 'var(--text-primary)' }}>
                <Crown size={15} color={crownRank.colorHex} />
                <span>
                  {t(lang, 'rankLevel', { level: crownRank.level })} ·{' '}
                  {lang === 'tr' ? crownRank.titleTr : crownRank.titleEn}
                </span>
              </span>
              <span className="font-mono" style={{ color: 'var(--gold-primary)' }}>
                {t(lang, 'xpLabel', {
                  xp: crownRank.currentXp.toLocaleString(locale),
                })}
              </span>
            </div>

            <div className="stats-gem-vault">
              <h3 className="stats-gem-vault__title">{t(lang, 'gemBank')}</h3>
              <div className="stats-gem-grid">
                {ALL_GEMS.map((gem) => (
                  <div key={gem} className="stats-gem-cell">
                    <GemIcon
                      gem={gem}
                      size={28}
                      glow
                      showSymbolBadge={profile.settings.colorblindMode}
                    />
                    <span className="stats-gem-cell__count">
                      {(profile.gemsBank[gem] ?? 0).toLocaleString(locale)}
                    </span>
                    <span className="stats-gem-cell__name">
                      {t(lang, `gem_${gem}`)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="stats-kpi-grid">
              {statTiles.map((tile) => (
                <div key={tile.label} className="stats-kpi-tile">
                  <span className="stats-kpi-tile__val">{tile.value}</span>
                  <span className="stats-kpi-tile__lbl">{tile.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AchievementsModal;
