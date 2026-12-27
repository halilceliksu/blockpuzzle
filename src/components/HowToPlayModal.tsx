import React from 'react';
import {
  Archive,
  BookOpen,
  Grid3X3,
  Keyboard,
  RotateCw,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { t } from '../data/i18n';
import type { Language } from '../types/game';

export interface HowToPlayModalProps {
  language: Language;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({
  language,
  onClose,
}) => {
  const handleClose = () => {
    soundEngine.playModalClose();
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="aurelia-htp-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="modal-card aurelia-modal-card--wide">
        <div className="aurelia-modal-header" style={{ marginBottom: 14 }}>
          <div className="aurelia-modal-title-group">
            <span className="aurelia-modal-title-icon" aria-hidden="true">
              <BookOpen size={18} />
            </span>
            <h2 id="aurelia-htp-title" className="aurelia-modal-title gold-text">
              {t(language, 'howToPlayTitle')}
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

        <div className="htp-sections">
          {/* 1. Core Rules */}
          <div className="htp-card">
            <div className="htp-card__head">
              <span className="htp-card__icon" aria-hidden="true">
                <Grid3X3 size={16} />
              </span>
              <span className="htp-card__title">
                {t(language, 'howToPlayBasicsTitle')}
              </span>
            </div>
            <p className="htp-card__body">
              {t(language, 'howToPlayBasicsBody')}
            </p>
            <div className="htp-chip-row">
              <span className="htp-chip">
                {language === 'tr' ? '500 Yapı · 15.000 Bölüm' : '500 Structures · 15,000 Levels'}
              </span>
            </div>
          </div>

          {/* 2. Hold Vault, Rotate, Undo & Boosters */}
          <div className="htp-card">
            <div className="htp-card__head">
              <span className="htp-card__icon" aria-hidden="true">
                <Archive size={16} />
              </span>
              <span className="htp-card__title">
                {t(language, 'howToPlayToolsTitle')}
              </span>
            </div>
            <p className="htp-card__body">
              {t(language, 'howToPlayToolsBody')}
            </p>
            <div className="htp-chip-row">
              <span className="htp-chip">
                <RotateCw size={11} /> {t(language, 'boosterRotate')}
              </span>
              <span className="htp-chip">{t(language, 'boosterHammer')}</span>
              <span className="htp-chip">{t(language, 'boosterShuffle')}</span>
            </div>
          </div>

          {/* 3. Special Tiles (2x, Row/Col Laser, Prism Star) */}
          <div className="htp-card">
            <div className="htp-card__head">
              <span className="htp-card__icon" aria-hidden="true">
                <Sparkles size={16} />
              </span>
              <span className="htp-card__title">
                {t(language, 'howToPlaySpecialsTitle')}
              </span>
            </div>
            <p className="htp-card__body">
              {t(language, 'howToPlaySpecialsBody')}
            </p>
            <div className="htp-chip-row">
              <span className="htp-chip">
                <Zap size={11} /> {t(language, 'special_multiplier2x')}
              </span>
              <span className="htp-chip">{t(language, 'special_row_blast')}</span>
              <span className="htp-chip">{t(language, 'special_col_blast')}</span>
              <span className="htp-chip">{t(language, 'special_prism')}</span>
            </div>
          </div>

          {/* 4. Streaks & Fever Mode */}
          <div className="htp-card">
            <div className="htp-card__head">
              <span className="htp-card__icon" aria-hidden="true">
                <Zap size={16} />
              </span>
              <span className="htp-card__title">
                {t(language, 'howToPlayFeverTitle')}
              </span>
            </div>
            <p className="htp-card__body">
              {t(language, 'howToPlayFeverBody')}
            </p>
          </div>

          {/* 5. Keyboard Shortcuts Strip */}
          <div
            className="htp-card"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 13px',
            }}
          >
            <Keyboard size={17} color="var(--gold-primary)" style={{ flexShrink: 0 }} />
            <span className="font-mono" style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>
              {t(language, 'keyboardShortcutBar')}
            </span>
          </div>
        </div>

        <button
          type="button"
          className="gold-btn"
          style={{ width: '100%', marginTop: 16, padding: '12px 18px' }}
          onClick={handleClose}
        >
          {t(language, 'close')}
        </button>
      </div>
    </div>
  );
};

export default HowToPlayModal;
