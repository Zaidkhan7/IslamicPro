import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { FardPrayer } from '@/features/prayer/engine';
import { persistStorage } from '@/lib/storage';

import type { PrayerLogs, PrayerStatus } from './stats';

interface TrackerState {
  logs: PrayerLogs;
  /** Optional evening reminder to log prayers (off by default). */
  nudgeEnabled: boolean;
  setStatus: (dayKey: string, prayer: FardPrayer, status: PrayerStatus | null) => void;
  setNudgeEnabled: (v: boolean) => void;
}

export const useTracker = create<TrackerState>()(
  persist(
    (set) => ({
      logs: {},
      nudgeEnabled: false,
      setStatus: (dayKey, prayer, status) =>
        set((s) => {
          const day = { ...s.logs[dayKey] };
          if (status) day[prayer] = status;
          else delete day[prayer];
          const logs = { ...s.logs };
          if (Object.keys(day).length) logs[dayKey] = day;
          else delete logs[dayKey];
          return { logs };
        }),
      setNudgeEnabled: (nudgeEnabled) => set({ nudgeEnabled }),
    }),
    { name: 'prayer-tracker', storage: persistStorage, version: 1 },
  ),
);
