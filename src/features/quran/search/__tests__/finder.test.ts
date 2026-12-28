import hadithAr from '@/content/hadith/ar.json';
import hadithEn from '@/content/hadith/en.json';
import hadithHi from '@/content/hadith/hi.json';
import hadithUr from '@/content/hadith/ur.json';
import vectors from '@/content/hadith/vectors.json';
import arabic from '@/content/quran/arabic.json';
import en from '@/content/quran/en.hilali.json';
import enNotes from '@/content/quran/en.hilali.notes.json';
import hi from '@/content/quran/hi.umari.json';
import hiNotes from '@/content/quran/hi.umari.notes.json';
import data from '@/content/quran/search.json';
import ur from '@/content/quran/ur.junagarhi.json';
import urNotes from '@/content/quran/ur.junagarhi.notes.json';
import type { HadithTexts } from '@/features/hadith/hadith';
import { ayahIndex, locateAyah, SURAHS } from '@/features/quran/quran';
import { QuranSearch, WordIndex, terms } from '@/features/quran/search/engine';
import { distance, excerpt, Finder, passagesOf, placeIn, scriptOf, sound, topicsIn } from '@/features/quran/search/finder';
import { TOPICS } from '@/features/quran/search/topics';

const finder = new Finder(new QuranSearch({ ar: arabic.ayahs, en: en.ayahs, ur: ur.ayahs, hi: hi.ayahs }, data, SURAHS.map((s) => s.start)), vectors);
const EN = hadithEn.items as unknown as HadithTexts;

beforeAll(async () => {
  await finder.prepare('latin', { notes: { en: enNotes.notes }, hadith: { en: EN } });
  await finder.prepare('arabic', { notes: { ur: urNotes.notes }, hadith: { ar: hadithAr.items as unknown as HadithTexts, ur: hadithUr.items as unknown as HadithTexts } });
  await finder.prepare('hindi', { notes: { hi: hiNotes.notes }, hadith: { hi: hadithHi.items as unknown as HadithTexts } });
}, 60000);

const refs = (query: string, n = 6) =>
  finder.find(query).ayat.slice(0, n).map(({ index }) => {
    const { surah, ayah } = locateAyah(index);
    return `${surah.number}:${ayah}`;
  });
const ids = (query: string) => finder.find(query).topics.map((t) => t.topic.id);

describe('topics', () => {
  it('point to passages that exist', () => {
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(TOPICS.length);
    for (const topic of TOPICS)
      for (const p of passagesOf(topic)) {
        expect(p.surah).toBeDefined();
        expect(p.from).toBeGreaterThan(0);
        expect(p.to).toBeGreaterThanOrEqual(p.from);
        expect(p.to).toBeLessThanOrEqual(p.surah.ayahs);
      }
  });

  it('say a person is not named only when the Arabic text does not name them', () => {
    const index = WordIndex.of(arabic.ayahs, 'ar');
    // عمر and علي are also ordinary words (a life; upon me), المهدي is a guided person
    // and هاجر is "emigrated" (59:9).
    const ordinary = new Set(['umar', 'ali', 'mahdi', 'hajar']);
    for (const topic of TOPICS.filter((t) => t.unnamed && !ordinary.has(t.id))) {
      const names = topic.names.split('|').filter((n) => scriptOf(n) === 'arabic' && n !== 'امرأة العزيز' && n !== 'امرأة فرعون');
      expect([topic.id, [...index.withNames(names.map((n) => terms(n, 'ar').join(' '))).keys()]]).toEqual([topic.id, []]);
    }
  });

  it('are found by every one of their names', () => {
    for (const topic of TOPICS) for (const name of topic.names.split('|')) expect([name, topicsIn(name).length > 0]).toEqual([name, true]);
  });

  it('never leave a person without a result, but for the Mahdi, who is not in these sources', () => {
    for (const topic of TOPICS.filter((t) => t.unnamed && t.id !== 'mahdi')) {
      const found = finder.find(topic.names.split('|')[0]);
      expect([topic.id, found.ayat.length + found.hadith.length > 0]).toEqual([topic.id, true]);
    }
  });
});

describe('Finder', () => {
  it('finds the story of the elephant, its footnote and the hadith about it, in every language', () => {
    for (const query of ['people of the elephant', 'hadith about the elephant', 'abraha', 'أصحاب الفيل', 'اصحاب الفیل', 'हाथी वाले']) {
      const found = finder.find(query);
      expect(refs(query, 1)).toEqual(['105:1']);
      expect(found.hadith[0].id).toBe(Object.keys(EN).find((id) => EN[id][0].includes('elephants from Makkah')));
    }
    expect(finder.find('people of the elephant').ayat.find((a) => a.index === ayahIndex(105, 5))?.note?.text).toMatch(/Abrah/);
  });

  it('finds Umar however he is spelt, and does not take his son for him', () => {
    for (const query of ['umar', 'Omar', 'omer bin khattab', 'Hazrat Umar', 'who was umar', 'عمر', 'उमर']) {
      const found = finder.find(query);
      expect(ids(query)).toEqual(['umar']);
      expect(found.ayat.length).toBeGreaterThan(5);
      expect(found.ayat.every((a) => a.kind === 'note')).toBe(true);
      expect(found.hadith.length).toBeGreaterThan(5);
    }
    expect(ids('ibn umar')).toEqual([]);
  });

  it('knows places and surah names', () => {
    for (const query of ['2:255', '2 255', 'surah 2 ayah 255', 'baqarah 255', '٢:٢٥٥']) expect(refs(query)).toEqual(['2:255']);
    expect(placeIn('2:999')).toBeNull();
    expect(finder.find('surah rahman').surahs.map((s) => s.number)).toEqual([55]);
    expect(finder.find('yasin').surahs.map((s) => s.number)).toEqual([36]);
  });

  it('understands subjects, feelings and questions', () => {
    expect(ids('namaz')).toEqual(['prayer']);
    expect(refs('how to do wudu', 2)).toEqual(['5:6', '4:43']);
    expect(refs('can muslims drink alcohol', 3)).toEqual(expect.arrayContaining(['5:90', '2:219']));
    expect(refs('what does the quran say about backbiting', 2)).toContain('49:12');
    expect(refs('i feel sad and alone')).toEqual(expect.arrayContaining(['93:3', '3:139']));
    expect(refs('والدین کے حقوق', 3)).toContain('17:23');
  });

  it('puts misspelt words right', () => {
    expect(ids('patiance')).toEqual(['patience']);
    expect(ids('forgivness')).toEqual(['repentance']);
    expect(distance('patiance', 'patience', 2)).toBe(1);
    expect(sound('Yousuf')).toBe(sound('Yusuf'));
  });

  it('finds a well-known hadith from memory', () => {
    const found = finder.find('actions are by intentions');
    expect(EN[found.hadith[0].id][1]).toMatch(/intention/);
  });

  it('offers help and hope to someone in danger', () => {
    for (const query of ['i want to die', 'I want to kill myself', 'suicide']) {
      const found = finder.find(query);
      expect(found.topics.some((t) => t.topic.support)).toBe(true);
      expect(refs(query, 1)).toEqual(['39:53']);
      expect(found.hadith).toEqual([]);
    }
  });

  it('cuts a footnote between words, around the match', () => {
    const cut = excerpt(`${'word '.repeat(200)}Umar ${'word '.repeat(200)}`, (w) => w === 'Umar');
    expect(cut).toMatch(/^… .*Umar.* …$/);
    expect(cut.length).toBeLessThan(400);
  });

  it('returns nothing for an empty search', () => {
    expect(finder.find('  ')).toMatchObject({ ayat: [], hadith: [], topics: [] });
  });
});
