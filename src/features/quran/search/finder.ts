import type { HadithTexts } from '@/features/hadith/hadith';

import type { Surah } from '../quran';
import { answerTo, sourcesOf, type Answer } from './answers';
import { embed } from './embedding';
import { languagesOf, MeaningIndex, type Language, QuranSearch, type SearchResult, terms, WordIndex } from './engine';
import { distance, isAsking, LITTLE, nameKey, passagesOf, placeIn, scriptOf, sound, surahsNamed, topicsIn, words, type Passage, type Script } from './names';
import { TOPICS, type Topic } from './topics';

export { distance, passagesOf, placeIn, scriptOf, sound, surahsNamed, topicsIn, type Passage, type Script } from './names';

/**
 * Understands what a search is for, then gathers the best ayat and hadith.
 *
 *  1. A place ("2:255", "Yasin 12") or the name of a surah.
 *  2. A name, story or subject, in any usual spelling or script (topics.ts).
 *  3. A misspelt word, matched to the nearest word that the texts do contain.
 *  4. The words and meaning of the ayat (engine.ts), of the scholars' footnotes
 *     on them, and of the hadith.
 *
 * It only finds and orders the bundled texts; nothing is written by the app.
 */

/** Texts needed to search in one script, loaded when first used. */
export interface ScriptTexts {
  /** Footnotes by ayah index, for each language. */
  notes: Partial<Record<Language, Record<string, string>>>;
  hadith: Partial<Record<Language, HadithTexts>>;
}

export interface HadithVectors {
  ids: string[];
  vectors: string;
  scales: string;
}

export interface FoundAyah extends Omit<SearchResult, 'kind'> {
  kind: SearchResult['kind'] | 'topic' | 'note' | 'source';
  /** The part of a footnote that matched. */
  note?: { text: string; language: Language };
}

export interface FoundHadith {
  id: string;
  language: Language;
}

export interface Found {
  /** A short answer, when the search is a simple question the app has one for. */
  answer?: Answer;
  /** The query with misspelt words put right, when that changed it. */
  corrected?: string;
  surahs: Surah[];
  topics: { topic: Topic; passages: Passage[] }[];
  ayat: FoundAyah[];
  hadith: FoundHadith[];
  /** Words to mark in the results. */
  marks: string;
  /** The search asks for hadith, so they come first. */
  hadithFirst: boolean;
}

/* ---------- Finder ---------- */

const RRF = 60;
const NOTE_LENGTH = 280;

interface Ready {
  notes: { language: Language; index: WordIndex; at: number[]; texts: string[] }[];
  hadith: { language: Language; index: WordIndex; titles: WordIndex }[];
  /** Every word of the English texts as written, with how often it occurs. */
  spelling: Map<string, number>;
}

export class Finder {
  private ready: Partial<Record<Script, Ready>> = {};
  private hadithMeaning: MeaningIndex;

  constructor(
    readonly quran: QuranSearch,
    private readonly vectors: HadithVectors,
  ) {
    this.hadithMeaning = new MeaningIndex(vectors.vectors, vectors.scales);
  }

  /** Builds the indexes of one script a piece at a time, so the screen stays responsive. Footnotes, the longest part, come last. */
  async prepare(script: Script, texts: ScriptTexts, pause: () => Promise<void> = async () => {}): Promise<void> {
    if (this.ready[script]) return;
    const out: Ready = { notes: [], hadith: [], spelling: new Map() };
    const languages = languagesOf(script === 'arabic' ? 'ا' : script === 'hindi' ? 'अ' : 'a');
    for (const language of languages) {
      await this.quran.prepare(language, pause);
      const hadith = texts.hadith[language];
      if (!hadith) continue;
      const list = this.vectors.ids.map((id) => hadith[id]);
      out.hadith.push({
        language,
        index: await WordIndex.inSteps(list.map((h) => (h ? `${h[0]} \n ${h[1]}` : '')), language, pause),
        titles: await WordIndex.inSteps(list.map((h) => h?.[0] ?? ''), language, pause),
      });
    }
    for (const language of languages) {
      const notes = texts.notes[language];
      if (notes) {
        const at = Object.keys(notes).map(Number);
        const lines = at.map((i) => notes[i]);
        out.notes.push({ language, index: await WordIndex.inSteps(lines, language, pause), at, texts: lines });
      }
    }
    if (script === 'latin') {
      for (const text of [...this.quran.textsOf('en'), ...Object.values(texts.hadith.en ?? {}).map((h) => h[1])]) {
        for (const w of words(text)) if (w.length > 3) out.spelling.set(w, (out.spelling.get(w) ?? 0) + 1);
      }
      await pause();
    }
    this.ready[script] = out;
  }

  isReady(script: Script): boolean {
    return !!this.ready[script];
  }

  /** A word that is neither English nor in the texts, so probably a slip. */
  private readonly misspelt = (word: string): boolean => !this.quran.model.pieces.has(word) && !this.ready.latin?.spelling.has(word);

  /** The nearest word the texts contain, for a word none of them does. */
  private correct(word: string, typing: boolean): string {
    const ready = this.ready.latin;
    // A real English word that the texts do not hold is not a mistake: its meaning is compared instead.
    if (!ready || word.length < 4 || /\d/.test(word) || !this.misspelt(word)) return word;
    const [term] = terms(word, 'en');
    if (!term || this.quran.words('en').has(term) || ready.notes.some((n) => n.index.has(term))) return word;
    let best = word;
    let least = word.length >= 7 ? 2.5 : 1.5;
    let count = 0;
    const heard = sound(word);
    for (const [known, times] of ready.spelling) {
      if (typing && known.startsWith(word)) return word;
      if (sound(known[0]) !== heard[0]) continue;
      const d = sound(known) === heard ? 0.5 : distance(word, known, Math.floor(least));
      if (d < least || (d === least && best !== word && times > count)) [best, least, count] = [known, d, times];
    }
    return best;
  }

  find(query: string, { limit = 40, typing = false } = {}): Found {
    const text = query.trim();
    const script = scriptOf(text);
    const none: Found = { surahs: [], topics: [], ayat: [], hadith: [], marks: text, hadithFirst: false };
    const ready = this.ready[script];
    if (!text || !ready) return none;

    const place = placeIn(text);
    if (place !== null) return { ...none, ayat: [{ index: place, kind: 'topic' }] };

    const all = words(text);
    const hadithFirst = /\b(hadith|hadees|hadis|ahadith|sunnah)s?\b|حديث|حدیث|हदीस/i.test(text);
    const answer = answerTo(text, this.quran.textsOf('ar')) ?? undefined;
    let topics = answer?.topic ? [{ topic: answer.topic, whole: true }] : answer ? [] : topicsIn(text);
    if (!answer && !topics.length && script === 'latin') topics = topicsIn(text, this.misspelt);
    const surahs = answer?.surah ? [answer.surah] : answer ? [] : surahsNamed(text);

    // What is left once "what does the Quran say about" and the like are taken away.
    let core = all.filter((w) => !isAsking(w));
    if (!core.length) core = all;
    let corrected: string | undefined;
    if (!answer && script === 'latin' && !topics.length && !surahs.length) {
      const right = core.map((w, i) => (LITTLE.has(w) ? w : this.correct(w, typing && i === core.length - 1)));
      if (right.some((w, i) => w !== core[i])) {
        core = right;
        corrected = right.join(' ');
        topics = topicsIn(corrected);
      }
    }
    if (!answer && !topics.length && !surahs.length && script === 'latin') topics = this.topicsLike(core.join(' '));

    const whole = topics.filter((t) => t.whole).map((t) => t.topic);
    const bySurah = !whole.length && surahs.length > 0 && !isMeaningOnly(text, surahs);
    const people = whole.length > 0 && whole.every((t) => t.person);
    const languages = languagesOf(text);
    const phrasesFor = (language: Language) =>
      whole.flatMap((t) =>
        (t.find ?? t.names)
          .split('|')
          .filter((n) => scriptOf(n) === script)
          .map((n) => terms(n, language).join(' '))
          .filter(Boolean),
      );
    // A prophet's name was given to many; a Companion is known with his father's name.
    const alone = people && whole.every((t) => !t.unnamed && t.id !== 'isa' && t.id !== 'zayd');
    const related = topics.map((t) => t.topic.words ?? '').join(' ').trim();
    // Marks in the script of the search; for a topic, its own words.
    const marks = whole.length ? [...whole.flatMap((t) => (t.find ?? t.names).split('|').filter((n) => scriptOf(n) === script && !n.includes(' '))), script === 'latin' ? related : '', people ? '' : core.join(' ')].join(' ') : core.join(' ');

    /* Ayat */
    const score = new Map<number, number>();
    const found = new Map<number, FoundAyah>();
    const add = (ayah: FoundAyah, points: number) => {
      score.set(ayah.index, (score.get(ayah.index) ?? 0) + points);
      const had = found.get(ayah.index);
      if (!had) found.set(ayah.index, ayah);
      else if (ayah.note && !had.note) had.note = ayah.note;
    };

    const passages = topics.map((t) => ({ ...t, passages: passagesOf(t.topic) }));
    let order = 0;
    const cited = answer ? sourcesOf(answer) : { ayat: [], hadith: [] };
    cited.ayat.forEach((index, rank) => add({ index, kind: 'source' }, 5 - rank / 100));
    for (const { whole: isWhole, passages: list } of passages)
      for (const p of list)
        for (let i = p.from; i <= p.to && i < p.from + (p.to - p.from < 6 ? 6 : 1); i++)
          add({ index: p.surah.start + i - 1, kind: 'topic' }, isWhole ? 1 - order++ / 1000 : 1.2 / (RRF + order++));

    if (bySurah) for (const s of surahs) for (let i = 0; i < Math.min(5, s.ayahs); i++) add({ index: s.start + i, kind: 'topic' }, 1 - order++ / 1000);
    const support = topics.some((t) => t.topic.support);
    if (bySurah || support) {
      // The surah itself, or the hopeful passages alone, are the answer.
    } else if (people) {
      const unnamed = whole.every((t) => t.unnamed);
      if (!unnamed)
        for (const language of languages) {
          const hits = [...this.quran.words(language).withNames(phrasesFor(language))].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
          hits.forEach(([index], rank) => add({ index, kind: 'words', language }, 0.5 + 1 / (RRF + rank)));
        }
    } else {
      // Every word counts in a search with a subject inside it; the asking words do not.
      const own = this.quran.search(text, { limit: 5, typing }).filter((r) => r.kind === 'line');
      own.forEach((r, rank) => add(r, 2 - rank / 100));
      this.quran.search(core.join(' '), { limit: whole.length ? 15 : limit, typing, related }).forEach((r, rank) => add(r, 1 / (RRF + rank)));
    }

    for (const { language, index, at, texts } of bySurah || support ? [] : ready.notes) {
      let hits: [number, number][];
      if (people) hits = [...index.withNames(phrasesFor(language), alone)].map(([d, n]): [number, number] => [d, n / Math.sqrt(texts[d].length)]);
      else {
        const q = terms(core.join(' '), language);
        const { scores, matched } = index.score([...q, ...(language === 'en' ? terms(related, 'en') : [])], typing && !related);
        // A note is long, so it counts only when it holds most of the search.
        const needed = Math.max(1, Math.ceil(q.length * 0.7));
        hits = [...scores].filter(([d]) => (matched.get(d) ?? 0) >= needed);
      }
      const match = matcherFor(marks, language);
      hits
        .sort((a, b) => b[1] - a[1])
        .slice(0, people ? limit : 12)
        .forEach(([doc], rank) => {
          const note = { text: excerpt(texts[doc], match), language };
          add({ index: at[doc], kind: 'note', note }, (people ? 0.3 : 0) + 0.7 / (RRF + rank));
        });
    }

    const ayat = [...found.values()].sort((a, b) => score.get(b.index)! - score.get(a.index)!).slice(0, limit);
    let hadith: { list: FoundHadith[]; sure: boolean } = { list: [], sure: false };
    if (people) hadith.list = this.hadithNaming(ready, phrasesFor, alone);
    else if (bySurah) hadith.list = this.hadithNaming(ready, (l) => surahs.flatMap((s) => ['surat', 'surah'].map((w) => terms(`${w} ${l === 'en' ? s.name : s.arabic}`, l).join(' '))), false);
    else if (!support) {
      // For a subject, look for its own words; "people of the elephant" is not about people.
      const own = whole.flatMap((t) => t.names.split('|').filter((n) => !/\s/.test(n) && scriptOf(n) === script)).join(' ');
      hadith = this.hadithAbout(ready, whole.length && (related || own) ? '' : core.join(' '), related, whole.length && script !== 'latin' ? own : '', typing);
    }
    const listed = new Set(cited.hadith);
    hadith.list = [...cited.hadith.map((id) => ({ id, language: ready.hadith[0].language })), ...hadith.list.filter((h) => !listed.has(h.id))];
    return {
      answer,
      corrected,
      surahs,
      topics: passages.map(({ topic, passages: list }) => ({ topic, passages: list })),
      ayat,
      hadith: hadith.list,
      marks,
      hadithFirst: hadithFirst || (!topics.length && !surahs.length && hadith.sure && ayat[0]?.kind !== 'line'),
    };
  }

  /** Subjects close in meaning to a search that names none. */
  private topicsLike(text: string): { topic: Topic; whole: boolean }[] {
    const vector = embed(text, this.quran.model);
    if (!vector) return [];
    this.topicVectors ??= TOPICS.filter((t) => !t.person && !t.support).flatMap((topic) => {
      const names = topic.names.split('|').filter((n) => scriptOf(n) === 'latin' && n.includes(' '));
      return [topic.en, ...names].flatMap((n) => {
        const v = embed(n, this.quran.model);
        return v ? [{ topic, v }] : [];
      });
    });
    let best: Topic | null = null;
    let top = 0.72;
    for (const { topic, v } of this.topicVectors) {
      let dot = 0;
      for (let d = 0; d < v.length; d++) dot += v[d] * vector[d];
      if (dot > top) [best, top] = [topic, dot];
    }
    return best ? [{ topic: best, whole: false }] : [];
  }
  private topicVectors: { topic: Topic; v: Float32Array }[] | null = null;

  /** Hadith about a person: naming them in the title, or more than once. */
  private hadithNaming(ready: Ready, phrasesFor: (l: Language) => string[], alone: boolean): FoundHadith[] {
    const points = new Map<number, { score: number; language: Language }>();
    for (const { language, index, titles } of ready.hadith) {
      const phrases = phrasesFor(language);
      const inTitle = titles.withNames(phrases, alone);
      for (const [doc, n] of index.withNames(phrases, alone)) {
        const score = (inTitle.has(doc) ? 5 : 0) + Math.min(n, 5);
        if (score > (points.get(doc)?.score ?? 0)) points.set(doc, { score, language });
      }
    }
    return this.best(points, 0);
  }

  /** Hadith on a subject, by words and meaning. `text` must mostly be present; any of `related` and `names` will do. */
  private hadithAbout(ready: Ready, text: string, related: string, names: string, typing: boolean): { list: FoundHadith[]; sure: boolean } {
    const points = new Map<number, { score: number; language: Language }>();
    let sure = false;
    const english = `${scriptOf(text) === 'latin' ? text : ''} ${related}`.trim();
    const vector = english ? embed(english, this.quran.model) : null;
    const near = vector ? this.hadithMeaning.similarity(vector) : null;
    for (const { language, index, titles } of ready.hadith) {
      const q = terms(text, language);
      const more = [...new Set([...(language === 'en' ? terms(related, 'en') : []), ...terms(names, language)])].filter((t) => !q.includes(t));
      const body = index.score(q, typing && !related);
      const title = titles.score(q, false);
      const extra = index.score(more, false).scores;
      const extraTitle = titles.score(more, false).scores;
      for (const doc of new Set([...body.scores.keys(), ...extra.keys()])) {
        const coverage = q.length ? (body.matched.get(doc) ?? 0) / q.length : 0;
        const inTitle = q.length ? (title.matched.get(doc) ?? 0) / q.length : 0;
        const score = (body.scores.get(doc) ?? 0) * coverage + (title.scores.get(doc) ?? 0) * inTitle + ((extra.get(doc) ?? 0) + (extraTitle.get(doc) ?? 0)) * (q.length ? 0.4 : 1);
        if (q.length > 1 && inTitle === 1) sure = true;
        if (score > (points.get(doc)?.score ?? 0)) points.set(doc, { score, language });
      }
    }
    near?.forEach((sim, doc) => {
      const had = points.get(doc);
      if (had) had.score *= 0.5 + Math.max(0, sim);
      else if (sim > 0.6) points.set(doc, { score: sim * 4, language: ready.hadith[0].language });
    });
    return { list: this.best(points, 0.4), sure };
  }

  /** The best hadith, leaving out those far weaker than the first rather than padding the list. */
  private best(points: Map<number, { score: number; language: Language }>, share: number): FoundHadith[] {
    const ranked = [...points].sort((a, b) => b[1].score - a[1].score);
    const floor = share && Math.max(2, (ranked[0]?.[1].score ?? 0) * share);
    return ranked.filter(([, p]) => p.score >= floor).slice(0, 30).map(([doc, { language }]) => ({ id: this.vectors.ids[doc], language }));
  }
}

/** Whether a search is a surah's meaning ("light"), which may be meant as an ordinary word. */
function isMeaningOnly(query: string, surahs: Surah[]): boolean {
  if (/^\s*(surah?|soorah?|سورة|سورۃ|سورہ|सूरह|सूरा)\s/i.test(query)) return false;
  const key = nameKey(query).join('');
  return surahs.every((s) => [s.name, s.arabic].every((n) => nameKey(n).join('') !== key));
}

const matcherFor = (marks: string, language: Language) => {
  const wanted = new Set(terms(marks, language));
  return (word: string) => terms(word, language).some((w) => wanted.has(w));
};

/** The part of a footnote around its first matching word, cut between words. */
export function excerpt(note: string, isMatch: (word: string) => boolean): string {
  const text = note.replace(/^\s*\[\d+\]\s*/, '').replace(/\s+/g, ' ').trim();
  if (text.length <= NOTE_LENGTH) return text;
  const parts = text.split(' ');
  const first = Math.max(0, parts.findIndex(isMatch));
  let from = first;
  let length = 0;
  while (from > 0 && length < NOTE_LENGTH / 4) length += parts[--from].length + 1;
  let to = from;
  for (length = 0; to < parts.length && length < NOTE_LENGTH; to++) length += parts[to].length + 1;
  return `${from ? '… ' : ''}${parts.slice(from, to).join(' ')}${to < parts.length ? ' …' : ''}`;
}
