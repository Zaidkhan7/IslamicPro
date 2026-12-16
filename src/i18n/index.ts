import { getLocales } from 'expo-localization';
import { useMemo } from 'react';

import { useSettings } from '@/features/settings/store';

import ar from './locales/ar';
import en, { type Dictionary } from './locales/en';

/**
 * Lightweight, typed i18n. Add a language by creating `locales/<code>.ts`
 * typed as `Dictionary` and registering it in LANGUAGES.
 *
 * Planned (dictionaries pending professional translation): ur, id, ms, tr, bn, fr, hi.
 */
export const LANGUAGES = {
  en: { label: 'English', nativeLabel: 'English', rtl: false, dict: en },
  ar: { label: 'Arabic', nativeLabel: 'العربية', rtl: true, dict: ar },
} as const satisfies Record<string, { label: string; nativeLabel: string; rtl: boolean; dict: Dictionary }>;

export type LanguageCode = keyof typeof LANGUAGES;

// Builds 'a.b.c' paths from the dictionary shape.
type Paths<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Paths<T[K], `${P}${K}.`>;
}[keyof T & string];
export type TranslationKey = Paths<Dictionary>;
export type TranslateParams = Record<string, string | number>;
export type TFunction = (key: TranslationKey, params?: TranslateParams) => string;

function lookup(dict: Dictionary, key: string): string | undefined {
  let node: unknown = dict;
  for (const part of key.split('.')) {
    if (node == null || typeof node !== 'object') return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === 'string' ? node : undefined;
}

export function resolveLanguage(preferred: LanguageCode | null): LanguageCode {
  if (preferred) return preferred;
  for (const locale of getLocales()) {
    const code = locale.languageCode;
    if (code && code in LANGUAGES) return code as LanguageCode;
  }
  return 'en';
}

export function createT(lang: LanguageCode): TFunction {
  const dict = LANGUAGES[lang].dict;
  return (key, params) => {
    let text = lookup(dict, key) ?? lookup(en, key) ?? key;
    if (params) {
      for (const [name, value] of Object.entries(params)) {
        text = text.split(`{{${name}}}`).join(formatNumber(value, lang));
      }
    }
    return text;
  };
}

function formatNumber(value: string | number, lang: LanguageCode): string {
  return typeof value === 'number' ? value.toLocaleString(lang === 'ar' ? 'ar-u-nu-latn' : lang) : value;
}

export function useI18n() {
  const preferred = useSettings((s) => s.language);
  return useMemo(() => {
    const lang = resolveLanguage(preferred);
    const isRTL = LANGUAGES[lang].rtl;
    return { lang, isRTL, t: createT(lang), locale: lang === 'ar' ? 'ar-u-nu-latn' : lang };
  }, [preferred]);
}
