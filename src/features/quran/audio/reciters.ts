/**
 * Reciters whose ayah-by-ayah recordings Quran.com serves, by its recitation id
 * (https://api.quran.com/api/v4/resources/recitations). Audio streams from
 * Quran.com's servers, so listening needs internet. The folders are as the
 * Quran.com API gave them on 2026-12-23.
 */
import type { ReciterPhotoId } from './photos';

export interface Reciter {
  id: number;
  name: string;
  arabic: string;
  style?: 'murattal' | 'mujawwad' | 'muallim';
  /** Photo from RECITER_PHOTOS; without one an initial is shown. */
  photo?: ReciterPhotoId;
  /** Base URL; an ayah's file is `${base}SSSAAA.mp3`. */
  base: string;
}

const QURAN_COM = 'https://verses.quran.com/';
const MIRROR = 'https://mirrors.quranicaudio.com/everyayah/';

export const RECITERS: readonly Reciter[] = [
  { id: 7, name: 'Mishary Rashid al-Afasy', arabic: 'مشاري راشد العفاسي', photo: 'afasy', base: `${QURAN_COM}Alafasy/mp3/` },
  { id: 2, name: 'Abdul Basit Abdul Samad', arabic: 'عبد الباسط عبد الصمد', style: 'murattal', photo: 'abdulBasit', base: `${QURAN_COM}AbdulBaset/Murattal/mp3/` },
  { id: 1, name: 'Abdul Basit Abdul Samad', arabic: 'عبد الباسط عبد الصمد', style: 'mujawwad', photo: 'abdulBasit', base: `${QURAN_COM}AbdulBaset/Mujawwad/mp3/` },
  { id: 3, name: 'Abdur-Rahman as-Sudais', arabic: 'عبد الرحمن السديس', photo: 'sudais', base: `${QURAN_COM}Sudais/mp3/` },
  { id: 10, name: "Sa'ud ash-Shuraym", arabic: 'سعود الشريم', photo: 'shuraym', base: `${QURAN_COM}Shuraym/mp3/` },
  { id: 6, name: 'Mahmoud Khalil al-Husary', arabic: 'محمود خليل الحصري', photo: 'husary', base: `${MIRROR}Husary_64kbps/` },
  { id: 12, name: 'Mahmoud Khalil al-Husary', arabic: 'محمود خليل الحصري', style: 'muallim', photo: 'husary', base: `${MIRROR}Husary_Muallim_128kbps/` },
  { id: 9, name: 'Mohamed Siddiq al-Minshawi', arabic: 'محمد صديق المنشاوي', style: 'murattal', photo: 'minshawi', base: `${QURAN_COM}Minshawi/Murattal/mp3/` },
  { id: 8, name: 'Mohamed Siddiq al-Minshawi', arabic: 'محمد صديق المنشاوي', style: 'mujawwad', photo: 'minshawi', base: `${QURAN_COM}Minshawi/Mujawwad/mp3/` },
  { id: 4, name: 'Abu Bakr al-Shatri', arabic: 'أبو بكر الشاطري', base: `${QURAN_COM}Shatri/mp3/` },
  { id: 5, name: 'Hani ar-Rifai', arabic: 'هاني الرفاعي', base: `${QURAN_COM}Rifai/mp3/` },
  { id: 11, name: 'Mohamed al-Tablawi', arabic: 'محمد الطبلاوي', base: `${MIRROR}Mohammad_al_Tablaway_128kbps/` },
];

export const DEFAULT_RECITER = 7;

export function getReciter(id: number): Reciter {
  return RECITERS.find((r) => r.id === id) ?? RECITERS[0];
}

/** Address of one ayah's recording, e.g. …/002255.mp3 for 2:255. */
export function ayahAudioUrl(reciter: Reciter, surah: number, ayah: number): string {
  return `${reciter.base}${String(surah).padStart(3, '0')}${String(ayah).padStart(3, '0')}.mp3`;
}
