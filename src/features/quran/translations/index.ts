import { useDownloads } from './downloads';
import { languageName } from './languages';
import { readDownloaded } from './storage';

/**
 * Translations of the Quran, all from QuranEnc.com, whose terms require the text
 * and footnotes unchanged and the publisher, source and version shown.
 *
 * Three ship with the app, so that it works without internet from the start; the
 * others are downloaded by the reader. To bundle another, extend
 * scripts/quranenc.mjs and register it here.
 */
export interface Translation {
  /** 'en', 'ur' and 'hi' for the bundled ones, otherwise QuranEnc's key. */
  id: string;
  /** Language code, for screen readers. */
  language: string;
  /** Name of the language, in the language. */
  label: string;
  translator: string;
  version: string;
  source: string;
  rtl: boolean;
  /** Ayat the publisher has not translated yet. */
  missing: number;
}

type Notes = Partial<Record<string, string>>;

export const TRANSLATIONS = {
  en: {
    key: 'english_hilali_khan',
    translator: 'Muhammad Taqi-ud-Din al-Hilali & Muhammad Muhsin Khan',
    version: '1.1.3',
    rtl: false,
    load: async (): Promise<string[]> => (await import('@/content/quran/en.hilali.json')).default.ayahs,
    loadNotes: async (): Promise<Notes> => (await import('@/content/quran/en.hilali.notes.json')).default.notes,
  },
  ur: {
    key: 'urdu_junagarhi',
    translator: 'محمد جوناگڑھی',
    version: '1.1.3',
    rtl: true,
    load: async (): Promise<string[]> => (await import('@/content/quran/ur.junagarhi.json')).default.ayahs,
    loadNotes: async (): Promise<Notes> => (await import('@/content/quran/ur.junagarhi.notes.json')).default.notes,
  },
  hi: {
    key: 'hindi_omari',
    translator: 'मौलाना अज़ीज़ुल हक़ अल-उमरी',
    version: '1.1.5',
    rtl: false,
    load: async (): Promise<string[]> => (await import('@/content/quran/hi.umari.json')).default.ayahs,
    loadNotes: async (): Promise<Notes> => (await import('@/content/quran/hi.umari.notes.json')).default.notes,
  },
} as const;

export type BundledId = keyof typeof TRANSLATIONS;
export const BUNDLED_IDS = Object.keys(TRANSLATIONS) as BundledId[];
export const BUNDLED_KEYS: ReadonlySet<string> = new Set(BUNDLED_IDS.map((id) => TRANSLATIONS[id].key));
export const isBundled = (id: string): id is BundledId => id in TRANSLATIONS;

const sourcePage = (key: string) => `https://quranenc.com/en/browse/${key}`;

const BUNDLED: Translation[] = BUNDLED_IDS.map((id) => {
  const { key, translator, version, rtl } = TRANSLATIONS[id];
  return { id, language: id, label: languageName(id).native, translator, version, source: sourcePage(key), rtl, missing: 0 };
});

/** Translations on this phone: the bundled ones, then those downloaded. */
export function useInstalledTranslations(): Translation[] {
  const downloaded = useDownloads((s) => s.downloaded);
  return [
    ...BUNDLED,
    ...Object.values(downloaded).map((d) => ({
      id: d.key,
      language: d.language,
      label: languageName(d.language).native,
      translator: d.translator,
      version: d.version,
      source: sourcePage(d.key),
      rtl: d.rtl,
      missing: d.missing,
    })),
  ];
}

/** Details of the chosen translation; English if it is no longer on the phone. */
export function useTranslation(id: string): Translation {
  const installed = useInstalledTranslations();
  return installed.find((t) => t.id === id) ?? BUNDLED[0];
}

export const loadAyahs = (id: string): Promise<string[]> => (isBundled(id) ? TRANSLATIONS[id].load() : readDownloaded(id, 'ayahs'));
export const loadNotes = (id: string): Promise<Notes> => (isBundled(id) ? TRANSLATIONS[id].loadNotes() : readDownloaded(id, 'notes'));

/** A few translations carry HTML line breaks and bold tags; the words are left as they are. */
export const plainText = (text: string) => text.replace(/<br\s*\/?>/gi, '\n').replace(/<\/?(b|i|em|strong)>/gi, '');
