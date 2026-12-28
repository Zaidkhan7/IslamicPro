import type { AudioSource } from 'expo-audio';

import type { FardPrayer } from '@/features/prayer/engine';

/**
 * Adhan recordings: a full one played in the app, and its first 30 seconds as
 * the notification sound (iOS plays at most 30 s).
 *
 * All come from Wikimedia Commons under free licences that allow reuse with
 * credit; each entry keeps its credit, licence and source page, shown in the
 * app. Built from the originals by trimming to the adhan, fading in and out and
 * evening out the loudness (see docs/SETUP.md → "Adhan sounds").
 *
 * To add a muezzin:
 *  1. Obtain a recording you are licensed to redistribute.
 *  2. Put the full recording in assets/adhan/<id>.mp3 and a ≤ 30 s .wav in
 *     assets/sounds/adhan_<id>.wav (lowercase letters, digits and underscores).
 *  3. Add its id to ADHAN_IDS in app.config.ts.
 *  4. Register it below.
 *
 * Android notification channels lock their sound at creation, so each muezzin
 * gets its own channel (`adhan_<id>`).
 */
export interface Muezzin {
  id: string;
  name: string;
  arabic: string;
  /** Base filename of the bundled notification sound, e.g. 'adhan_makkah.wav'. */
  file: string;
  /** The full recording, for playing in the app. */
  audio: AudioSource;
  /** Whether this recording is the Fajr adhan, with "prayer is better than sleep". */
  fajr?: boolean;
  credit: string;
  licence: string;
  source: string;
}

export const MUEZZINS: Muezzin[] = [
  {
    id: 'makkah',
    name: 'Masjid al-Haram, Makkah',
    arabic: 'المسجد الحرام، مكة المكرمة',
    file: 'adhan_makkah.wav',
    audio: require('../../../assets/adhan/makkah.mp3'),
    credit: 'Seyfula Islam (2013)',
    licence: 'CC BY 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:Adhan,_Great_Mosque_of_Mecca_-_Jan_21,_2013.webm',
  },
  {
    id: 'makkah_maghrib',
    name: 'Masjid al-Haram, Makkah (Maghrib)',
    arabic: 'المسجد الحرام، مكة المكرمة (المغرب)',
    file: 'adhan_makkah_maghrib.wav',
    audio: require('../../../assets/adhan/makkah_maghrib.mp3'),
    credit: '3omar Faruq (2012)',
    licence: 'CC BY 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:Maghrib_Adhan_at_the_Masjid_al_Haram,_Mecca_-_25_Feb,_2012.webm',
  },
  {
    id: 'malmo',
    name: 'Malmö Mosque (Fajr)',
    arabic: 'مسجد مالمو (الفجر)',
    file: 'adhan_malmo.wav',
    audio: require('../../../assets/adhan/malmo.mp3'),
    fajr: true,
    credit: 'Islamic Center Malmö (2012)',
    licence: 'CC BY 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:Eid_al-Fitr_Fajr_azan_at_Malm%C3%B6_Mosque_-_19_August_2012.webm',
  },
  {
    id: 'casablanca',
    name: 'Hassan II Mosque, Casablanca',
    arabic: 'مسجد الحسن الثاني، الدار البيضاء',
    file: 'adhan_casablanca.wav',
    audio: require('../../../assets/adhan/casablanca.mp3'),
    credit: 'Fraguando',
    licence: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Llamada_a_oraci%C3%B3n_Mezquita_Hassan_II.wav',
  },
  {
    id: 'aleppo',
    name: 'Sabah Fakhri, Aleppo',
    arabic: 'صباح فخري، حلب',
    file: 'adhan_aleppo.wav',
    audio: require('../../../assets/adhan/aleppo.mp3'),
    credit: 'Sabah Fakhri',
    licence: 'Public domain',
    source: 'https://commons.wikimedia.org/wiki/File:Call_to_prayer_by_Sabah_Fakhry.mp3',
  },
  {
    id: 'azeez',
    name: 'Aaqib Azeez',
    arabic: 'عاقب عزيز',
    file: 'adhan_azeez.wav',
    audio: require('../../../assets/adhan/azeez.mp3'),
    credit: 'Atcovi',
    licence: 'CC0',
    source: 'https://commons.wikimedia.org/wiki/File:The_Adhan_-_Muslim_Call_to_Prayer_-_Aaqib_Azeez.mp3',
  },
  {
    id: 'istanbul',
    name: 'Istanbul (mosques across the city)',
    arabic: 'إسطنبول (مساجد المدينة)',
    file: 'adhan_istanbul.wav',
    audio: require('../../../assets/adhan/istanbul.mp3'),
    credit: 'Viceskeeni2',
    licence: 'CC0',
    source: 'https://commons.wikimedia.org/wiki/File:Adhan_in_Istanbul.webm',
  },
];

export const DEFAULT_MUEZZIN = 'makkah';

/** Voices to choose from; the Fajr adhan is not one, as it is used at Fajr only. */
export const VOICES = MUEZZINS.filter((m) => !m.fajr);
export const FAJR_ADHAN = MUEZZINS.find((m) => m.fajr);

/**
 * The recording for a prayer. Only the Fajr adhan has "prayer is better than
 * sleep", so Fajr has its own recording and the other prayers never use it.
 * Undefined for the device sound.
 */
export function adhanFor(muezzinId: string, prayer: FardPrayer): Muezzin | undefined {
  const chosen = findMuezzin(muezzinId);
  if (!chosen) return undefined;
  if (prayer === 'fajr') return FAJR_ADHAN ?? chosen;
  return chosen.fajr ? findMuezzin(DEFAULT_MUEZZIN) : chosen;
}

export function findMuezzin(id: string): Muezzin | undefined {
  return MUEZZINS.find((m) => m.id === id);
}
