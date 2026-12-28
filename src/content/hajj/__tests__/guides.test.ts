import arabic from '@/content/quran/arabic.json';
import { ayahIndex, locateAyah } from '@/features/quran/quran';

import { DUAS, duasOf, getDua, getHadith, GUIDES, HADITH, type Dua, type DuaId, type HadithId } from '../guides';

const parse = (key: string) => key.split(':').map(Number) as [number, number];
const steps = Object.values(GUIDES).flatMap((g) => g.steps);

describe('Hajj and Umrah guides', () => {
  it('cites a hadith for every step', () => {
    for (const step of steps) expect([step.id, step.hadith.length > 0]).toEqual([step.id, true]);
  });

  it('describes every animation in words', () => {
    for (const step of steps) expect([step.id, !!step.scene]).toEqual([step.id, !!step.sceneCaption]);
  });

  it('links only to ayat that exist', () => {
    for (const { ayah } of [...Object.values(DUAS), ...Object.values(HADITH)]) {
      const [surah, number] = parse(ayah);
      const found = locateAyah(ayahIndex(surah, number));
      expect([found.surah.number, found.ayah]).toEqual([surah, number]);
    }
  });

  it('quotes Quranic duas exactly from the linked ayah', () => {
    const quoted = (Object.values(DUAS) as Dua[]).filter((d) => d.fromQuran);
    expect(quoted).toHaveLength(3);
    for (const dua of quoted) expect(arabic.ayahs[ayahIndex(...parse(dua.ayah))]).toContain(dua.arabic);
  });

  it('matches each reference number to its link', () => {
    for (const h of Object.values(HADITH)) expect(h.slug).toMatch(new RegExp(`:${h.reference.split(' ').pop()}[a-z]?$`));
  });

  it('uses every dua and hadith', () => {
    const used = new Set(steps.flatMap((s) => [...s.duas.map(getDua), ...s.hadith.map(getHadith)] as object[]));
    const all = [...(Object.keys(DUAS) as DuaId[]).map(getDua), ...(Object.keys(HADITH) as HadithId[]).map(getHadith)];
    expect(all.filter((x) => !used.has(x))).toEqual([]);
  });

  it('lists each dua of a guide once', () => {
    const ids = duasOf(GUIDES.umrah);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain('safaDhikr');
  });
});
