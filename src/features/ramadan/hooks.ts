import { useMemo } from 'react';

import { useLocationStore } from '@/features/location/store';
import { isValidCoords } from '@/features/prayer/engine';
import { usePrayerSettingsValue } from '@/features/prayer/store';
import { useSettings } from '@/features/settings/store';

import { getRamadanInfo, nextFastingMoment, type FastingMoment, type RamadanInfo } from './ramadan';

export function useRamadanInfo(now: Date): RamadanInfo {
  const adjust = useSettings((s) => s.hijriAdjustment);
  const stamp = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- per calendar day
  return useMemo(() => getRamadanInfo(now, adjust), [stamp, adjust]);
}

/** The next suhoor-end (Fajr) or iftar (Maghrib) after `now`. */
export function useNextFastingMoment(now: Date): FastingMoment | null {
  const location = useLocationStore((s) => s.location);
  const settings = usePrayerSettingsValue();
  const minute = Math.floor(now.getTime() / 60000);
  return useMemo(
    () => (isValidCoords(location) ? nextFastingMoment(location, new Date(minute * 60000 + 1), settings) : null),
    [location, settings, minute],
  );
}
