import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Coins,
  Crown,
  Hammer,
  Palette,
  RotateCw,
  Shuffle,
  ShoppingBag,
  Sparkles,
  Sun,
  Undo2,
  X,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  BOOSTER_PRICES,
  ROYAL_BUNDLE_CONTENTS,
  ROYAL_BUNDLE_PRICE,
} from '../data/achievements';
import { formatNumber, t } from '../data/i18n';
import { THEMES } from '../data/themes';
import type { BoosterType, PlayerProfile, ThemeId } from '../types/game';
import { vfxEngine } from '../vfx/vfxEngine';

export interface ShopModalProps {
  profile: PlayerProfile;
  lowStockBoosters?: BoosterType[];
  initialTab?: 'boosters' | 'themes';
  onClose: () => void;
  onBuyBooster: (booster: BoosterType) => { ok: boolean };
  onBuyRoyalBundle?: () => { ok: boolean };
  onBuyOrEquipTheme: (
    themeId: ThemeId,
    priceGold: number
  ) => { ok: boolean; purchased: boolean };
}

type ShopTab = 'boosters' | 'themes';

const BOOSTER_ITEMS: Array<{
  type: BoosterType;
  titleTr: string;
  titleEn: string;
  descKey: 'hammerDesc' | 'shuffleDesc' | 'bombDesc' | 'undoDesc' | 'rotateDesc';
}> = [
  {
    type: 'hammer',
    titleTr: 'Altın Çekiç',
    titleEn: 'Golden Hammer',
    descKey: 'hammerDesc',
  },
  {
    type: 'shuffle',
    titleTr: 'Karıştır',
    titleEn: 'Shuffle',
    descKey: 'shuffleDesc',
  },
  {
    type: 'bomb',
    titleTr: '3×3 Yıldız Temizleyici',
    titleEn: '3×3 Star Clear',
    descKey: 'bombDesc',
  },
  {
    type: 'undo',
    titleTr: 'Geri Al',
    titleEn: 'Undo',
    descKey: 'undoDesc',
  },
  {
    type: 'rotate',
    titleTr: 'Döndür',
    titleEn: 'Rotate',
    descKey: 'rotateDesc',
  },
];

const BoosterIcon: React.FC<{ type: BoosterType }> = ({ type }) => {
  if (type === 'hammer') return <Hammer size={22} />;
  if (type === 'shuffle') return <Shuffle size={22} />;
  if (type === 'bomb') return <Sun size={22} />;
  if (type === 'undo') return <Undo2 size={22} />;
  return <RotateCw size={22} />;
};

export const ShopModal: React.FC<ShopModalProps> = ({
  profile,
  lowStockBoosters,
  initialTab = 'boosters',
  onClose,
  onBuyBooster,
  onBuyRoyalBundle,
  onBuyOrEquipTheme,
}) => {
  const [activeTab, setActiveTab] = useState<ShopTab>(initialTab);
  const [justBoughtKey, setJustBoughtKey] = useState<string | null>(null);
  const lang = profile.settings.language;

  const lowStockSet = useMemo(() => {
    if (lowStockBoosters) {
      return new Set<BoosterType>(lowStockBoosters);
    }
    const inferred = new Set<BoosterType>();
    for (const item of BOOSTER_ITEMS) {
      if ((profile.boosters[item.type] ?? 0) <= 0) {
        inferred.add(item.type);
      }
    }
    return inferred;
  }, [lowStockBoosters, profile.boosters]);

  useEffect(() => {
    if (!justBoughtKey) return;
    const timer = window.setTimeout(() => setJustBoughtKey(null), 1200);
    return () => window.clearTimeout(timer);
  }, [justBoughtKey]);

  const handleClose = () => {
    soundEngine.playModalClose();
    onClose();
  };

  const handleTabChange = (tab: ShopTab) => {
    if (tab !== activeTab) {
      soundEngine.playTabSwitch();
      setActiveTab(tab);
    }
  };

  const handlePurchaseBooster = (type: BoosterType) => {
    const result = onBuyBooster(type);
    if (result.ok) {
      soundEngine.playUnlock();
      setJustBoughtKey(`booster-${type}`);
    } else {
      soundEngine.playInvalid();
    }
  };

  const handlePurchaseBundle = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!onBuyRoyalBundle) return;
    const result = onBuyRoyalBundle();
    if (result.ok) {
      soundEngine.playQuestClaim();
      const rect = e.currentTarget.getBoundingClientRect();
      vfxEngine.emitMilestoneBurst({
        x: rect.left + rect.width * 0.5,
        y: rect.top + rect.height * 0.5,
      });
      setJustBoughtKey('royal-bundle');
    } else {
      soundEngine.playInvalid();
    }
  };

  const handleThemeAction = (themeId: ThemeId, priceGold: number) => {
    const result = onBuyOrEquipTheme(themeId, priceGold);
    if (result.ok) {
      if (result.purchased) {
        soundEngine.playUnlock();
        setJustBoughtKey(`theme-${themeId}`);
      } else {
        soundEngine.playUiClick();
      }
    } else {
      soundEngine.playInvalid();
    }
  };

  const canAffordBundle = profile.gold >= ROYAL_BUNDLE_PRICE;
  const bundleJustBought = justBoughtKey === 'royal-bundle';

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="aurelia-shop-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="modal-card aurelia-modal-card--wide">
        <div className="aurelia-modal-header">
          <div className="aurelia-modal-title-group">
            <span className="aurelia-modal-title-icon" aria-hidden="true">
              <ShoppingBag size={18} />
            </span>
            <h2 id="aurelia-shop-title" className="aurelia-modal-title gold-text">
              {t(lang, 'shopTitle')}
            </h2>
          </div>

          <div className="aurelia-modal-header-right">
            <div className="pill-badge" aria-label={t(lang, 'gold')}>
              <Coins size={16} color="var(--gold-primary)" strokeWidth={2.2} />
              <span className="font-mono">{formatNumber(lang, profile.gold)}</span>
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

        {/* Shop Tabs */}
        <div className="aurelia-modal-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'boosters'}
            className={`aurelia-tab-btn ${activeTab === 'boosters' ? 'aurelia-tab-btn--active' : ''}`}
            onClick={() => handleTabChange('boosters')}
          >
            <Sparkles size={15} />
            <span>{t(lang, 'boostersTab')}</span>
            {lowStockSet.size > 0 && (
              <span className="aurelia-tab-badge">{lowStockSet.size}</span>
            )}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'themes'}
            className={`aurelia-tab-btn ${activeTab === 'themes' ? 'aurelia-tab-btn--active' : ''}`}
            onClick={() => handleTabChange('themes')}
          >
            <Palette size={15} />
            <span>
              {t(lang, 'themesTab')} ({THEMES.length})
            </span>
          </button>
        </div>

        {/* Boosters Tab */}
        {activeTab === 'boosters' && (
          <div className="shop-list" role="tabpanel">
            {/* Featured Royal Bundle Deal Card */}
            {onBuyRoyalBundle && (
              <div className="shop-bundle-card">
                <div className="shop-bundle-top">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      minWidth: 0,
                    }}
                  >
                    <span className="shop-booster-icon" aria-hidden="true">
                      <Crown size={22} />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div
                        className="shop-booster-name gold-text"
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: '1.04rem',
                        }}
                      >
                        {t(lang, 'royalBundle')}
                      </div>
                      <p className="shop-booster-desc" style={{ marginTop: 2 }}>
                        {t(lang, 'royalBundleDesc')}
                      </p>
                    </div>
                  </div>
                  <span className="shop-bundle-savings">
                    {t(lang, 'royalBundleSavings')}
                  </span>
                </div>

                <div className="shop-bundle-pills">
                  <span className="shop-bundle-pill">
                    +{ROYAL_BUNDLE_CONTENTS.hammer} {t(lang, 'boosterHammer')}
                  </span>
                  <span className="shop-bundle-pill">
                    +{ROYAL_BUNDLE_CONTENTS.shuffle} {t(lang, 'boosterShuffle')}
                  </span>
                  <span className="shop-bundle-pill">
                    +{ROYAL_BUNDLE_CONTENTS.bomb} {t(lang, 'boosterBomb')}
                  </span>
                  <span className="shop-bundle-pill">
                    +{ROYAL_BUNDLE_CONTENTS.undo} {t(lang, 'boosterUndo')}
                  </span>
                  <span className="shop-bundle-pill">
                    +{ROYAL_BUNDLE_CONTENTS.rotate} {t(lang, 'boosterRotate')}
                  </span>
                </div>

                <button
                  type="button"
                  className="gold-btn"
                  style={{ width: '100%', padding: '11px 16px' }}
                  disabled={!canAffordBundle}
                  onClick={handlePurchaseBundle}
                  title={
                    canAffordBundle ? t(lang, 'buy') : t(lang, 'notEnoughGold')
                  }
                >
                  {bundleJustBought ? (
                    <>
                      <Check size={16} />
                      <span>{t(lang, 'bundlePurchased')}</span>
                    </>
                  ) : (
                    <>
                      <Coins size={15} strokeWidth={2.3} />
                      <span className="font-mono">{ROYAL_BUNDLE_PRICE}</span>
                      <span>· {t(lang, 'buy')}</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Individual Boosters (Hammer, Shuffle, Bomb, Undo, Rotate) */}
            {BOOSTER_ITEMS.map((item) => {
              const price = BOOSTER_PRICES[item.type];
              const owned = profile.boosters[item.type] ?? 0;
              const isLowStock = lowStockSet.has(item.type);
              const canAfford = profile.gold >= price;
              const isJustBought = justBoughtKey === `booster-${item.type}`;

              return (
                <div
                  key={item.type}
                  className={`shop-booster-card ${isJustBought ? 'shop-booster-card--purchased' : ''}`}
                >
                  <div className="shop-booster-card__left">
                    <div className="shop-booster-icon" aria-hidden="true">
                      <BoosterIcon type={item.type} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="shop-booster-head">
                        <span className="shop-booster-name">
                          {lang === 'tr' ? item.titleTr : item.titleEn}
                        </span>
                        <span className="shop-owned-pill">
                          {t(lang, 'owned')}: {owned}
                        </span>
                        {isLowStock && (
                          <span
                            style={{
                              padding: '2px 7px',
                              borderRadius: 999,
                              fontSize: '0.65rem',
                              fontWeight: 800,
                              letterSpacing: '0.04em',
                              textTransform: 'uppercase',
                              color: '#ffe6eb',
                              background: 'rgba(244, 93, 114, 0.24)',
                              border: '1px solid rgba(244, 93, 114, 0.56)',
                            }}
                          >
                            {t(lang, 'restockBadge')}
                          </span>
                        )}
                      </div>
                      <p className="shop-booster-desc">{t(lang, item.descKey)}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="gold-btn shop-buy-btn"
                    disabled={!canAfford}
                    onClick={() => handlePurchaseBooster(item.type)}
                    title={canAfford ? t(lang, 'buy') : t(lang, 'notEnoughGold')}
                  >
                    {isJustBought ? (
                      <>
                        <Check size={15} />
                        <span>+1</span>
                      </>
                    ) : (
                      <>
                        <Coins size={14} strokeWidth={2.3} />
                        <span className="font-mono">{price}</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Luxury Themes Tab (All 6 Themes) */}
        {activeTab === 'themes' && (
          <div className="shop-themes-grid" role="tabpanel">
            {THEMES.map((theme) => {
              const isUnlocked = profile.unlockedThemes.includes(theme.id);
              const isEquipped = profile.settings.activeTheme === theme.id;
              const canAfford = profile.gold >= theme.priceGold;
              const themeName = lang === 'tr' ? theme.nameTr : theme.nameEn;
              const themeDesc = lang === 'tr' ? theme.descTr : theme.descEn;

              return (
                <div
                  key={theme.id}
                  className={`shop-theme-card ${isEquipped ? 'shop-theme-card--active' : ''}`}
                >
                  <div className="shop-theme-top">
                    <div className="shop-theme-info">
                      <div className="shop-theme-name">{themeName}</div>
                      <p className="shop-theme-desc">{themeDesc}</p>
                    </div>

                    <div
                      className="shop-swatches"
                      aria-label={`${themeName} palette`}
                    >
                      {theme.previewSwatches.map((hex, idx) => (
                        <span
                          key={`${theme.id}-${idx}`}
                          className="shop-swatch"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="shop-theme-footer">
                    <span
                      style={{
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        color: isUnlocked
                          ? 'var(--success)'
                          : 'var(--text-secondary)',
                      }}
                    >
                      {isUnlocked
                        ? t(lang, 'owned')
                        : theme.priceGold === 0
                          ? t(lang, 'free')
                          : `${formatNumber(lang, theme.priceGold)} ${t(lang, 'gold')}`}
                    </span>

                    {isEquipped ? (
                      <span className="shop-equipped-pill">
                        <Check size={14} />
                        <span>{t(lang, 'equipped')}</span>
                      </span>
                    ) : isUnlocked ? (
                      <button
                        type="button"
                        className="ghost-btn"
                        style={{
                          padding: '7px 14px',
                          fontSize: '0.82rem',
                          borderColor: 'var(--border-gold)',
                        }}
                        onClick={() => handleThemeAction(theme.id, theme.priceGold)}
                      >
                        {t(lang, 'equip')}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="gold-btn shop-buy-btn"
                        disabled={!canAfford}
                        onClick={() => handleThemeAction(theme.id, theme.priceGold)}
                        title={
                          canAfford ? t(lang, 'buy') : t(lang, 'notEnoughGold')
                        }
                      >
                        <Coins size={14} strokeWidth={2.3} />
                        <span className="font-mono">{theme.priceGold}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopModal;
