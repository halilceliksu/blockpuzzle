import React from 'react';
import {
  ArrowDownToLine,
  Play,
  RefreshCw,
  Settings,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { t } from '../data/i18n';
import type { PlayerProfile } from '../types/game';
import type { AppUpdateStatus } from '../utils/appUpdate';

export interface HomeScreenProps {
  profile: PlayerProfile;
  onPlay: () => void;
  onOpenSettings: () => void;
  updateStatus?: AppUpdateStatus;
  onTriggerUpdate?: () => void;
}

const ZEN_HOME_STYLES = `
.zen-home {
  position: relative;
  width: 100%;
  max-width: 440px;
  min-height: 100dvh;
  margin: 0 auto;
  padding: calc(16px + env(safe-area-inset-top, 0px)) 24px calc(28px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 44px;
}

.zen-home__gear {
  position: absolute;
  top: calc(16px + env(safe-area-inset-top, 0px));
  inset-inline-end: 18px;
  width: 44px;
  height: 44px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-primary, #fffaf2);
  opacity: 0.92;
  background: transparent;
  border: none;
  transition: transform 150ms ease, opacity 150ms ease, color 150ms ease;
}

[data-surface='matte'] .zen-home__gear {
  color: #fffaf2;
  filter: drop-shadow(0 2px 5px rgba(16, 10, 24, 0.34));
}

.zen-home__gear:hover {
  opacity: 1;
  color: var(--gold-bright);
  transform: rotate(22deg) scale(1.06);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-home__gear:hover {
  color: var(--gold-deep, #9a640c);
}

.zen-home__gear:active {
  transform: scale(0.92);
}

@keyframes aureliaUpdateSpin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.zen-home__update-btn {
  position: absolute;
  top: calc(18px + env(safe-area-inset-top, 0px));
  inset-inline-start: 18px;
  z-index: 6;
  height: 38px;
  padding: 0 13px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-family: var(--font-sans);
  font-size: 0.82rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: #ffffff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
  background: linear-gradient(180deg, #3ee076 0%, #17a84f 100%);
  border: 1px solid rgba(215, 255, 224, 0.55);
  box-shadow:
    0 3px 0 #0e6f33,
    0 8px 18px rgba(18, 130, 62, 0.34),
    inset 0 1.5px 0 rgba(235, 255, 238, 0.65);
  transition: transform 140ms ease, filter 150ms ease, opacity 150ms ease;
}

.zen-home__update-btn:hover:not(:disabled) {
  filter: brightness(1.06);
  transform: translateY(-1px);
}

.zen-home__update-btn:active:not(:disabled) {
  transform: translateY(1.5px) scale(0.96);
}

.zen-home__update-btn:disabled {
  opacity: 0.85;
  cursor: wait;
}

.zen-home__update-btn--ready {
  background: linear-gradient(180deg, #ffc43d 0%, #e58e0d 100%);
  border-color: rgba(255, 245, 200, 0.65);
  box-shadow:
    0 3px 0 #a35e04,
    0 8px 18px rgba(229, 142, 13, 0.36),
    inset 0 1.5px 0 rgba(255, 246, 210, 0.72);
}

.zen-home__update-dot {
  position: absolute;
  top: -3px;
  right: -2px;
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: #f03551;
  border: 2px solid #ffffff;
  box-shadow: 0 2px 5px rgba(240, 53, 81, 0.55);
}

.zen-home__update-spin {
  animation: aureliaUpdateSpin 1.1s linear infinite;
}

/* Centerpiece Block Boom Hero Emblem */
.zen-home__hero {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.zen-home__crest {
  position: relative;
  width: clamp(216px, 60vw, 268px);
  height: clamp(216px, 60vw, 268px);
  display: flex;
  align-items: center;
  justify-content: center;
}

.zen-home__crest-glow {
  position: absolute;
  inset: 14px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(255, 174, 62, 0.38) 0%,
    rgba(110, 146, 255, 0.2) 48%,
    transparent 74%
  );
  pointer-events: none;
}

.zen-home__crest-logo {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  object-fit: contain;
  will-change: transform;
  animation: aureliaFloat 4.4s ease-in-out infinite;
}

/* Single Clean Tactile Play Icon Button */
.zen-home__play-btn {
  position: relative;
  width: 96px;
  height: 96px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  background: linear-gradient(180deg, #ffcb47 0%, #ea930c 100%);
  border: 2px solid rgba(255, 248, 220, 0.72);
  box-shadow:
    0 7px 0 #a35c00,
    0 18px 36px rgba(234, 147, 12, 0.38),
    inset 0 2px 0 rgba(255, 252, 232, 0.72);
  transition: transform 140ms ease, filter 150ms ease, box-shadow 140ms ease;
}

.zen-home__play-btn:hover {
  filter: brightness(1.07);
  transform: translateY(-2px) scale(1.03);
}

.zen-home__play-btn:active {
  transform: translateY(4px) scale(0.96);
  box-shadow:
    0 3px 0 #a35c00,
    0 8px 18px rgba(234, 147, 12, 0.32),
    inset 0 2px 0 rgba(255, 252, 232, 0.65);
}

.zen-home__play-icon {
  margin-left: 6px;
  filter: drop-shadow(0 2px 4px rgba(120, 62, 0, 0.32));
}

@media (max-height: 660px) {
  .zen-home {
    gap: 28px;
  }
  .zen-home__crest {
    width: 184px;
    height: 184px;
  }
  .zen-home__play-btn {
    width: 84px;
    height: 84px;
  }
}
`;

export const HomeScreen: React.FC<HomeScreenProps> = ({
  profile,
  onPlay,
  onOpenSettings,
  updateStatus,
  onTriggerUpdate,
}) => {
  const lang = profile.settings.language;
  const showUpdateButton = Boolean(updateStatus?.updateAvailable && onTriggerUpdate);

  return (
    <main className="zen-home">
      <style>{ZEN_HOME_STYLES}</style>

      {/* Update Pill — strictly shown ONLY when a newer version is available; disappears automatically once updated */}
      {showUpdateButton && updateStatus && onTriggerUpdate && (
        <button
          type="button"
          className={`zen-home__update-btn${updateStatus.downloaded ? ' zen-home__update-btn--ready' : ''}`}
          disabled={updateStatus.downloading}
          onClick={() => {
            soundEngine.playUiClick();
            onTriggerUpdate();
          }}
          aria-label={t(lang, 'updateAvailableAria')}
          data-testid="aurelia-home-update-btn"
        >
          {updateStatus.downloading ? (
            <RefreshCw size={15} strokeWidth={2.6} className="zen-home__update-spin" aria-hidden="true" />
          ) : (
            <ArrowDownToLine size={15} strokeWidth={2.7} aria-hidden="true" />
          )}
          <span>
            {updateStatus.downloaded
              ? t(lang, 'restartToUpdateButton')
              : updateStatus.downloading
                ? t(lang, 'updatingButton')
                : t(lang, 'updateButton')}
          </span>
          {!updateStatus.downloading && (
            <span className="zen-home__update-dot" aria-hidden="true" />
          )}
        </button>
      )}

      {/* Single Clean Top-Right Settings Gear */}
      <button
        type="button"
        className="zen-home__gear"
        onClick={onOpenSettings}
        aria-label={t(lang, 'settings')}
        title={t(lang, 'settings')}
      >
        <Settings size={26} strokeWidth={2.1} />
      </button>

      {/* Block Boom Centerpiece Hero Emblem */}
      <section className="zen-home__hero" aria-label={t(lang, 'appTitle')}>
        <h1
          className="sr-only"
          style={{
            position: 'absolute',
            width: 1,
            height: 1,
            overflow: 'hidden',
            clip: 'rect(0, 0, 0, 0)',
            whiteSpace: 'nowrap',
          }}
        >
          {t(lang, 'appTitle')}
        </h1>

        <div className="zen-home__crest">
          <span className="zen-home__crest-glow" aria-hidden="true" />
          <img
            src="/logo.png"
            alt={t(lang, 'appTitle')}
            className="zen-home__crest-logo"
            draggable={false}
          />
        </div>
      </section>

      {/* Single Simple Play Icon Button */}
      <button
        type="button"
        className="zen-home__play-btn"
        onClick={() => {
          soundEngine.playUiClick();
          onPlay();
        }}
        aria-label={t(lang, 'playNow')}
        title={t(lang, 'playNow')}
        data-testid="aurelia-home-play-btn"
      >
        <Play
          size={44}
          fill="#ffffff"
          color="#ffffff"
          strokeWidth={1.8}
          className="zen-home__play-icon"
          aria-hidden="true"
        />
      </button>
    </main>
  );
};

export default HomeScreen;
