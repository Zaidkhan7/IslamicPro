import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { LanguageCode } from '@/i18n';
import { persistStorage } from '@/lib/storage';

export type ThemeMode = 'system' | 'light' | 'dark';
export type ArabicScript = 'uthmani' | 'indopak';

export interface SettingsState {
  themeMode: ThemeMode;
  /** null = follow the device language. */
  language: LanguageCode | null;
  /** Multiplier applied to all UI text (accessibility). */
  textScale: number;
  arabicTextScale: number;
  arabicScript: ArabicScript;
  /** Simple mode hides advanced calculation settings. */
  advancedMode: boolean;
  /** Hijri day offset (−2…+2) to match local moon sighting. */
  hijriAdjustment: number;
  hapticsEnabled: boolean;
  setThemeMode: (m: ThemeMode) => void;
  setLanguage: (l: LanguageCode | null) => void;
  setTextScale: (s: number) => void;
  setArabicTextScale: (s: number) => void;
  setArabicScript: (s: ArabicScript) => void;
  setAdvancedMode: (v: boolean) => void;
  setHijriAdjustment: (d: number) => void;
  setHapticsEnabled: (v: boolean) => void;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      themeMode: 'light',
      language: null,
      textScale: 1,
      arabicTextScale: 1,
      arabicScript: 'uthmani',
      advancedMode: false,
      hijriAdjustment: 0,
      hapticsEnabled: true,
      setThemeMode: (themeMode) => set({ themeMode }),
      setLanguage: (language) => set({ language }),
      setTextScale: (s) => set({ textScale: clamp(s, 0.85, 1.6) }),
      setArabicTextScale: (s) => set({ arabicTextScale: clamp(s, 0.85, 2) }),
      setArabicScript: (arabicScript) => set({ arabicScript }),
      setAdvancedMode: (advancedMode) => set({ advancedMode }),
      setHijriAdjustment: (d) => set({ hijriAdjustment: clamp(Math.round(d), -2, 2) }),
      setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
    }),
    {
      name: 'settings',
      storage: persistStorage,
      version: 2,
      // v2: the light theme became the default in place of "system".
      migrate: (saved, version) => {
        const state = saved as SettingsState;
        return version < 2 && state.themeMode === 'system' ? { ...state, themeMode: 'light' } : state;
      },
    },
  ),
);
