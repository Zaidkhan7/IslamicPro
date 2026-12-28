/**
 * Copies the Arabic wording of the Hajj and Umrah duas out of the hadith that
 * report them, so that none of it is typed by hand (docs/CONTENT_POLICY.md).
 *
 *   node scripts/build-hajj-duas.mjs      (needs a network connection)
 *
 * Source: https://github.com/fawazahmed0/hadith-api (major version 1).
 * Each entry is cut between two plain-letter markers in the hadith text.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/';

/** book, record number in the source, first words, last words (without vowel marks). */
const CUTS = {
  talbiyah: ['bukhari', 1549, 'لبيك اللهم لبيك', 'والملك، لا شريك لك'],
  labbaykHajj: ['bukhari', 1570, 'لبيك اللهم لبيك بالحج', 'بالحج'],
  labbaykUmrah: ['muslim', 2995, 'لبيك عمرة', 'عمرة'],
  sacrifice: ['abudawud', 2810, 'بسم الله والله أكبر', 'أكبر'],
  enterMosque: ['muslim', 1652, 'اللهم افتح لي', 'رحمتك'],
  leaveMosque: ['muslim', 1652, 'اللهم إني أسألك من فضلك', 'فضلك'],
  safaBegin: ['muslim', 2951, 'أبدأ بما بدأ الله به', 'الله به'],
  safaDhikr: ['muslim', 2951, 'لا إله إلا الله وحده لا شريك له له الملك', 'الأحزاب وحده'],
  arafahDhikr: ['tirmidhi', 3585, 'لا إله إلا الله وحده لا شريك له له الملك', 'قدير'],
};

/** Parts of an ayah, by word position: [surah, ayah, first word, last word]. Taken from the bundled Quran text. */
const AYAT = {
  rabbana: [2, 201, 4, 99],
  maqam: [2, 125, 7, 11],
  safaAyah: [2, 158, 1, 6],
};

/** The source misprints one vowel: "kalli" for "kulli". Corrected here so that the change is visible. */
const FIXES = { safaDhikr: [/ك\u064E(ل[\u064B-\u0652]+ ش)/, 'ك\u064F$1'] };

const MARK = /[ً-ٰٟـ‎‏]/;

/** Plain letters plus, for each, its position in the original text. */
function plain(text) {
  const at = [];
  let out = '';
  for (let i = 0; i < text.length; i++) {
    if (MARK.test(text[i])) continue;
    out += text[i];
    at.push(i);
  }
  return { out, at };
}

const books = {};
async function hadith(book, number) {
  books[book] ??= (await (await fetch(`${BASE}ara-${book}.min.json`)).json()).hadiths;
  const found = books[book].find((h) => h.hadithnumber === number);
  if (!found) throw new Error(`${book} ${number} is missing from the source`);
  return found.text.replace(/\s+/g, ' ');
}

const result = {};
for (const [id, [book, number, first, last]] of Object.entries(CUTS)) {
  const text = await hadith(book, number);
  const { out, at } = plain(text);
  const start = out.indexOf(first);
  const end = out.indexOf(last, start) + last.length;
  if (start < 0 || end < start + last.length) throw new Error(`Markers not found for ${id}`);
  // `at[end]` is the next letter, so marks on the final letter are kept.
  let arabic = text.slice(at[start], at[end]).replace(/[‎‏"]/g, '').replace(/[\s.،]+$/, '').trim();
  if (FIXES[id]) {
    const fixed = arabic.replace(...FIXES[id]);
    if (fixed === arabic) throw new Error(`Fix no longer applies to ${id}`);
    arabic = fixed;
  }
  result[id] = arabic;
}

const load = (name) => JSON.parse(readFileSync(new URL(`../src/content/quran/${name}.json`, import.meta.url), 'utf8'));
const { ayahs } = load('arabic');
const { surahs } = load('index');
for (const [id, [surah, ayah, from, to]] of Object.entries(AYAT)) {
  result[id] = ayahs[surahs[surah - 1].start + ayah - 1].split(' ').slice(from - 1, to).join(' ');
}

const dir = new URL('../src/content/hajj/', import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL('duas.json', dir), `${JSON.stringify(result, null, 2)}\n`);
console.log(result);
