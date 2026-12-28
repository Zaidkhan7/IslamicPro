import { SURAHS, TOTAL_AYAHS, type Surah } from '../quran';
import { foldArabic } from './engine';
import { contains, LITTLE, nameKey, scriptOf, surahsNamed, words } from './names';
import { TOPICS, type Topic } from './topics';

/**
 * Short answers to simple questions of fact: when, where, how many, which.
 *
 * Every answer names its source: an ayah, a hadith in the app, a count made in
 * the Quran text itself, or a page the reader can open. Where scholars or
 * historians differ, the answer says so. No rulings and no explanations of
 * ayat belong here. The answers are awaiting scholar review.
 */
type Both = { en: string; ar: string };
export type Source =
  | { kind: 'quran'; ref: string }
  | { kind: 'hadith'; id: string }
  | { kind: 'web'; name: string; url: string }
  /** Counted in the Arabic text that ships with the app. */
  | { kind: 'text' };

export interface AnswerItem extends Both {
  /** An ayah to open. */
  ref?: string;
}

export interface Answer {
  text: Both;
  items?: AnswerItem[];
  /** Said after the list. */
  more?: Both;
  sources: Source[];
  /** The person, event or subject asked about, shown below the answer. */
  topic?: Topic;
  surah?: Surah;
}

const quran = (...refs: string[]): Source[] => refs.map((ref) => ({ kind: 'quran', ref }));
const hadith = (id: string): Source => ({ kind: 'hadith', id });
const islamqa = (id: number): Source => ({ kind: 'web', name: `IslamQA ${id}`, url: `https://islamqa.info/en/answers/${id}` });
const islamweb = (id: number): Source => ({ kind: 'web', name: `IslamWeb ${id}`, url: `https://www.islamweb.net/en/fatwa/${id}` });
const wiki = (page: string): Source => ({ kind: 'web', name: `Wikipedia: ${page}`, url: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.replace(/ /g, '_'))}` });
const both = (en: string, ar: string): Both => ({ en, ar });
const topicOf = (id: string) => TOPICS.find((t) => t.id === id);

export const indexOfRef = (ref: string) => {
  const [s, a] = ref.split(':').map(Number);
  return SURAHS[s - 1].start + a - 1;
};

/** The ayat and hadith an answer rests on. */
export const sourcesOf = ({ sources }: Answer) => ({
  ayat: sources.flatMap((s) => (s.kind === 'quran' ? [indexOfRef(s.ref)] : [])),
  hadith: sources.flatMap((s) => (s.kind === 'hadith' ? [s.id] : [])),
});

/* ---------- What is asked ---------- */

const INTENTS = {
  when: 'when year date day kab month tarikh متى تاريخ سنة عام کب تاریخ سال कब तारीख साल',
  where: 'where place kahan city أين مكان کہاں कहाँ कहां',
  who: 'who whom kaun kon من کون कौन',
  count: 'many number count total kitne kitni kitna كم عدد کتنے کتنی کتنا تعداد कितने कितनी कितना संख्या',
  list: 'list names name named all what which every أسماء اسم اذكر قائمة جميع كل ما فہرست نام تمام سب کون کونسے सूची नाम सभी कौन',
  born: 'born birth birthday birthdate birthplace paida paidaish wiladat ولد مولد ميلاد ولادة پیدا پیدائش ولادت पैदा पैदाइश जन्म',
  died: 'die died dies death dead passed killed martyred martyrdom assassinated murdered wafat shahadat intaqal inteqal توفي مات وفاة قتل استشهد استشهاد وفات انتقال شہادت شہید فوت मौत मृत्यु वफ़ात वफात इंतक़ाल इंतकाल शहादत शहीद',
  age: 'old age',
  long: 'longest biggest largest أطول أكبر لمبی بڑی طویل सबसे लंबी बड़ी',
  short: 'shortest smallest أقصر أصغر چھوٹی مختصر छोटी',
  times: 'times mentioned mention مرة ذكر بار ذکر बार ज़िक्र',
  caliph: 'caliph khalifa khalifah caliphate khilafat خليفة خلافة خلیفہ خلافت ख़लीफ़ा खलीफा ख़िलाफ़त',
  ayah: 'ayah ayahs ayat ayats aya verse verses آية آيات آیت آیات आयत आयतें',
  surah: 'surah surahs sura suras chapter chapters soorah سورة سور سورۃ سورہ سورتیں سورت सूरह सूरा सूरतें',
  revealed: 'revealed revelation nazil makki madani meccan medinan makkan نزل نزلت أنزل نزول مكية مدنية مکی مدنی نازل नाज़िल मक्की मदनी',
  mean: 'mean means meaning meant معنى معنی مطلب मतलब अर्थ',
} as const;
type Intent = keyof typeof INTENTS;

let intentWords: Map<string, Intent[]> | null = null;
function intentsOf(all: string[]): Set<Intent> {
  if (!intentWords) {
    intentWords = new Map();
    for (const [intent, list] of Object.entries(INTENTS) as [Intent, string][])
      for (const word of list.split(' ')) for (const w of words(word)) intentWords.set(w, [...(intentWords.get(w) ?? []), intent]);
  }
  return new Set(all.flatMap((w) => intentWords!.get(w) ?? []));
}

/** In a question, "the prophet" is the one asked about, not a title before a name. */
const TITLES = new Set(['prophet', 'nabi']);
const factKey = (text: string) => nameKey(text, TITLES);

/** Whether the search holds any of the phrases, in any usual spelling. */
const holds = (key: string[], phrases: string) => keysOf(phrases).some((k) => contains(key, k));

/** Names as compared, worked out once. */
const known = new Map<string, string[][]>();
function keysOf(phrases: string): string[][] {
  let keys = known.get(phrases);
  if (!keys) known.set(phrases, (keys = phrases.split('|').map(factKey).filter((k) => k.length)));
  return keys;
}

/* ---------- People ---------- */

interface Person {
  id: string;
  who: Both;
  born?: Both;
  died?: Both;
  sources: Source[];
}

export const PEOPLE: Person[] = [
  {
    id: 'muhammad',
    who: both('The Messenger of Allah and the last of the prophets.', 'رسول الله وخاتم النبيين.'),
    born: both(
      'He was born in Makkah, on a Monday in the Year of the Elephant, about 570 or 571 CE. Scholars differ on the day: the strongest view is between 8 and 12 Rabi al-Awwal.',
      'وُلد في مكة يوم الإثنين من عام الفيل، نحو سنة 570 أو 571م. واختلف العلماء في اليوم، وأقوى الأقوال أنه بين الثامن والثاني عشر من ربيع الأول.',
    ),
    died: both(
      'He died in Madinah, on a Monday in Rabi al-Awwal, 11 AH (632 CE), at the age of sixty-three. Most scholars say it was the 12th.',
      'توفي في المدينة يوم الإثنين من ربيع الأول سنة 11هـ (632م)، وعمره ثلاث وستون سنة. وأكثر العلماء على أنه اليوم الثاني عشر.',
    ),
    sources: [islamqa(147601), hadith('10975'), ...quran('33:40')],
  },
  {
    id: 'abu-bakr',
    who: both('Companion of the Prophet ﷺ and the first caliph, 11–13 AH (632–634 CE).', 'صاحب النبي ﷺ وأول الخلفاء، 11–13هـ (632–634م).'),
    born: both('He was born in Makkah, about 573 CE.', 'وُلد في مكة نحو سنة 573م.'),
    died: both('He died in Madinah after an illness, in Jumada al-Akhirah, 13 AH (August 634 CE).', 'توفي في المدينة بعد مرض، في جمادى الآخرة سنة 13هـ (أغسطس 634م).'),
    sources: [wiki('Abu Bakr')],
  },
  {
    id: 'umar',
    who: both('Companion of the Prophet ﷺ and the second caliph, 13–23 AH (634–644 CE).', 'صاحب النبي ﷺ وثاني الخلفاء، 13–23هـ (634–644م).'),
    born: both('He was born in Makkah, about 584 CE.', 'وُلد في مكة نحو سنة 584م.'),
    died: both(
      'He died in Madinah at the end of Dhu al-Hijjah, 23 AH (November 644 CE), after Abu Lu’lu’ah stabbed him while he was leading the prayer. Sources differ on the exact day.',
      'توفي في المدينة في أواخر ذي الحجة سنة 23هـ (نوفمبر 644م)، بعد أن طعنه أبو لؤلؤة وهو يؤم الناس في الصلاة. واختلفت المصادر في اليوم.',
    ),
    sources: [wiki('Umar'), { kind: 'web', name: 'Sahih al-Bukhari 3700', url: 'https://sunnah.com/bukhari:3700' }],
  },
  {
    id: 'uthman',
    who: both('Companion of the Prophet ﷺ and the third caliph, 23–35 AH (644–656 CE).', 'صاحب النبي ﷺ وثالث الخلفاء، 23–35هـ (644–656م).'),
    born: both('He was born about 576 CE.', 'وُلد نحو سنة 576م.'),
    died: both('He was killed by rebels in his house in Madinah, in Dhu al-Hijjah, 35 AH (June 656 CE).', 'قتله الخارجون عليه في داره بالمدينة، في ذي الحجة سنة 35هـ (يونيو 656م).'),
    sources: [wiki('Uthman')],
  },
  {
    id: 'ali',
    who: both('Cousin and son-in-law of the Prophet ﷺ and the fourth caliph, 35–40 AH (656–661 CE).', 'ابن عم النبي ﷺ وصهره ورابع الخلفاء، 35–40هـ (656–661م).'),
    born: both('He was born in Makkah, about 600 CE.', 'وُلد في مكة نحو سنة 600م.'),
    died: both(
      'He died in Kufah in Ramadan, 40 AH (January 661 CE), after Ibn Muljam struck him with a poisoned sword.',
      'توفي في الكوفة في رمضان سنة 40هـ (يناير 661م)، بعد أن ضربه ابن ملجم بسيف مسموم.',
    ),
    sources: [wiki('Ali')],
  },
  {
    id: 'khadijah',
    who: both('The first wife of the Prophet ﷺ and mother of the believers.', 'أولى زوجات النبي ﷺ وأم المؤمنين.'),
    born: both('She was born in Makkah, about 554 CE.', 'وُلدت في مكة نحو سنة 554م.'),
    died: both('She died in Makkah about three years before the Hijrah (about 619 CE).', 'توفيت في مكة قبل الهجرة بنحو ثلاث سنين (نحو 619م).'),
    sources: [wiki('Khadija bint Khuwaylid'), hadith('11176')],
  },
  {
    id: 'aisha',
    who: both('Wife of the Prophet ﷺ, daughter of Abu Bakr and mother of the believers.', 'زوجة النبي ﷺ وابنة أبي بكر وأم المؤمنين.'),
    born: both('She was born in Makkah, about 614 CE.', 'وُلدت في مكة نحو سنة 614م.'),
    died: both('She died in Madinah, by the usual account on 17 Ramadan, 58 AH (678 CE). The exact date is not certain.', 'توفيت في المدينة، والمشهور أنه في 17 رمضان سنة 58هـ (678م)، والتاريخ الدقيق غير مؤكد.'),
    sources: [wiki('Aisha')],
  },
  {
    id: 'fatimah',
    who: both('Daughter of the Prophet ﷺ and Khadijah, and wife of Ali.', 'ابنة النبي ﷺ وخديجة، وزوجة علي.'),
    born: both('She was born in Makkah. Sources differ on the year, between about 605 and 615 CE.', 'وُلدت في مكة، واختلفت المصادر في السنة بين نحو 605 و615م.'),
    died: both('She died in 11 AH (632 CE), the same year as the Prophet ﷺ. The exact date is not certain.', 'توفيت سنة 11هـ (632م)، في السنة التي توفي فيها النبي ﷺ، والتاريخ الدقيق غير مؤكد.'),
    sources: [wiki('Fatima'), islamweb(84694)],
  },
  {
    id: 'hasan',
    who: both('Son of Ali and Fatimah, and grandson of the Prophet ﷺ.', 'ابن علي وفاطمة، وسبط النبي ﷺ.'),
    born: both('He was born in Madinah in 3 AH (about 625 CE).', 'وُلد في المدينة سنة 3هـ (نحو 625م).'),
    died: both('He died in Madinah, about 50 AH (670 CE). Sources give different years.', 'توفي في المدينة نحو سنة 50هـ (670م)، واختلفت المصادر في السنة.'),
    sources: [wiki('Hasan ibn Ali')],
  },
  {
    id: 'husayn',
    who: both('Son of Ali and Fatimah, and grandson of the Prophet ﷺ.', 'ابن علي وفاطمة، وسبط النبي ﷺ.'),
    born: both('He was born in Madinah in 4 AH (626 CE).', 'وُلد في المدينة سنة 4هـ (626م).'),
    died: both('He was killed at Karbala on 10 Muharram, 61 AH (10 October 680 CE).', 'قُتل في كربلاء يوم 10 محرم سنة 61هـ (10 أكتوبر 680م).'),
    sources: [wiki('Husayn ibn Ali')],
  },
  {
    id: 'khalid',
    who: both('Companion of the Prophet ﷺ and commander.', 'صاحب النبي ﷺ وقائد.'),
    died: both('He died about 21 AH (642 CE), in Madinah or in Homs; sources differ.', 'توفي نحو سنة 21هـ (642م)، في المدينة أو في حمص على اختلاف المصادر.'),
    sources: [wiki('Khalid ibn al-Walid')],
  },
  {
    id: 'bilal',
    who: both('Companion of the Prophet ﷺ.', 'صاحب النبي ﷺ.'),
    died: both('He died between about 17 and 21 AH (about 638–642 CE). Sources differ on the year and the place.', 'توفي بين نحو سنة 17 و21هـ (نحو 638–642م)، واختلفت المصادر في السنة والمكان.'),
    sources: [wiki('Bilal ibn Rabah')],
  },
  {
    id: 'isa',
    who: both('Prophet Isa, son of Maryam and Messenger of Allah.', 'النبي عيسى ابن مريم، رسول الله.'),
    died: both(
      'The Quran says that he was neither killed nor crucified, and that Allah raised him up to Himself.',
      'أخبر القرآن أنه لم يُقتل ولم يُصلب، وأن الله رفعه إليه.',
    ),
    sources: quran('4:157', '4:158', '4:171'),
  },
];
/** Two people share one search topic, so they are told apart here. */
const OWN_NAMES: Record<string, string> = {
  hasan: 'hasan|hassan|imam hasan|الحسن|حسن|हसन',
  husayn: 'husayn|hussain|husain|hussein|imam hussain|الحسين|حسین|हुसैन',
};
const PROPHET = 'prophet|the prophet|messenger of allah|messenger|rasool|rasul|nabi|النبي|رسول الله|الرسول|نبی|رسول|नबी|रसूल|पैगंबर|पैग़ंबर';

/* ---------- Events ---------- */

interface Event extends Both {
  names?: string;
  topic?: string;
  sources: Source[];
}

export const EVENTS: Event[] = [
  { topic: 'badr', en: 'The battle of Badr was on 17 Ramadan, 2 AH (March 624 CE). Some sources give 19 or 21 Ramadan.', ar: 'كانت غزوة بدر في 17 رمضان سنة 2هـ (مارس 624م)، وفي بعض المصادر 19 أو 21 رمضان.', sources: [...quran('3:123'), wiki('Battle of Badr')] },
  { topic: 'uhud', en: 'The battle of Uhud was in Shawwal, 3 AH (March 625 CE), near Madinah.', ar: 'كانت غزوة أحد في شوال سنة 3هـ (مارس 625م)، قرب المدينة.', sources: [...quran('3:121'), wiki('Battle of Uhud')] },
  { topic: 'khandaq', en: 'The battle of the Trench was in 5 AH (627 CE), at Madinah.', ar: 'كانت غزوة الخندق سنة 5هـ (627م) في المدينة.', sources: [...quran('33:9'), wiki('Battle of the Trench')] },
  { topic: 'hudaybiyyah', en: 'The treaty of Hudaybiyyah was made in 6 AH (March 628 CE).', ar: 'كان صلح الحديبية سنة 6هـ (مارس 628م).', sources: [...quran('48:18'), wiki('List of expeditions of Muhammad')] },
  { names: 'khaybar|khaibar|khyber|خيبر|خیبر|ख़ैबर|खैबर', en: 'The battle of Khaybar was in 7 AH (628 CE).', ar: 'كانت غزوة خيبر سنة 7هـ (628م).', sources: [wiki('Battle of Khaybar')] },
  { names: 'mutah|mu tah|muta|مؤتة|مؤتہ|موتہ|मुअता|मूता', en: 'The battle of Mu’tah was in 8 AH (September 629 CE). The Prophet ﷺ sent the army but did not go out with it.', ar: 'كانت غزوة مؤتة سنة 8هـ (سبتمبر 629م)، أرسل النبي ﷺ جيشها ولم يخرج فيه.', sources: [wiki("Battle of Mu'tah"), islamqa(305386)] },
  { topic: 'conquest', en: 'The conquest of Makkah was in Ramadan, 8 AH (about January 630 CE).', ar: 'كان فتح مكة في رمضان سنة 8هـ (نحو يناير 630م).', sources: [...quran('110:1'), wiki('Conquest of Mecca')] },
  { topic: 'hunayn', en: 'The battle of Hunayn was in 8 AH (630 CE), after the conquest of Makkah.', ar: 'كانت غزوة حنين سنة 8هـ (630م)، بعد فتح مكة.', sources: [...quran('9:25'), wiki('Battle of Hunayn')] },
  { names: 'siege of taif|battle of taif|taif|حصار الطائف|غزوة الطائف|طائف|ताइफ़|ताइफ', en: 'The siege of Ta’if was in 8 AH (February 630 CE).', ar: 'كان حصار الطائف سنة 8هـ (فبراير 630م).', sources: [wiki("Siege of Ta'if")] },
  { topic: 'tabuk', en: 'The expedition of Tabuk was in Rajab, 9 AH (October 630 CE). There was no fighting.', ar: 'كانت غزوة تبوك في رجب سنة 9هـ (أكتوبر 630م)، ولم يقع فيها قتال.', sources: [...quran('9:117'), wiki('Expedition of Tabuk')] },
  { topic: 'hijrah', en: 'The Prophet ﷺ migrated from Makkah to Madinah in 622 CE. The Hijri calendar counts its years from that year.', ar: 'هاجر النبي ﷺ من مكة إلى المدينة سنة 622م، ومن تلك السنة يبدأ التاريخ الهجري.', sources: [...quran('9:40'), wiki('Hijrah')] },
  { names: 'yarmouk|yarmuk|yarmook|اليرموك|یرموک|यरमूक', en: 'The battle of Yarmuk was in August 636 CE, in the caliphate of Umar.', ar: 'كانت معركة اليرموك في أغسطس 636م، في خلافة عمر.', sources: [wiki('Battle of the Yarmuk')] },
  { names: 'qadisiyyah|qadisiya|qadisiyya|القادسية|قادسیہ|क़ादिसिया|कादिसिया', en: 'The battle of Al-Qadisiyyah was in November 636 CE, in the caliphate of Umar.', ar: 'كانت معركة القادسية في نوفمبر 636م، في خلافة عمر.', sources: [wiki('Battle of al-Qadisiyyah')] },
  { names: 'battle of the camel|battle of camel|jamal|jang e jamal|موقعة الجمل|معركة الجمل|جنگ جمل|जंगे जमल', en: 'The battle of the Camel was in 36 AH (December 656 CE).', ar: 'كانت موقعة الجمل سنة 36هـ (ديسمبر 656م).', sources: [wiki('Battle of the Camel')] },
  { names: 'siffin|siffeen|saffin|صفين|صفین|सिफ़्फ़ीन|सिफ्फीन', en: 'The battle of Siffin was in 37 AH (July 657 CE).', ar: 'كانت موقعة صفين سنة 37هـ (يوليو 657م).', sources: [wiki('Battle of Siffin')] },
  { names: 'karbala|kerbala|كربلاء|کربلا|कर्बला', en: 'The battle of Karbala was on 10 Muharram, 61 AH (10 October 680 CE). Husayn, grandson of the Prophet ﷺ, was killed there.', ar: 'كانت واقعة كربلاء في 10 محرم سنة 61هـ (10 أكتوبر 680م)، وفيها قُتل الحسين سبط النبي ﷺ.', sources: [wiki('Battle of Karbala')] },
];

/* ---------- Lists and other facts ---------- */

interface Fact extends Omit<Answer, 'topic'> {
  /** What is asked about; any of these phrases. */
  names: string;
  /** One of these must be asked too. Without it, naming the subject is enough. */
  ask?: Intent[];
  topic?: string;
}

const item = (en: string, ar: string, ref?: string): AnswerItem => ({ en, ar, ref });

export const FACTS: Fact[] = [
  {
    names: 'badr|battle of badr|بدر|बद्र',
    ask: ['count'],
    text: both('At Badr the Muslims were 319 and the idolaters 1,000.', 'كان المسلمون في بدر ثلاثمئة وتسعة عشر رجلًا، والمشركون ألفًا.'),
    sources: [hadith('10555')],
    topic: 'badr',
  },
  {
    names: 'battles|battle|wars|war|ghazwa|ghazwat|ghazawat|ghazwah|ghazwas|jang|jange|jangen|military campaigns|battles of the prophet|battles of prophet muhammad|غزوات النبي|غزوات الرسول|campaigns|expeditions|غزوات|الغزوات|معارك|المعارك|غزوہ|جنگیں|جنگوں|जंग|जंगें|जंगों|ग़ज़वात|लड़ाइयाँ|लड़ाई',
    ask: ['list', 'count'],
    text: both(
      'The Prophet ﷺ himself went out on about 19 to 27 campaigns; scholars count them differently. There was fighting in nine:',
      'خرج النبي ﷺ بنفسه في نحو 19 إلى 27 غزوة على اختلاف العلماء في عدّها، ووقع القتال في تسع منها:',
    ),
    items: [
      item('Badr, 2 AH (624 CE)', 'بدر، 2هـ (624م)', '3:123'),
      item('Uhud, 3 AH (625 CE)', 'أحد، 3هـ (625م)', '3:121'),
      item('Al-Muraysi (Banu al-Mustaliq)', 'المريسيع (بنو المصطلق)'),
      item('The Trench (Al-Khandaq), 5 AH (627 CE)', 'الخندق، 5هـ (627م)', '33:9'),
      item('Banu Qurayzah, 5 AH (627 CE)', 'بنو قريظة، 5هـ (627م)', '33:26'),
      item('Khaybar, 7 AH (628 CE)', 'خيبر، 7هـ (628م)'),
      item('The conquest of Makkah, 8 AH (630 CE)', 'فتح مكة، 8هـ (630م)', '110:1'),
      item('Hunayn, 8 AH (630 CE)', 'حنين، 8هـ (630م)', '9:25'),
      item('At-Ta’if, 8 AH (630 CE)', 'الطائف، 8هـ (630م)'),
    ],
    more: both(
      'His last campaign, Tabuk (9 AH), had no fighting. Mu’tah (8 AH) was fought by an army he sent. Well-known battles after him: Yarmuk and Al-Qadisiyyah (636 CE), the Camel (656 CE), Siffin (657 CE) and Karbala (680 CE). There were many others, so this is not every battle in Muslim history.',
      'وآخر غزواته تبوك (9هـ) ولم يقع فيها قتال، ومؤتة (8هـ) قاتل فيها جيش أرسله. ومن المعارك المشهورة بعده: اليرموك والقادسية (636م)، والجمل (656م)، وصفين (657م)، وكربلاء (680م). وهناك معارك كثيرة غيرها، فليست هذه كل معارك التاريخ الإسلامي.',
    ),
    sources: [islamqa(305386), wiki('List of expeditions of Muhammad')],
  },
  {
    names: 'caliphs|caliph|khalifa|rightly guided caliphs|four caliphs|khulafa rashidun|khulafa e rashideen|الخلفاء الراشدون|الخلفاء الراشدين|خلفاء|خلفائے راشدین|خلیفہ|ख़लीफ़ा|खलीफा|ख़ुलफ़ा',
    text: both('The four rightly guided caliphs after the Prophet ﷺ:', 'الخلفاء الراشدون الأربعة بعد النبي ﷺ:'),
    items: [
      item('Abu Bakr, 11–13 AH (632–634 CE)', 'أبو بكر، 11–13هـ (632–634م)'),
      item('Umar, 13–23 AH (634–644 CE)', 'عمر، 13–23هـ (634–644م)'),
      item('Uthman, 23–35 AH (644–656 CE)', 'عثمان، 23–35هـ (644–656م)'),
      item('Ali, 35–40 AH (656–661 CE)', 'علي، 35–40هـ (656–661م)'),
    ],
    sources: [islamqa(11575), wiki('Abu Bakr'), wiki('Umar'), wiki('Uthman'), wiki('Ali')],
  },
  {
    names: 'wives of the prophet|prophets wives|wives of muhammad|wives of prophet muhammad|muhammads wives|wives did the prophet|wives did muhammad|wives did prophet muhammad|mothers of the believers|زوجات النبي|زوجات الرسول|أمهات المؤمنين|ازواج مطہرات|نبی کی بیویاں|امہات المومنین|नबी की बीवियाँ|नबी की पत्नियाँ',
    text: both('The Prophet ﷺ had eleven wives. Nine were living when he died.', 'كان للنبي ﷺ إحدى عشرة زوجة، وتوفي عن تسع.'),
    items: [
      item('Khadijah bint Khuwaylid', 'خديجة بنت خويلد'),
      item('Sawdah bint Zam‘ah', 'سودة بنت زمعة'),
      item('Aishah bint Abi Bakr', 'عائشة بنت أبي بكر'),
      item('Hafsah bint Umar', 'حفصة بنت عمر'),
      item('Zaynab bint Khuzaymah', 'زينب بنت خزيمة'),
      item('Umm Salamah', 'أم سلمة'),
      item('Juwayriyah bint al-Harith', 'جويرية بنت الحارث'),
      item('Zaynab bint Jahsh', 'زينب بنت جحش'),
      item('Umm Habibah', 'أم حبيبة'),
      item('Maymunah bint al-Harith', 'ميمونة بنت الحارث'),
      item('Safiyyah bint Huyayy', 'صفية بنت حيي'),
    ],
    sources: [islamqa(47072), ...quran('33:6')],
  },
  {
    names: 'children of the prophet|prophets children|children of muhammad|children of prophet muhammad|muhammads children|children did the prophet|children did muhammad|children did prophet muhammad|sons of the prophet|daughters of the prophet|sons of muhammad|daughters of muhammad|daughters of prophet muhammad|sons did the prophet|daughters did the prophet|sons did muhammad|daughters did muhammad|أولاد النبي|أبناء النبي|بنات النبي|أولاد الرسول|نبی کی اولاد|نبی کی بیٹیاں|नबी की औलाद|नबी की बेटियाँ',
    text: both('The Prophet ﷺ had seven children. Khadijah was the mother of all but Ibrahim, whose mother was Mariyah.', 'كان للنبي ﷺ سبعة أولاد، كلهم من خديجة إلا إبراهيم فأمه مارية.'),
    items: [
      item('Al-Qasim', 'القاسم'),
      item('Abdullah', 'عبد الله'),
      item('Ibrahim', 'إبراهيم'),
      item('Zaynab', 'زينب'),
      item('Ruqayyah', 'رقية'),
      item('Umm Kulthum', 'أم كلثوم'),
      item('Fatimah', 'فاطمة'),
    ],
    sources: [islamweb(84694), hadith('5026')],
  },
  {
    names: 'pillars of islam|five pillars|5 pillars|arkan e islam|arkan al islam|أركان الإسلام|ارکان اسلام|इस्लाम के अरकान|इस्लाम के स्तंभ|अरकाने इस्लाम',
    text: both('Islam is built on five:', 'بُني الإسلام على خمس:'),
    items: [
      item('The testimony of faith (Shahadah)', 'الشهادتان', '3:18'),
      item('Prayer (Salah)', 'الصلاة', '2:238'),
      item('Zakah', 'الزكاة', '2:43'),
      item('Hajj', 'الحج', '3:97'),
      item('Fasting in Ramadan', 'صوم رمضان', '2:183'),
    ],
    sources: [hadith('65000')],
  },
  {
    names: 'articles of faith|pillars of faith|pillars of iman|six pillars of iman|arkan e iman|arkan al iman|أركان الإيمان|ارکان ایمان|ईमान के अरकान|अरकाने ईमान',
    text: both('Faith is to believe in six things:', 'الإيمان أن تؤمن بستة أمور:'),
    items: [item('Allah', 'الله'), item('His angels', 'ملائكته'), item('His books', 'كتبه'), item('His messengers', 'رسله'), item('The Last Day', 'اليوم الآخر'), item('The divine decree, its good and its bad', 'القدر خيره وشره')],
    sources: [hadith('4563'), ...quran('2:285')],
  },
  {
    names: 'five prayers|5 prayers|daily prayers|prayers a day|prayers in a day|prayers per day|times a day do muslims pray|times a day do we pray|times do muslims pray|obligatory prayers|five daily prayers|names of prayers|namaz a day|namazen|الصلوات الخمس|پانچ نمازیں|نمازیں|पाँच नमाज़ें|नमाज़ें',
    text: both('There are five daily prayers:', 'الصلوات المفروضة خمس في اليوم والليلة:'),
    items: [item('Fajr (dawn)', 'الفجر'), item('Dhuhr (midday)', 'الظهر'), item('Asr (afternoon)', 'العصر'), item('Maghrib (sunset)', 'المغرب'), item('Isha (night)', 'العشاء')],
    sources: [hadith('3700'), hadith('6365'), ...quran('17:78')],
    topic: 'prayer',
  },
  {
    names: 'major sins|seven major sins|7 major sins|seven destructive sins|seven deadly sins|biggest sins|kabair|gunah e kabira|السبع الموبقات|الكبائر|کبیرہ گناہ|बड़े गुनाह|कबीरा गुनाह',
    text: both('The Prophet ﷺ warned of seven destructive sins:', 'حذّر النبي ﷺ من السبع الموبقات:'),
    items: [
      item('Associating partners with Allah', 'الشرك بالله', '4:48'),
      item('Magic', 'السحر', '2:102'),
      item('Killing a soul Allah has forbidden, except by right', 'قتل النفس التي حرم الله إلا بالحق', '17:33'),
      item('Consuming interest (riba)', 'أكل الربا', '2:275'),
      item('Devouring an orphan’s property', 'أكل مال اليتيم', '4:10'),
      item('Fleeing from the battlefield', 'التولي يوم الزحف', '8:16'),
      item('Slandering chaste believing women', 'قذف المحصنات المؤمنات', '24:23'),
    ],
    sources: [hadith('3331')],
  },
  {
    names: 'names of allah|allahs names|names does allah|أسماء الله|اللہ کے نام|अल्लाह के नाम',
    ask: ['count'],
    text: both('Allah has ninety-nine names, one hundred minus one; whoever memorizes them will enter Paradise.', 'لله تسعة وتسعون اسمًا، مئة إلا واحدًا، من حفظها دخل الجنة.'),
    sources: [hadith('10416'), ...quran('7:180')],
    topic: 'names',
  },
  {
    names: 'who can receive zakat|who receives zakat|who gets zakat|recipients of zakat|zakat recipients|zakat be given to|eligible for zakat|مصارف الزكاة|زکوٰۃ کے مستحق|ज़कात के हक़दार',
    text: both('The Quran names eight kinds of people:', 'ذكر القرآن ثمانية أصناف:'),
    items: [
      item('The poor', 'الفقراء'),
      item('The needy', 'المساكين'),
      item('Those employed to collect it', 'العاملون عليها'),
      item('Those whose hearts are inclined to Islam', 'المؤلفة قلوبهم'),
      item('Freeing captives', 'في الرقاب'),
      item('Those in debt', 'الغارمون'),
      item('In the cause of Allah', 'في سبيل الله'),
      item('The traveller cut off from his means', 'ابن السبيل'),
    ],
    sources: quran('9:60'),
    topic: 'zakat',
  },
  {
    names: 'prophets|prophets in the quran|all prophets|messengers|ambiya|anbiya|nabiyon|الأنبياء|أنبياء|الرسل|انبیاء|نبیوں|پیغمبر|पैग़ंबर|पैगंबरों|नबियों|अंबिया',
    ask: ['list', 'count'],
    text: both(
      'Twenty-five prophets are named in the Quran. It says there were others whose stories it does not tell.',
      'ذُكر في القرآن خمسة وعشرون نبيًّا بأسمائهم، وأخبر أن هناك رسلًا لم يقصص قصصهم.',
    ),
    items: [
      item('Adam', 'آدم', '2:31'), item('Idris', 'إدريس', '19:56'), item('Nuh', 'نوح', '71:1'), item('Hud', 'هود', '11:50'), item('Salih', 'صالح', '11:61'),
      item('Ibrahim', 'إبراهيم', '2:124'), item('Lut', 'لوط', '7:80'), item('Ismail', 'إسماعيل', '19:54'), item('Ishaq', 'إسحاق', '37:112'), item('Yaqub', 'يعقوب', '2:132'),
      item('Yusuf', 'يوسف', '12:4'), item('Ayyub', 'أيوب', '21:83'), item('Shuayb', 'شعيب', '11:84'), item('Musa', 'موسى', '20:9'), item('Harun', 'هارون', '19:53'),
      item('Dhul-Kifl', 'ذو الكفل', '21:85'), item('Dawud', 'داود', '38:17'), item('Sulayman', 'سليمان', '27:15'), item('Ilyas', 'إلياس', '37:123'), item('Al-Yasa', 'اليسع', '6:86'),
      item('Yunus', 'يونس', '37:139'), item('Zakariyya', 'زكريا', '19:2'), item('Yahya', 'يحيى', '19:7'), item('Isa', 'عيسى', '3:45'), item('Muhammad ﷺ', 'محمد ﷺ', '48:29'),
    ],
    sources: quran('40:78', '6:84', '6:85', '6:86'),
  },
  {
    names: 'last prophet|final prophet|seal of the prophets|آخر الأنبياء|خاتم النبيين|آخری نبی|आख़िरी नबी|आखिरी नबी',
    ask: ['who'],
    text: both('Muhammad ﷺ is the Messenger of Allah and the last of the prophets.', 'محمد ﷺ رسول الله وخاتم النبيين.'),
    sources: quran('33:40'),
    topic: 'muhammad',
  },
  {
    names: 'angels|names of angels|farishte|malaika|الملائكة|ملائكة|فرشتے|فرشتوں|फ़रिश्ते|फ़रिश्तों|फरिश्तों',
    ask: ['list'],
    text: both('Angels named in the Quran:', 'الملائكة المذكورون بأسمائهم في القرآن:'),
    items: [item('Jibril', 'جبريل', '2:97'), item('Mikail', 'ميكال', '2:98'), item('Malik, keeper of Hell', 'مالك خازن النار', '43:77'), item('Harut and Marut', 'هاروت وماروت', '2:102')],
    more: both('Hadith also name Israfil, and Munkar and Nakir who question the dead.', 'وجاء في الحديث ذكر إسرافيل، ومنكر ونكير اللذين يسألان الميت.'),
    sources: [hadith('8311'), hadith('11211'), ...quran('2:98')],
    topic: 'angels',
  },
  {
    names: 'holy books|books of allah|divine books|revealed books|heavenly books|asmani kitab|asmani kitabein|الكتب السماوية|آسمانی کتابیں|आसमानी किताबें',
    text: both('Books of Allah named in the Quran:', 'كتب الله المذكورة بأسمائها في القرآن:'),
    items: [item('The Tawrah', 'التوراة', '3:3'), item('The Zabur, given to Dawud', 'الزبور، أُنزل على داود', '17:55'), item('The Injil, given to Isa', 'الإنجيل، أُنزل على عيسى', '5:46'), item('The Quran', 'القرآن', '2:185')],
    more: both('It also speaks of the scrolls of Ibrahim and Musa (87:19).', 'وذكر أيضًا صحف إبراهيم وموسى (87:19).'),
    sources: quran('3:3', '17:55', '87:19'),
  },
  {
    names: 'sacred months|four sacred months|4 sacred months|forbidden months|الأشهر الحرم|حرمت والے مہینے|हुरमत वाले महीने',
    text: both('Four of the twelve months are sacred:', 'أربعة من الشهور الاثني عشر حُرُم:'),
    items: [item('Dhu al-Qadah', 'ذو القعدة'), item('Dhu al-Hijjah', 'ذو الحجة'), item('Muharram', 'محرم'), item('Rajab', 'رجب')],
    sources: [hadith('10104'), ...quran('9:36')],
  },
  {
    names: 'first revelation|first verse revealed|first verses revealed|first ayah revealed|first ayat revealed|first surah revealed|أول ما نزل|أول آية نزلت|أول سورة نزلت|پہلی وحی|पहली वही',
    text: both('The first words revealed were the opening ayat of Surah Al-Alaq (96), in the Cave of Hira.', 'أول ما نزل من القرآن أوائل سورة العلق (96)، في غار حراء.'),
    sources: [hadith('66303'), ...quran('96:1')],
    topic: 'first-revelation',
  },
  {
    names: 'quran revealed|quran sent down|revelation of the quran|quran nazil|quran first revealed|quran take to be revealed|quran be revealed|quran complete|نزل القرآن|أنزل القرآن|نزول القرآن|قرآن نازل|قرآن کب نازل|क़ुरआन नाज़िल|क़ुरआन कब नाज़िल|कुरान कब नाज़िल',
    text: both(
      'It was sent down in Ramadan, on the Night of Qadr. Revelation came to the Prophet ﷺ from the age of forty, for thirteen years in Makkah and ten in Madinah: about 23 years.',
      'أُنزل في رمضان في ليلة القدر. ونزل الوحي على النبي ﷺ من سن الأربعين، ثلاث عشرة سنة في مكة وعشرًا في المدينة، أي نحو 23 سنة.',
    ),
    sources: [...quran('2:185', '97:1'), hadith('10975')],
  },
  {
    names: 'compiled the quran|collected the quran|compile the quran|collect the quran|compilation of the quran|quran compiled|quran collected|جمع القرآن|قرآن جمع|قرآن کس نے جمع|क़ुरआन जमा|कुरान जमा',
    text: both(
      'After many who had memorized the Quran were killed at Yamamah, Abu Bakr, on the advice of Umar, had Zayd ibn Thabit collect it.',
      'بعد أن قُتل كثير من حفّاظ القرآن في اليمامة، أمر أبو بكر، بمشورة عمر، زيد بن ثابت بجمعه.',
    ),
    sources: [hadith('10574')],
  },
  {
    names: 'built the kaaba|built the kabah|built kaaba|build the kaaba|build the kabah|kaaba built|built the house of allah|بنى الكعبة|بناء الكعبة|کعبہ کس نے|काबा किसने',
    text: both('The Quran tells of Ibrahim and Ismail raising the foundations of the House.', 'أخبر القرآن أن إبراهيم وإسماعيل رفعا قواعد البيت.'),
    sources: quran('2:127'),
    topic: 'kabah',
  },
  {
    names: 'laylatul qadr|laylat al qadr|lailatul qadr|night of power|night of decree|night of qadr|shab e qadr|ليلة القدر|شب قدر|لیلۃ القدر|शबे क़द्र|लैलतुल क़द्र',
    ask: ['when'],
    text: both('Seek it in the odd nights of the last ten nights of Ramadan. The Prophet ﷺ did not fix one night in this hadith.', 'التمسوها في الوتر من العشر الأواخر من رمضان، ولم تُعيَّن في هذا الحديث ليلة بعينها.'),
    sources: [hadith('4540'), ...quran('97:1')],
    topic: 'qadr',
  },
];

/* ---------- Counting in the Quran text ---------- */

/** Names that are never another word, as spelt in the text once folded. */
const COUNTED: Record<string, string> = {
  muhammad: 'محمد', adam: 'ادم', idris: 'ادريس', nuh: 'نوح', ibrahim: 'ابرهي?م', lut: 'لوط', ismail: 'اسمعيل', ishaq: 'اسحق', yaqub: 'يعقوب', yusuf: 'يوسف',
  ayyub: 'ايوب', musa: 'موسي', harun: 'هرون', dawud: 'داود', sulayman: 'سليمن', yunus: 'يونس', zakariya: 'زكريا', isa: 'عيسي', maryam: 'مريم', pharaoh: 'فرعون',
  iblis: 'ابليس', jibril: 'جبريل', haman: 'همن', qarun: 'قرون', luqman: 'لقمن', zayd: 'زيد',
};
const bareText = (text: string) =>
  text
    .normalize('NFC')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱء]/g, (c) => (c === 'ء' ? '' : 'ا'))
    .replace(/ى/g, 'ي');

/** How many times a person is named in the Arabic text. */
export function timesNamed(id: string, ayat: readonly string[]): number | null {
  if (!COUNTED[id]) return null;
  // "Qarun" is spelt like "generations" but for one long vowel, which is written above the line.
  if (id === 'qarun') return ayat.reduce((n, a) => n + (a.normalize('NFC').match(/قَٰرُون/g)?.length ?? 0), 0);
  // With a letter before it, "Zayd" is the verb "increases".
  const name = new RegExp(id === 'zayd' ? '^زيد$' : `^[وف]?[يلب]?${COUNTED[id]}ا?$`);
  return ayat.reduce((n, a) => n + bareText(a).split(/\s+/).filter((w) => name.test(w)).length, 0);
}

/* ---------- Answering ---------- */

const ASKS = /^(when|who|whom|whose|what|where|which|how|list|names?|tell|give|show|in (what|which)|did|do|does|is|was|were|can you|please)\b/i;

const place = (s: Surah) => (s.revelation === 'meccan' ? both('Makkah', 'مكة') : both('Madinah', 'المدينة'));

function aboutSurahs(all: string[], asked: Set<Intent>, query: string): Answer | null {
  const counted: Source[] = [{ kind: 'text' }];
  if (asked.has('surah') && (asked.has('long') || asked.has('short'))) {
    // Three surahs have three ayat; Al-Kawthar has the fewest words of them.
    const surah = asked.has('long') ? SURAHS[1] : SURAHS[107];
    return {
      text: asked.has('long')
        ? both(`The longest surah is ${surah.name} (2), with ${surah.ayahs} ayat.`, `أطول سورة هي ${surah.arabic} (2)، وآياتها ${surah.ayahs}.`)
        : both(`The shortest surah is ${surah.name} (108), with ${surah.ayahs} short ayat.`, `أقصر سورة هي ${surah.arabic} (108)، وآياتها ${surah.ayahs}.`),
      sources: counted,
      surah,
    };
  }
  if (asked.has('surah') || (asked.has('ayah') && asked.has('count')) || asked.has('revealed')) {
    const rest = all.filter((w) => !intentsOf([w]).size && !(LITTLE.has(w) && w !== 'an'));
    let surah: Surah | undefined;
    for (let size = Math.min(3, rest.length); size > 0 && !surah; size--)
      for (let i = 0; i + size <= rest.length && !surah; i++) surah = surahsNamed(rest.slice(i, i + size).join(' '))[0];
    const number = /\b(\d{1,3})\b/.exec(query)?.[1];
    if (!surah && number && asked.has('surah') && !asked.has('ayah') && (asked.has('list') || asked.has('mean'))) surah = SURAHS[Number(number) - 1];
    if (surah && (asked.has('count') || asked.has('revealed') || asked.has('where') || asked.has('mean') || (number && asked.has('list')))) {
      const { en, ar } = place(surah);
      return {
        text: both(
          `${surah.name} (“${surah.meaning}”) is surah ${surah.number}. It has ${surah.ayahs} ayat and is counted among the surahs of ${en}.`,
          `سورة ${surah.arabic} هي السورة رقم ${surah.number}، وعدد آياتها ${surah.ayahs}، وهي معدودة في سور ${ar}.`,
        ),
        sources: counted,
        surah,
      };
    }
    if (!surah && asked.has('count')) {
      const makkan = SURAHS.filter((s) => s.revelation === 'meccan').length;
      return {
        text: both(
          `The Quran has ${SURAHS.length} surahs and ${TOTAL_AYAHS.toLocaleString('en')} ayat in the numbering used here, in 30 parts (juz). ${makkan} surahs are counted as Makkan and ${SURAHS.length - makkan} as Madinan.`,
          `في القرآن ${SURAHS.length} سورة و${TOTAL_AYAHS} آية بالعدّ المستعمل هنا، في 30 جزءًا. ويُعدّ ${makkan} منها مكيًّا و${SURAHS.length - makkan} مدنيًّا.`,
        ),
        sources: counted,
      };
    }
  }
  if (asked.has('count') && all.some((w) => /^(juz|juzz|para|paras|parah|sipara|siparah)$/.test(w) || ['جزء', 'اجزاء', 'پارے', 'سپارے', 'पारे'].map((x) => foldArabic(x)).includes(w)))
    return { text: both('The Quran is divided into 30 parts (juz or para).', 'القرآن مقسّم إلى 30 جزءًا.'), sources: counted };
  return null;
}

/** The person a question is about, told apart from the other words in it. */
function personIn(key: string[], query: string): { topic?: Topic; id: string } | null {
  for (const id of ['husayn', 'hasan']) if (holds(key, OWN_NAMES[id])) return { id, topic: topicOf('hasan-husayn') };
  let best: Topic | null = null;
  let length = 0;
  for (const topic of TOPICS) {
    if (!topic.person || topic.id === 'hasan-husayn') continue;
    // In Arabic the name Ali and the word "on" differ only in the last letter.
    if (topic.id === 'ali' && /على/.test(query) && !/عل[يی]/.test(query)) continue;
    if (topic.id === 'khalid' && /\bcalled\b/i.test(query)) continue;
    for (const k of keysOf(topic.names)) {
      if (k.join('').length > length && contains(key, k)) [best, length] = [topic, k.join('').length];
    }
  }
  if (best) return { id: best.id, topic: best };
  return null;
}

/**
 * The answer to a simple question, or null. The search must ask something: a
 * name alone gets the ordinary results.
 */
export function answerTo(query: string, arabic: readonly string[]): Answer | null {
  const all = words(query);
  // A long sentence is a situation or a request for advice, not a question of fact.
  if (all.length > 14) return null;
  // Vowel marks mean a line of the Quran was pasted, which is a search for that line.
  if ((query.match(/[\u064B-\u0652]/g)?.length ?? 0) > 2) return null;
  const factual = factKey(query);
  const asked = intentsOf(all);
  // "Many" and "who" are also ordinary words in a translated ayah.
  if (/\bka['’‘]?b (ibn|bin)\b/i.test(query)) asked.delete('when');
  if (all.includes('many') && !all.includes('how')) asked.delete('count');
  const asks = scriptOf(query) !== 'latin' || all.length <= 6 || ASKS.test(query.trim());
  const any = (...intents: Intent[]) => intents.some((i) => asked.has(i));

  const event = EVENTS.find((e) => holds(factual, e.names ?? topicOf(e.topic!)!.names));
  if (event && any('when', 'where') && !any('born', 'died'))
    return { text: both(event.en, event.ar), sources: event.sources, topic: event.topic ? topicOf(event.topic) : undefined };

  if (!asks) return null;
  const surahs = aboutSurahs(all, asked, query);
  if (surahs) return surahs;

  for (const { names, ask, topic, ...fact } of FACTS) {
    const whole = topic !== 'badr' && !['war', 'jang', 'जंग'].includes(query.trim().toLowerCase()) && keysOf(names).some((k) => k.join(' ') === factual.join(' '));
    if (!whole && ((ask && !any(...ask)) || !holds(factual, names))) continue;
    // "Who was the third caliph Uthman" asks about Uthman; "battle of Badr" about Badr.
    if (names.startsWith('caliphs') && personIn(factual, query)) continue;
    if (names.startsWith('battles') && event) continue;
    return { ...fact, topic: topic ? topicOf(topic) : undefined };
  }

  const script = scriptOf(query);
  const person = personIn(factual, query) ?? (any('born', 'died', 'age') && holds(factual, PROPHET) ? { id: 'muhammad', topic: topicOf('muhammad') } : null);
  if (!person?.topic) return null;
  const { id, topic } = person;
  const name = both(topic.en, topic.ar);

  if (asked.has('times') && asked.has('count')) {
    const n = timesNamed(id, arabic);
    if (n !== null)
      return {
        text: both(
          `${name.en} is mentioned by name ${n} ${n === 1 ? 'time' : 'times'} in the Quran.${id === 'muhammad' ? ' The name Ahmad comes once more (61:6).' : ''}`,
          `ورد اسم ${name.ar} في القرآن ${n} مرة.${id === 'muhammad' ? ' وورد اسم أحمد مرة واحدة (61:6).' : ''}`,
        ),
        sources: [{ kind: 'text' }],
        topic,
      };
  }

  const listed = PEOPLE.find((p) => p.id === id);
  if (listed) {
    const { who, born, died, sources } = listed;
    if (id === 'muhammad' && any('age') && !any('died'))
      return { text: both('He received revelation at forty and died at sixty-three.', 'بُعث وهو ابن أربعين، وتوفي وهو ابن ثلاث وستين.'), sources: [hadith('10975')], topic };
    if (any('born') && born) return { text: born, sources, topic };
    if (any('died') && died) return { text: died, sources, topic };
    if (any('who', 'caliph') && !any('born', 'died') && all.length <= 7 && !(script === 'latin' && all.includes('hadith')))
      return { text: both([who.en, born?.en, died?.en].filter(Boolean).join(' '), [who.ar, born?.ar, died?.ar].filter(Boolean).join(' ')), sources, topic };
    return null;
  }
  // Prophets and others of the past: the Quran tells their story without dates.
  if (!topic.unnamed && any('when') && any('born', 'died'))
    return {
      text: both('The Quran does not give a date for this. The passages below tell the story.', 'لم يذكر القرآن تاريخًا لذلك. والآيات أدناه تروي القصة.'),
      sources: quran(topic.refs!.split(' ')[0].replace(/-\d+$/, '')),
      topic,
    };
  return null;
}
