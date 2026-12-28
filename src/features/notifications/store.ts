import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { FardPrayer } from '@/features/prayer/engine';
import { persistStorage } from '@/lib/storage';

import { DEFAULT_MUEZZIN } from './sounds';

export type AlertMode = 'adhan' | 'sound' | 'vibrate' | 'silent' | 'off';
export const ALERT_MODES: AlertMode[] = ['adhan', 'sound', 'vibrate', 'silent', 'off'];
export const REMINDER_OPTIONS = [0, 5, 10, 15, 20, 30] as const;
export type ReminderMinutes = (typeof REMINDER_OPTIONS)[number];

export interface PrayerAlert {
  mode: AlertMode;
  reminderMinutes: ReminderMinutes;
}

export type AlertSettings = Record<FardPrayer, PrayerAlert>;

interface NotificationState {
  alerts: AlertSettings;
  /** Muezzin id from MUEZZINS, or 'system' for the device sound. */
  muezzin: string;
  /** The request on Home to allow notifications was put away. */
  promptDismissed: boolean;
  dismissPrompt: () => void;
  setMode: (p: FardPrayer, mode: AlertMode) => void;
  setReminder: (p: FardPrayer, minutes: ReminderMinutes) => void;
  setMuezzin: (id: string) => void;
}

const DEFAULT_ALERT: PrayerAlert = { mode: 'adhan', reminderMinutes: 0 };

export const useNotificationSettings = create<NotificationState>()(
  persist(
    (set) => ({
      alerts: {
        fajr: { ...DEFAULT_ALERT },
        dhuhr: { ...DEFAULT_ALERT },
        asr: { ...DEFAULT_ALERT },
        maghrib: { ...DEFAULT_ALERT },
        isha: { ...DEFAULT_ALERT },
      },
      muezzin: DEFAULT_MUEZZIN,
      promptDismissed: false,
      dismissPrompt: () => set({ promptDismissed: true }),
      setMode: (p, mode) => set((s) => ({ alerts: { ...s.alerts, [p]: { ...s.alerts[p], mode } } })),
      setReminder: (p, reminderMinutes) =>
        set((s) => ({ alerts: { ...s.alerts, [p]: { ...s.alerts[p], reminderMinutes } } })),
      setMuezzin: (muezzin) => set({ muezzin }),
    }),
    {
      name: 'notification-settings',
      storage: persistStorage,
      version: 2,
      // Version 1 started on the device sound, before recordings existed, and offered the Fajr adhan as a voice.
      migrate: (persisted, version) => {
        const state = persisted as NotificationState;
        return version < 2 && (state.muezzin === 'system' || state.muezzin === 'malmo') ? { ...state, muezzin: DEFAULT_MUEZZIN } : state;
      },
    },
  ),
);
