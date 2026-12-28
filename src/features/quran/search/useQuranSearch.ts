import { useQuery } from '@tanstack/react-query';

import { loadHadith, type HadithTexts } from '@/features/hadith/hadith';

import { bundled } from '../hooks';
import { SURAHS } from '../quran';
import { loadNotes } from '../translations';
import { languagesOf, QuranSearch, type Language } from './engine';
import { Finder, type Script } from './finder';

/** Lets the screen draw and answer touches between two steps of work. */
const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

let finder: Promise<Finder> | null = null;

const loadFinder = () =>
  (finder ??= (async () => {
    const [ar, en, ur, hi, data, vectors] = await Promise.all([
      import('@/content/quran/arabic.json'),
      import('@/content/quran/en.hilali.json'),
      import('@/content/quran/ur.junagarhi.json'),
      import('@/content/quran/hi.umari.json'),
      import('@/content/quran/search.json'),
      import('@/content/hadith/vectors.json'),
    ]);
    await pause();
    const texts = { ar: ar.default.ayahs, en: en.default.ayahs, ur: ur.default.ayahs, hi: hi.default.ayahs };
    const quran = new QuranSearch(texts, data.default, SURAHS.map((s) => s.start));
    return new Finder(quran, vectors.default);
  })().catch((error) => {
    finder = null;
    throw error;
  }));

const SAMPLE: Record<Script, string> = { latin: 'a', arabic: 'ا', hindi: 'अ' };

/**
 * The search, built on first use from the bundled texts for the script being
 * typed. It runs entirely on the phone, so it works with or without internet.
 */
export function useQuranSearch(script: Script, enabled = true) {
  return useQuery({
    queryKey: ['quran', 'search', script],
    queryFn: async () => {
      const ready = await loadFinder();
      const hadith: Partial<Record<Language, HadithTexts>> = {};
      const notes: Partial<Record<Language, Record<string, string>>> = {};
      await Promise.all(
        languagesOf(SAMPLE[script]).map(async (language) => {
          hadith[language] = await loadHadith(language);
          if (language !== 'ar') notes[language] = (await loadNotes(language)) as Record<string, string>;
        }),
      );
      await ready.prepare(script, { notes, hadith }, pause);
      return { finder: ready, hadith };
    },
    ...bundled,
    enabled,
  });
}
