/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import hi from '@/content/quran/hi.umari.json';
import hiNotes from '@/content/quran/hi.umari.notes.json';

import { plainText } from '..';
import { toCatalogue, translatorOf } from '../catalogue';
import { parseTranslation } from '../csv';

const csv = readFileSync(join(process.cwd(), 'data/quran/hindi_omari.csv'), 'utf8');

describe('downloaded translations', () => {
  it('are read exactly as published', () => {
    const parsed = parseTranslation(csv);
    expect(parsed.ayahs).toEqual(hi.ayahs);
    expect(parsed.notes).toEqual(hiNotes.notes);
    expect(parsed.missing).toBe(0);
  });

  it('are refused if cut short, or if a verse is missing or out of place', () => {
    expect(() => parseTranslation(csv.slice(0, csv.length / 2))).toThrow();
    expect(() => parseTranslation(csv.slice(0, csv.lastIndexOf('\r\n6236,')))).toThrow('6235 of 6236');
    expect(() => parseTranslation(csv.replace('\r\n5,1,5,', '\r\n5,1,6,'))).toThrow('Unexpected verse');
    expect(() => parseTranslation('<html>Not found</html>')).toThrow();
  });

  it('count the verses not translated yet', () => {
    expect(parseTranslation(csv.replace(/\r\n1,1,1,"[^"]*"/, '\r\n1,1,1,""')).missing).toBe(1);
  });

  it('show formatting tags as formatting', () => {
    expect(plainText('a<br />b <b>c</b> 2 < 3')).toBe('a\nb c 2 < 3');
  });
});

describe('catalogue', () => {
  const entry = { key: 'french_rashid', direction: 'ltr', language_iso_code: 'fr', version: '1.0.6', title: 'French Translation - Rachid Maach', csv_url: 'https://quranenc.com/a.csv', csv_size: 10 };
  it('names the translator', () => {
    expect(translatorOf(entry.title)).toBe('Rachid Maach');
    expect(translatorOf('Georgian Translation')).toBe('Georgian Translation');
  });
  it('lists only files QuranEnc itself serves, sorted by language', () => {
    const list = toCatalogue([
      entry,
      { ...entry, key: 'none', csv_url: null },
      { ...entry, key: 'elsewhere', csv_url: 'https://example.com/a.csv' },
      { ...entry, key: 'bengali_rwwad', language_iso_code: 'bn' },
    ]);
    expect(list.map((e) => e.key)).toEqual(['bengali_rwwad', 'french_rashid']);
  });
});
