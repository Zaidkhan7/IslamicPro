import { upcomingEvents } from '../events';
import {
  fromHijri,
  gregorianToJdn,
  jdnToGregorian,
  jdnToTabularHijri,
  tabularHijriToJdn,
  toHijri,
  usesUmmAlQura,
} from '../hijri';

describe('tabular Hijri calendar', () => {
  // Node ships full ICU, whose `islamic-civil` calendar is the same arithmetical
  // calendar; we compare day-by-day over ~110 years.
  const civil = new Intl.DateTimeFormat('en-US-u-ca-islamic-civil-nu-latn', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

  it('matches ICU islamic-civil for every day 1950–2060', () => {
    const start = gregorianToJdn(1950, 1, 1);
    const end = gregorianToJdn(2060, 12, 31);
    for (let jdn = start; jdn <= end; jdn += 1) {
      const g = jdnToGregorian(jdn);
      const parts = civil.formatToParts(new Date(Date.UTC(g.year, g.month - 1, g.day, 12)));
      const get = (t: string) => Number.parseInt(parts.find((p) => p.type === t)!.value, 10);
      const expected = { year: get('year'), month: get('month'), day: get('day') };
      expect(jdnToTabularHijri(jdn)).toEqual(expected);
    }
  });

  it('round-trips Hijri → JDN → Hijri', () => {
    for (let y = 1400; y <= 1500; y++) {
      for (let m = 1; m <= 12; m++) {
        for (const d of [1, 15, 29]) {
          expect(jdnToTabularHijri(tabularHijriToJdn({ year: y, month: m, day: d }))).toEqual({ year: y, month: m, day: d });
        }
      }
    }
  });

  it('round-trips Gregorian ↔ JDN', () => {
    expect(gregorianToJdn(2000, 1, 1)).toBe(2451545);
    expect(jdnToGregorian(2451545)).toEqual({ year: 2000, month: 1, day: 1 });
  });
});

describe('Umm al-Qura conversion', () => {
  it('is available under Node ICU', () => {
    expect(usesUmmAlQura()).toBe(true);
  });

  it.each([
    // Officially announced Umm al-Qura dates.
    [new Date(2024, 2, 11), { year: 1445, month: 9, day: 1 }], // 1 Ramadan 1445
    [new Date(2024, 5, 16), { year: 1445, month: 12, day: 10 }], // Eid al-Adha 1445
    [new Date(2025, 2, 1), { year: 1446, month: 9, day: 1 }], // 1 Ramadan 1446
    [new Date(2025, 2, 30), { year: 1446, month: 10, day: 1 }], // Eid al-Fitr 1446
  ])('converts %s', (date, expected) => {
    expect(toHijri(date)).toEqual(expected);
  });

  it('applies the user adjustment', () => {
    // Sha'ban 1445 had 29 days in Umm al-Qura (1 Sha'ban = 11 Feb 2024).
    expect(toHijri(new Date(2024, 2, 11), -1)).toEqual({ year: 1445, month: 8, day: 29 });
    expect(toHijri(new Date(2024, 2, 11), 1)).toEqual({ year: 1445, month: 9, day: 2 });
  });

  it('fromHijri is the inverse of toHijri', () => {
    const start = new Date(2020, 0, 1);
    for (let i = 0; i < 3000; i += 7) {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      for (const adj of [-1, 0, 2]) {
        expect(fromHijri(toHijri(date, adj), adj)?.getTime()).toBe(date.getTime());
      }
    }
  });

  it('rejects impossible dates', () => {
    expect(fromHijri({ year: 1445, month: 13, day: 1 })).toBeNull();
    expect(fromHijri({ year: 1445, month: 1, day: 31 })).toBeNull();
  });
});

describe('upcoming events', () => {
  it('finds Eid al-Fitr 1446 from early March 2025', () => {
    const events = upcomingEvents(new Date(2025, 2, 2), 0, 60);
    const eid = events.find((e) => e.event.id === 'eid-fitr');
    expect(eid?.date.getTime()).toBe(new Date(2025, 2, 30).getTime());
    expect(eid?.daysAway).toBe(28);
  });
});
