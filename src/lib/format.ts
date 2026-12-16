import { getCalendars, getLocales } from 'expo-localization';

/**
 * Locale used for dates/times: the device locale when it matches the UI
 * language (keeps regional conventions), otherwise the UI language.
 */
export function formattingLocale(uiLang: string): string {
  const device = getLocales()[0];
  if (device?.languageCode === uiLang && device.languageTag) {
    return uiLang === 'ar' ? `${device.languageTag}-u-nu-latn` : device.languageTag;
  }
  return uiLang === 'ar' ? 'ar-u-nu-latn' : uiLang;
}

function hour12(): boolean | undefined {
  const uses24 = getCalendars()[0]?.uses24hourClock;
  return uses24 == null ? undefined : !uses24;
}

const cache = new Map<string, Intl.DateTimeFormat>();
function fmt(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = locale + JSON.stringify(options);
  let f = cache.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(locale, options);
    cache.set(key, f);
  }
  return f;
}

export function formatTime(date: Date, locale: string): string {
  return fmt(locale, { hour: 'numeric', minute: '2-digit', hour12: hour12() }).format(date);
}

export function formatDateLong(date: Date, locale: string): string {
  return fmt(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

export function formatDateShort(date: Date, locale: string): string {
  return fmt(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

export function formatWeekday(date: Date, locale: string): string {
  return fmt(locale, { weekday: 'short' }).format(date);
}

export function formatMonthYear(date: Date, locale: string): string {
  return fmt(locale, { month: 'long', year: 'numeric' }).format(date);
}

/** "1:05:09" or "5:09" — always Latin digits for a stable layout. */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

/** Spoken form for screen readers, e.g. "1 hour 5 minutes". */
export function countdownA11y(ms: number): string {
  const totalMin = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return [h ? `${h} hour${h === 1 ? '' : 's'}` : '', `${m} minute${m === 1 ? '' : 's'}`].filter(Boolean).join(' ');
}

export const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
