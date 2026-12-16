/**
 * Adhkar seed content.
 *
 * RELIGIOUS CONTENT POLICY (see docs/CONTENT_POLICY.md):
 *  - Every entry carries a source reference (collection + hadith number).
 *  - `reviewStatus` must be 'approved' (by the named scholar reviewer) before
 *    a production release; the UI shows a notice while anything is 'pending'.
 *  - Translations are meaning-based renderings and are labelled as such;
 *    they are never presented as the original text.
 *
 * This seed set deliberately contains only short, very widely transmitted
 * phrases. The full Hisn al-Muslim catalogue will be loaded from the reviewed
 * content store (Supabase `content_adhkar`, synced for offline use) rather
 * than typed by hand.
 */
export interface Dhikr {
  id: string;
  arabic: string;
  transliteration: string;
  translation: { en: string };
  /** Recommended repetitions (1 if not specified). */
  count: number;
  /** Short note describing the virtue/occasion, from the cited source. */
  note?: { en: string };
  references: string[];
  reviewStatus: 'pending' | 'approved';
}

export interface AdhkarCategory {
  id: string;
  title: { en: string; ar: string };
  icon: 'sunny-outline' | 'moon-outline' | 'checkmark-done-outline' | 'bed-outline' | 'sparkles-outline';
  items: string[];
}

export const DHIKR: Record<string, Dhikr> = {
  subhanallah: {
    id: 'subhanallah',
    arabic: 'سُبْحَانَ اللَّهِ',
    transliteration: 'Subḥān Allāh',
    translation: { en: 'Glory be to Allah' },
    count: 33,
    references: ['Sahih Muslim 597'],
    reviewStatus: 'pending',
  },
  alhamdulillah: {
    id: 'alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    transliteration: 'Al-ḥamdu lillāh',
    translation: { en: 'All praise is for Allah' },
    count: 33,
    references: ['Sahih Muslim 597'],
    reviewStatus: 'pending',
  },
  allahuakbar: {
    id: 'allahuakbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    transliteration: 'Allāhu akbar',
    translation: { en: 'Allah is the Greatest' },
    count: 33,
    references: ['Sahih Muslim 597'],
    reviewStatus: 'pending',
  },
  tahlil: {
    id: 'tahlil',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration: 'Lā ilāha illā Allāhu waḥdahu lā sharīka lah, lahu al-mulku wa lahu al-ḥamd, wa huwa ʿalā kulli shayʾin qadīr',
    translation: {
      en: 'There is no god but Allah alone, with no partner. His is the dominion and His is the praise, and He has power over all things.',
    },
    count: 100,
    note: { en: 'Said one hundred times in a day.' },
    references: ['Sahih al-Bukhari 3293', 'Sahih Muslim 2691'],
    reviewStatus: 'pending',
  },
  subhanallahi_wa_bihamdihi: {
    id: 'subhanallahi_wa_bihamdihi',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    transliteration: 'Subḥān Allāhi wa bi-ḥamdih',
    translation: { en: 'Glory be to Allah and praise be to Him' },
    count: 100,
    note: { en: 'Said one hundred times in a day.' },
    references: ['Sahih al-Bukhari 6405', 'Sahih Muslim 2691'],
    reviewStatus: 'pending',
  },
  astaghfirullah: {
    id: 'astaghfirullah',
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    transliteration: 'Astaghfirullāh',
    translation: { en: 'I seek the forgiveness of Allah' },
    count: 3,
    note: { en: 'Said three times after finishing the obligatory prayer.' },
    references: ['Sahih Muslim 591'],
    reviewStatus: 'pending',
  },
  la_hawla: {
    id: 'la_hawla',
    arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    transliteration: 'Lā ḥawla wa lā quwwata illā billāh',
    translation: { en: 'There is no power and no strength except with Allah' },
    count: 1,
    note: { en: 'Described as one of the treasures of Paradise.' },
    references: ['Sahih al-Bukhari 4205', 'Sahih Muslim 2704'],
    reviewStatus: 'pending',
  },
};

export const ADHKAR_CATEGORIES: AdhkarCategory[] = [
  {
    id: 'after-prayer',
    title: { en: 'After prayer', ar: 'أذكار بعد الصلاة' },
    icon: 'checkmark-done-outline',
    items: ['astaghfirullah', 'subhanallah', 'alhamdulillah', 'allahuakbar'],
  },
  {
    id: 'daily',
    title: { en: 'Daily dhikr', ar: 'أذكار يومية' },
    icon: 'sparkles-outline',
    items: ['subhanallahi_wa_bihamdihi', 'tahlil', 'la_hawla'],
  },
  {
    id: 'before-sleep',
    title: { en: 'Before sleep', ar: 'أذكار النوم' },
    icon: 'bed-outline',
    items: ['subhanallah', 'alhamdulillah', 'allahuakbar'],
  },
];

/** Category-specific counts that differ from the dhikr default. */
export const CATEGORY_COUNTS: Record<string, Record<string, number>> = {
  // Sahih al-Bukhari 3705, Sahih Muslim 2727: 33, 33 and 34 before sleeping.
  'before-sleep': { subhanallah: 33, alhamdulillah: 33, allahuakbar: 34 },
};

export const CATEGORY_REFERENCES: Record<string, string[]> = {
  'before-sleep': ['Sahih al-Bukhari 3705', 'Sahih Muslim 2727'],
};

export function hasPendingReview(): boolean {
  return Object.values(DHIKR).some((d) => d.reviewStatus !== 'approved');
}
