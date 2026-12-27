import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_FALLBACK_LANGUAGE,
  detectDeviceLanguage,
  formatDateShort,
  formatMonthYear,
  formatNumber,
  formatShareCard,
  getLanguageDir,
  getWeekdayShorts,
  isRtlLanguage,
  LANGUAGE_META,
  resolveLanguageFromLocale,
  SUPPORTED_LANGUAGES,
  t,
  TRANSLATIONS,
} from '../data/i18n';
import {
  ADVENTURE_WORLDS,
  getWorldCategoryLabel,
  getWorldLocalizedCaption,
  getWorldLocalizedName,
  getWorldLocalizedSubtitle,
  WORLD_CATEGORIES,
} from '../data/worldCatalog';
import { getPieceLocalizedName, PIECE_LIBRARY } from '../engine/pieceLibrary';
import {
  createDefaultProfile,
  loadProfile,
  saveProfile,
  STORAGE_KEY,
} from '../store/storage';
import type { Language } from '../types/game';

class MemoryStorage implements Storage {
  private readonly map = new Map<string, string>();
  get length(): number {
    return this.map.size;
  }
  clear(): void {
    this.map.clear();
  }
  getItem(key: string): string | null {
    return this.map.has(key) ? (this.map.get(key) ?? null) : null;
  }
  key(index: number): string | null {
    return Array.from(this.map.keys())[index] ?? null;
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
  setItem(key: string, value: string): void {
    this.map.set(key, String(value));
  }
}

function extractPlaceholders(template: string): string[] {
  const matches = template.match(/\{(\w+)\}/g) ?? [];
  return Array.from(new Set(matches)).sort();
}

describe('5-Language i18n, Automatic Locale Detection & English Fallback', () => {
  it('supports exactly English, German, French, Arabic, and Turkish with English default fallback', () => {
    expect(SUPPORTED_LANGUAGES).toEqual(['en', 'de', 'fr', 'ar', 'tr']);
    expect(DEFAULT_FALLBACK_LANGUAGE).toBe('en');

    for (const lang of SUPPORTED_LANGUAGES) {
      expect(LANGUAGE_META[lang].code).toBe(lang);
      expect(LANGUAGE_META[lang].nativeName.trim().length).toBeGreaterThan(0);
    }

    expect(isRtlLanguage('ar')).toBe(true);
    expect(getLanguageDir('ar')).toBe('rtl');
    for (const ltrLang of ['en', 'de', 'fr', 'tr'] as const) {
      expect(isRtlLanguage(ltrLang)).toBe(false);
      expect(getLanguageDir(ltrLang)).toBe('ltr');
    }
  });

  it('resolves all supported BCP-47/POSIX locale tags and returns null for unsupported ones', () => {
    expect(resolveLanguageFromLocale('en')).toBe('en');
    expect(resolveLanguageFromLocale('en-US')).toBe('en');
    expect(resolveLanguageFromLocale('en_GB')).toBe('en');
    expect(resolveLanguageFromLocale('de')).toBe('de');
    expect(resolveLanguageFromLocale('de-DE')).toBe('de');
    expect(resolveLanguageFromLocale('de-AT')).toBe('de');
    expect(resolveLanguageFromLocale('de_CH')).toBe('de');
    expect(resolveLanguageFromLocale('fr')).toBe('fr');
    expect(resolveLanguageFromLocale('fr-FR')).toBe('fr');
    expect(resolveLanguageFromLocale('fr-CA')).toBe('fr');
    expect(resolveLanguageFromLocale('ar')).toBe('ar');
    expect(resolveLanguageFromLocale('ar-SA')).toBe('ar');
    expect(resolveLanguageFromLocale('ar-EG')).toBe('ar');
    expect(resolveLanguageFromLocale('tr')).toBe('tr');
    expect(resolveLanguageFromLocale('tr-TR')).toBe('tr');

    // Unsupported locales must return null
    expect(resolveLanguageFromLocale('es-ES')).toBeNull();
    expect(resolveLanguageFromLocale('ja-JP')).toBeNull();
    expect(resolveLanguageFromLocale('zh-CN')).toBeNull();
    expect(resolveLanguageFromLocale('ru-RU')).toBeNull();
    expect(resolveLanguageFromLocale('pt-BR')).toBeNull();
    expect(resolveLanguageFromLocale('ko-KR')).toBeNull();
    expect(resolveLanguageFromLocale('it-IT')).toBeNull();
    expect(resolveLanguageFromLocale('')).toBeNull();
    expect(resolveLanguageFromLocale(null)).toBeNull();
    expect(resolveLanguageFromLocale(undefined)).toBeNull();
  });

  it('detects best supported locale in priority order and falls back to English when unsupported', () => {
    expect(detectDeviceLanguage(['de-AT'])).toBe('de');
    expect(detectDeviceLanguage(['fr-CA', 'en-US'])).toBe('fr');
    expect(detectDeviceLanguage(['ar-AE'])).toBe('ar');
    expect(detectDeviceLanguage(['tr-TR'])).toBe('tr');
    expect(detectDeviceLanguage(['en-GB'])).toBe('en');

    // Skips unsupported primary locale and picks first supported secondary
    expect(detectDeviceLanguage(['ja-JP', 'de-DE', 'fr-FR'])).toBe('de');
    expect(detectDeviceLanguage(['es-MX', 'ar-SA'])).toBe('ar');

    // Unsupported locales or empty list strictly fall back to English ('en')
    expect(detectDeviceLanguage(['es-ES'])).toBe('en');
    expect(detectDeviceLanguage(['ja-JP', 'ko-KR', 'zh-CN'])).toBe('en');
    expect(detectDeviceLanguage(['ru-RU', 'it-IT'])).toBe('en');
    expect(detectDeviceLanguage([])).toBe('en');
  });

  describe('Profile storage automatic locale detection & persistence', () => {
    const originalLocalStorage = Object.getOwnPropertyDescriptor(
      globalThis,
      'localStorage'
    );
    const originalNavigator = Object.getOwnPropertyDescriptor(
      globalThis,
      'navigator'
    );

    beforeEach(() => {
      Object.defineProperty(globalThis, 'localStorage', {
        value: new MemoryStorage(),
        configurable: true,
        writable: true,
      });
    });

    afterEach(() => {
      if (originalLocalStorage === undefined) {
        delete (globalThis as { localStorage?: Storage }).localStorage;
      } else {
        Object.defineProperty(globalThis, 'localStorage', originalLocalStorage);
      }

      if (originalNavigator === undefined) {
        delete (globalThis as { navigator?: Navigator }).navigator;
      } else {
        Object.defineProperty(globalThis, 'navigator', originalNavigator);
      }
    });

    function mockNavigatorLocales(languages: string[], language = languages[0] ?? '') {
      Object.defineProperty(globalThis, 'navigator', {
        value: { languages, language },
        configurable: true,
        writable: true,
      });
    }

    it('detects German, French, Arabic, Turkish, and English automatically on fresh profile creation', () => {
      const cases: Array<[string[], Language]> = [
        [['de-DE'], 'de'],
        [['fr-FR'], 'fr'],
        [['ar-SA'], 'ar'],
        [['tr-TR'], 'tr'],
        [['en-US'], 'en'],
        [['ja-JP'], 'en'], // unsupported → English fallback
        [['es-ES', 'pt-BR'], 'en'], // unsupported → English fallback
      ];

      for (const [locales, expected] of cases) {
        mockNavigatorLocales(locales);
        const profile = createDefaultProfile();
        expect(profile.settings.language).toBe(expected);
      }
    });

    it('preserves user-selected language in storage across all 5 languages and falls back to detected/English when corrupted', () => {
      mockNavigatorLocales(['ja-JP']); // unsupported system locale → English fallback

      for (const lang of SUPPORTED_LANGUAGES) {
        const profile = createDefaultProfile();
        profile.settings.language = lang;
        saveProfile(profile);
        expect(loadProfile().settings.language).toBe(lang);
      }

      // Corrupted/invalid stored language falls back to detected locale (English for ja-JP)
      globalThis.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ schemaVersion: 2, settings: { language: 'xx' } })
      );
      expect(loadProfile().settings.language).toBe('en');

      // When device is Arabic and stored language is invalid, detects Arabic
      mockNavigatorLocales(['ar-EG']);
      expect(loadProfile().settings.language).toBe('ar');
    });
  });

  it('maintains 100% key and placeholder parity across all 5 language dictionaries', () => {
    const enKeys = Object.keys(TRANSLATIONS.en).sort();
    expect(enKeys.length).toBeGreaterThan(280);

    for (const lang of SUPPORTED_LANGUAGES) {
      const dict = TRANSLATIONS[lang];
      const keys = Object.keys(dict).sort();
      expect(keys).toEqual(enKeys);

      for (const key of enKeys) {
        const val = dict[key];
        expect(val.trim().length, `${lang}.${key} should be non-empty`).toBeGreaterThan(0);
        expect(
          extractPlaceholders(val),
          `${lang}.${key} placeholders should match en.${key}`
        ).toEqual(extractPlaceholders(TRANSLATIONS.en[key]));
      }
    }
  });

  it('localizes all 500 architectural worlds, all 6 categories, and all 37 piece shapes cleanly in all 5 languages', () => {
    expect(ADVENTURE_WORLDS).toHaveLength(500);

    for (const lang of SUPPORTED_LANGUAGES) {
      const worldNames = new Set<string>();
      for (const world of ADVENTURE_WORLDS) {
        const name = getWorldLocalizedName(world, lang);
        const subtitle = getWorldLocalizedSubtitle(world, lang);
        const caption = getWorldLocalizedCaption(world, lang);

        expect(name.trim().length, `World #${world.id} name (${lang})`).toBeGreaterThan(0);
        expect(subtitle.trim().length, `World #${world.id} subtitle (${lang})`).toBeGreaterThan(0);
        expect(caption.trim().length, `World #${world.id} caption (${lang})`).toBeGreaterThan(0);
        worldNames.add(name);
      }
      // Every single one of the 500 worlds must have a unique localized name in each language
      expect(worldNames.size, `Unique 500 world names for ${lang}`).toBe(500);

      for (const cat of WORLD_CATEGORIES) {
        expect(getWorldCategoryLabel(cat.id, lang).trim().length).toBeGreaterThan(0);
      }

      const pieceNames = new Set<string>();
      for (const template of PIECE_LIBRARY) {
        const label = getPieceLocalizedName(template.shapeId, lang);
        expect(label.trim().length).toBeGreaterThan(0);
        pieceNames.add(label);
      }
      expect(pieceNames.size, `Distinct 37 piece names for ${lang}`).toBe(PIECE_LIBRARY.length);
    }
  });

  it('formats numbers, dates, weekdays, and share cards cleanly in all 5 languages', () => {
    for (const lang of SUPPORTED_LANGUAGES) {
      const formatted = formatNumber(lang, 12450);
      // Must render clean Western/Latin digits for uniform HUD readability
      expect(formatted).toMatch(/[0-9]/);
      expect(formatNumber(lang, Number.NaN)).toBe('0');

      expect(getWeekdayShorts(lang)).toHaveLength(7);
      expect(formatDateShort(lang, '2026-12-27').length).toBeGreaterThan(0);
      expect(formatMonthYear(lang, 2026, 11).length).toBeGreaterThan(0);

      const card = formatShareCard({
        lang,
        mode: 'level',
        levelId: 42,
        levelName: getWorldLocalizedName(ADVENTURE_WORLDS[1], lang),
        score: 8420,
        stars: 3,
        grade: 'S',
        linesCleared: 14,
        maxStreak: 4,
        diamonds: 5,
        goldGems: 9,
      });
      expect(card).toContain(t(lang, 'appTitle'));
      expect(card).not.toMatch(/\{\w+\}/);
    }
  });
});
