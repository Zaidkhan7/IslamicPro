/**
 * Supported calculation methods (all provided by the Adhan library).
 * Labels are proper names of the issuing bodies and are not translated.
 */
export const METHODS = {
  MuslimWorldLeague: { label: 'Muslim World League', short: 'MWL', detail: 'Fajr 18°, Isha 17°' },
  NorthAmerica: { label: 'ISNA (North America)', short: 'ISNA', detail: 'Fajr 15°, Isha 15°' },
  Egyptian: { label: 'Egyptian General Authority of Survey', short: 'Egypt', detail: 'Fajr 19.5°, Isha 17.5°' },
  Karachi: { label: 'University of Islamic Sciences, Karachi', short: 'Karachi', detail: 'Fajr 18°, Isha 18°' },
  UmmAlQura: { label: 'Umm al-Qura, Makkah', short: 'Umm al-Qura', detail: 'Fajr 18.5°, Isha 90 min after Maghrib' },
  Dubai: { label: 'Dubai (UAE)', short: 'Dubai', detail: 'Fajr 18.2°, Isha 18.2°' },
  MoonsightingCommittee: { label: 'Moonsighting Committee Worldwide', short: 'MCW', detail: 'Fajr 18°, Isha 18°, seasonal' },
  Kuwait: { label: 'Kuwait', short: 'Kuwait', detail: 'Fajr 18°, Isha 17.5°' },
  Qatar: { label: 'Qatar', short: 'Qatar', detail: 'Fajr 18°, Isha 90 min after Maghrib' },
  Singapore: { label: 'Singapore / Malaysia / Indonesia', short: 'MUIS', detail: 'Fajr 20°, Isha 18°' },
  Tehran: { label: 'Institute of Geophysics, Tehran', short: 'Tehran', detail: 'Fajr 17.7°, Isha 14°' },
  Turkey: { label: 'Diyanet (Turkey)', short: 'Diyanet', detail: 'Fajr 18°, Isha 17°' },
} as const;

export type MethodId = keyof typeof METHODS;
export const METHOD_IDS = Object.keys(METHODS) as MethodId[];

/**
 * Regional defaults (ISO 3166 country code → method, madhab).
 * Used only until the user picks a method themselves.
 */
const REGIONAL: Record<string, { method: MethodId; madhab?: 'hanafi' | 'shafi' }> = {
  SA: { method: 'UmmAlQura' },
  YE: { method: 'UmmAlQura' },
  US: { method: 'NorthAmerica' },
  CA: { method: 'NorthAmerica' },
  MX: { method: 'NorthAmerica' },
  GB: { method: 'MoonsightingCommittee' },
  IE: { method: 'MoonsightingCommittee' },
  PK: { method: 'Karachi', madhab: 'hanafi' },
  IN: { method: 'Karachi', madhab: 'hanafi' },
  BD: { method: 'Karachi', madhab: 'hanafi' },
  AF: { method: 'Karachi', madhab: 'hanafi' },
  EG: { method: 'Egyptian' },
  SD: { method: 'Egyptian' },
  LY: { method: 'Egyptian' },
  DZ: { method: 'Egyptian' },
  MA: { method: 'Egyptian' },
  SY: { method: 'Egyptian' },
  LB: { method: 'Egyptian' },
  IQ: { method: 'Egyptian' },
  JO: { method: 'Egyptian' },
  PS: { method: 'Egyptian' },
  AE: { method: 'Dubai' },
  OM: { method: 'Dubai' },
  BH: { method: 'Dubai' },
  KW: { method: 'Kuwait' },
  QA: { method: 'Qatar' },
  SG: { method: 'Singapore' },
  MY: { method: 'Singapore' },
  ID: { method: 'Singapore' },
  BN: { method: 'Singapore' },
  IR: { method: 'Tehran' },
  TR: { method: 'Turkey', madhab: 'hanafi' },
};

export function regionalDefaults(countryCode?: string | null) {
  const entry = countryCode ? REGIONAL[countryCode.toUpperCase()] : undefined;
  return { method: entry?.method ?? 'MuslimWorldLeague', madhab: entry?.madhab ?? 'shafi' } as const;
}
