/**
 * Hijri (Islamic) calendar conversion.
 *
 * Primary: the Umm al-Qura calendar via the platform's ICU (`Intl` with
 * `islamic-umalqura`). Fallback: the arithmetical "tabular" Islamic calendar,
 * used if the JS engine lacks ICU calendar support. Both can be shifted by a
 * user adjustment (−2…+2 days) to match local moon sighting announcements.
 */
export interface HijriDate {
  year: number;
  /** 1-12 */
  month: number;
  day: number;
}

export const HIJRI_MONTHS_EN = [
  'Muharram',
  'Safar',
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  'Jumada al-Ula',
  'Jumada al-Akhirah',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhu al-Qi'dah",
  'Dhu al-Hijjah',
] as const;

export const HIJRI_MONTHS_AR = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
] as const;

// ---------- Tabular (arithmetical) calendar ----------

/** Julian Day Number for a proleptic Gregorian calendar date. */
export function gregorianToJdn(y: number, m: number, d: number): number {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}

export function jdnToGregorian(jdn: number): { year: number; month: number; day: number } {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return {
    day: e - Math.floor((153 * m + 2) / 5) + 1,
    month: m + 3 - 12 * Math.floor(m / 10),
    year: 100 * b + d - 4800 + Math.floor(m / 10),
  };
}

/** Tabular Islamic calendar (civil epoch, 16 July 622 CE). */
export function jdnToTabularHijri(jdn: number): HijriDate {
  const l0 = jdn - 1948440 + 10632;
  const n = Math.floor((l0 - 1) / 10631);
  let l = l0 - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) + Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  const month = Math.floor((24 * l) / 709);
  const day = l - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { year, month, day };
}

export function tabularHijriToJdn(h: HijriDate): number {
  return (
    h.day +
    Math.ceil(29.5 * (h.month - 1)) +
    (h.year - 1) * 354 +
    Math.floor((3 + 11 * h.year) / 30) +
    1948440 -
    1
  );
}

// ---------- Umm al-Qura via Intl ----------

let formatter: Intl.DateTimeFormat | null | undefined;

function umalquraFormatter(): Intl.DateTimeFormat | null {
  if (formatter !== undefined) return formatter;
  try {
    const f = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura-nu-latn', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
    const ok = f.resolvedOptions().calendar === 'islamic-umalqura' && parseParts(f, Date.UTC(2024, 2, 11)) !== null;
    formatter = ok ? f : null;
  } catch {
    formatter = null;
  }
  return formatter;
}

function parseParts(f: Intl.DateTimeFormat, utcMs: number): HijriDate | null {
  const parts = f.formatToParts(new Date(utcMs));
  const get = (type: string) => Number.parseInt(parts.find((p) => p.type === type)?.value ?? '', 10);
  const date = { year: get('year'), month: get('month'), day: get('day') };
  return Number.isFinite(date.year) && date.month >= 1 && date.month <= 12 && date.day >= 1 && date.day <= 30 ? date : null;
}

export function usesUmmAlQura(): boolean {
  return umalquraFormatter() !== null;
}

/**
 * Hijri date for the *local calendar day* of `date`, shifted by `adjustDays`.
 * (Islamic days begin at Maghrib; like most calendars, we switch at midnight.)
 */
export function toHijri(date: Date, adjustDays = 0): HijriDate {
  const utcNoon = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate() + adjustDays, 12);
  const f = umalquraFormatter();
  if (f) {
    const result = parseParts(f, utcNoon);
    if (result) return result;
  }
  const d = new Date(utcNoon);
  return jdnToTabularHijri(gregorianToJdn(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()));
}

const sameHijri = (a: HijriDate, b: HijriDate) => a.year === b.year && a.month === b.month && a.day === b.day;

/**
 * Gregorian date (local midnight) for a Hijri date, or null if it doesn't exist
 * (e.g. the 30th of a 29-day month). Estimates with the tabular calendar, then
 * searches nearby days so the result agrees exactly with `toHijri`.
 */
export function fromHijri(h: HijriDate, adjustDays = 0): Date | null {
  if (h.month < 1 || h.month > 12 || h.day < 1 || h.day > 30 || h.year < 1) return null;
  const g = jdnToGregorian(tabularHijriToJdn(h));
  const guess = new Date(g.year, g.month - 1, g.day);
  for (const offset of [0, -1, 1, -2, 2, -3, 3, -4, 4]) {
    const candidate = new Date(guess.getFullYear(), guess.getMonth(), guess.getDate() + offset);
    if (sameHijri(toHijri(candidate, adjustDays), h)) return candidate;
  }
  return null;
}

export function hijriMonthName(month: number, lang: string): string {
  const list = lang === 'ar' ? HIJRI_MONTHS_AR : HIJRI_MONTHS_EN;
  return list[month - 1] ?? '';
}

export function formatHijri(h: HijriDate, lang: string): string {
  return lang === 'ar'
    ? `${h.day} ${hijriMonthName(h.month, lang)} ${h.year} هـ`
    : `${h.day} ${hijriMonthName(h.month, lang)} ${h.year} AH`;
}
