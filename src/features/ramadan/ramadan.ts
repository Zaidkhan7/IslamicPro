import { fromHijri, toHijri } from '@/features/calendar/hijri';
import { computeDay, type LatLng, type PrayerSettings } from '@/features/prayer/engine';

/**
 * Ramadan helpers (pure). Dates follow the same Hijri engine and user
 * adjustment as the rest of the app, so they match the calendar screen.
 * Suhoor ends at Fajr; iftar is at Maghrib (local announcements may differ by a
 * few minutes, which the user can tune with prayer-time adjustments).
 */
export interface RamadanInfo {
  hijriYear: number;
  /** First day of Ramadan (local midnight). */
  start: Date;
  /** Last day of Ramadan (the day before Eid al-Fitr). */
  end: Date;
  length: number;
  inRamadan: boolean;
  /** 1-based day of Ramadan when inRamadan. */
  dayOfRamadan: number | null;
  /** Whole days until the first day, when not yet in Ramadan. */
  daysUntil: number;
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysBetween = (a: Date, b: Date) => Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / 86_400_000);

function bounds(hijriYear: number, adjust: number) {
  const start = fromHijri({ year: hijriYear, month: 9, day: 1 }, adjust);
  const eid = fromHijri({ year: hijriYear, month: 10, day: 1 }, adjust);
  if (!start || !eid) throw new RangeError(`Cannot resolve Ramadan ${hijriYear}`);
  const end = new Date(eid.getFullYear(), eid.getMonth(), eid.getDate() - 1);
  return { start, end, length: daysBetween(start, eid) };
}

/** The current Ramadan, or the next one if we are past/before it. */
export function getRamadanInfo(today: Date, adjust = 0): RamadanInfo {
  const h = toHijri(today, adjust);
  const year = h.month <= 9 ? h.year : h.year + 1;
  const { start, end, length } = bounds(year, adjust);
  const inRamadan = h.month === 9;
  return {
    hijriYear: year,
    start,
    end,
    length,
    inRamadan,
    dayOfRamadan: inRamadan ? h.day : null,
    daysUntil: inRamadan ? 0 : daysBetween(today, start),
  };
}

export interface FastingDay {
  day: number;
  date: Date;
  suhoorEnds: Date;
  iftar: Date;
}

export function ramadanTimetable(info: RamadanInfo, coords: LatLng, settings: PrayerSettings): FastingDay[] {
  return Array.from({ length: info.length }, (_, i) => {
    const date = new Date(info.start.getFullYear(), info.start.getMonth(), info.start.getDate() + i);
    const times = computeDay(coords, date, settings).times;
    return {
      day: i + 1,
      date,
      suhoorEnds: times.find((t) => t.name === 'fajr')!.time,
      iftar: times.find((t) => t.name === 'maghrib')!.time,
    };
  });
}

export type FastStatus = 'fasted' | 'not_fasted';

/** Days logged as not fasted minus make-up fasts completed (never negative). */
export function remainingMakeUp(days: Record<number, FastStatus>, madeUp: number): number {
  const owed = Object.values(days).filter((s) => s === 'not_fasted').length;
  return Math.max(0, owed - madeUp);
}

export interface FastingMoment {
  kind: 'suhoor' | 'iftar';
  time: Date;
}

/** The next suhoor-end (Fajr) or iftar (Maghrib) strictly after `at`. */
export function nextFastingMoment(coords: LatLng, at: Date, settings: PrayerSettings): FastingMoment {
  for (const offset of [0, 1]) {
    const day = new Date(at.getFullYear(), at.getMonth(), at.getDate() + offset);
    const times = computeDay(coords, day, settings).times;
    const fajr = times.find((t) => t.name === 'fajr')!.time;
    const maghrib = times.find((t) => t.name === 'maghrib')!.time;
    if (fajr > at) return { kind: 'suhoor', time: fajr };
    if (maghrib > at) return { kind: 'iftar', time: maghrib };
  }
  throw new RangeError('No fasting moment within two days');
}
