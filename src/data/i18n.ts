import type { GameMode, Language, MoveGrade } from '../types/game';
import { AR_TRANSLATIONS } from './locales/ar';
import { DE_TRANSLATIONS } from './locales/de';
import { EN_TRANSLATIONS, type TranslationKey } from './locales/en';
import { FR_TRANSLATIONS } from './locales/fr';
import { TR_TRANSLATIONS } from './locales/tr';

export type { TranslationKey };

export const DEFAULT_FALLBACK_LANGUAGE: Language = 'en';

export const SUPPORTED_LANGUAGES: readonly Language[] = [
  'en',
  'de',
  'fr',
  'ar',
  'tr',
] as const;

export interface LanguageMetadata {
  code: Language;
  nativeName: string;
  bcp47: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGE_META: Readonly<Record<Language, LanguageMetadata>> = {
  en: { code: 'en', nativeName: 'English', bcp47: 'en-US', dir: 'ltr' },
  de: { code: 'de', nativeName: 'Deutsch', bcp47: 'de-DE', dir: 'ltr' },
  fr: { code: 'fr', nativeName: 'Français', bcp47: 'fr-FR', dir: 'ltr' },
  ar: { code: 'ar', nativeName: 'العربية', bcp47: 'ar-SA', dir: 'rtl' },
  tr: { code: 'tr', nativeName: 'Türkçe', bcp47: 'tr-TR', dir: 'ltr' },
};

const SUPPORTED_LANGUAGE_SET: ReadonlySet<string> = new Set<string>(
  SUPPORTED_LANGUAGES
);

export function isSupportedLanguage(value: unknown): value is Language {
  return typeof value === 'string' && SUPPORTED_LANGUAGE_SET.has(value);
}

/**
 * Parses a BCP-47 / POSIX locale tag (e.g. "de-AT", "fr_CA", "ar-EG", "tr-TR",
 * "en-GB") into one of the 5 supported app languages, or returns `null` when
 * the locale is not supported.
 */
export function resolveLanguageFromLocale(
  rawLocale: string | null | undefined
): Language | null {
  if (typeof rawLocale !== 'string') return null;
  const normalized = rawLocale.trim().toLowerCase().replace(/_/g, '-');
  if (!normalized) return null;
  const primary = normalized.split('-')[0];
  return isSupportedLanguage(primary) ? primary : null;
}

/**
 * Detects the best initial app language from the device/browser locale list.
 * Supports: English (en), German (de), French (fr), Arabic (ar), Turkish (tr).
 * Falls back to English ('en') whenever no supported locale is matched.
 */
export function detectDeviceLanguage(
  explicitLocales?: readonly string[] | null
): Language {
  const candidates: string[] = [];

  if (Array.isArray(explicitLocales)) {
    for (const loc of explicitLocales) {
      if (typeof loc === 'string' && loc.trim().length > 0) {
        candidates.push(loc);
      }
    }
  } else {
    if (typeof navigator !== 'undefined') {
      if (Array.isArray(navigator.languages)) {
        for (const loc of navigator.languages) {
          if (typeof loc === 'string' && loc.trim().length > 0) {
            candidates.push(loc);
          }
        }
      }
      if (typeof navigator.language === 'string' && navigator.language.trim().length > 0) {
        candidates.push(navigator.language);
      }
    }

    // Only consult Intl when navigator did not supply any locale candidates
    if (candidates.length === 0) {
      try {
        const intlLocale = Intl.DateTimeFormat().resolvedOptions().locale;
        if (typeof intlLocale === 'string' && intlLocale.trim().length > 0) {
          candidates.push(intlLocale);
        }
      } catch {
        // Ignore Intl errors in restricted runtimes
      }
    }
  }

  for (const candidate of candidates) {
    const resolved = resolveLanguageFromLocale(candidate);
    if (resolved) {
      return resolved;
    }
  }

  return DEFAULT_FALLBACK_LANGUAGE;
}

export function isRtlLanguage(lang: Language): boolean {
  return LANGUAGE_META[lang]?.dir === 'rtl';
}

export function getLanguageDir(lang: Language): 'ltr' | 'rtl' {
  return LANGUAGE_META[lang]?.dir ?? 'ltr';
}

export function getLanguageLocale(lang: Language): string {
  return LANGUAGE_META[lang]?.bcp47 ?? 'en-US';
}

export const TRANSLATIONS: Record<Language, Record<string, string>> = {
  en: { ...EN_TRANSLATIONS },
  de: { ...DE_TRANSLATIONS },
  fr: { ...FR_TRANSLATIONS },
  ar: { ...AR_TRANSLATIONS },
  tr: { ...TR_TRANSLATIONS },
};

export function t(
  lang: Language,
  key: string,
  params?: Record<string, string | number>
): string {
  const dictionary = TRANSLATIONS[lang] ?? TRANSLATIONS.en;
  const template =
    dictionary[key] ?? TRANSLATIONS.en[key] ?? TRANSLATIONS.tr[key] ?? key;

  if (!params) {
    return template;
  }

  return template.replace(/\{(\w+)\}/g, (match, token: string) => {
    let value = params[token];
    if (value === undefined && token === 'sec') {
      value = params.seconds;
    } else if (value === undefined && token === 'seconds') {
      value = params.sec;
    }
    return value !== undefined ? String(value) : match;
  });
}

export function formatNumber(lang: Language, value: number): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  // Use clean Western/Latin tabular digits in Arabic puzzle HUDs for optimal legibility
  const locale = lang === 'ar' ? 'ar-SA-u-nu-latn' : getLanguageLocale(lang);
  try {
    return new Intl.NumberFormat(locale).format(safeValue);
  } catch {
    return new Intl.NumberFormat('en-US').format(safeValue);
  }
}

export function formatDateShort(lang: Language, isoDate: string): string {
  try {
    const parsed = new Date(isoDate);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    const locale = lang === 'ar' ? 'ar-SA-u-nu-latn' : getLanguageLocale(lang);
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(parsed);
  } catch {
    return isoDate;
  }
}

export function formatMonthYear(
  lang: Language,
  year: number,
  monthIndex: number
): string {
  try {
    const locale = lang === 'ar' ? 'ar-SA-u-nu-latn' : getLanguageLocale(lang);
    return new Intl.DateTimeFormat(locale, {
      month: 'long',
      year: 'numeric',
    }).format(new Date(year, monthIndex, 1));
  } catch {
    return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
  }
}

const WEEKDAYS_BY_LANG: Readonly<Record<Language, readonly string[]>> = {
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  de: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
  fr: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
  ar: ['اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت', 'أحد'],
  tr: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
};

export function getWeekdayShorts(lang: Language): readonly string[] {
  return WEEKDAYS_BY_LANG[lang] ?? WEEKDAYS_BY_LANG.en;
}

export interface ShareCardParams {
  lang: Language;
  mode: GameMode;
  levelId?: number | null;
  levelName?: string;
  dailyDateKey?: string | null;
  score: number;
  stars?: number;
  grade?: MoveGrade;
  linesCleared: number;
  maxStreak: number;
  diamonds: number;
  goldGems: number;
}

export function formatShareCard(params: ShareCardParams): string {
  const {
    lang,
    mode,
    levelId,
    levelName,
    dailyDateKey,
    score,
    stars,
    grade,
    linesCleared,
    maxStreak,
    diamonds,
    goldGems,
  } = params;

  let modeLabel: string;
  if (mode === 'level') {
    const num = levelId ?? 1;
    const baseLabel = t(lang, 'levelNumber', { level: num });
    modeLabel = levelName ? `${baseLabel} (${levelName})` : baseLabel;
  } else if (mode === 'daily') {
    const baseLabel = t(lang, 'dailyChallenge');
    modeLabel = dailyDateKey ? `${baseLabel} (${dailyDateKey})` : baseLabel;
  } else if (mode === 'subgrid') {
    modeLabel = t(lang, 'subgridMode');
  } else if (mode === 'blitz') {
    modeLabel = t(lang, 'blitzMode');
  } else {
    modeLabel = t(lang, 'endlessMode');
  }

  const lines: string[] = [`🍓 ${t(lang, 'appTitle')} · ${modeLabel}`];

  const badgeParts: string[] = [];
  if (typeof stars === 'number' && Number.isFinite(stars)) {
    const clampedStars = Math.min(3, Math.max(0, Math.floor(stars)));
    badgeParts.push('⭐'.repeat(clampedStars) + '☆'.repeat(3 - clampedStars));
  }
  if (grade) {
    badgeParts.push(`🏅 ${t(lang, 'gradeLabel')}: ${grade}`);
  }
  if (badgeParts.length > 0) {
    lines.push(badgeParts.join(' · '));
  }

  lines.push(`🏆 ${t(lang, 'score')}: ${formatNumber(lang, score)}`);

  const linesWord = t(lang, 'shareLinesWord');
  const streakWord = t(lang, 'streak');
  lines.push(
    `✨ ${formatNumber(lang, linesCleared)} ${linesWord} · 🌟 ${formatNumber(lang, maxStreak)}× ${streakWord}`
  );

  lines.push(
    `🍍 ${formatNumber(lang, diamonds)} · 🍊 ${formatNumber(lang, goldGems)}`
  );

  return lines.join('\n');
}
