import { bestStreak, currentStreak, dayKey, lastSevenDays, onTimeRate, type DayLog, type PrayerLogs } from '../stats';

const full: DayLog = { fajr: 'on_time', dhuhr: 'on_time', asr: 'late', maghrib: 'on_time', isha: 'qada' };
const d = (day: number) => new Date(2025, 0, day);

describe('tracker stats', () => {
  it('formats day keys with zero padding', () => {
    expect(dayKey(new Date(2025, 2, 5))).toBe('2025-03-05');
  });

  it('counts a streak ending today when today is complete', () => {
    const logs: PrayerLogs = { [dayKey(d(8))]: full, [dayKey(d(9))]: full, [dayKey(d(10))]: full };
    expect(currentStreak(logs, d(10))).toBe(3);
  });

  it('does not break the streak while today is still in progress', () => {
    const logs: PrayerLogs = { [dayKey(d(8))]: full, [dayKey(d(9))]: full, [dayKey(d(10))]: { fajr: 'on_time' } };
    expect(currentStreak(logs, d(10))).toBe(2);
  });

  it('a gap ends the current streak', () => {
    const logs: PrayerLogs = { [dayKey(d(7))]: full, [dayKey(d(9))]: full };
    expect(currentStreak(logs, d(10))).toBe(1);
  });

  it('finds the best streak across month boundaries', () => {
    const logs: PrayerLogs = {
      [dayKey(new Date(2025, 0, 30))]: full,
      [dayKey(new Date(2025, 0, 31))]: full,
      [dayKey(new Date(2025, 1, 1))]: full,
      [dayKey(new Date(2025, 1, 5))]: full,
    };
    expect(bestStreak(logs)).toBe(3);
    expect(bestStreak({})).toBe(0);
  });

  it('summarises the last seven days and the on-time rate', () => {
    const logs: PrayerLogs = { [dayKey(d(10))]: full, [dayKey(d(4))]: { fajr: 'late' } };
    const week = lastSevenDays(logs, d(10));
    expect(week).toHaveLength(7);
    expect(week[0].key).toBe('2025-01-04');
    expect(week.map((w) => w.count)).toEqual([1, 0, 0, 0, 0, 0, 5]);
    expect(onTimeRate(week)).toBeCloseTo(3 / 6);
    expect(onTimeRate(lastSevenDays({}, d(10)))).toBeNull();
  });
});
