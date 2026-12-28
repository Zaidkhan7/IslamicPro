import { computeDay, FARD_PRAYERS, type FardPrayer, type LatLng, type PrayerSettings } from '@/features/prayer/engine';

import { adhanFor } from './sounds';
import type { AlertMode, AlertSettings } from './store';

/**
 * Pure planning of prayer notifications. iOS keeps at most 64 pending local
 * notifications per app, so we plan the soonest `maxCount` (default 60) and
 * re-plan whenever the app becomes active or settings change.
 */
export interface PlannedNotification {
  id: string;
  prayer: FardPrayer;
  kind: 'adhan' | 'reminder' | 'nudge';
  fireAt: Date;
  /** Minutes before the prayer (reminders only). */
  minutesBefore: number;
  channelId: string;
  /** false = no sound; 'default' = system sound; otherwise a bundled filename. */
  sound: false | 'default' | string;
}

export const CHANNELS = {
  sound: 'prayer_sound',
  vibrate: 'prayer_vibrate',
  silent: 'prayer_silent',
  reminder: 'prayer_reminder',
  adhanPrefix: 'adhan_',
} as const;

export function channelForMode(mode: Exclude<AlertMode, 'off'>, muezzinId: string, prayer: FardPrayer): string {
  if (mode === 'adhan') {
    const recording = adhanFor(muezzinId, prayer);
    return recording ? `${CHANNELS.adhanPrefix}${recording.id}` : CHANNELS.sound;
  }
  return CHANNELS[mode];
}

function soundForMode(mode: Exclude<AlertMode, 'off'>, muezzinId: string, prayer: FardPrayer): PlannedNotification['sound'] {
  if (mode === 'adhan') return adhanFor(muezzinId, prayer)?.file ?? 'default';
  if (mode === 'sound') return 'default';
  return false;
}

interface PlanInput {
  coords: LatLng;
  prayerSettings: PrayerSettings;
  alerts: AlertSettings;
  muezzin: string;
  now: Date;
  /** Gentle evening reminder to log prayers in the tracker. */
  trackerNudge?: boolean;
  maxCount?: number;
  maxDays?: number;
}

const dayKey = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;

export const NUDGE_MINUTES_AFTER_ISHA = 60;

export function planNotifications({ coords, prayerSettings, alerts, muezzin, now, trackerNudge = false, maxCount = 60, maxDays = 10 }: PlanInput) {
  const planned: PlannedNotification[] = [];
  for (let offset = 0; offset < maxDays; offset++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const day = computeDay(coords, date, prayerSettings);
    for (const prayer of FARD_PRAYERS) {
      const alert = alerts[prayer];
      if (alert.mode === 'off') continue;
      const time = day.times.find((t) => t.name === prayer)!.time;
      if (time > now) {
        planned.push({
          id: `prayer:${dayKey(date)}:${prayer}:adhan`,
          prayer,
          kind: 'adhan',
          fireAt: time,
          minutesBefore: 0,
          channelId: channelForMode(alert.mode, muezzin, prayer),
          sound: soundForMode(alert.mode, muezzin, prayer),
        });
      }
      if (alert.reminderMinutes > 0) {
        const fireAt = new Date(time.getTime() - alert.reminderMinutes * 60_000);
        if (fireAt > now) {
          planned.push({
            id: `prayer:${dayKey(date)}:${prayer}:reminder`,
            prayer,
            kind: 'reminder',
            fireAt,
            minutesBefore: alert.reminderMinutes,
            channelId: CHANNELS.reminder,
            sound: 'default',
          });
        }
      }
    }
    if (trackerNudge) {
      const isha = day.times.find((t) => t.name === 'isha')!.time;
      const fireAt = new Date(isha.getTime() + NUDGE_MINUTES_AFTER_ISHA * 60_000);
      if (fireAt > now) {
        planned.push({
          id: `prayer:${dayKey(date)}:tracker:nudge`,
          prayer: 'isha',
          kind: 'nudge',
          fireAt,
          minutesBefore: 0,
          channelId: CHANNELS.reminder,
          sound: false,
        });
      }
    }
  }
  return planned.sort((a, b) => a.fireAt.getTime() - b.fireAt.getTime()).slice(0, maxCount);
}
