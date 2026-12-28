/**
 * Meaning vectors for English text, the same way on the phone and in
 * scripts/build-quran-search.mjs (which imports this file, so it must not use
 * path aliases).
 *
 * The model is potion-base-8M (MIT licence, minishlab): a static model with
 * one vector per word piece. A text's vector is the average of the vectors of
 * its word pieces, scaled to length 1, so two texts are compared by a dot product.
 */
export const DIMENSIONS = 256;

/** Word piece table: pieces in id order, and the vectors stored as signed bytes with one scale per piece. */
export interface MeaningModel {
  pieces: Map<string, number>;
  vectors: Int8Array;
  scales: Float32Array;
}

const UNKNOWN = '[UNK]';
const MAX_WORD = 100;

/** Lowercase, remove accents and split off punctuation, as the model's BERT tokenizer does. */
export function preTokenize(text: string): string[] {
  const clean = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[\u0000-\u001f\u007f�]/g, ' ');
  return clean.match(/[\p{L}\p{N}\p{M}]+|[^\s\p{L}\p{N}\p{M}]/gu) ?? [];
}

/** Greedy longest-match word pieces; words that cannot be split are dropped, as the model does with unknown pieces. */
export function toPieceIds(text: string, pieces: Map<string, number>): number[] {
  const ids: number[] = [];
  for (const word of preTokenize(text)) {
    if (word.length > MAX_WORD) continue;
    const found: number[] = [];
    let start = 0;
    while (start < word.length) {
      let end = word.length;
      let id: number | undefined;
      while (start < end) {
        id = pieces.get(start === 0 ? word.slice(start, end) : `##${word.slice(start, end)}`);
        if (id !== undefined) break;
        end--;
      }
      if (id === undefined) break;
      found.push(id);
      start = end;
    }
    if (start === word.length) ids.push(...found);
  }
  const unknown = pieces.get(UNKNOWN);
  return ids.filter((id) => id !== unknown);
}

/** Average of the piece vectors, scaled to length 1; null when no piece is known. */
export function embed(text: string, model: MeaningModel): Float32Array | null {
  const ids = toPieceIds(text, model.pieces);
  if (!ids.length) return null;
  const sum = new Float32Array(DIMENSIONS);
  for (const id of ids) {
    const scale = model.scales[id];
    const row = id * DIMENSIONS;
    for (let d = 0; d < DIMENSIONS; d++) sum[d] += model.vectors[row + d] * scale;
  }
  return unit(sum);
}

export function unit(v: Float32Array): Float32Array | null {
  let norm = 0;
  for (const x of v) norm += x * x;
  if (norm === 0) return null;
  const inv = 1 / Math.sqrt(norm);
  return v.map((x) => x * inv);
}

/** Stores each vector as signed bytes plus one scale, a quarter of the size of 32-bit floats. */
export function quantize(rows: Float32Array[]): { bytes: Int8Array; scales: Float32Array } {
  const bytes = new Int8Array(rows.length * DIMENSIONS);
  const scales = new Float32Array(rows.length);
  rows.forEach((row, r) => {
    let max = 0;
    for (const x of row) max = Math.max(max, Math.abs(x));
    const scale = max / 127 || 1;
    scales[r] = scale;
    for (let d = 0; d < DIMENSIONS; d++) bytes[r * DIMENSIONS + d] = Math.round(row[d] / scale);
  });
  return { bytes, scales };
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** Base64 helpers that need neither Buffer nor atob, so the same code runs in Node and on the phone. */
export function toBase64(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
    out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63] + (i + 1 < bytes.length ? B64[(n >> 6) & 63] : '=') + (i + 2 < bytes.length ? B64[n & 63] : '=');
  }
  return out;
}

export function fromBase64(text: string): Uint8Array {
  const lookup = new Uint8Array(128);
  for (let i = 0; i < B64.length; i++) lookup[B64.charCodeAt(i)] = i;
  const padding = text.endsWith('==') ? 2 : text.endsWith('=') ? 1 : 0;
  const out = new Uint8Array((text.length / 4) * 3 - padding);
  for (let i = 0, o = 0; i < text.length; i += 4) {
    const n = (lookup[text.charCodeAt(i)] << 18) | (lookup[text.charCodeAt(i + 1)] << 12) | (lookup[text.charCodeAt(i + 2)] << 6) | lookup[text.charCodeAt(i + 3)];
    if (o < out.length) out[o++] = (n >> 16) & 255;
    if (o < out.length) out[o++] = (n >> 8) & 255;
    if (o < out.length) out[o++] = n & 255;
  }
  return out;
}
