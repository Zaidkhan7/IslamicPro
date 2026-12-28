import { DEFAULT_ADJUSTMENTS, type PrayerSettings } from '@/features/prayer/engine';

import { CHANNELS, planNotifications } from '../planner';
import type { AlertSettings } from '../store';

const coords = { latitude: 21.3891, longitude: 39.8579 };
const prayerSettings: PrayerSettings = {
  method: 'UmmAlQura',
  madhab: 'shafi',
  highLatitudeRule: 'auto',
  adjustments: { ...DEFAULT_ADJUSTMENTS },
};
const allOn = (mode: AlertSettings['fajr']['mode'], reminderMinutes: AlertSettings['fajr']['reminderMinutes'] = 0): AlertSettings => ({
  fajr: { mode, reminderMinutes },
  dhuhr: { mode, reminderMinutes },
  asr: { mode, reminderMinutes },
  maghrib: { mode, reminderMinutes },
  isha: { mode, reminderMinutes },
});

describe('planNotifications', () => {
  const now = new Date(2025, 0, 15, 0, 0);

  it('plans five alerts per day, in time order, all in the future', () => {
    const plan = planNotifications({ coords, prayerSettings, alerts: allOn('sound'), muezzin: 'system', now, maxDays: 3 });
    expect(plan).toHaveLength(15);
    for (let i = 1; i < plan.length; i++) expect(plan[i].fireAt.getTime()).toBeGreaterThanOrEqual(plan[i - 1].fireAt.getTime());
    expect(plan.every((p) => p.fireAt > now)).toBe(true);
    expect(new Set(plan.map((p) => p.id)).size).toBe(plan.length);
  });

  it('respects the 60-notification cap (iOS limit is 64)', () => {
    const plan = planNotifications({ coords, prayerSettings, alerts: allOn('sound', 15), muezzin: 'system', now });
    expect(plan).toHaveLength(60);
  });

  it('skips prayers that are off and places reminders before the adhan', () => {
    const alerts = { ...allOn('off'), maghrib: { mode: 'vibrate' as const, reminderMinutes: 10 as const } };
    const plan = planNotifications({ coords, prayerSettings, alerts, muezzin: 'system', now, maxDays: 1 });
    expect(plan.map((p) => p.kind)).toEqual(['reminder', 'adhan']);
    expect(plan[1].fireAt.getTime() - plan[0].fireAt.getTime()).toBe(10 * 60_000);
    expect(plan[1].channelId).toBe(CHANNELS.vibrate);
    expect(plan[1].sound).toBe(false);
  });

  it('uses the chosen adhan recording, and the default sound for an unknown one', () => {
    const plan = planNotifications({ coords, prayerSettings, alerts: allOn('adhan'), muezzin: 'makkah', now, maxDays: 1 });
    expect(plan[1].channelId).toBe(`${CHANNELS.adhanPrefix}makkah`);
    expect(plan[1].sound).toBe('adhan_makkah.wav');
    const unknown = planNotifications({ coords, prayerSettings, alerts: allOn('adhan'), muezzin: 'nowhere', now, maxDays: 1 });
    expect(unknown[0].channelId).toBe(CHANNELS.sound);
    expect(unknown[0].sound).toBe('default');
  });

  it('uses the Fajr adhan at Fajr, and only there', () => {
    for (const muezzin of ['makkah', 'istanbul', 'malmo']) {
      const plan = planNotifications({ coords, prayerSettings, alerts: allOn('adhan'), muezzin, now, maxDays: 1 });
      expect(plan.map((p) => p.sound === 'adhan_malmo.wav')).toEqual([true, false, false, false, false]);
    }
  });

  it('adds a silent tracker nudge an hour after Isha only when enabled', () => {
    const off = planNotifications({ coords, prayerSettings, alerts: allOn('off'), muezzin: 'system', now, maxDays: 2 });
    expect(off).toHaveLength(0);
    const on = planNotifications({ coords, prayerSettings, alerts: allOn('off'), muezzin: 'system', now, maxDays: 2, trackerNudge: true });
    expect(on).toHaveLength(2);
    expect(on[0]).toMatchObject({ kind: 'nudge', sound: false, channelId: CHANNELS.reminder });
    const withIsha = planNotifications({ coords, prayerSettings, alerts: allOn('sound'), muezzin: 'system', now, maxDays: 1, trackerNudge: true });
    const isha = withIsha.find((p) => p.prayer === 'isha' && p.kind === 'adhan')!;
    const nudge = withIsha.find((p) => p.kind === 'nudge')!;
    expect(nudge.fireAt.getTime() - isha.fireAt.getTime()).toBe(60 * 60_000);
  });

  it('excludes prayers that already passed today', () => {
    const afternoon = new Date(2025, 0, 15, 16, 0); // after Asr in Makkah (local clock of the test machine aside)
    const plan = planNotifications({ coords, prayerSettings, alerts: allOn('sound'), muezzin: 'system', now: afternoon, maxDays: 1 });
    expect(plan.every((p) => p.fireAt > afternoon)).toBe(true);
  });
});
