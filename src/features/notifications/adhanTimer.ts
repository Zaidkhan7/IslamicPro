import { AppState } from 'react-native';

import type { FardPrayer } from '@/features/prayer/engine';
import { useLocationStore } from '@/features/location/store';
import { selectPrayerSettings, usePrayerSettings } from '@/features/prayer/store';

import { playAdhan } from './adhanPlayer';
import { planNotifications } from './planner';
import { adhanFor } from './sounds';
import { useNotificationSettings } from './store';

const MINUTE = 60_000;
let timer: ReturnType<typeof setTimeout> | undefined;
let last: { prayer: FardPrayer; at: number } | null = null;

/**
 * Plays the full adhan for a prayer, if its alert is set to the adhan. The
 * timer, the arriving alert and a tap on it can all ask for the same adhan, so
 * it is played once. Returns whether the adhan covers this alert's sound.
 */
export function ringAdhan(prayer: FardPrayer): boolean {
  const { alerts, muezzin } = useNotificationSettings.getState();
  const recording = adhanFor(muezzin, prayer);
  if (alerts[prayer]?.mode !== 'adhan' || !recording) return false;
  if (last?.prayer === prayer && Date.now() - last.at < 30 * MINUTE) return true;
  last = { prayer, at: Date.now() };
  playAdhan(recording.id);
  return true;
}

/**
 * While the app is open, plays the adhan when the next prayer begins. It does
 * not depend on the notification permission.
 */
export function armAdhanTimer() {
  clearTimeout(timer);
  const location = useLocationStore.getState().location;
  if (!location) return;
  const { alerts, muezzin } = useNotificationSettings.getState();
  const next = planNotifications({
    coords: location,
    prayerSettings: selectPrayerSettings(usePrayerSettings.getState()),
    alerts,
    muezzin,
    now: new Date(),
    maxDays: 2,
  }).find((p) => p.kind === 'adhan' && alerts[p.prayer].mode === 'adhan');
  if (!next) return;
  timer = setTimeout(() => {
    // Timers stop while the phone sleeps, so one that fires late is skipped.
    if (AppState.currentState === 'active' && Date.now() - next.fireAt.getTime() < MINUTE) ringAdhan(next.prayer);
    armAdhanTimer();
  }, Math.max(0, next.fireAt.getTime() - Date.now()) + 50);
}

export function disarmAdhanTimer() {
  clearTimeout(timer);
}
