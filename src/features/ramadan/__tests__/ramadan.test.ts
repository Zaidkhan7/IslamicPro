import { computeDay, DEFAULT_ADJUSTMENTS, type PrayerSettings } from '@/features/prayer/engine';

import { getRamadanInfo, nextFastingMoment, ramadanTimetable, remainingMakeUp } from '../ramadan';

const settings: PrayerSettings = { method: 'UmmAlQura', madhab: 'shafi', highLatitudeRule: 'auto', adjustments: { ...DEFAULT_ADJUSTMENTS } };
const makkah = { latitude: 21.3891, longitude: 39.8579 };

describe('getRamadanInfo', () => {
  it('detects Ramadan 1446 (1 Mar – 29 Mar 2025, Umm al-Qura)', () => {
    const info = getRamadanInfo(new Date(2025, 2, 10));
    expect(info).toMatchObject({ hijriYear: 1446, inRamadan: true, dayOfRamadan: 10, daysUntil: 0, length: 29 });
    expect(info.start.getTime()).toBe(new Date(2025, 2, 1).getTime());
    expect(info.end.getTime()).toBe(new Date(2025, 2, 29).getTime());
  });

  it('counts down to the upcoming Ramadan', () => {
    const info = getRamadanInfo(new Date(2025, 1, 20));
    expect(info).toMatchObject({ hijriYear: 1446, inRamadan: false, dayOfRamadan: null, daysUntil: 9 });
  });

  it('moves to next year after Ramadan has ended', () => {
    const info = getRamadanInfo(new Date(2025, 3, 15)); // Shawwal 1446
    expect(info.hijriYear).toBe(1447);
    expect(info.inRamadan).toBe(false);
    expect(info.daysUntil).toBeGreaterThan(250);
  });

  it('follows the user Hijri adjustment', () => {
    // With +1, the day before Umm al-Qura's 1 Ramadan already counts as 1 Ramadan.
    const info = getRamadanInfo(new Date(2025, 1, 28), 1);
    expect(info).toMatchObject({ inRamadan: true, dayOfRamadan: 1 });
  });
});

describe('ramadanTimetable', () => {
  it('has one row per day with suhoor before iftar', () => {
    const info = getRamadanInfo(new Date(2025, 2, 10));
    const rows = ramadanTimetable(info, makkah, settings);
    expect(rows).toHaveLength(29);
    expect(rows[0].day).toBe(1);
    for (const r of rows) expect(r.iftar.getTime()).toBeGreaterThan(r.suhoorEnds.getTime());
  });
});

describe('remainingMakeUp', () => {
  it('subtracts completed make-up fasts and never goes negative', () => {
    expect(remainingMakeUp({ 1: 'fasted', 2: 'not_fasted', 3: 'not_fasted' }, 1)).toBe(1);
    expect(remainingMakeUp({ 2: 'not_fasted' }, 5)).toBe(0);
  });
});

describe('nextFastingMoment', () => {
  const day = computeDay(makkah, new Date(2025, 2, 10), settings).times;
  const fajr = day.find((x) => x.name === 'fajr')!.time;
  const maghrib = day.find((x) => x.name === 'maghrib')!.time;

  it('is suhoor before Fajr, iftar between Fajr and Maghrib, tomorrow suhoor after Maghrib', () => {
    expect(nextFastingMoment(makkah, new Date(fajr.getTime() - 60_000), settings)).toEqual({ kind: 'suhoor', time: fajr });
    expect(nextFastingMoment(makkah, new Date(fajr.getTime() + 60_000), settings)).toEqual({ kind: 'iftar', time: maghrib });
    const after = nextFastingMoment(makkah, new Date(maghrib.getTime() + 60_000), settings);
    expect(after.kind).toBe('suhoor');
    expect(after.time.getTime()).toBeGreaterThan(maghrib.getTime());
  });
});
