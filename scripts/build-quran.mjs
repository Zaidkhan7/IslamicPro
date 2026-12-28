/**
 * Generates src/content/quran/*.json from the verbatim source files in data/quran:
 * Tanzil (Uthmani text, metadata), QuranEnc.com (translations) and Quran.com (IndoPak Nastaleeq text).
 * Run: node scripts/build-quran.mjs
 *
 * Quran text is never edited by hand (docs/CONTENT_POLICY.md). The build stops if
 * a source file does not match its pinned checksum. To update a source, replace
 * the file, review the diff, then update the checksum here.
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

import { ENC, parseCsv } from './quranenc.mjs';

const SRC = new URL('../data/quran/', import.meta.url);
const OUT = new URL('../src/content/quran/', import.meta.url);

const SOURCES = {
  'quran-uthmani.txt': 'bf4f57b968d03f4131c070b1e285da9be0e0a108a21c910e872801ca273312c8',
  ...Object.fromEntries(ENC.map((t) => [`${t.id}.csv`, t.sha256])),
  'quran-data.xml': '8867c1d88191472adec9db694b3cd9f135b1a2ef580574d32cf888dcb22c5c7a',
  // https://api.quran.com/api/v4/quran/verses/indopak_nastaleeq, downloaded 2026-12-23.
  // By Ayman Siddiqui and R. Siddiqua for Quran.com and QuranWBW.com, "for Sadaqa-e-Jaria purposes only".
  'quran-indopak-nastaleeq.json': 'd257ef1f7dc09adc9e7cb1d88b579949750507d24ce5a0809ce07d8ae8db1a16',
};

function read(name) {
  const buf = readFileSync(new URL(name, SRC));
  const hash = createHash('sha256').update(buf).digest('hex');
  if (hash !== SOURCES[name]) throw new Error(`${name}: checksum mismatch (${hash})`);
  return buf.toString('utf8');
}

const decode = (s) => s.replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const meta = read('quran-data.xml');
const tags = (tag) =>
  [...meta.matchAll(new RegExp(`<${tag} ([^>]*)/>`, 'g'))].map((m) =>
    Object.fromEntries([...m[1].matchAll(/(\w+)="([^"]*)"/g)].map((a) => [a[1], decode(a[2])])),
  );

const surahs = tags('sura').map((s) => ({
  number: +s.index,
  start: +s.start,
  ayahs: +s.ayas,
  arabic: s.name,
  name: s.tname,
  meaning: s.ename,
  revelation: s.type === 'Meccan' ? 'meccan' : 'medinan',
}));
const indexOf = (surah, ayah) => surahs[surah - 1].start + ayah - 1;

/** Verses in order, checked to be complete and correctly numbered. */
function parse(name) {
  const lines = read(name).split(/\r?\n/);
  const ayahs = [];
  for (const line of lines) {
    const m = /^(\d+)\|(\d+)\|(.+)$/.exec(line);
    if (!m) continue;
    if (indexOf(+m[1], +m[2]) !== ayahs.length) throw new Error(`${name}: unexpected verse ${m[1]}:${m[2]}`);
    ayahs.push(m[3]);
  }
  if (ayahs.length !== 6236) throw new Error(`${name}: ${ayahs.length} verses`);
  const notice = lines.filter((l) => l.startsWith('#')).join('\n');
  return { notice, ayahs };
}

const arabic = parse('quran-uthmani.txt');

/**
 * The IndoPak Nastaleeq text, in the same verse order as Tanzil. Each ayah ends
 * with its number as a private-use glyph of the IndoPak Nastaleeq font, so it
 * must be shown in that font (assets/fonts/IndopakNastaleeq.ttf).
 */
function parseIndopak() {
  const { verses } = JSON.parse(read('quran-indopak-nastaleeq.json'));
  if (verses.length !== 6236) throw new Error(`IndoPak: ${verses.length} verses`);
  const ayahs = verses.map((v, i) => {
    const [surah, ayah] = v.verse_key.split(':').map(Number);
    if (indexOf(surah, ayah) !== i) throw new Error(`IndoPak: unexpected verse ${v.verse_key}`);
    return v.text_indopak_nastaleeq;
  });
  return {
    notice: 'IndoPak Nastaleeq text by Ayman Siddiqui and R. Siddiqua for Quran.com and QuranWBW.com (Sadaqa-e-Jaria; credit required, not for sale).',
    ayahs,
  };
}

/**
 * Para starts as printed in the South Asian (IndoPak) mushaf: [surah, ayah, words in the para's name].
 * Paras 4, 7, 11, 14, 20, 21 and 23 differ from the Madinah juz starts in quran-data.xml.
 * Checked page by page against the Zia-ul-Quran Publications mushaf.
 */
const PARA_STARTS = [
  [1, 1, 1], [2, 142, 1], [2, 253, 2], [3, 92, 2], [4, 24, 1], [4, 148, 3], [5, 83, 2], [6, 111, 2], [7, 88, 2], [8, 41, 1],
  [9, 94, 1], [11, 6, 3], [12, 53, 2], [15, 2, 1], [17, 1, 2], [18, 75, 2], [21, 1, 2], [23, 1, 2], [25, 21, 2], [27, 60, 2],
  [29, 45, 3], [33, 31, 2], [36, 22, 2], [39, 32, 2], [41, 47, 2], [46, 1, 1], [51, 31, 3], [58, 1, 3], [67, 1, 2], [78, 1, 1],
];
const paras = PARA_STARTS.map(([surah, ayah, words], i) => {
  // A para is named after its opening words; the first is named "Alif Lam Mim" (2:1).
  const [s, a] = i === 0 ? [2, 1] : [surah, ayah];
  const tokens = arabic.ayahs[indexOf(s, a)].split(' ');
  return { number: i + 1, start: indexOf(surah, ayah), arabic: tokens.slice(a === 1 ? 4 : 0).slice(0, words).join(' ') };
});

const pageStarts = tags('page').map((p) => indexOf(+p.sura, +p.aya));

/** Short, well-known ayat for "Verse of the Day": [surah, ayah]. */
const DAILY = [
  [94, 6], [13, 28], [2, 153], [93, 5], [51, 56], [33, 41], [3, 139], [55, 60], [93, 3], [99, 7],
];

const write = (name, data) => writeFileSync(new URL(name, OUT), JSON.stringify(data) + '\n');

/** A QuranEnc translation, verse for verse, with its footnotes by ayah index. */
function parseEnc({ id, version }) {
  const rows = parseCsv(read(`${id}.csv`));
  const notice = rows[0][0].replace(/\r\n/g, '\n');
  if (!notice.includes(`(v${version}-csv`)) throw new Error(`${id}: not version ${version}`);
  const ayahs = [];
  const notes = {};
  for (const [number, surah, ayah, text, footnotes] of rows.slice(2)) {
    if (+number !== ayahs.length + 1 || indexOf(+surah, +ayah) !== ayahs.length || !text) throw new Error(`${id}: unexpected verse ${surah}:${ayah}`);
    if (footnotes) notes[ayahs.length] = footnotes;
    ayahs.push(text);
  }
  if (ayahs.length !== 6236) throw new Error(`${id}: ${ayahs.length} verses`);
  return { notice, version, ayahs, notes };
}
const [en, ur, hi] = ENC.map(parseEnc);
write('arabic.json', arabic);
write('indopak.json', parseIndopak());
// Footnotes are kept apart, as they are long and only the reader needs them.
ENC.forEach(({ out }, i) => {
  const { notice, version, ayahs, notes } = [en, ur, hi][i];
  write(`${out}.json`, { notice, version, ayahs });
  write(`${out}.notes.json`, { notice, version, notes });
});
write(
  'daily.json',
  DAILY.map(([s, a]) => {
    const index = indexOf(s, a);
    return { index, arabic: arabic.ayahs[index], en: en.ayahs[index], ur: ur.ayahs[index], hi: hi.ayahs[index] };
  }),
);
write('index.json', { surahs, paras, pageStarts });
console.log(`${surahs.length} surahs, ${paras.length} paras, ${pageStarts.length} pages`);
