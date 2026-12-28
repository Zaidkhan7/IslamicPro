import index from '@/content/quran/index.json';

/** Pure Quran structure and text helpers. Verses are addressed by a 0-based index across the whole Quran. */

export interface Surah {
  number: number;
  /** Index of the first ayah. */
  start: number;
  ayahs: number;
  arabic: string;
  name: string;
  meaning: string;
  revelation: string;
}

export interface Para {
  number: number;
  start: number;
  /** Opening words, by which the para is known. */
  arabic: string;
}

export type SectionKind = 'surah' | 'para';

/** Half-open range of ayah indexes: start ≤ i < end. */
export interface AyahRange {
  start: number;
  end: number;
}

export const SURAHS: readonly Surah[] = index.surahs;
export const PARAS: readonly Para[] = index.paras;
export const TOTAL_AYAHS = 6236;
const PAGE_STARTS = new Set(index.pageStarts);

export function getSectionRange(kind: SectionKind, number: number): AyahRange | null {
  if (kind === 'surah') {
    const s = SURAHS[number - 1];
    return s ? { start: s.start, end: s.start + s.ayahs } : null;
  }
  const p = PARAS[number - 1];
  return p ? { start: p.start, end: PARAS[number]?.start ?? TOTAL_AYAHS } : null;
}

/** Page in the 604-page Madinah mushaf that contains the start of an ayah. */
export function pageOf(i: number): number {
  return index.pageStarts.filter((start) => start <= i).length;
}

/** Folds spelling variants so that "Fatihah", "fatiha" and "Al-Faatiha" all match. */
function fold(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/[^a-z0-9\u0600-\u06FF]/g, '')
    .replace(/([a-z])\1+/g, '$1')
    .replace(/h$/, '');
}

/** True if the query is the section's number or part of any of its names. An empty query matches all. */
export function matchesSearch(query: string, number: number, names: readonly string[]): boolean {
  const q = query.trim();
  if (!q) return true;
  if (/^\d+$/.test(q)) return String(number).startsWith(q);
  const folded = fold(q);
  return folded !== '' && names.some((name) => fold(name).includes(folded));
}

export interface AyahRef {
  surah: Surah;
  /** 1-based number within the surah. */
  ayah: number;
}

/** Index of an ayah given its surah and its number within that surah. */
export function ayahIndex(surah: number, ayah: number): number {
  return SURAHS[surah - 1].start + ayah - 1;
}

export function locateAyah(i: number): AyahRef {
  let surah = SURAHS[0];
  for (const s of SURAHS) {
    if (s.start > i) break;
    surah = s;
  }
  return { surah, ayah: i - surah.start + 1 };
}

const BASMALA_WORDS = 4;

/**
 * The source prefixes the basmala to ayah 1 of every surah except Al-Fatiha
 * (where it is the ayah itself) and At-Tawba (which has none). It is shown on
 * its own line, so split it off for display. The stored text is never changed.
 */
export function splitBasmala(i: number, text: string): { basmala: string | null; text: string } {
  const { surah, ayah } = locateAyah(i);
  if (ayah !== 1 || surah.number === 1 || surah.number === 9) return { basmala: null, text };
  const words = text.split(' ');
  return { basmala: words.slice(0, BASMALA_WORDS).join(' '), text: words.slice(BASMALA_WORDS).join(' ') };
}

/** Whether a basmala heads this ayah: the first ayah of every surah but Al-Fatiha and At-Tawba. */
export function needsBasmala(i: number): boolean {
  const { surah, ayah } = locateAyah(i);
  return ayah === 1 && surah.number !== 1 && surah.number !== 9;
}

/**
 * The basmala in the IndoPak text, which keeps it only as Al-Fatiha's first
 * ayah: that ayah without its closing stop sign and ayah-number sign.
 */
export function mushafBasmala(mushaf: readonly string[]): string {
  return mushaf[0].replace(/[\s\u06DF\uE000-\uF8FF]+$/u, '');
}

/** Splits a range at each mushaf page and at each surah. */
export function toBlocks({ start, end }: AyahRange): AyahRange[] {
  const surahStarts = new Set(SURAHS.map((s) => s.start));
  const blocks: AyahRange[] = [];
  let from = start;
  for (let i = start + 1; i <= end; i++) {
    if (i === end || PAGE_STARTS.has(i) || surahStarts.has(i)) {
      blocks.push({ start: from, end: i });
      from = i;
    }
  }
  return blocks;
}

/** Groups those blocks by mushaf page. The first and last pages hold only the part inside the range. */
export function toPages(range: AyahRange): AyahRange[][] {
  const pages: AyahRange[][] = [];
  for (const block of toBlocks(range)) {
    if (!pages.length || PAGE_STARTS.has(block.start)) pages.push([block]);
    else pages[pages.length - 1].push(block);
  }
  return pages;
}

/**
 * End-of-ayah sign enclosing the number in Arabic-Indic digits. Starts with a
 * no-break space so that the sign stays on the line of the ayah's last word.
 */
export function ayahMark(ayah: number): string {
  return '\u00A0\u06DD' + String(ayah).replace(/\d/g, (d) => String.fromCharCode(0x0660 + Number(d)));
}
