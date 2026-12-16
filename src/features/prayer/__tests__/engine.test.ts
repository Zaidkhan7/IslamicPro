import { computeDay, DEFAULT_ADJUSTMENTS, getActivePrayer, getPrayerWindow, isValidCoords, type PrayerSettings } from '../engine';
import { regionalDefaults } from '../methods';

const MAKKAH = { latitude: 21.3891, longitude: 39.8579 };
const LONDON = { latitude: 51.5074, longitude: -0.1278 };
const STOCKHOLM = { latitude: 59.3293, longitude: 18.0686 };

const base: PrayerSettings = {
  method: 'MuslimWorldLeague',
  madhab: 'shafi',
  highLatitudeRule: 'auto',
  adjustments: { ...DEFAULT_ADJUSTMENTS },
};

const minutes = (a: Date, b: Date) => (b.getTime() - a.getTime()) / 60000;

describe('computeDay', () => {
  it('returns six times in chronological order', () => {
    const day = computeDay(MAKKAH, new Date(2025, 0, 15), base);
    expect(day.times.map((t) => t.name)).toEqual(['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']);
    for (let i = 1; i < day.times.length; i++) {
      expect(day.times[i].time.getTime()).toBeGreaterThan(day.times[i - 1].time.getTime());
    }
    expect(day.lastThird.getTime()).toBeGreaterThan(day.midnight.getTime());
  });

  // Reference values cross-checked against an independent implementation, the Aladhan API
  // (api.aladhan.com/v1/timings), fetched 2026-12-07. Tolerance: 1 minute for rounding.
  const expectNear = (day: ReturnType<typeof computeDay>, name: string, hhmm: string, utcOffsetHours: number) => {
    const t = day.times.find((p) => p.name === name)!.time;
    const [h, m] = hhmm.split(':').map(Number);
    const expectedUtc = (((h - utcOffsetHours) * 60 + m) % 1440 + 1440) % 1440;
    expect(Math.abs(t.getUTCHours() * 60 + t.getUTCMinutes() - expectedUtc)).toBeLessThanOrEqual(1);
  };

  it('matches Aladhan for Makkah, Umm al-Qura, 1 Jan 2025 (UTC+3)', () => {
    const day = computeDay(MAKKAH, new Date(2025, 0, 1), { ...base, method: 'UmmAlQura' });
    expectNear(day, 'fajr', '05:37', 3);
    expectNear(day, 'sunrise', '06:58', 3);
    expectNear(day, 'dhuhr', '12:24', 3);
    expectNear(day, 'asr', '15:29', 3);
    expectNear(day, 'maghrib', '17:50', 3);
    expectNear(day, 'isha', '19:20', 3);
  });

  it('matches Aladhan for London, MWL + Hanafi, 10 Apr 2025 (BST, UTC+1)', () => {
    // Fajr/Isha at 51°N depend on the high-latitude rule, which differs by implementation,
    // so only rule-independent times are compared.
    const day = computeDay(LONDON, new Date(2025, 3, 10), { ...base, madhab: 'hanafi' });
    expectNear(day, 'sunrise', '06:15', 1);
    expectNear(day, 'dhuhr', '13:02', 1);
    expectNear(day, 'asr', '17:41', 1);
    expectNear(day, 'maghrib', '19:49', 1);
  });

  it('Umm al-Qura Isha is 90 minutes after Maghrib', () => {
    const day = computeDay(MAKKAH, new Date(2025, 5, 1), { ...base, method: 'UmmAlQura' });
    const maghrib = day.times.find((t) => t.name === 'maghrib')!.time;
    const isha = day.times.find((t) => t.name === 'isha')!.time;
    expect(minutes(maghrib, isha)).toBe(90);
  });

  it('Hanafi Asr is later than standard Asr', () => {
    const date = new Date(2025, 3, 10);
    const shafi = computeDay(LONDON, date, base).times.find((t) => t.name === 'asr')!.time;
    const hanafi = computeDay(LONDON, date, { ...base, madhab: 'hanafi' }).times.find((t) => t.name === 'asr')!.time;
    expect(minutes(shafi, hanafi)).toBeGreaterThan(20);
  });

  it('applies manual adjustments in minutes', () => {
    const date = new Date(2025, 3, 10);
    const plain = computeDay(LONDON, date, base).times.find((t) => t.name === 'fajr')!.time;
    const adjusted = computeDay(LONDON, date, { ...base, adjustments: { ...DEFAULT_ADJUSTMENTS, fajr: 5 } }).times.find(
      (t) => t.name === 'fajr',
    )!.time;
    expect(minutes(plain, adjusted)).toBe(5);
  });

  it('produces valid times at high latitudes in midsummer', () => {
    const day = computeDay(STOCKHOLM, new Date(2025, 5, 21), base);
    for (const t of day.times) expect(Number.isNaN(t.time.getTime())).toBe(false);
  });

  it('rejects invalid coordinates', () => {
    expect(isValidCoords({ latitude: 91, longitude: 0 })).toBe(false);
    expect(() => computeDay({ latitude: NaN, longitude: 0 }, new Date(), base)).toThrow(RangeError);
  });
});

describe('getPrayerWindow', () => {
  it('skips sunrise and rolls over to tomorrow’s Fajr after Isha', () => {
    const date = new Date(2025, 0, 15);
    const day = computeDay(MAKKAH, date, base);
    const isha = day.times.find((t) => t.name === 'isha')!.time;
    const afterIsha = new Date(isha.getTime() + 60_000);
    const w = getPrayerWindow(MAKKAH, afterIsha, base);
    expect(w.current.name).toBe('isha');
    expect(w.next.name).toBe('fajr');
    expect(w.next.time.getTime()).toBeGreaterThan(isha.getTime());
    expect(w.progress).toBeGreaterThan(0);
    expect(w.progress).toBeLessThan(0.05);

    const sunrise = day.times.find((t) => t.name === 'sunrise')!.time;
    const w2 = getPrayerWindow(MAKKAH, new Date(sunrise.getTime() + 60_000), base);
    expect(w2.current.name).toBe('fajr');
    expect(w2.next.name).toBe('dhuhr');
  });

  it('handles the time just after midnight (current = yesterday’s Isha)', () => {
    const w = getPrayerWindow(MAKKAH, new Date(2025, 0, 15, 0, 30), base);
    expect(w.current.name).toBe('isha');
    expect(w.next.name).toBe('fajr');
  });
});

describe('getActivePrayer', () => {
  const date = new Date(2025, 0, 15);
  const t = (name: string) => computeDay(MAKKAH, date, base).times.find((p) => p.name === name)!.time;
  const plus = (d: Date, min: number) => new Date(d.getTime() + min * 60_000);

  it('Fajr runs until sunrise', () => {
    const a = getActivePrayer(MAKKAH, plus(t('fajr'), 5), base)!;
    expect(a.name).toBe('fajr');
    expect(a.end.getTime()).toBe(t('sunrise').getTime());
  });

  it('there is no obligatory prayer between sunrise and Dhuhr', () => {
    expect(getActivePrayer(MAKKAH, plus(t('sunrise'), 30), base)).toBeNull();
  });

  it('Dhuhr ends at Asr, Asr at Maghrib, Maghrib at Isha', () => {
    expect(getActivePrayer(MAKKAH, plus(t('dhuhr'), 1), base)).toMatchObject({ name: 'dhuhr', end: t('asr') });
    expect(getActivePrayer(MAKKAH, plus(t('asr'), 1), base)).toMatchObject({ name: 'asr', end: t('maghrib') });
    expect(getActivePrayer(MAKKAH, plus(t('maghrib'), 1), base)).toMatchObject({ name: 'maghrib', end: t('isha') });
  });

  it('Isha runs until the next Fajr, including after midnight', () => {
    const tomorrowFajr = computeDay(MAKKAH, new Date(2025, 0, 16), base).times.find((p) => p.name === 'fajr')!.time;
    expect(getActivePrayer(MAKKAH, plus(t('isha'), 10), base)).toMatchObject({ name: 'isha', end: tomorrowFajr });
    const afterMidnight = getActivePrayer(MAKKAH, new Date(2025, 0, 16, 0, 30), base)!;
    expect(afterMidnight.name).toBe('isha');
    expect(afterMidnight.end.getTime()).toBe(tomorrowFajr.getTime());
  });
});

describe('regionalDefaults', () => {
  it('maps countries to customary methods', () => {
    expect(regionalDefaults('SA')).toEqual({ method: 'UmmAlQura', madhab: 'shafi' });
    expect(regionalDefaults('pk')).toEqual({ method: 'Karachi', madhab: 'hanafi' });
    expect(regionalDefaults(null)).toEqual({ method: 'MuslimWorldLeague', madhab: 'shafi' });
  });
});
