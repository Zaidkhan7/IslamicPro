import { useQuery } from '@tanstack/react-query';

import { loadAyahs, loadNotes, plainText, useTranslation } from './translations';

// The texts ship with the app and never change at runtime, so they load once and stay cached.
export const bundled = { staleTime: Infinity, gcTime: Infinity, networkMode: 'always' } as const;

export function useArabicText() {
  return useQuery({
    queryKey: ['quran', 'arabic'],
    queryFn: async (): Promise<string[]> => (await import('@/content/quran/arabic.json')).default.ayahs,
    ...bundled,
  });
}

/** The IndoPak Nastaleeq text shown in the readers; it needs the mushaf font (ArabicText `mushaf`). */
export function useMushafText() {
  return useQuery({
    queryKey: ['quran', 'indopak'],
    queryFn: async (): Promise<string[]> => (await import('@/content/quran/indopak.json')).default.ayahs,
    ...bundled,
  });
}

/** Ayat of a translation on the phone. The version is part of the key, so an update shows at once. */
export function useTranslationText(id: string, enabled = true) {
  const translation = useTranslation(id);
  return useQuery({
    queryKey: ['quran', 'translation', translation.id, translation.version],
    queryFn: async () => (await loadAyahs(translation.id)).map(plainText),
    ...bundled,
    enabled,
  });
}

/** Footnotes of a translation by ayah index. */
export function useTranslationNotes(id: string) {
  const translation = useTranslation(id);
  return useQuery({
    queryKey: ['quran', 'translation-notes', translation.id, translation.version],
    queryFn: () => loadNotes(translation.id),
    ...bundled,
  });
}
