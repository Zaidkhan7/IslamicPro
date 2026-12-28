import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from '@/lib/storage';

import { DEFAULT_RECITER } from './audio/reciters';
import type { SectionKind } from './quran';

/** Where the reader stopped, for "Continue Reading". */
export interface LastRead {
  kind: SectionKind;
  number: number;
  /** Ayah index across the whole Quran. */
  index: number;
  withTranslation: boolean;
}

interface QuranState {
  /** Id of a translation on the phone (see ./translations). */
  translation: string;
  lastRead: LastRead | null;
  /** Recitation id from RECITERS. */
  reciter: number;
  /** Whether the translation's footnotes are open. */
  showNotes: boolean;
  setShowNotes: (show: boolean) => void;
  setTranslation: (id: string) => void;
  setReciter: (id: number) => void;
  setLastRead: (p: LastRead) => void;
}

export const useQuranSettings = create<QuranState>()(
  persist(
    (set) => ({
      translation: 'en',
      lastRead: null,
      reciter: DEFAULT_RECITER,
      showNotes: true,
      setShowNotes: (showNotes) => set({ showNotes }),
      setTranslation: (translation) => set({ translation }),
      setReciter: (reciter) => set({ reciter }),
      setLastRead: (lastRead) => set({ lastRead }),
    }),
    { name: 'quran', storage: persistStorage, version: 1 },
  ),
);
