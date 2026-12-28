import { DIMENSIONS, embed, fromBase64, unit, type MeaningModel } from './embedding';

/**
 * Quran search on the phone, over the bundled Arabic, English, Urdu and Hindi text.
 *
 *  1. Words: BM25 ranking in each language, after folding spelling variants
 *     (vowel marks, alif and yaa forms, English word endings). A query found
 *     as a whole line ranks first.
 *  2. Meaning: the query's meaning vector is compared with every ayah's. For
 *     Arabic, Urdu and Hindi queries, which the model cannot read, the meaning of
 *     the best word matches stands in for it, which finds ayat on the same theme.
 *  3. The two rankings are merged, so an ayah found both ways ranks highest.
 *
 * Nothing is generated: results are ayat of the bundled text.
 */

export type MatchKind = 'line' | 'words' | 'both' | 'meaning';

export interface SearchResult {
  index: number;
  kind: MatchKind;
  /** Language whose words matched, if any. */
  language?: Language;
}

export type Language = 'ar' | 'en' | 'ur' | 'hi';

export interface SearchData {
  notice?: string;
  pieces: string[];
  vectors: string;
  scales: string;
  ayat: string;
  ayahScales: string;
}

/* ---------- Text folding ---------- */

/** Vowel marks, Quranic annotation signs, tatweel and the lone hamza. */
const ARABIC_MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭـء]/g;
const ARABIC_LETTERS: [RegExp, string][] = [
  [/[آأإٱ]/g, 'ا'], // alif forms
  [/[يیىےئ]/g, 'ي'], // yaa forms, Urdu included
  [/[كک]/g, 'ك'], // kaf
  [/[هہھةۃ]/g, 'ه'], // haa and taa marbuta
  [/ؤ/g, 'و'], // waw with hamza
];

export function foldArabic(text: string): string {
  // The Urdu text has some letters as ready-made ligatures, which NFKC takes apart.
  let out = text.normalize('NFKC').replace(ARABIC_MARKS, '');
  for (const [from, to] of ARABIC_LETTERS) out = out.replace(from, to);
  return out;
}

const STOP = new Set(
  'a all an and are as at be but by did do does for from had has have he her him his i if in indeed into is it its lo me my nay not o of on or our say said shall she so surely that the their them then there these they this those to truly unto us verily was we were what when which who will with ye you your'.split(' '),
);

/** Words the Hilali & Khan translation writes another way. */
const SAME: Record<string, string> = { god: 'allah', moses: 'musa', abraham: 'ibrahim', jesus: 'isa', noah: 'nuh', pharaoh: 'firaun', prayer: 'salat', charity: 'sadaqah' };

/** Light English stemming: enough that "believers", "believe" and "believing" meet. */
function stem(word: string): string {
  if (word.length <= 4) return word.length === 4 ? word.replace(/([^siu])s$/, '$1') : word;
  return word
    .replace(/(ies|ied)$/, 'y')
    .replace(/(ness|ing|ers|er|ed|ly|es|s)$/, '')
    .replace(/(.)\1$/, '$1')
    .replace(/e$/, '');
}

export const isArabicScript = (text: string) => /[؀-ۿ]/.test(text);

/** Languages a query may be in, judged by its script. */
export function languagesOf(text: string): Language[] {
  if (isArabicScript(text)) return ['ar', 'ur'];
  return /[\u0900-\u097F]/.test(text) ? ['hi'] : ['en'];
}

/** Joins the ways Hindi spells one sound: dots below, chandrabindu, and nasal letters before a consonant. */
function foldHindi(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u093C\u200C\u200D]/g, '')
    .replace(/\u0901/g, '\u0902')
    .replace(/[\u0919\u091E\u0923\u0928\u092E]\u094D(?=[\u0915-\u092E])/g, '\u0902');
}

/** Drops the vowel ending that Hindi changes for number, gender and case. */
const hindiStem = (word: string) => (word.length > 3 ? word.replace(/(\u093F\u092F)?[\u093E-\u094C\u0902]+$/, '') : word);

/**
 * "Ibn Umar" is another person than Umar, so for the Companions known by their
 * father's name the two words are read as one.
 */
export const SON_OF = /(?<![\p{L}\p{M}])(?:[Ii]bn|[Bb]in|ابن|بن|इब्न|बिन)\s+['’‘`ʿ]?(U[mṃ]ar|Abb[aâā]s|Mas['’‘`ʿ]?[uûū]d|umar|abbas|masud|عمر|عباس|مسعود|उमर|अब्बास|मसऊद)(?![\p{L}\p{M}])/gu;

/** Search terms of a text in one language. */
export function terms(source: string, language: Language): string[] {
  const text = source.replace(/\[\d+\]/g, ' ').replace(SON_OF, ' ibn$1'); // footnote marks
  if (language === 'hi') {
    // Letters, vowel signs and marks, without the danda and digits.
    const words = foldHindi(text).match(/[\u0900-\u0963\u0970-\u097F]+/g) ?? [];
    return words.filter((w) => !HINDI_STOP.has(w)).map((w) => (HINDI_FAST.has(w) ? 'उपवास' : HINDI_ELEPHANT.has(w) ? 'हाथी' : (HINDI_SAME.get(hindiStem(w)) ?? hindiStem(w))));
  }
  if (language === 'en') {
    const words = text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ'’‘`]/g, '')
      .match(/[a-z0-9]+/g);
    return (words ?? []).filter((w) => !STOP.has(w)).map((w) => stem(SAME[w] ?? w));
  }
  const words = foldArabic(text).match(/[\u0600-\u06FF]+/g) ?? [];
  const stop = language === 'ur' ? URDU_STOP : ARABIC_STOP;
  return words.filter((w) => !stop.has(w)).map(language === 'ar' ? arabicStem : (w) => w);
}

/** Leading "wa" / "fa" and the article "al", which Arabic writes joined to the word. */
const PARENT = /^والد(ي|ا|ه|ت|ك)/;
function arabicStem(word: string): string {
  let w = word;
  if (PARENT.test(w)) return w; // the waw of "walid" (parent) is its own
  if (w.length > 3 && (w[0] === '\u0648' || w[0] === '\u0641')) w = w.slice(1);
  if (w.length > 4 && w.startsWith('\u0627\u0644')) w = w.slice(2);
  return w;
}

const folded = (list: string) => new Set(list.split(' ').map(foldArabic));
const ARABIC_STOP = folded('من في على إلى عن إن أن ما لا لم لن قد ثم أو هو هي هم ذلك الذي الذين التي كان كانوا يا');
const URDU_STOP = folded('کے کی کا کو سے میں نے اور ہے ہیں تھا تھے تھی یہ وہ پر بھی تو جو کہ اس ان ہی ہو ہوں گا گے گی کر کیا کرو تم ہم آپ ساتھ لیے لئے والے والا جس جن نہیں');

const HINDI_STOP = new Set(
  foldHindi(
    'के की का को से में ने और तथा है हैं था थे थी यह वह ये वे पर भी तो जो कि उस इस उन इन उसे उसके उसकी उसका उनके उनकी उनका उन्हें अपने अपनी अपना ही हो गा गे गी कर करो करते करता दो तुम हम आप तुम्हारे साथ लिए वाले वाला वालों जिस जिन नहीं न किसी एक या एवं ऐ हे',
  ).split(' '),
);
/** Everyday words, mostly Urdu, for which al-Umari's translation has another. */
const HINDI_SAME = new Map(
  [
    ['सब्र', 'धैर्य'],
    ['खुदा', 'अल्लाह'],
    ['मां', 'माता'],
    ['बाप', 'पिता'],
    ['रब', 'पालनहार'],
    ['जन्नत', 'स्वर्ग'],
    ['जहन्नम', 'नरक'],
    ['दोज़ख़', 'नरक'],
    ['सहायता', 'मदद'],
    ['मुश्किल', 'कठिनाई'],
  ].map((pair) => pair.map((w) => hindiStem(foldHindi(w))) as [string, string]),
);

/** Forms of रोज़ा (fast), which without their endings would be taken for रोज़ी (livelihood). */
const HINDI_FAST = new Set(foldHindi('रोज़ा रोज़े रोज़ों').split(' '));

/** Likewise हाथी (elephant) and हाथ (hand). */
const HINDI_ELEPHANT = new Set(foldHindi('हाथी हाथियों').split(' '));

/* ---------- Word index ---------- */

const K1 = 1.2;
const B = 0.75;
/** Longest stretch of index building, in milliseconds. */
const STEP = 24;
/** Words that tie a name to someone else: "Abu Musa", "daughter of Umar". */
const KIN = '(?:abu|abi|umm|ibn|bin|bint|ابو|ابي|ابا|ام|ابن|بن|بنت|अबू|इब्न|बिन|बिंत)';
const SON = '(?:ibn|bin|ابن|بن|इब्न|बिन)';

export class WordIndex {
  private postings = new Map<string, number[]>();
  private lengths: Uint16Array;
  private average = 1;
  private sorted: string[] = [];
  readonly lines: string[];

  private constructor(
    private readonly docs: string[],
    readonly language: Language,
  ) {
    this.lengths = new Uint16Array(docs.length);
    this.lines = new Array<string>(docs.length);
  }

  static of(docs: string[], language: Language): WordIndex {
    const index = new WordIndex(docs, language);
    docs.forEach((_, i) => index.add(i));
    return index.finish();
  }

  /** The same in short steps, with a pause between them for the screen. */
  static async inSteps(docs: string[], language: Language, pause: () => Promise<void>): Promise<WordIndex> {
    const index = new WordIndex(docs, language);
    let started = Date.now();
    for (let i = 0; i < docs.length; i++) {
      index.add(i);
      if (Date.now() - started > STEP) {
        await pause();
        started = Date.now();
      }
    }
    return index.finish();
  }

  private add(i: number) {
    const words = terms(this.docs[i], this.language);
    this.lengths[i] = words.length;
    this.lines[i] = ` ${words.join(' ')} `;
    // Postings hold the document once per occurrence.
    for (const w of words) {
      const list = this.postings.get(w);
      if (list) list.push(i);
      else this.postings.set(w, [i]);
    }
  }

  private finish(): this {
    this.average = this.lengths.reduce((a, b) => a + b, 0) / this.docs.length || 1;
    this.sorted = [...this.postings.keys()].sort();
    return this;
  }

  has(term: string): boolean {
    return this.postings.has(term);
  }

  /** Every distinct term, in order. */
  get vocabulary(): readonly string[] {
    return this.sorted;
  }

  /**
   * Documents naming someone by any of the phrases, with how often they do.
   * `alone` leaves out namesakes too, such as Yusuf ibn Abdullah for Prophet Yusuf.
   */
  withNames(phrases: string[], alone = false): Map<number, number> {
    const out = new Map<number, number>();
    for (const phrase of new Set(phrases)) {
      const words = phrase.split(' ');
      // The rarest word names the few documents worth reading in full.
      const lists = words.map((w) => this.postings.get(w));
      if (lists.some((l) => !l)) continue;
      const shortest = lists.reduce((a, b) => (b!.length < a!.length ? b : a))!;
      const name = new RegExp(`(?<! ${KIN}) ${phrase}(?= )${alone ? `(?! ${SON} )` : ''}`, 'g');
      for (const doc of new Set(shortest)) {
        const count = this.lines[doc].match(name)?.length ?? 0;
        if (count) out.set(doc, (out.get(doc) ?? 0) + count);
      }
    }
    return out;
  }

  /** Index terms beginning with a prefix, for a word still being typed. */
  private startingWith(prefix: string): string[] {
    let lo = 0;
    let hi = this.sorted.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.sorted[mid] < prefix) lo = mid + 1;
      else hi = mid;
    }
    const out: string[] = [];
    for (let i = lo; i < this.sorted.length && this.sorted[i].startsWith(prefix) && out.length < 40; i++) out.push(this.sorted[i]);
    return out;
  }

  /** BM25 score of every matching ayah, and how many of the query's terms each one contains. */
  score(query: string[], typing: boolean): { scores: Map<number, number>; matched: Map<number, number> } {
    const scores = new Map<number, number>();
    const matched = new Map<number, number>();
    const n = this.lengths.length;
    query.forEach((term, q) => {
      const seen = new Set<number>();
      const last = typing && q === query.length - 1 && term.length >= 2;
      const variants: [string, number][] = last ? this.startingWith(term).map((t) => [t, t === term ? 1 : 0.6]) : [[term, 1]];
      for (const [variant, weight] of variants) {
        const list = this.postings.get(variant);
        if (!list) continue;
        const counts = new Map<number, number>();
        for (const doc of list) counts.set(doc, (counts.get(doc) ?? 0) + 1);
        const idf = Math.log(1 + (n - counts.size + 0.5) / (counts.size + 0.5));
        for (const [doc, tf] of counts) {
          const norm = tf * (K1 + 1) / (tf + K1 * (1 - B + (B * this.lengths[doc]) / this.average));
          scores.set(doc, (scores.get(doc) ?? 0) + weight * idf * norm);
          if (!seen.has(doc)) {
            seen.add(doc);
            matched.set(doc, (matched.get(doc) ?? 0) + 1);
          }
        }
      }
    });
    return { scores, matched };
  }
}

/* ---------- Meaning index ---------- */

const floats = (b64: string) => {
  const bytes = fromBase64(b64);
  return new Float32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 4);
};
const signed = (b64: string) => {
  const bytes = fromBase64(b64);
  return new Int8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
};

/** Meaning vectors of a set of texts. */
export class MeaningIndex {
  private ayat: Int8Array;
  private scales: Float32Array;

  constructor(vectors: string, scales: string) {
    this.ayat = signed(vectors);
    this.scales = floats(scales);
  }

  get count(): number {
    return this.scales.length;
  }

  vectorOf(index: number): Float32Array {
    const out = new Float32Array(DIMENSIONS);
    const row = index * DIMENSIONS;
    for (let d = 0; d < DIMENSIONS; d++) out[d] = this.ayat[row + d] * this.scales[index];
    return out;
  }

  /** Cosine similarity of every ayah with a unit vector. */
  similarity(query: Float32Array): Float32Array {
    const out = new Float32Array(this.count);
    for (let i = 0; i < this.count; i++) {
      let dot = 0;
      const row = i * DIMENSIONS;
      for (let d = 0; d < DIMENSIONS; d++) dot += this.ayat[row + d] * query[d];
      out[i] = dot * this.scales[i];
    }
    return out;
  }
}

/* ---------- Search ---------- */

/** Meaning matches below this similarity are never shown. */
const MIN_MEANING = 0.35;
const MEANING_MARGIN = 0.1;
/** Reciprocal rank fusion constant. */
const RRF = 60;

export interface Texts {
  ar: string[];
  en: string[];
  ur: string[];
  hi: string[];
}

export class QuranSearch {
  readonly model: MeaningModel;
  private indexes: Partial<Record<Language, WordIndex>> = {};
  private meaning: MeaningIndex;
  /** Surah of each ayah, so that "similar" skips an ayah's own neighbours. */
  private surahOf: Uint8Array;

  constructor(
    private readonly texts: Texts,
    data: SearchData,
    surahStarts: readonly number[],
  ) {
    this.model = { pieces: new Map(data.pieces.map((p, i) => [p, i])), vectors: signed(data.vectors), scales: floats(data.scales) };
    this.meaning = new MeaningIndex(data.ayat, data.ayahScales);
    this.surahOf = new Uint8Array(texts.ar.length);
    surahStarts.forEach((start, s) => this.surahOf.fill(s + 1, start, surahStarts[s + 1] ?? texts.ar.length));
  }

  textsOf(language: Language): readonly string[] {
    return this.texts[language];
  }

  /** The word index of a language, built when first needed. */
  words(language: Language): WordIndex {
    return (this.indexes[language] ??= WordIndex.of(this.texts[language], language));
  }

  async prepare(language: Language, pause: () => Promise<void>): Promise<void> {
    this.indexes[language] ??= await WordIndex.inSteps(this.texts[language], language, pause);
  }

  /**
   * Ayat matching a query, best first. `typing` lets the last word match as a
   * prefix; `related` holds more English words of the subject, which count for less.
   */
  search(query: string, { limit = 50, typing = false, related = '' } = {}): SearchResult[] {
    const text = query.trim();
    if (!text) return [];
    const languages = languagesOf(text);

    // Words, best language per ayah; a whole-line match beats any word score.
    const lexical = new Map<number, { score: number; language: Language; line: boolean }>();
    for (const language of languages) {
      const index = this.words(language);
      const q = terms(text, language);
      if (!q.length) continue;
      const phrase = q.length >= 2 ? ` ${q.join(' ')}${typing ? '' : ' '}` : null;
      const { scores, matched } = index.score(q, typing);
      for (const [doc, score] of scores) {
        const isLine = phrase !== null && index.lines[doc].includes(phrase);
        const best = lexical.get(doc);
        // An ayah holding only one word of a longer query ranks below one holding most of them.
        const coverage = (matched.get(doc) ?? 0) / q.length;
        const total = score * (0.3 + 0.7 * coverage * coverage) + (isLine ? 1000 : 0);
        if (!best || total > best.score) lexical.set(doc, { score: total, language, line: isLine });
      }
    }
    if (related) {
      for (const [doc, score] of this.words('en').score(terms(related, 'en'), false).scores) {
        const best = lexical.get(doc);
        if (best) best.score += score * 0.4;
        else lexical.set(doc, { score: score * 0.4, language: 'en', line: false });
      }
    }
    const byWords = [...lexical.entries()].sort((a, b) => b[1].score - a[1].score);

    // Meaning: the query itself in English, helped by the theme of the best word matches.
    const english = `${languages.includes('en') ? text : ''} ${related}`.trim();
    const direct = english ? embed(english, this.model) : null;
    const top = byWords.slice(0, 3).map(([doc]) => this.meaning.vectorOf(doc));
    let vector = direct;
    if (top.length) {
      const blend = new Float32Array(DIMENSIONS);
      if (direct) blend.set(direct);
      for (const v of top) for (let d = 0; d < DIMENSIONS; d++) blend[d] += (v[d] * (direct ? 0.5 : 1)) / top.length;
      vector = unit(blend);
    }
    const byMeaning: number[] = [];
    if (vector) {
      const sim = this.meaning.similarity(vector);
      const order = Array.from(sim.keys()).sort((a, b) => sim[b] - sim[a]);
      // Scores run higher for some queries than others, so the cut-off sits
      // above what the top 1% of all ayat reach for this query.
      const floor = Math.max(MIN_MEANING, sim[order[Math.floor(order.length / 100)]] + MEANING_MARGIN);
      for (const i of order) {
        if (sim[i] < floor || byMeaning.length >= limit) break;
        byMeaning.push(i);
      }
    }
    const meant = new Set(byMeaning);

    const fused = new Map<number, number>();
    byWords.slice(0, 200).forEach(([doc, hit], rank) => fused.set(doc, (hit.line ? 1 : 0) + 1 / (RRF + rank)));
    byMeaning.forEach((doc, rank) => fused.set(doc, (fused.get(doc) ?? 0) + 0.8 / (RRF + rank)));

    return [...fused.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([index]) => {
        const hit = lexical.get(index);
        return hit ? { index, kind: hit.line ? 'line' : meant.has(index) ? 'both' : 'words', language: hit.language } : { index, kind: 'meaning' };
      });
  }

  /**
   * Ayat like one ayah: close in meaning, or sharing its rarer Arabic words,
   * leaving out the ayat right next to it.
   */
  similar(index: number, limit = 12): number[] {
    const near = (i: number) => this.surahOf[i] === this.surahOf[index] && Math.abs(i - index) <= 2;
    const sim = this.meaning.similarity(this.meaning.vectorOf(index));
    const byMeaning = Array.from(sim.keys())
      .filter((i) => !near(i))
      .sort((a, b) => sim[b] - sim[a])
      .slice(0, 100);
    const arabic = this.words('ar');
    const own = arabic.lines[index].trim().split(' ').filter(Boolean);
    const { scores } = arabic.score(own, false);
    const byWords = [...scores.entries()]
      .filter(([i]) => !near(i))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 100)
      .map(([i]) => i);
    const fused = new Map<number, number>();
    byMeaning.forEach((i, rank) => fused.set(i, 1 / (RRF + rank)));
    byWords.forEach((i, rank) => fused.set(i, (fused.get(i) ?? 0) + 1 / (RRF + rank)));
    return [...fused.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([i]) => i);
  }

}

/** Words of a displayed text that match the query, for highlighting. */
export function matcher(query: string, language: Language): (word: string) => boolean {
  const wanted = new Set(terms(query, language));
  return (word) => terms(word, language).some((w) => wanted.has(w));
}

