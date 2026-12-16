import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { FardPrayer } from '@/features/prayer/engine';
import { persistStorage } from '@/lib/storage';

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
      muezzin: 'system',
      setMode: (p, mode) => set((s) => ({ alerts: { ...s.alerts, [p]: { ...s.alerts[p], mode } } })),
      setReminder: (p, reminderMinutes) =>
        set((s) => ({ alerts: { ...s.alerts, [p]: { ...s.alerts[p], reminderMinutes } } })),
      setMuezzin: (muezzin) => set({ muezzin }),
    }),
    { name: 'notification-settings', storage: persistStorage, version: 1 },
  ),
);
