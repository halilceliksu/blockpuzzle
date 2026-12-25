import React, { useEffect } from 'react';
import { Sparkles, X, Zap } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { t } from '../data/i18n';
import type { Language } from '../types/game';
import { GemIcon } from './GemIcon';

export interface OnboardingTipProps {
  language: Language;
  onDismiss: () => void;
}

export const OnboardingTip: React.FC<OnboardingTipProps> = ({
  language,
  onDismiss,
}) => {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        soundEngine.playUiClick();
        onDismiss();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onDismiss]);

  const handleDismiss = () => {
    soundEngine.playUiClick();
    onDismiss();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="aurelia-onboarding-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleDismiss();
      }}
    >
      <div className="modal-card onboarding-card">
        <div className="aurelia-modal-header" style={{ marginBottom: 10 }}>
          <div className="aurelia-modal-title-group">
            <span className="aurelia-modal-title-icon" aria-hidden="true">
              <Sparkles size={18} />
            </span>
            <h2 id="aurelia-onboarding-title" className="aurelia-modal-title gold-text">
              {t(language, 'onboardingTitle')}
            </h2>
          </div>
          <button
            type="button"
            className="aurelia-icon-btn"
            onClick={handleDismiss}
            aria-label={t(language, 'close')}
          >
            <X size={18} />
          </button>
        </div>

        <p
          style={{
            margin: 0,
            fontSize: '0.82rem',
            color: 'var(--text-secondary)',
            textAlign: 'left',
          }}
        >
          {language === 'tr'
            ? 'Üç basit adımla taze meyveleri toplamaya başla:'
            : 'Master the fruit & block board in three simple steps:'}
        </p>

        <div className="onboarding-steps">
          {/* Step 1: 3-block tray drag/tap */}
          <div className="onboarding-step">
            <div className="onboarding-step__visual" aria-hidden="true">
              <span className="onboarding-step__num">1</span>
              <div className="onboarding-mini-t">
                <span className="onboarding-mini-cell" style={{ gridColumn: 2, gridRow: 1 }} />
                <span className="onboarding-mini-cell" style={{ gridColumn: 1, gridRow: 2 }} />
                <span className="onboarding-mini-cell" style={{ gridColumn: 2, gridRow: 2 }} />
                <span className="onboarding-mini-cell" style={{ gridColumn: 3, gridRow: 2 }} />
              </div>
            </div>
            <div className="onboarding-step__text">
              {t(language, 'onboardingStep1')}
            </div>
          </div>

          {/* Step 2: Complete rows/columns to collect Diamonds & Gold */}
          <div className="onboarding-step">
            <div className="onboarding-step__visual" aria-hidden="true">
              <span className="onboarding-step__num">2</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <GemIcon gem="diamond" size={22} glow />
                <GemIcon gem="gold" size={20} glow />
              </div>
            </div>
            <div className="onboarding-step__text">
              {t(language, 'onboardingStep2')}
            </div>
          </div>

          {/* Step 3: Combos, Boosters & Space Management */}
          <div className="onboarding-step">
            <div className="onboarding-step__visual" aria-hidden="true">
              <span className="onboarding-step__num">3</span>
              <Zap size={24} style={{ color: 'var(--gold-primary)' }} />
            </div>
            <div className="onboarding-step__text">
              {t(language, 'onboardingStep3')}{' '}
              <span style={{ color: 'var(--gold-primary)', fontWeight: 700 }}>
                {language === 'tr'
                  ? 'Tahtada yer bırakmayı unutma!'
                  : 'Always leave room for upcoming blocks!'}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="gold-btn"
          style={{ width: '100%', padding: '14px 20px', fontSize: '0.98rem' }}
          onClick={handleDismiss}
        >
          <Sparkles size={18} />
          <span>{t(language, 'onboardingStart')}</span>
        </button>
      </div>
    </div>
  );
};

export default OnboardingTip;
