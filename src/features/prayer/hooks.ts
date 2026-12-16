import { useMemo } from 'react';

import { useLocationStore } from '@/features/location/store';

import {
  computeDay,
  getActivePrayer,
  getPrayerWindow,
  isValidCoords,
  type ActivePrayer,
  type DaySchedule,
  type PrayerWindow,
} from './engine';
import { usePrayerSettingsValue } from './store';

const dayStamp = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

/** Schedule for a given day at the saved location (null until a location is set). */
export function useDaySchedule(date: Date): DaySchedule | null {
  const location = useLocationStore((s) => s.location);
  const settings = usePrayerSettingsValue();
  const stamp = dayStamp(date);
  return useMemo(() => {
    if (!isValidCoords(location)) return null;
    return computeDay(location, date, settings);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- recompute per calendar day, not per tick
  }, [location, settings, stamp]);
}

/**
 * Current/next prayer for `now`. Recomputed only when the minute changes,
 * the countdown itself is derived from `now` by the caller.
 */
export function usePrayerWindow(now: Date): PrayerWindow | null {
  const location = useLocationStore((s) => s.location);
  const settings = usePrayerSettingsValue();
  const minute = Math.floor(now.getTime() / 60000);
  return useMemo(() => {
    if (!isValidCoords(location)) return null;
    return getPrayerWindow(location, new Date(minute * 60000 + 1), settings);
  }, [location, settings, minute]);
}

/** The obligatory prayer whose time is running now (null between sunrise and Dhuhr). */
export function useActivePrayer(now: Date): ActivePrayer | null {
  const location = useLocationStore((s) => s.location);
  const settings = usePrayerSettingsValue();
  const minute = Math.floor(now.getTime() / 60000);
  return useMemo(
    () => (isValidCoords(location) ? getActivePrayer(location, new Date(minute * 60000 + 1), settings) : null),
    [location, settings, minute],
  );
}
