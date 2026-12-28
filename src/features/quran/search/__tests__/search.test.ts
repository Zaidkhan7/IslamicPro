import arabic from '@/content/quran/arabic.json';
import en from '@/content/quran/en.hilali.json';
import hi from '@/content/quran/hi.umari.json';
import data from '@/content/quran/search.json';
import ur from '@/content/quran/ur.junagarhi.json';
import { ayahIndex, SURAHS } from '@/features/quran/quran';
import { foldArabic, matcher, QuranSearch, terms } from '@/features/quran/search/engine';
import { fromBase64, toBase64, toPieceIds } from '@/features/quran/search/embedding';

const engine = new QuranSearch({ ar: arabic.ayahs, en: en.ayahs, ur: ur.ayahs, hi: hi.ayahs }, data, SURAHS.map((s) => s.start));
const top = (query: string, n = 5) => engine.search(query, { limit: n }).map((r) => r.index);
const at = (surah: number, ayah: number) => ayahIndex(surah, ayah);

describe('text folding', () => {
  it('ignores vowel marks and letter forms', () => {
    expect(terms('ٱلْعُسْرِ', 'ar')).toEqual(terms('العسر', 'ar'));
    expect(foldArabic('إِنَّ')).toBe(foldArabic('ان'));
  });
  it('meets English word endings', () => {
    expect(terms('believers', 'en')).toEqual(terms('believe', 'en'));
    expect(terms('kindness', 'en')).toEqual(terms('kind', 'en'));
  });
});

describe('embedding helpers', () => {
  it('round-trips base64', () => {
    const bytes = new Uint8Array([0, 1, 2, 250, 251, 252, 253]);
    for (let n = 0; n <= bytes.length; n++) expect(Array.from(fromBase64(toBase64(bytes.subarray(0, n))))).toEqual(Array.from(bytes.subarray(0, n)));
  });
  it('splits words into known pieces', () => {
    const pieces = new Map([['pat', 0], ['##ience', 1], ['[UNK]', 2]]);
    expect(toPieceIds('Patience!', pieces)).toEqual([0, 1]);
    expect(toPieceIds('xyz', pieces)).toEqual([]);
  });
});

describe('QuranSearch', () => {
  it('finds a line in Arabic, with or without vowel marks', () => {
    expect(top('إن مع العسر يسرا', 2)).toEqual(expect.arrayContaining([at(94, 5), at(94, 6)]));
    expect(engine.search('فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا', { limit: 1 })[0]).toMatchObject({ index: at(94, 5), kind: 'line' });
  });

  it('finds a sentence in English and in Urdu', () => {
    expect(top('with hardship there is relief', 3)).toEqual(expect.arrayContaining([at(94, 5), at(94, 6)]));
    expect(top('ماں باپ کے ساتھ احسان', 3)).toContain(at(17, 23));
  });

  it('finds a sentence in Hindi, however it is spelt', () => {
    expect(top('कठिनाई के साथ आसानी', 3)).toEqual(expect.arrayContaining([at(94, 5), at(94, 6)]));
    expect(top('माँ बाप के साथ अच्छा व्यवहार', 5)).toContain(at(17, 23));
    expect(top('सब्र और नमाज़ से मदद', 3)).toContain(at(2, 153));
    const fasting = [at(2, 183), at(2, 184), at(2, 185), at(2, 187)];
    expect(top('रोज़ा', 5).filter((i) => fasting.includes(i)).length).toBeGreaterThan(1);
    expect(terms('क़ुरआन में', 'hi')).toEqual(terms('कुरआन', 'hi'));
  });

  it('leaves footnote marks out of the words', () => {
    expect(terms('His Kursî [69] extends', 'en')).toEqual(terms('His Kursi extends', 'en'));
  });

  it('finds ayat by theme, beyond the exact words', () => {
    expect(top('Allah does not burden a soul beyond its capacity')).toContain(at(2, 286));
    expect(top('honest weighing and full measure')).toContain(at(17, 35));
    expect(top('kindness to parents', 6)).toContain(at(46, 15));
  });

  it('matches a word still being typed', () => {
    expect(engine.search('patien', { limit: 10, typing: true }).length).toBeGreaterThan(5);
  });

  it('returns nothing for an empty query', () => {
    expect(engine.search('   ')).toEqual([]);
  });

  it('lists similar ayat, not the ayah itself or its neighbours', () => {
    const from = at(1, 2);
    const similar = engine.similar(from, 10);
    expect(similar).not.toContain(from);
    expect(similar).not.toContain(at(1, 3));
    expect(similar).toContain(at(37, 182));
  });

  it('marks the words that matched', () => {
    const isMatch = matcher('patience', 'en');
    expect(isMatch('patience,')).toBe(true);
    expect(isMatch('prayer')).toBe(false);
  });
});
