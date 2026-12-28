import hadithAr from '@/content/hadith/ar.json';
import hadithEn from '@/content/hadith/en.json';
import vectors from '@/content/hadith/vectors.json';
import arabic from '@/content/quran/arabic.json';
import en from '@/content/quran/en.hilali.json';
import hi from '@/content/quran/hi.umari.json';
import data from '@/content/quran/search.json';
import ur from '@/content/quran/ur.junagarhi.json';
import type { HadithTexts } from '@/features/hadith/hadith';
import { ayahIndex, locateAyah, SURAHS } from '@/features/quran/quran';
import { answerTo, EVENTS, FACTS, indexOfRef, PEOPLE, timesNamed } from '@/features/quran/search/answers';
import { QuranSearch } from '@/features/quran/search/engine';
import { Finder } from '@/features/quran/search/finder';
import { TOPICS } from '@/features/quran/search/topics';

const answer = (query: string) => answerTo(query, arabic.ayahs);
const text = (query: string) => answer(query)?.text.en ?? null;

describe('short answers', () => {
  it('answer when someone was born', () => {
    for (const q of ['when was muhammad born', 'When was Prophet Muhammad (PBUH) born?', 'when was the prophet born', 'prophet kab paida hue', 'متى ولد النبي', 'نبی کب پیدا ہوئے', 'नबी कब पैदा हुए'])
      expect([q, text(q)]).toEqual([q, expect.stringContaining('Year of the Elephant')]);
  });

  it('answer when someone died, in any usual spelling', () => {
    for (const q of ['when did omar die', 'when did umar die', 'who killed umar', 'can you tell me when omar died', 'متى توفي عمر', 'حضرت عمر کی وفات کب ہوئی', 'उमर की मौत कब हुई'])
      expect([q, text(q)]).toEqual([q, expect.stringContaining('23 AH')]);
    expect(text('when did hazrat ali die')).toContain('40 AH');
    expect(text('when did hussain die')).toContain('Karbala');
    expect(text('when did jesus die')).toContain('neither killed nor crucified');
    expect(text('when was yusuf born')).toContain('does not give a date');
  });

  it('list the battles, and say the list is not complete', () => {
    for (const q of ['list all the battles in islam', 'how many battles did the prophet fight', 'غزوات النبي']) {
      expect(answer(q)?.items).toHaveLength(9);
      expect(answer(q)?.more?.en).toContain('not every battle');
    }
    expect(text('when was the battle of badr')).toContain('2 AH');
    expect(text('how many muslims fought in badr')).toContain('319');
  });

  it('count in the Quran text', () => {
    expect(text('how many surahs are in the quran')).toContain('114');
    expect(text('how many ayahs in surah baqarah')).toContain('286');
    expect(text('shortest surah in quran')).toContain('Al-Kawthar');
    const counts = {
      musa: 136, pharaoh: 74, ibrahim: 69, nuh: 43, maryam: 34, yusuf: 27, lut: 27, adam: 25, isa: 25, harun: 20, sulayman: 17, ishaq: 17, dawud: 16, yaqub: 16,
      ismail: 12, iblis: 11, zakariya: 7, haman: 6, muhammad: 4, yunus: 4, ayyub: 4, qarun: 4, jibril: 3, idris: 2, luqman: 2, zayd: 1,
    };
    expect(Object.fromEntries(Object.keys(counts).map((id) => [id, timesNamed(id, arabic.ayahs)]))).toEqual(counts);
    expect(timesNamed('umar', arabic.ayahs)).toBeNull();
  });

  it('stay away from names, stories, feelings and lines of the Quran', () => {
    for (const q of [
      'umar', 'stories about umar', 'story of yusuf', 'people of the elephant', 'i feel sad and alone', 'i want to die', 'how to control my anger', 'what happens after death',
      'surah rahman', 'when the earth is shaken', 'is war allowed in islam', 'how many wives can a man have', 'kab ibn malik', 'war', 'who are called to spend in',
      'أُو۟لَٰٓئِكَ عَلَىٰ هُدًى مِّن رَّبِّهِمْ', 'فتوكل على الله',
    ])
      expect([q, text(q)]).toEqual([q, null]);
  });

  it('each cite sources that exist', () => {
    const all = [...PEOPLE, ...EVENTS, ...FACTS];
    const texts = { en: hadithEn.items as Record<string, unknown>, ar: hadithAr.items as Record<string, unknown> };
    const valid = (ref: string) => locateAyah(indexOfRef(ref)).surah.number === Number(ref.split(':')[0]);
    for (const { sources } of all) {
      expect(sources.length).toBeGreaterThan(0);
      for (const s of sources) {
        if (s.kind === 'quran') expect([s.ref, valid(s.ref)]).toEqual([s.ref, true]);
        if (s.kind === 'hadith') expect([s.id, s.id in texts.en, s.id in texts.ar]).toEqual([s.id, true, true]);
        if (s.kind === 'web') expect(s.url).toMatch(/^https:\/\//);
      }
    }
    for (const { items } of FACTS) for (const { ref } of items ?? []) if (ref) expect([ref, valid(ref)]).toEqual([ref, true]);
    const topics = new Set(TOPICS.map((t) => t.id));
    for (const { topic } of [...EVENTS, ...FACTS]) if (topic) expect([topic, topics.has(topic)]).toEqual([topic, true]);
  });

  it('come with their sources first in the results', async () => {
    const finder = new Finder(new QuranSearch({ ar: arabic.ayahs, en: en.ayahs, ur: ur.ayahs, hi: hi.ayahs }, data, SURAHS.map((s) => s.start)), vectors);
    await finder.prepare('latin', { notes: {}, hadith: { en: hadithEn.items as unknown as HadithTexts } });
    const found = finder.find('when was muhammad born');
    expect(found.answer).toBeDefined();
    expect(found.ayat[0]).toMatchObject({ index: ayahIndex(33, 40), kind: 'source' });
    expect(found.hadith[0].id).toBe('10975');
    expect(finder.find('umar').answer).toBeUndefined();
  }, 60000);
});
