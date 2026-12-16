import { FARD_PRAYERS, type FardPrayer } from '@/features/prayer/engine';

/**
 * Prayer-log statistics (pure). The design is deliberately gentle:
 *  - there is no "missed" state; an unlogged prayer is simply unlogged
 *  - a day still in progress never breaks a streak
 */
export type PrayerStatus = 'on_time' | 'late' | 'qada';
export const PRAYER_STATUSES: PrayerStatus[] = ['on_time', 'late', 'qada'];

export type DayLog = Partial<Record<FardPrayer, PrayerStatus>>;
export type PrayerLogs = Record<string, DayLog>;

export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export function loggedCount(log: DayLog | undefined): number {
  if (!log) return 0;
  return FARD_PRAYERS.filter((p) => log[p] != null).length;
}

export const isComplete = (log: DayLog | undefined) => loggedCount(log) === FARD_PRAYERS.length;

/**
 * Consecutive complete days ending today. If today is not yet complete,
 * counting starts from yesterday, so an unfinished day never resets a streak.
 */
export function currentStreak(logs: PrayerLogs, today: Date): number {
  let day = isComplete(logs[dayKey(today)]) ? today : addDays(today, -1);
  let streak = 0;
  while (isComplete(logs[dayKey(day)])) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}

export function bestStreak(logs: PrayerLogs): number {
  const days = Object.keys(logs)
    .filter((k) => isComplete(logs[k]))
    .sort();
  let best = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const k of days) {
    const [y, m, d] = k.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    run = prev && dayKey(addDays(prev, 1)) === k ? run + 1 : 1;
    best = Math.max(best, run);
    prev = date;
  }
  return best;
}

export interface WeekDay {
  date: Date;
  key: string;
  log: DayLog;
  count: number;
}

/** The 7 days ending on `end` (oldest first). */
export function lastSevenDays(logs: PrayerLogs, end: Date): WeekDay[] {
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(end, i - 6);
    const key = dayKey(date);
    const log = logs[key] ?? {};
    return { date, key, log, count: loggedCount(log) };
  });
}

/** Share of prayers logged as on time among those logged in the window. */
export function onTimeRate(week: WeekDay[]): number | null {
  let logged = 0;
  let onTime = 0;
  for (const d of week) {
    for (const p of FARD_PRAYERS) {
      if (d.log[p]) {
        logged++;
        if (d.log[p] === 'on_time') onTime++;
      }
    }
  }
  return logged === 0 ? null : onTime / logged;
}
