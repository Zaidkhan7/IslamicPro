import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';

import { persistStorage } from '@/lib/storage';

import { DEFAULT_ADJUSTMENTS, type HighLatitudeSetting, type PrayerName, type PrayerSettings } from './engine';
import { regionalDefaults, type MethodId } from './methods';

interface PrayerSettingsState extends PrayerSettings {
  /** True once the user has explicitly chosen a method (stops regional auto-defaults). */
  userChoseMethod: boolean;
  setMethod: (m: MethodId) => void;
  setMadhab: (m: 'shafi' | 'hanafi') => void;
  setHighLatitudeRule: (r: HighLatitudeSetting) => void;
  setAdjustment: (p: PrayerName, minutes: number) => void;
  resetAdjustments: () => void;
  applyRegionalDefaults: (countryCode: string | null | undefined) => void;
}

export const usePrayerSettings = create<PrayerSettingsState>()(
  persist(
    (set, get) => ({
      method: 'MuslimWorldLeague',
      madhab: 'shafi',
      highLatitudeRule: 'auto',
      adjustments: { ...DEFAULT_ADJUSTMENTS },
      userChoseMethod: false,
      setMethod: (method) => set({ method, userChoseMethod: true }),
      setMadhab: (madhab) => set({ madhab, userChoseMethod: true }),
      setHighLatitudeRule: (highLatitudeRule) => set({ highLatitudeRule }),
      setAdjustment: (p, minutes) =>
        set((s) => ({ adjustments: { ...s.adjustments, [p]: Math.max(-60, Math.min(60, Math.round(minutes))) } })),
      resetAdjustments: () => set({ adjustments: { ...DEFAULT_ADJUSTMENTS } }),
      applyRegionalDefaults: (countryCode) => {
        if (get().userChoseMethod) return;
        set(regionalDefaults(countryCode));
      },
    }),
    { name: 'prayer-settings', storage: persistStorage, version: 1 },
  ),
);

export const selectPrayerSettings = (s: PrayerSettingsState): PrayerSettings => ({
  method: s.method,
  madhab: s.madhab,
  highLatitudeRule: s.highLatitudeRule,
  adjustments: s.adjustments,
});

/** Engine settings, re-rendering only when a field actually changes. */
export const usePrayerSettingsValue = () => usePrayerSettings(useShallow(selectPrayerSettings));
