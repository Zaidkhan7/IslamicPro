/**
 * Writes src/content/hadith: the hadith that search finds on the phone.
 *   node scripts/build-hadith.mjs     (first run build-ask-seed.mjs, which downloads data/hadith)
 *
 * HadeethEnc.com's terms allow storing the hadith, also in paid apps, if the text is
 * unchanged, HadeethEnc.com is credited, no inappropriate ads appear beside it and it
 * stays free to read.
 *
 *  - {en,ar,ur,hi}.json: title, text, grade and collection by hadith number
 *  - vectors.json: one meaning vector per hadith, from its English title, text and explanation
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

import { DIMENSIONS, embed, fromBase64, quantize, toBase64 } from '../src/features/quran/search/embedding.ts';
import { parseCsv } from './quranenc.mjs';

const read = (lang) => {
  const [notice, header, ...rows] = parseCsv(readFileSync(`data/hadith/${lang}.csv`, 'utf8').replace(/^\uFEFF/, ''));
  const items = rows
    .filter((r) => r.length === header.length && /^\d+$/.test(r[0]))
    .map((r) => [r[0], Object.fromEntries(header.map((h, i) => [h, r[i].replace(/\r/g, '').trim()]))]);
  return { version: /v?\d+\.\d+\.\d+/.exec(notice[0])?.[0] ?? '', items: new Map(items) };
};
const bare = (s) => s.replace(/^\[|\]$/g, '');

mkdirSync('src/content/hadith', { recursive: true });
const english = read('en');
const ids = [...english.items.keys()];
for (const lang of ['en', 'ar', 'ur', 'hi']) {
  const { version, items } = read(lang);
  const out = {};
  for (const id of ids) {
    const h = items.get(id);
    if (!h?.hadith_text) continue;
    if (h.link !== `https://hadeethenc.com/${lang}/browse/hadith/${id}`) throw new Error(`Unexpected link ${h.link}`);
    out[id] = [h.title, h.hadith_text, bare(h.grade), bare(h.takhrij)];
  }
  writeFileSync(`src/content/hadith/${lang}.json`, JSON.stringify({ notice: 'HadeethEnc.com', version, items: out }));
  console.log(lang, version, Object.keys(out).length);
}

const data = JSON.parse(readFileSync('src/content/quran/search.json', 'utf8'));
const model = {
  pieces: new Map(data.pieces.map((p, i) => [p, i])),
  vectors: new Int8Array(fromBase64(data.vectors).buffer),
  scales: new Float32Array(fromBase64(data.scales).buffer),
};
const packed = quantize(
  ids.map((id) => {
    const h = english.items.get(id);
    return embed(`${h.title} ${h.title} ${h.hadith_text} ${h.explanation}`.replace(/\([^()]*\)/g, ' '), model);
  }),
);
const bytes = (a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
writeFileSync('src/content/hadith/vectors.json', JSON.stringify({ dimensions: DIMENSIONS, ids, vectors: toBase64(bytes(packed.bytes)), scales: toBase64(bytes(packed.scales)) }));
