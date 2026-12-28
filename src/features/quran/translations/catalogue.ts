import { useQuery } from '@tanstack/react-query';

import { languageName } from './languages';

/** A translation QuranEnc offers for download. */
export interface CatalogueEntry {
  key: string;
  language: string;
  translator: string;
  version: string;
  rtl: boolean;
  url: string;
  /** Bytes to download. */
  size: number;
}

interface ApiEntry {
  key: string;
  direction: string;
  language_iso_code: string;
  version: string;
  title: string;
  csv_url: string | null;
  csv_size: number | null;
}

/** "French Translation - Rashid Maash" gives the part after the dash; the language is shown separately. */
export const translatorOf = (title: string) => /\s[-–]\s+(.+)$/.exec(title.trim())?.[1].trim() ?? title.trim();

export function toCatalogue(translations: ApiEntry[]): CatalogueEntry[] {
  return translations
    .filter((t) => t.csv_url?.startsWith('https://quranenc.com/') && t.csv_size && /^[a-z0-9_]+$/.test(t.key))
    .map((t) => ({
      key: t.key,
      language: t.language_iso_code,
      translator: translatorOf(t.title),
      version: t.version,
      rtl: t.direction === 'rtl',
      url: t.csv_url!,
      size: t.csv_size!,
    }))
    .sort((a, b) => languageName(a.language).english.localeCompare(languageName(b.language).english) || a.translator.localeCompare(b.translator));
}

/** Everything QuranEnc offers now, in its latest version. Needs internet. */
export function useCatalogue() {
  return useQuery({
    queryKey: ['quran', 'catalogue'],
    queryFn: async ({ signal }) => {
      const response = await fetch('https://quranenc.com/api/v1/translations/list', { signal });
      if (!response.ok) throw new Error(`QuranEnc answered ${response.status}`);
      return toCatalogue(((await response.json()) as { translations: ApiEntry[] }).translations);
    },
    staleTime: 60 * 60_000,
    gcTime: Infinity,
    retry: 1,
  });
}
