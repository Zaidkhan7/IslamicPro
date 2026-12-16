import { toHijri, type HijriDate } from './hijri';

/**
 * Annual Islamic dates by Hijri date. `observance` marks days whose observance
 * varies between communities, so the UI can label them neutrally.
 */
export interface IslamicEvent {
  id: string;
  month: number;
  day: number;
  name: { en: string; ar: string };
  kind: 'eid' | 'major' | 'observance';
}

export const ISLAMIC_EVENTS: IslamicEvent[] = [
  { id: 'new-year', month: 1, day: 1, name: { en: 'Islamic New Year', ar: 'رأس السنة الهجرية' }, kind: 'major' },
  { id: 'ashura', month: 1, day: 10, name: { en: 'Day of Ashura', ar: 'يوم عاشوراء' }, kind: 'major' },
  { id: 'mawlid', month: 3, day: 12, name: { en: 'Mawlid an-Nabi (observed by many)', ar: 'المولد النبوي (يحتفل به كثيرون)' }, kind: 'observance' },
  { id: 'isra-miraj', month: 7, day: 27, name: { en: "Isra' and Mi'raj (commonly observed)", ar: 'الإسراء والمعراج (حسب المشهور)' }, kind: 'observance' },
  { id: 'mid-shaban', month: 8, day: 15, name: { en: "Mid-Sha'ban (observed by many)", ar: 'ليلة النصف من شعبان' }, kind: 'observance' },
  { id: 'ramadan', month: 9, day: 1, name: { en: 'First day of Ramadan', ar: 'أول أيام رمضان' }, kind: 'major' },
  { id: 'last-ten', month: 9, day: 21, name: { en: 'Last ten nights of Ramadan begin', ar: 'بداية العشر الأواخر' }, kind: 'major' },
  { id: 'eid-fitr', month: 10, day: 1, name: { en: 'Eid al-Fitr', ar: 'عيد الفطر' }, kind: 'eid' },
  { id: 'dhul-hijjah', month: 12, day: 1, name: { en: 'First ten days of Dhu al-Hijjah', ar: 'العشر الأوائل من ذي الحجة' }, kind: 'major' },
  { id: 'arafah', month: 12, day: 9, name: { en: 'Day of Arafah', ar: 'يوم عرفة' }, kind: 'major' },
  { id: 'eid-adha', month: 12, day: 10, name: { en: 'Eid al-Adha', ar: 'عيد الأضحى' }, kind: 'eid' },
];

export function eventsOn(h: HijriDate): IslamicEvent[] {
  return ISLAMIC_EVENTS.filter((e) => e.month === h.month && e.day === h.day);
}

export interface UpcomingEvent {
  event: IslamicEvent;
  date: Date;
  hijri: HijriDate;
  daysAway: number;
}

/** Events in the next `days` days (inclusive of today). */
export function upcomingEvents(from: Date, adjustDays = 0, days = 380): UpcomingEvent[] {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const out: UpcomingEvent[] = [];
  for (let i = 0; i < days; i++) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const hijri = toHijri(date, adjustDays);
    for (const event of eventsOn(hijri)) out.push({ event, date, hijri, daysAway: i });
  }
  return out;
}
