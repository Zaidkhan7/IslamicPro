/**
 * Builds the meaning-search index for the Quran.
 *
 *   node scripts/build-quran-search.mjs <folder with potion-base-8M>
 *
 * The folder needs model.safetensors and tokenizer.json from
 * https://huggingface.co/minishlab/potion-base-8M (MIT licence).
 *
 * Writes src/content/quran/search.json:
 *  - pieces: the model's word pieces in id order
 *  - vectors / scales: their vectors as signed bytes with one scale each (base64)
 *  - ayat / ayahScales: one vector per ayah, from the Hilali & Khan meaning,
 *    blended a little with its neighbours so that an ayah carries its context.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { DIMENSIONS, embed, quantize, toBase64, unit } from '../src/features/quran/search/embedding.ts';

const dir = process.argv[2];
if (!dir) throw new Error('Pass the folder that holds the model files.');

const tokenizer = JSON.parse(readFileSync(join(dir, 'tokenizer.json'), 'utf8'));
const pieces = Object.entries(tokenizer.model.vocab)
  .sort((a, b) => a[1] - b[1])
  .map(([piece]) => piece);

const file = readFileSync(join(dir, 'model.safetensors'));
const headerLength = Number(file.readBigUInt64LE(0));
const { embeddings } = JSON.parse(file.subarray(8, 8 + headerLength).toString('utf8'));
if (embeddings.dtype !== 'F32' || embeddings.shape[0] !== pieces.length || embeddings.shape[1] !== DIMENSIONS) throw new Error('Unexpected model shape');
const start = 8 + headerLength + embeddings.data_offsets[0];
const floats = new Float32Array(file.buffer.slice(file.byteOffset + start, file.byteOffset + start + pieces.length * DIMENSIONS * 4));
const rows = pieces.map((_, i) => floats.subarray(i * DIMENSIONS, (i + 1) * DIMENSIONS));
const table = quantize(rows);
const model = { pieces: new Map(pieces.map((p, i) => [p, i])), vectors: table.bytes, scales: table.scales };

const quran = (name) => JSON.parse(readFileSync(new URL(`../src/content/quran/${name}.json`, import.meta.url), 'utf8'));
const english = quran('en.hilali').ayahs;
const { surahs } = quran('index');
const surahOf = (i) => surahs.findLast((s) => s.start <= i);

// Bracketed glosses repeat across many ayat ("(i.e. ...)", "[Islamic Monotheism]") and would
// make unrelated ayat look alike, so they are left out of the meaning.
// Words like "Verily" open many ayat whatever they are about, so they are left out too.
const FILLER = /\b(verily|indeed|truly|surely|lo|nay|and|so|then|say|said|o)\b/gi;
const plain = (text) => text.replace(/[‘’]/g, '').replace(/\([^()]*\)|\[[^\]]*\]/g, ' ').replace(/\([^()]*\)/g, ' ').replace(FILLER, ' ');
const own = english.map((text) => embed(plain(text), model) ?? embed(text, model));

/** 70% the ayah itself, 15% each neighbour within the same surah. */
const ayat = own.map((v, i) => {
  const out = new Float32Array(DIMENSIONS);
  for (const [j, weight] of [[i, 0.7], [i - 1, 0.15], [i + 1, 0.15]]) {
    if (j < 0 || j >= own.length || surahOf(j) !== surahOf(i)) continue;
    for (let d = 0; d < DIMENSIONS; d++) out[d] += own[j][d] * weight;
  }
  return unit(out);
});
const packed = quantize(ayat);

const bytes = (a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
writeFileSync(
  new URL('../src/content/quran/search.json', import.meta.url),
  JSON.stringify({
    notice: 'Word vectors: potion-base-8M by minishlab (MIT licence). Ayah vectors computed from the Hilali & Khan translation (QuranEnc.com).',
    dimensions: DIMENSIONS,
    pieces,
    vectors: toBase64(bytes(table.bytes)),
    scales: toBase64(bytes(table.scales)),
    ayat: toBase64(bytes(packed.bytes)),
    ayahScales: toBase64(bytes(packed.scales)),
  }),
);
console.log(`${pieces.length} pieces, ${ayat.length} ayat`);
