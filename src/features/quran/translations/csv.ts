import { SURAHS, TOTAL_AYAHS } from '../quran';

/** Rows of a CSV file, keeping every character inside the fields. */
function* rows(text: string): Generator<string[]> {
  let at = 0;
  let row: string[] = [];
  while (at < text.length) {
    let field: string;
    if (text[at] === '"') {
      const start = at + 1;
      let end = text.indexOf('"', start);
      while (end !== -1 && text[end + 1] === '"') end = text.indexOf('"', end + 2);
      if (end === -1) throw new Error('The file is cut short');
      field = text.slice(start, end).replace(/""/g, '"');
      at = end + 1;
    } else {
      let end = at;
      while (end < text.length && text[end] !== ',' && text[end] !== '\n' && text[end] !== '\r') end++;
      field = text.slice(at, end);
      at = end;
    }
    row.push(field);
    if (text[at] === ',') {
      at++;
      continue;
    }
    if (text[at] === '\r') at++;
    if (text[at] === '\n') at++;
    yield row;
    row = [];
  }
}

export interface ParsedTranslation {
  ayahs: string[];
  notes: Record<string, string>;
  /** Ayat with no text yet. */
  missing: number;
}

/**
 * Reads a translation file from QuranEnc. It must hold every ayah in order, so
 * that a meaning can never be shown beside the wrong ayah; otherwise it throws.
 */
export function parseTranslation(csv: string): ParsedTranslation {
  const ayahs: string[] = [];
  const notes: Record<string, string> = {};
  let missing = 0;
  let surah = 0;
  let started = false;
  for (const row of rows(csv)) {
    if (!started) {
      started = row.join() === 'id,sura,aya,translation,footnotes';
      continue;
    }
    const index = ayahs.length;
    if (surah + 1 < SURAHS.length && index >= SURAHS[surah + 1].start) surah++;
    const expected = SURAHS[surah];
    if (row.length !== 5 || +row[0] !== index + 1 || +row[1] !== expected.number || +row[2] !== index - expected.start + 1) {
      throw new Error(`Unexpected verse ${row[1]}:${row[2]} at ${index + 1}`);
    }
    if (!row[3].trim()) missing++;
    if (row[4]) notes[index] = row[4];
    ayahs.push(row[3]);
  }
  if (ayahs.length !== TOTAL_AYAHS) throw new Error(`The file has ${ayahs.length} of ${TOTAL_AYAHS} verses`);
  return { ayahs, notes, missing };
}
