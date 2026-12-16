import {
  CalculationMethod,
  CalculationParameters,
  Coordinates,
  HighLatitudeRule,
  Madhab,
  PrayerTimes,
  SunnahTimes,
} from 'adhan';

import type { MethodId } from './methods';

/**
 * Pure prayer-time engine (no React, no I/O) so it can be unit tested and
 * reused by notifications, widgets and watch companions.
 */
export const PRAYERS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
export type PrayerName = (typeof PRAYERS)[number];
/** The five obligatory prayers (sunrise is a time marker, not a prayer). */
export const FARD_PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
export type FardPrayer = (typeof FARD_PRAYERS)[number];

export type HighLatitudeSetting = 'auto' | 'middleofthenight' | 'seventhofthenight' | 'twilightangle';

export interface PrayerSettings {
  method: MethodId;
  madhab: 'shafi' | 'hanafi';
  highLatitudeRule: HighLatitudeSetting;
  /** Minutes added to each computed time. */
  adjustments: Record<PrayerName, number>;
}

export interface LatLng {
  latitude: number;
  longitude: number;
}

export interface PrayerTime {
  name: PrayerName;
  time: Date;
}

export interface DaySchedule {
  date: Date;
  times: PrayerTime[];
  midnight: Date;
  lastThird: Date;
}

export const DEFAULT_ADJUSTMENTS: Record<PrayerName, number> = {
  fajr: 0,
  sunrise: 0,
  dhuhr: 0,
  asr: 0,
  maghrib: 0,
  isha: 0,
};

export function isValidCoords(c: LatLng | null | undefined): c is LatLng {
  return (
    !!c &&
    Number.isFinite(c.latitude) &&
    Number.isFinite(c.longitude) &&
    Math.abs(c.latitude) <= 90 &&
    Math.abs(c.longitude) <= 180
  );
}

export function buildParams(settings: PrayerSettings, coords: LatLng): CalculationParameters {
  const params = CalculationMethod[settings.method]();
  params.madhab = settings.madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  params.highLatitudeRule =
    settings.highLatitudeRule === 'auto'
      ? HighLatitudeRule.recommended(new Coordinates(coords.latitude, coords.longitude))
      : settings.highLatitudeRule;
  params.adjustments = { ...DEFAULT_ADJUSTMENTS, ...settings.adjustments };
  return params;
}

function computeRaw(coords: LatLng, date: Date, settings: PrayerSettings): PrayerTimes {
  if (!isValidCoords(coords)) throw new RangeError('Invalid coordinates');
  // Adhan reads the calendar day from the Date's local year/month/day.
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  return new PrayerTimes(new Coordinates(coords.latitude, coords.longitude), day, buildParams(settings, coords));
}

export function computeDay(coords: LatLng, date: Date, settings: PrayerSettings): DaySchedule {
  const pt = computeRaw(coords, date, settings);
  const sunnah = new SunnahTimes(pt);
  return {
    date: new Date(date.getFullYear(), date.getMonth(), date.getDate()),
    times: PRAYERS.map((name) => ({ name, time: pt[name] })),
    midnight: sunnah.middleOfTheNight,
    lastThird: sunnah.lastThirdOfTheNight,
  };
}

export interface PrayerWindow {
  /** The prayer whose time has most recently begun (may be yesterday's Isha). */
  current: PrayerTime;
  /** The next obligatory prayer (may be tomorrow's Fajr). */
  next: PrayerTime;
  /** 0…1 progress from current to next. */
  progress: number;
}

/** Current and next obligatory prayer relative to `now`. Sunrise is skipped. */
export function getPrayerWindow(coords: LatLng, now: Date, settings: PrayerSettings): PrayerWindow {
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const fard = (d: Date) =>
    computeDay(coords, d, settings).times.filter((p) => p.name !== 'sunrise');
  const timeline = [...fard(yesterday), ...fard(now), ...fard(tomorrow)];

  const nextIndex = timeline.findIndex((p) => p.time.getTime() > now.getTime());
  const next = timeline[nextIndex];
  const current = timeline[nextIndex - 1];
  const span = next.time.getTime() - current.time.getTime();
  const progress = span > 0 ? (now.getTime() - current.time.getTime()) / span : 0;
  return { current, next, progress: Math.min(1, Math.max(0, progress)) };
}

export interface ActivePrayer {
  name: FardPrayer;
  start: Date;
  /** When this prayer's time ends: the next prayer's start (Fajr ends at sunrise). */
  end: Date;
}

/**
 * The obligatory prayer whose time is currently running, or null between
 * sunrise and Dhuhr. Windows: Fajr→Sunrise, Dhuhr→Asr, Asr→Maghrib,
 * Maghrib→Isha, Isha→next Fajr. (Many scholars prefer praying Isha before
 * Islamic midnight; the hard end used here is Fajr.)
 */
export function getActivePrayer(coords: LatLng, now: Date, settings: PrayerSettings): ActivePrayer | null {
  const at = (offset: number) =>
    computeDay(coords, new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset), settings).times;
  const time = (times: PrayerTime[], name: PrayerName) => times.find((p) => p.name === name)!.time;

  const windows: ActivePrayer[] = [];
  const days = [at(-1), at(0), at(1)];
  for (let i = 0; i < 2; i++) {
    const t = days[i];
    windows.push(
      { name: 'fajr', start: time(t, 'fajr'), end: time(t, 'sunrise') },
      { name: 'dhuhr', start: time(t, 'dhuhr'), end: time(t, 'asr') },
      { name: 'asr', start: time(t, 'asr'), end: time(t, 'maghrib') },
      { name: 'maghrib', start: time(t, 'maghrib'), end: time(t, 'isha') },
      { name: 'isha', start: time(t, 'isha'), end: time(days[i + 1], 'fajr') },
    );
  }
  const ms = now.getTime();
  return windows.find((w) => w.start.getTime() <= ms && ms < w.end.getTime()) ?? null;
}
