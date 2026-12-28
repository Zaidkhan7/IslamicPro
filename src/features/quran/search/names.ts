import { matchesSearch, SURAHS, type Surah } from '../quran';
import { foldArabic, isArabicScript, SON_OF } from './engine';
import { TOPICS, type Topic } from './topics';

export type Script = 'latin' | 'arabic' | 'hindi';

export interface Passage {
  surah: Surah;
  from: number;
  to: number;
  /** Index of the first ayah. */
  index: number;
}

export const scriptOf = (text: string): Script => (isArabicScript(text) ? 'arabic' : /[\u0900-\u097F]/.test(text) ? 'hindi' : 'latin');

/* ---------- Names in any spelling ---------- */

/** How a Latin word sounds, so that Omar and Umar, or Yousuf and Yusuf, are one name. */
export function sound(word: string): string {
  return word
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9]/g, '')
    .replace(/ph/g, 'f')
    .replace(/kh/g, 'k')
    .replace(/gh/g, 'g')
    .replace(/dh/g, 'd')
    .replace(/th/g, 't')
    .replace(/[qc](?!h)/g, 'k')
    .replace(/ee|ie|ea/g, 'i')
    .replace(/oo|ou/g, 'u')
    .replace(/o/g, 'u')
    .replace(/e/g, 'i')
    .replace(/w/g, 'v')
    .replace(/(.)\1+/g, '$1')
    .replace(/(?<=..)h$/, '');
}

export const LITTLE = new Set('the of a an al ul ar as ash at an and wa e i in to on for hazrat hazrath prophet nabi sayyidina sayyidna ibn bin'.split(' '));
/** Words that ask for something without saying what about. */
const ASKING = new Set(
  'what who whom whose where when why how is are was were do does did can could should would may must will tell show give find search explain me my i us we our you your about regarding related says say said saying mention mentioned mentions quran quraan koran quranic islam islamic allah muslim muslims ayah ayahs ayat ayats aya verse verses surah surahs sura hadith hadiths hadees hadis ahadith sunnah story stories tale incident event history meaning topic it that this there from with by has have had be been being s please any some all'.split(
    ' ',
  ),
);
const arabicSet = (list: string) => new Set(list.split(' ').map(foldArabic));
const ASKING_ARABIC = arabicSet(
  'قصة قصه قصص واقعة واقعہ واقعات آية آيات آیت آیات سورة سورۃ سورہ حديث حدیث احادیث القرآن قرآن قران حضرت سيدنا سیدنا نبي النبي نبی ما ماذا من كيف هل متى أين لماذا کیا کون کب کہاں کیوں کیسے بارے متعلق بتائیں بتاؤ عن في میں کا کی کے کو سے پر ہے ہیں اور و',
);
const ASKING_HINDI = new Set('क्या कौन कब कहाँ कहां क्यों कैसे किस्सा क़िस्सा कहानी वाक़िआ वाकया आयत आयतें हदीस सूरह सूरा क़ुरआन कुरान कुरआन हज़रत हजरत नबी बारे में बताओ बताएं का की के को से पर है हैं और'.split(' '));

/** Real words that sound like a name; they mean it only when searched alone. */
const ONLY_ALONE = new Set('lot job ad eve abel david mary ark flood fish pig race space stars fast hope test tests die ill juma jin ali saul hood will rich poor child problem truth lie lies loss periods'.split(' ').map(sound));

export function words(source: string): string[] {
  let text = source;
  const script = scriptOf(text);
  text = text.replace(SON_OF, ' ibn$1');
  if (script === 'latin') return (text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’‘`]/g, '').match(/[a-z0-9]+/g) ?? []);
  if (script === 'arabic') return foldArabic(text).match(/[\u0600-\u06FF]+/g) ?? [];
  return text.normalize('NFC').match(/[\u0900-\u0963\u0970-\u097F]+/g) ?? [];
}

export const isAsking = (w: string) => ASKING.has(w) || ASKING_ARABIC.has(w) || ASKING_HINDI.has(w);

/** The words of a name as compared: by sound, without little words. */
export function nameKey(text: string, keep?: ReadonlySet<string>): string[] {
  const script = scriptOf(text);
  const all = words(text);
  const key =
    script === 'latin'
      ? all.filter((w) => !LITTLE.has(w) || keep?.has(w)).map(sound)
      : script === 'arabic'
        ? all.map((w) => (w.length > 4 && w.startsWith('ال') ? w.slice(2) : w))
        : all.map((w) => w.normalize('NFD').replace(/[\u093C]/g, '').replace(/\u0901/g, '\u0902'));
  return key.filter(Boolean);
}

const REF = /^(\d+):(\d+)(?:-(\d+))?$/;
export function passagesOf(topic: Topic): Passage[] {
  return (topic.refs ?? '')
    .split(' ')
    .filter(Boolean)
    .map((ref) => {
      const [, s, from, to] = REF.exec(ref)!;
      const surah = SURAHS[Number(s) - 1];
      return { surah, from: Number(from), to: Number(to ?? from), index: surah.start + Number(from) - 1 };
    });
}

interface TopicName {
  topic: Topic;
  key: string[];
}
let topicNames: TopicName[] | null = null;
const allTopicNames = () => (topicNames ??= TOPICS.flatMap((topic) => topic.names.split('|').map((name) => ({ topic, key: nameKey(name) }))).filter((n) => n.key.length));

export const contains = (inside: string[], key: string[]) => {
  for (let i = 0; i + key.length <= inside.length; i++) if (key.every((w, j) => inside[i + j] === w)) return true;
  return false;
};

/**
 * Topics a search names: the whole search, or part of a longer one. `misspelt`
 * says which words may be off by a letter.
 */
export function topicsIn(query: string, misspelt?: (word: string) => boolean): { topic: Topic; whole: boolean }[] {
  const plain = words(query).filter((w) => !isAsking(w));
  const cores = [nameKey(query), nameKey(plain.join(' '))].filter((k) => k.length);
  if (misspelt) {
    const doubtful = new Set(plain.filter((w) => w.length >= 5 && misspelt(w)).map(sound));
    if (!doubtful.size) return [];
    const known = new Set(allTopicNames().flatMap((n) => n.key));
    const near = (w: string) => (doubtful.has(w) && !known.has(w) ? ([...known].find((k) => k.length >= 4 && k[0] === w[0] && distance(k, w, 1) === 1) ?? w) : w);
    cores.forEach((c, i) => (cores[i] = c.map(near)));
  }
  const whole = new Set<Topic>();
  const part = new Map<Topic, number>();
  for (const { topic, key } of allTopicNames()) {
    if (cores.some((c) => c.length === key.length && contains(c, key))) whole.add(topic);
    else if (!(key.length === 1 && ONLY_ALONE.has(key[0])) && cores.some((c) => contains(c, key))) part.set(topic, Math.max(part.get(topic) ?? 0, key.join('').length));
  }
  if (whole.size) return [...whole].slice(0, 3).map((topic) => ({ topic, whole: true }));
  return [...part].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([topic]) => ({ topic, whole: false }));
}

/** A place in the Quran: "2:255", "2 255", "surah 2 ayah 255" or "Yasin 12". */
export function placeIn(query: string): number | null {
  const text = query.trim().replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 15));
  const numbers = /^(?:surah?\s*)?(\d{1,3})(?:\s*[:.,/-]\s*|\s+(?:(?:ayah?|ayat|verse)\s*)?)(\d{1,3})$/i.exec(text);
  let surah = numbers ? SURAHS[Number(numbers[1]) - 1] : undefined;
  let ayah = numbers ? Number(numbers[2]) : 0;
  if (!numbers) {
    const named = /^(.*\D)\s*(\d{1,3})$/.exec(text);
    const name = named?.[1].replace(/\b(ayah?|ayat|verse)\b|[:.,]/gi, ' ').trim();
    if (!named || !name) return null;
    surah = surahsNamed(name)[0];
    ayah = Number(named[2]);
  }
  return surah && ayah >= 1 && ayah <= surah.ayahs ? surah.start + ayah - 1 : null;
}

/** Surahs known by exactly this name, or by its meaning. */
export function surahsNamed(query: string): Surah[] {
  const asked = /^\s*(surah?|soorah?|سورة|سورۃ|سورہ|सूरह|सूरा)\s+/i;
  const name = query.replace(asked, '').trim();
  const key = nameKey(name).join('');
  if (!key || /^\d+$/.test(name)) return [];
  const exact = SURAHS.filter((s) => [s.name, s.arabic, s.meaning].some((n) => nameKey(n).join('') === key));
  if (exact.length || !asked.test(query)) return exact;
  return SURAHS.filter((s) => matchesSearch(name, s.number, [s.name, s.arabic])).slice(0, 2);
}

/** Edits between two words, giving up beyond `max`. */
export function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before: number[] = [];
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1);
    }
    if (Math.min(...next) > max) return max + 1;
    [before, row] = [row, next];
  }
  return row[b.length];
}

