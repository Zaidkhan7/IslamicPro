import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from '@/lib/storage';

import type { FastStatus } from './ramadan';

interface YearLog {
  /** Ramadan day (1–30) → status. */
  days: Record<number, FastStatus>;
  /** Make-up fasts completed for this Ramadan. */
  madeUp: number;
}

interface RamadanState {
  years: Record<number, YearLog>;
  setDay: (hijriYear: number, day: number, status: FastStatus | null) => void;
  setMadeUp: (hijriYear: number, count: number) => void;
}

const empty: YearLog = { days: {}, madeUp: 0 };

export const useRamadanLog = create<RamadanState>()(
  persist(
    (set) => ({
      years: {},
      setDay: (year, day, status) =>
        set((s) => {
          const log = s.years[year] ?? empty;
          const days = { ...log.days };
          if (status) days[day] = status;
          else delete days[day];
          return { years: { ...s.years, [year]: { ...log, days } } };
        }),
      setMadeUp: (year, count) =>
        set((s) => ({ years: { ...s.years, [year]: { ...(s.years[year] ?? empty), madeUp: Math.max(0, count) } } })),
    }),
    { name: 'ramadan-log', storage: persistStorage, version: 1 },
  ),
);
