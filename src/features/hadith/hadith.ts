import { useQuery } from '@tanstack/react-query';

/** Hadith of HadeethEnc.com that ship with the app, unchanged, by hadith number. */
export type Hadith = [title: string, text: string, grade: string, collection: string];
export type HadithTexts = Record<string, Hadith>;
export type HadithLanguage = 'ar' | 'en' | 'ur' | 'hi';

const LOAD: Record<HadithLanguage, () => Promise<{ default: { items: unknown } }>> = {
  ar: () => import('@/content/hadith/ar.json'),
  en: () => import('@/content/hadith/en.json'),
  ur: () => import('@/content/hadith/ur.json'),
  hi: () => import('@/content/hadith/hi.json'),
};

export const loadHadith = async (language: HadithLanguage) => (await LOAD[language]()).default.items as HadithTexts;

export const hadithLink = (language: HadithLanguage, id: string) => `https://hadeethenc.com/${language}/browse/hadith/${id}`;

export function useHadithTexts(language: HadithLanguage) {
  return useQuery({ queryKey: ['hadith', language], queryFn: () => loadHadith(language), staleTime: Infinity, gcTime: Infinity, networkMode: 'always' });
}
