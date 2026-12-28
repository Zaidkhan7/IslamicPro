/// <reference types="node" />
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import arabic from '@/content/quran/arabic.json';
import daily from '@/content/quran/daily.json';
import en from '@/content/quran/en.hilali.json';
import enNotes from '@/content/quran/en.hilali.notes.json';
import hi from '@/content/quran/hi.umari.json';
import hiNotes from '@/content/quran/hi.umari.notes.json';
import ur from '@/content/quran/ur.junagarhi.json';
import urNotes from '@/content/quran/ur.junagarhi.notes.json';

import { ayahMark, getSectionRange, locateAyah, matchesSearch, pageOf, PARAS, splitBasmala, SURAHS, toBlocks, toPages, TOTAL_AYAHS } from '../quran';
import { TRANSLATIONS } from '../translations';

describe('bundled text', () => {
  // docs/CONTENT_POLICY.md: scripture must match its verified source exactly.
  it.each([
    ['quran-uthmani.txt', arabic, 'bf4f57b968d03f4131c070b1e285da9be0e0a108a21c910e872801ca273312c8'],
  ])('%s is the pinned source, verse for verse', (file, bundled, sha256) => {
    const raw = readFileSync(join(process.cwd(), 'data/quran', file));
    expect(createHash('sha256').update(raw).digest('hex')).toBe(sha256);
    const verses = raw.toString('utf8').split(/\r?\n/).filter((l) => /^\d+\|/.test(l));
    const rebuilt = bundled.ayahs.map((text, i) => {
      const { surah, ayah } = locateAyah(i);
      return `${surah.number}|${ayah}|${text}`;
    });
    expect(rebuilt).toEqual(verses);
  });

  // QuranEnc's terms: no change, addition or deletion, footnotes included, and the version shown.
  it.each([
    ['english_hilali_khan', en, enNotes, TRANSLATIONS.en, '819ba5c14495ebd37c0b12005ed5d145bf9bdbfa0943e9224ac26cf077e3c9f8'],
    ['urdu_junagarhi', ur, urNotes, TRANSLATIONS.ur, '027cd258d87285bdb8afbffa60fd141c450a1d029b14c16501355ab24481fec4'],
    ['hindi_omari', hi, hiNotes, TRANSLATIONS.hi, '937dcb141be5df1003ea471ef65c17f1f8f2ff3e708402b444637511efc3814e'],
  ])('%s is the pinned source, character for character', (id, text, { notes }, registered, sha256) => {
    const raw = readFileSync(join(process.cwd(), 'data/quran', `${id}.csv`));
    expect(createHash('sha256').update(raw).digest('hex')).toBe(sha256);
    const quote = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const footnotes: Partial<Record<string, string>> = notes;
    const rebuilt = text.ayahs.map((verse, i) => {
      const { surah, ayah } = locateAyah(i);
      return `${i + 1},${surah.number},${ayah},${quote(verse)},${quote(footnotes[i] ?? '')}\r\n`;
    });
    const source = raw.toString('utf8');
    expect(source.slice(source.indexOf('id,sura,aya')) === `id,sura,aya,translation,footnotes\r\n${rebuilt.join('')}`).toBe(true);
    expect(text.version).toBe(registered.version);
    expect(text.notice).toContain(`(v${registered.version}-csv`);
  });
});

describe('verse of the day', () => {
  it('is copied unchanged from the bundled texts', () => {
    expect(daily.length).toBeGreaterThan(0);
    for (const v of daily) expect([v.arabic, v.en, v.ur, v.hi]).toEqual([arabic, en, ur, hi].map((text) => text.ayahs[v.index]));
  });
});

describe('search', () => {
  const find = (q: string) => SURAHS.filter((s) => matchesSearch(q, s.number, [s.name, s.meaning, s.arabic])).map((s) => s.number);
  it.each([
    ['Fatihah', 1],
    ['al baqarah', 2],
    ['Imran', 3],
    ['yaseen', 36],
    ['The Cow', 2],
    ['\u0627\u0644\u0641\u0627\u062A\u062D\u0629', 1],
    ['114', 114],
  ])('finds %s', (query, number) => expect(find(query)).toContain(number));
  it('shows everything for an empty query and nothing for nonsense', () => {
    expect(find(' ')).toHaveLength(114);
    expect(find('zzqq')).toHaveLength(0);
    expect(find('!')).toHaveLength(0);
  });
});

describe('structure', () => {
  it('numbers mushaf pages', () => {
    expect([pageOf(0), pageOf(7), pageOf(TOTAL_AYAHS - 1)]).toEqual([1, 2, 604]);
  });

  it('surahs and paras each cover the whole Quran without gaps', () => {
    for (const [kind, list] of [['surah', SURAHS], ['para', PARAS]] as const) {
      let next = 0;
      for (const { number } of list) {
        const range = getSectionRange(kind, number)!;
        expect(range.start).toBe(next);
        next = range.end;
      }
      expect(next).toBe(TOTAL_AYAHS);
    }
    expect(SURAHS).toHaveLength(114);
    expect(PARAS).toHaveLength(30);
  });

  it('uses South Asian para boundaries', () => {
    const starts = [4, 7, 11, 14, 20, 21, 23].map((n) => {
      const { surah, ayah } = locateAyah(PARAS[n - 1].start);
      return `${surah.number}:${ayah}`;
    });
    expect(starts).toEqual(['3:92', '5:83', '9:94', '15:2', '27:60', '29:45', '36:22']);
  });

  it('rejects unknown sections', () => {
    expect(getSectionRange('surah', 115)).toBeNull();
    expect(getSectionRange('para', 0)).toBeNull();
    expect(getSectionRange('para', NaN)).toBeNull();
  });
});

describe('display', () => {
  it('splits the basmala from every surah opening except 1 and 9, losing nothing', () => {
    for (const s of SURAHS) {
      const source = arabic.ayahs[s.start];
      const { basmala, text } = splitBasmala(s.start, source);
      expect(basmala === null).toBe(s.number === 1 || s.number === 9);
      // Compared by its last three words: surahs 95 and 97 carry a shadda on the first letter.
      if (basmala) expect(basmala.split(' ').slice(1)).toEqual(arabic.ayahs[0].split(' ').slice(1));
      expect(text.length).toBeGreaterThan(0);
      expect(basmala ? `${basmala} ${text}` : text).toBe(source);
    }
  });

  it('blocks cover the range in order and never span two surahs', () => {
    const range = getSectionRange('para', 30)!;
    const blocks = toBlocks(range);
    expect(blocks[0].start).toBe(range.start);
    expect(blocks.at(-1)!.end).toBe(range.end);
    blocks.forEach((b, i) => {
      if (i) expect(b.start).toBe(blocks[i - 1].end);
      expect(locateAyah(b.start).surah).toBe(locateAyah(b.end - 1).surah);
    });
  });

  it('turns the whole mushaf page by page', () => {
    const pages = toPages({ start: 0, end: TOTAL_AYAHS });
    expect(pages).toHaveLength(604);
    pages.forEach((blocks, i) => {
      expect(pageOf(blocks[0].start)).toBe(i + 1);
      expect(pageOf(blocks.at(-1)!.end - 1)).toBe(i + 1);
    });
  });

  it('starts mid-page when a surah does', () => {
    const pages = toPages(getSectionRange('surah', 112)!);
    expect(pages).toEqual([[getSectionRange('surah', 112)]]);
  });

  it('marks ayah numbers in Arabic-Indic digits', () => {
    expect(ayahMark(286)).toBe('\u00A0\u06DD\u0662\u0668\u0666');
  });
});
