import React, { useRef, useState } from 'react';
import {
  AudioWaveform,
  BookOpen,
  ChevronLeft,
  Contrast,
  Copy,
  Database,
  Download,
  Eye,
  Globe,
  Home,
  Lightbulb,
  Music,
  Palette,
  RotateCcw,
  Settings,
  Smartphone,
  Sparkles,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { haptics } from '../audio/haptics';
import { soundEngine } from '../audio/soundEngine';
import {
  LANGUAGE_META,
  SUPPORTED_LANGUAGES,
  t,
} from '../data/i18n';
import type { Language, SoundPackId, UserSettings } from '../types/game';
import { GemIcon } from './GemIcon';

export interface SettingsModalProps {
  settings: UserSettings;
  inGame?: boolean;
  onUpdateSettings: (partial: Partial<UserSettings>) => void;
  onGoHome?: () => void;
  onReplay?: () => void;
  onOpenThemes?: () => void;
  onOpenHowToPlay?: () => void;
  onExportBackup?: () => string;
  onImportBackup?: (json: string) => { ok: boolean };
  onResetProgress: () => void;
  onClose: () => void;
}

const SOUND_PACK_OPTIONS: Array<{
  id: SoundPackId;
  emoji: string;
}> = [
  { id: 'crystal_harp', emoji: '✦' },
  { id: 'glazed_ceramic', emoji: '◈' },
  { id: 'artisan_wood', emoji: '❖' },
  { id: 'celestial_synth', emoji: '✧' },
];

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    if (typeof document === 'undefined') return false;
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', 'true');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

const ZEN_SETTINGS_STYLES = `
.zen-settings-card {
  max-width: 344px !important;
  padding: 18px 18px 20px !important;
  border-radius: 24px !important;
  background: var(--bg-glass-strong);
}

[data-surface='matte'] .zen-settings-card {
  background: var(--bg-glass-strong);
  border-color: var(--border-gold);
  box-shadow:
    0 20px 48px rgba(16, 12, 24, 0.44),
    inset 0 1px 0 rgba(255, 250, 240, 0.14);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-settings-card {
  background: var(--bg-glass-strong, rgba(255, 253, 249, 0.96));
  border-color: var(--border-gold, rgba(184, 130, 32, 0.42));
  box-shadow:
    0 24px 54px rgba(44, 30, 62, 0.18),
    0 0 24px rgba(197, 143, 36, 0.14),
    inset 0 1px 0 rgba(255, 255, 255, 0.96);
}

.zen-settings__head {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
  margin-bottom: 14px;
}

.zen-settings__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.18rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #fff4cc;
  text-align: center;
}

[data-surface='matte'] .zen-settings__title {
  color: #fff4cc;
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-settings__title {
  color: #5e3e08;
}

.zen-settings__back {
  position: absolute;
  inset-inline-start: 0;
  top: 50%;
  transform: translateY(-50%);
}

.zen-settings__close {
  position: absolute;
  inset-inline-end: 0;
  top: 50%;
  transform: translateY(-50%);
}

.zen-settings__toggles {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  padding: 6px 4px 16px;
  border-bottom: 1px solid var(--border-subtle);
  margin-bottom: 16px;
}

.zen-toggle-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 8px 4px;
  border-radius: 14px;
  color: var(--text-primary);
  background: transparent;
  border: none;
  transition: transform 140ms ease, background-color 150ms ease, opacity 150ms ease;
}

.zen-toggle-tile:hover {
  background: rgba(255, 255, 255, 0.09);
}

[data-surface='matte'] .zen-toggle-tile__icon-wrap {
  color: #fffaf2;
}

[data-surface='matte'] .zen-toggle-tile__label {
  color: rgba(255, 250, 242, 0.86);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-toggle-tile:hover {
  background: rgba(44, 33, 58, 0.06);
}

.zen-toggle-tile:active {
  transform: scale(0.92);
}

.zen-toggle-tile__icon-wrap {
  position: relative;
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-primary);
}

.zen-toggle-tile--off .zen-toggle-tile__icon-wrap {
  opacity: 0.62;
}

.zen-toggle-tile__slash {
  position: absolute;
  width: 34px;
  height: 3.5px;
  border-radius: 999px;
  background: #e11d48;
  box-shadow: 0 0 6px rgba(225, 29, 72, 0.45);
  transform: rotate(-42deg);
  pointer-events: none;
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-toggle-tile__icon-wrap {
  color: var(--text-primary, #2b2138);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .zen-toggle-tile__slash {
  background: #d92647;
  box-shadow:
    0 0 0 1.5px rgba(255, 253, 249, 0.85),
    0 2px 6px rgba(217, 38, 71, 0.36);
}

.zen-toggle-tile__label {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--text-secondary);
  letter-spacing: 0.02em;
}

.zen-settings__actions {
  display: flex;
  flex-direction: column;
  gap: 11px;
}

.zen-action-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 11px;
  padding: 13px 18px;
  border-radius: 14px;
  font-size: 0.96rem;
  font-weight: 800;
  letter-spacing: 0.01em;
  transition: transform 140ms ease, filter 150ms ease, box-shadow 150ms ease;
}

.zen-action-btn:hover {
  filter: brightness(1.07);
  transform: translateY(-1px);
}

.zen-action-btn:active {
  transform: scale(0.97);
}

.zen-action-btn--primary {
  background: linear-gradient(180deg, #3fd47c 0%, #24a85a 100%);
  color: #ffffff;
  box-shadow:
    0 4px 0 #17783e,
    0 8px 18px rgba(23, 120, 62, 0.32);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
}

.zen-action-btn--skin {
  background: linear-gradient(180deg, #38bdf8 0%, #0284c7 100%);
  color: #ffffff;
  box-shadow:
    0 4px 0 #075985,
    0 8px 18px rgba(2, 132, 199, 0.32);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
}

/* Expanded "More Settings" Sub-View Controls */
.settings-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.settings-lang-block {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.settings-lang-toggle {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  padding: 6px;
  border-radius: 13px;
  background: rgba(0, 0, 0, 0.22);
  border: 1px solid var(--border-subtle);
}

.settings-lang-opt {
  flex: 1 1 30%;
  min-width: 84px;
  padding: 7px 10px;
  border-radius: 9px;
  font-size: 0.78rem;
  font-weight: 700;
  text-align: center;
  color: var(--text-secondary);
  transition: background-color 150ms ease, color 150ms ease, transform 120ms ease;
}

.settings-lang-opt:active {
  transform: scale(0.95);
}

.settings-lang-opt--active {
  color: var(--gold-btn-ink);
  background: linear-gradient(180deg, var(--gold-bright), var(--gold-primary));
}

.settings-soundpack-block,
.settings-backup-block {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.settings-soundpack-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}

.settings-soundpack-pill {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 8px 6px;
  border-radius: 12px;
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--text-secondary);
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid var(--border-subtle);
  text-align: center;
  transition: border-color 150ms ease, background-color 150ms ease, color 150ms ease;
}

.settings-soundpack-pill--active {
  color: var(--gold-btn-ink);
  background: linear-gradient(180deg, var(--gold-bright), var(--gold-primary));
  border-color: rgba(255, 246, 206, 0.7);
}

.settings-switch__thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 21px;
  height: 21px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.28);
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.settings-switch--on .settings-switch__thumb {
  transform: translateX(21px);
}

.settings-slider-label {
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--text-secondary);
  white-space: nowrap;
}

.settings-cb-preview {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.settings-backup-btn {
  padding: 8px 10px;
  font-size: 0.76rem;
}

.settings-import-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.settings-import-textarea {
  width: 100%;
  min-height: 72px;
  padding: 9px 10px;
  border-radius: 10px;
  resize: vertical;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--text-primary);
  background: rgba(0, 0, 0, 0.24);
  border: 1px solid var(--border-subtle);
  outline: none;
}

.settings-import-textarea:focus {
  border-color: var(--gold-primary);
}

.settings-backup-notice {
  margin: 0;
  font-size: 0.76rem;
  font-weight: 700;
}

.settings-backup-notice--ok {
  color: var(--success);
}

.settings-backup-notice--err {
  color: var(--danger);
}

.settings-reset-confirm__text {
  margin: 0 0 10px;
  font-size: 0.82rem;
  color: var(--text-primary);
  line-height: 1.4;
}

.settings-reset-confirm__actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.settings-danger-btn--solid {
  color: #ffffff;
  background: linear-gradient(180deg, #ff6c82, #d42645);
  border-color: rgba(255, 180, 192, 0.55);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .settings-lang-toggle,
:is([data-theme='ivory_marble'], [data-surface='light']) .settings-soundpack-pill,
:is([data-theme='ivory_marble'], [data-surface='light']) .settings-import-textarea {
  background: rgba(44, 33, 58, 0.055);
  border-color: rgba(44, 33, 58, 0.13);
}

:is([data-theme='ivory_marble'], [data-surface='light']) .settings-soundpack-pill--active {
  color: #1f1606;
  background: linear-gradient(180deg, #f6d474 0%, #daa232 100%);
  border-color: rgba(168, 114, 18, 0.55);
}
`;

interface ToggleRowProps {
  icon: React.ReactNode;
  label: string;
  checked: boolean;
  onToggle: () => void;
  extra?: React.ReactNode;
}

const ToggleRow: React.FC<ToggleRowProps> = ({
  icon,
  label,
  checked,
  onToggle,
  extra,
}) => (
  <div className="settings-row">
    <span className="settings-row__label">
      <span className="settings-row__icon" aria-hidden="true">
        {icon}
      </span>
      <span>{label}</span>
      {extra}
    </span>
    <button
      type="button"
      role="switch"
      dir="ltr"
      aria-checked={checked}
      aria-label={label}
      className={`settings-switch ${checked ? 'settings-switch--on' : ''}`}
      onClick={onToggle}
    >
      <span className="settings-switch__thumb" />
    </button>
  </div>
);

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  inGame = false,
  onUpdateSettings,
  onGoHome,
  onReplay,
  onOpenThemes,
  onOpenHowToPlay,
  onExportBackup,
  onImportBackup,
  onResetProgress,
  onClose,
}) => {
  const [showMore, setShowMore] = useState(false);
  const [langPickerOpen, setLangPickerOpen] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importDraft, setImportDraft] = useState('');
  const [backupNotice, setBackupNotice] = useState<{
    kind: 'ok' | 'err';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const lang = settings.language;
  const activeSoundPack: SoundPackId = settings.soundPack ?? 'crystal_harp';

  const setLanguage = (nextLang: Language) => {
    soundEngine.playUiClick();
    onUpdateSettings({ language: nextLang });
    setLangPickerOpen(false);
  };

  const handleToggleSfx = () => {
    const next = !settings.sfxEnabled;
    soundEngine.setSfxEnabled(next);
    if (next) soundEngine.playUiClick();
    onUpdateSettings({ sfxEnabled: next });
  };

  const handleToggleMusic = () => {
    const next = !settings.musicEnabled;
    soundEngine.unlock();
    soundEngine.setMusicEnabled(next);
    soundEngine.playUiClick();
    onUpdateSettings({ musicEnabled: next });
  };

  const handleToggleHaptics = () => {
    const next = !settings.hapticsEnabled;
    soundEngine.playUiClick();
    haptics.setEnabled(next);
    if (next) haptics.place();
    onUpdateSettings({ hapticsEnabled: next });
  };

  const handleSelectSoundPack = (pack: SoundPackId) => {
    onUpdateSettings({ soundPack: pack });
    soundEngine.setSoundPack(pack);
    soundEngine.playSoundPackPreview(pack);
  };

  const handleCopyBackup = async () => {
    if (!onExportBackup) return;
    soundEngine.playUiClick();
    const json = onExportBackup();
    const copied = await copyTextSafe(json);
    setBackupNotice(
      copied
        ? { kind: 'ok', text: t(lang, 'backupCopied') }
        : { kind: 'err', text: t(lang, 'backupInvalid') }
    );
  };

  const handleDownloadBackup = () => {
    if (!onExportBackup || typeof document === 'undefined') return;
    soundEngine.playUiClick();
    const json = onExportBackup();
    try {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `block-boom-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setBackupNotice({ kind: 'ok', text: t(lang, 'backupDownloaded') });
    } catch {
      void handleCopyBackup();
    }
  };

  const handleImportText = (raw: string) => {
    if (!onImportBackup) return;
    const trimmed = raw.trim();
    if (!trimmed) {
      setBackupNotice({ kind: 'err', text: t(lang, 'backupInvalid') });
      return;
    }
    const res = onImportBackup(trimmed);
    if (res.ok) {
      soundEngine.playUnlock();
      setImportDraft('');
      setImportOpen(false);
      setBackupNotice({ kind: 'ok', text: t(lang, 'backupRestored') });
    } else {
      soundEngine.playInvalid();
      setBackupNotice({ kind: 'err', text: t(lang, 'backupInvalid') });
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleImportText(reader.result);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="aurelia-settings-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <style>{ZEN_SETTINGS_STYLES}</style>

      <div
        className={`modal-card ${showMore ? '' : 'zen-settings-card'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Clean Centered Header */}
        <div className="zen-settings__head">
          {showMore && (
            <button
              type="button"
              className="aurelia-icon-btn zen-settings__back"
              onClick={() => {
                soundEngine.playUiClick();
                setShowMore(false);
              }}
              aria-label={t(lang, 'back')}
            >
              <ChevronLeft size={19} className="rtl-flip-icon" />
            </button>
          )}

          <h2 id="aurelia-settings-title" className="zen-settings__title">
            {showMore ? t(lang, 'moreSettingsTitle') : t(lang, 'settingsTitle')}
          </h2>

          <button
            type="button"
            className="aurelia-icon-btn zen-settings__close"
            onClick={onClose}
            aria-label={t(lang, 'close')}
          >
            <X size={18} />
          </button>
        </div>

        {!showMore ? (
          <>
            {/* Top 3-Icon Quick Toggle Strip: Sound, BGM, Vibration */}
            <div className="zen-settings__toggles">
              <button
                type="button"
                className={`zen-toggle-tile ${!settings.sfxEnabled ? 'zen-toggle-tile--off' : ''}`}
                onClick={handleToggleSfx}
                aria-pressed={settings.sfxEnabled}
              >
                <span className="zen-toggle-tile__icon-wrap">
                  <Volume2 size={30} strokeWidth={2.1} />
                  {!settings.sfxEnabled && (
                    <span className="zen-toggle-tile__slash" aria-hidden="true" />
                  )}
                </span>
                <span className="zen-toggle-tile__label">
                  {t(lang, 'soundShort')}
                </span>
              </button>

              <button
                type="button"
                className={`zen-toggle-tile ${!settings.musicEnabled ? 'zen-toggle-tile--off' : ''}`}
                onClick={handleToggleMusic}
                aria-pressed={settings.musicEnabled}
              >
                <span className="zen-toggle-tile__icon-wrap">
                  <Music size={30} strokeWidth={2.1} />
                  {!settings.musicEnabled && (
                    <span className="zen-toggle-tile__slash" aria-hidden="true" />
                  )}
                </span>
                <span className="zen-toggle-tile__label">
                  {t(lang, 'bgmShort')}
                </span>
              </button>

              <button
                type="button"
                className={`zen-toggle-tile ${!settings.hapticsEnabled ? 'zen-toggle-tile--off' : ''}`}
                onClick={handleToggleHaptics}
                aria-pressed={settings.hapticsEnabled}
              >
                <span className="zen-toggle-tile__icon-wrap">
                  <Smartphone size={30} strokeWidth={2.1} />
                  {!settings.hapticsEnabled && (
                    <span className="zen-toggle-tile__slash" aria-hidden="true" />
                  )}
                </span>
                <span className="zen-toggle-tile__label">
                  {t(lang, 'vibrationShort')}
                </span>
              </button>
            </div>

            {/* Clean, Concise 4 Action Buttons */}
            <div className="zen-settings__actions">
              <button
                type="button"
                className="zen-action-btn zen-action-btn--primary"
                onClick={() => {
                  soundEngine.playUiClick();
                  setLangPickerOpen(false);
                  setShowMore(true);
                }}
              >
                <Settings size={20} strokeWidth={2.3} />
                <span>{t(lang, 'moreSettings')}</span>
              </button>

              {inGame && onGoHome ? (
                <button
                  type="button"
                  className="zen-action-btn zen-action-btn--primary"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onGoHome();
                  }}
                >
                  <Home size={20} strokeWidth={2.3} />
                  <span>{t(lang, 'home')}</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="zen-action-btn zen-action-btn--primary"
                    aria-expanded={langPickerOpen}
                    data-testid="aurelia-settings-lang-btn"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setLangPickerOpen((prev) => !prev);
                    }}
                  >
                    <Globe size={20} strokeWidth={2.3} />
                    <span>
                      {t(lang, 'language')}: {LANGUAGE_META[lang].nativeName}
                    </span>
                  </button>
                  {langPickerOpen && (
                    <div
                      className="settings-lang-toggle"
                      role="radiogroup"
                      aria-label={t(lang, 'language')}
                      data-testid="aurelia-settings-lang-picker"
                    >
                      {SUPPORTED_LANGUAGES.map((code) => (
                        <button
                          key={code}
                          type="button"
                          role="radio"
                          lang={code}
                          dir={LANGUAGE_META[code].dir}
                          aria-checked={lang === code}
                          data-lang={code}
                          className={`settings-lang-opt ${lang === code ? 'settings-lang-opt--active' : ''}`}
                          onClick={() => setLanguage(code)}
                        >
                          {LANGUAGE_META[code].nativeName}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}

              {inGame && onReplay ? (
                <button
                  type="button"
                  className="zen-action-btn zen-action-btn--primary"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onReplay();
                  }}
                >
                  <RotateCcw size={20} strokeWidth={2.3} />
                  <span>{t(lang, 'replay')}</span>
                </button>
              ) : onOpenHowToPlay ? (
                <button
                  type="button"
                  className="zen-action-btn zen-action-btn--primary"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onOpenHowToPlay();
                  }}
                >
                  <BookOpen size={20} strokeWidth={2.3} />
                  <span>{t(lang, 'howToPlay')}</span>
                </button>
              ) : null}

              {onOpenThemes && (
                <button
                  type="button"
                  className="zen-action-btn zen-action-btn--skin"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onOpenThemes();
                  }}
                >
                  <Palette size={20} strokeWidth={2.3} />
                  <span>{t(lang, 'changeTheme')}</span>
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="settings-list">
            {/* Language (5 Supported Languages) */}
            <div className="settings-group">
              <div className="settings-lang-block">
                <span className="settings-row__label">
                  <span className="settings-row__icon" aria-hidden="true">
                    <Globe size={16} />
                  </span>
                  <span>{t(lang, 'language')}</span>
                </span>
                <div
                  className="settings-lang-toggle"
                  role="radiogroup"
                  aria-label={t(lang, 'language')}
                >
                  {SUPPORTED_LANGUAGES.map((code) => (
                    <button
                      key={code}
                      type="button"
                      role="radio"
                      lang={code}
                      dir={LANGUAGE_META[code].dir}
                      aria-checked={lang === code}
                      data-lang={code}
                      className={`settings-lang-opt ${lang === code ? 'settings-lang-opt--active' : ''}`}
                      onClick={() => setLanguage(code)}
                    >
                      {LANGUAGE_META[code].nativeName}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Sound Pack & Volume Sliders */}
            <div className="settings-group">
              <div className="settings-soundpack-block">
                <span className="settings-row__label">
                  <span className="settings-row__icon" aria-hidden="true">
                    <AudioWaveform size={16} />
                  </span>
                  <span>{t(lang, 'soundPack')}</span>
                </span>
                <div className="settings-soundpack-grid" role="radiogroup" aria-label={t(lang, 'soundPack')}>
                  {SOUND_PACK_OPTIONS.map((pack) => {
                    const selected = activeSoundPack === pack.id;
                    return (
                      <button
                        key={pack.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        className={`settings-soundpack-pill ${selected ? 'settings-soundpack-pill--active' : ''}`}
                        onClick={() => handleSelectSoundPack(pack.id)}
                      >
                        <span aria-hidden="true">{pack.emoji}</span>
                        <span>{t(lang, `soundPack_${pack.id}`)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {settings.sfxEnabled && (
                <div className="settings-slider-row">
                  <span className="settings-slider-label">
                    {t(lang, 'sfxVolume')}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(settings.sfxVolume * 100)}
                    onChange={(e) =>
                      onUpdateSettings({ sfxVolume: Number(e.target.value) / 100 })
                    }
                    className="settings-slider"
                    aria-label={t(lang, 'sfx')}
                  />
                  <span className="settings-slider-val">
                    {Math.round(settings.sfxVolume * 100)}%
                  </span>
                </div>
              )}

              {settings.musicEnabled && (
                <div className="settings-slider-row">
                  <span className="settings-slider-label">
                    {t(lang, 'musicVolume')}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(settings.musicVolume * 100)}
                    onChange={(e) =>
                      onUpdateSettings({ musicVolume: Number(e.target.value) / 100 })
                    }
                    className="settings-slider"
                    aria-label={t(lang, 'music')}
                  />
                  <span className="settings-slider-val">
                    {Math.round(settings.musicVolume * 100)}%
                  </span>
                </div>
              )}
            </div>

            {/* Accessibility */}
            <div className="settings-group">
              <ToggleRow
                icon={<Eye size={16} />}
                label={t(lang, 'colorblindMode')}
                checked={settings.colorblindMode}
                onToggle={() => {
                  soundEngine.playUiClick();
                  onUpdateSettings({ colorblindMode: !settings.colorblindMode });
                }}
                extra={
                  <span className="settings-cb-preview" aria-hidden="true">
                    <GemIcon gem="diamond" size={16} showSymbolBadge={settings.colorblindMode} />
                    <GemIcon gem="gold" size={16} showSymbolBadge={settings.colorblindMode} />
                  </span>
                }
              />
              <ToggleRow
                icon={<Contrast size={16} />}
                label={t(lang, 'highContrast')}
                checked={Boolean(settings.highContrast)}
                onToggle={() => {
                  soundEngine.playUiClick();
                  onUpdateSettings({ highContrast: !settings.highContrast });
                }}
              />
              <ToggleRow
                icon={<Sparkles size={16} />}
                label={t(lang, 'reducedMotion')}
                checked={settings.reducedMotion}
                onToggle={() => {
                  soundEngine.playUiClick();
                  onUpdateSettings({ reducedMotion: !settings.reducedMotion });
                }}
              />
              <ToggleRow
                icon={<Lightbulb size={16} />}
                label={t(lang, 'placementHints')}
                checked={settings.showPlacementHints}
                onToggle={() => {
                  soundEngine.playUiClick();
                  onUpdateSettings({ showPlacementHints: !settings.showPlacementHints });
                }}
              />
            </div>

            {/* Backup & Restore */}
            {(onExportBackup || onImportBackup) && (
              <div className="settings-group">
                <div className="settings-backup-block">
                  <span className="settings-row__label">
                    <span className="settings-row__icon" aria-hidden="true">
                      <Database size={16} />
                    </span>
                    <span>{t(lang, 'backupSectionTitle')}</span>
                  </span>

                  <div className="settings-backup-actions">
                    {onExportBackup && (
                      <>
                        <button
                          type="button"
                          className="ghost-btn settings-backup-btn"
                          onClick={() => void handleCopyBackup()}
                        >
                          <Copy size={13} />
                          <span>{t(lang, 'exportCopyJson')}</span>
                        </button>
                        <button
                          type="button"
                          className="ghost-btn settings-backup-btn"
                          onClick={handleDownloadBackup}
                        >
                          <Download size={13} />
                          <span>{t(lang, 'exportDownloadJson')}</span>
                        </button>
                      </>
                    )}
                    {onImportBackup && (
                      <>
                        <button
                          type="button"
                          className="ghost-btn settings-backup-btn"
                          onClick={() => {
                            soundEngine.playUiClick();
                            setImportOpen((prev) => !prev);
                          }}
                        >
                          <Upload size={13} />
                          <span>{t(lang, 'importBackup')}</span>
                        </button>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="application/json,.json"
                          style={{ display: 'none' }}
                          onChange={handleFileImport}
                        />
                      </>
                    )}
                  </div>

                  {importOpen && onImportBackup && (
                    <div className="settings-import-box">
                      <textarea
                        className="settings-import-textarea"
                        rows={3}
                        value={importDraft}
                        onChange={(e) => setImportDraft(e.target.value)}
                        placeholder={t(lang, 'importPastePlaceholder')}
                      />
                      <div className="settings-backup-actions">
                        <button
                          type="button"
                          className="gold-btn settings-backup-btn"
                          onClick={() => handleImportText(importDraft)}
                        >
                          {t(lang, 'importApply')}
                        </button>
                        <button
                          type="button"
                          className="ghost-btn settings-backup-btn"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          {t(lang, 'importFromFile')}
                        </button>
                      </div>
                    </div>
                  )}

                  {backupNotice && (
                    <p
                      className={`settings-backup-notice ${
                        backupNotice.kind === 'ok'
                          ? 'settings-backup-notice--ok'
                          : 'settings-backup-notice--err'
                      }`}
                      role="status"
                    >
                      {backupNotice.text}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Two-step Reset Progress */}
            <div className="settings-danger-box">
              {!confirmingReset ? (
                <button
                  type="button"
                  className="settings-danger-btn"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setConfirmingReset(true);
                  }}
                >
                  <RotateCcw size={15} />
                  <span>{t(lang, 'resetProgress')}</span>
                </button>
              ) : (
                <div className="settings-reset-confirm">
                  <p className="settings-reset-confirm__text">
                    {t(lang, 'resetConfirm')}
                  </p>
                  <div className="settings-reset-confirm__actions">
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setConfirmingReset(false);
                      }}
                    >
                      {t(lang, 'cancel')}
                    </button>
                    <button
                      type="button"
                      className="settings-danger-btn settings-danger-btn--solid"
                      onClick={() => {
                        soundEngine.playInvalid();
                        onResetProgress();
                      }}
                    >
                      {t(lang, 'confirm')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsModal;
