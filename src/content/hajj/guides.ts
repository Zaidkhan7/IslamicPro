import arabic from './duas.json';

/**
 * Umrah and Hajj (tamattu') guides.
 *
 * RELIGIOUS CONTENT POLICY (see docs/CONTENT_POLICY.md):
 *  - Every step cites a hadith, each checked against its source text.
 *  - `summary` is our own short summary of a hadith, never a quotation.
 *  - Arabic wording comes from duas.json, built by scripts/build-hajj-duas.mjs.
 *  - Nothing here has been approved by a scholar yet: see REVIEW_STATUS.
 */
export const REVIEW_STATUS: 'pending' | 'approved' = 'pending';

/** "surah:ayah" */
export type AyahKey = `${number}:${number}`;

export type SceneId =
  | 'ihram'
  | 'talbiyah'
  | 'enter'
  | 'istilam'
  | 'tawaf'
  | 'prayer'
  | 'zamzam'
  | 'sai'
  | 'hair'
  | 'arafah'
  | 'pebbles'
  | 'rami'
  | 'sacrifice';

export interface Hadith {
  reference: string;
  /** Path on sunnah.com. */
  slug: string;
  summary: string;
  /** Ayah on the same subject, opened when the hadith is tapped. */
  ayah: AyahKey;
}

export interface Dua {
  arabic: string;
  transliteration: string;
  meaning: string;
  reference: string;
  /** True if the words themselves are from the ayah; otherwise `ayah` is on the same subject. */
  fromQuran?: boolean;
  ayah: AyahKey;
  /** Anything the reader should know about the report. */
  note?: string;
}

export interface GuideStep {
  id: string;
  title: { en: string; ar: string };
  /** When and where. */
  when: string;
  actions: string[];
  scene?: SceneId;
  /** What the animation shows; also read out by screen readers. */
  sceneCaption?: string;
  duas: DuaId[];
  hadith: HadithId[];
  notes?: string[];
}

export interface Guide {
  id: GuideId;
  title: { en: string; ar: string };
  summary: string;
  steps: GuideStep[];
}

export type GuideId = 'umrah' | 'hajj';

export const DUAS = {
  talbiyah: {
    arabic: arabic.talbiyah,
    transliteration: 'Labbayka Allāhumma labbayk, labbayka lā sharīka laka labbayk, inna l-ḥamda wa n-niʿmata laka wa l-mulk, lā sharīka lak',
    meaning: 'Here I am, O Allah, here I am. Here I am; You have no partner; here I am. All praise, all favour and all sovereignty are Yours. You have no partner.',
    reference: 'Sahih al-Bukhari 1549',
    ayah: '22:27',
  },
  labbaykUmrah: {
    arabic: arabic.labbaykUmrah,
    transliteration: 'Labbayka ʿumrah',
    meaning: 'Here I am for Umrah.',
    reference: 'Sahih Muslim 1232',
    ayah: '2:196',
    note: 'In this hadith the Prophet ﷺ names Umrah and Hajj together. Someone intending only Umrah names Umrah.',
  },
  labbaykHajj: {
    arabic: arabic.labbaykHajj,
    transliteration: 'Labbayka Allāhumma labbayka bi l-ḥajj',
    meaning: 'Here I am, O Allah, here I am for Hajj.',
    reference: 'Sahih al-Bukhari 1570',
    ayah: '2:197',
  },
  enterMosque: {
    arabic: arabic.enterMosque,
    transliteration: 'Allāhumma iftaḥ lī abwāba raḥmatik',
    meaning: 'O Allah, open for me the doors of Your mercy.',
    reference: 'Sahih Muslim 713',
    ayah: '48:27',
  },
  leaveMosque: {
    arabic: arabic.leaveMosque,
    transliteration: 'Allāhumma innī asʾaluka min faḍlik',
    meaning: 'O Allah, I ask You of Your bounty.',
    reference: 'Sahih Muslim 713',
    ayah: '2:198',
  },
  takbir: {
    arabic: 'اللَّهُ أَكْبَرُ',
    transliteration: 'Allāhu akbar',
    meaning: 'Allah is the Greatest.',
    reference: 'Sahih al-Bukhari 1613',
    ayah: '22:37',
  },
  rabbana: {
    arabic: arabic.rabbana,
    transliteration: 'Rabbanā ātinā fi d-dunyā ḥasanatan wa fi l-ākhirati ḥasanatan wa qinā ʿadhāba n-nār',
    meaning: 'Our Lord! Give us in this world that which is good and in the Hereafter that which is good, and save us from the torment of the Fire! (Hilali & Khan)',
    reference: 'Quran 2:201 · Sunan Abi Dawud 1892',
    fromQuran: true,
    ayah: '2:201',
  },
  maqam: {
    arabic: arabic.maqam,
    transliteration: 'Wattakhidhū min maqāmi Ibrāhīma muṣallā',
    meaning: 'Take the station of Ibrahim as a place of prayer.',
    reference: 'Quran 2:125 · Sahih Muslim 1218',
    fromQuran: true,
    ayah: '2:125',
  },
  safaAyah: {
    arabic: arabic.safaAyah,
    transliteration: 'Inna ṣ-ṣafā wa l-marwata min shaʿāʾiri llāh',
    meaning: 'Safa and Marwah are among the symbols of Allah.',
    reference: 'Quran 2:158 · Sahih Muslim 1218',
    fromQuran: true,
    ayah: '2:158',
  },
  safaBegin: {
    arabic: arabic.safaBegin,
    transliteration: 'Abdaʾu bimā badaʾa llāhu bih',
    meaning: 'I begin with what Allah began with.',
    reference: 'Sahih Muslim 1218',
    ayah: '2:158',
  },
  safaDhikr: {
    arabic: arabic.safaDhikr,
    transliteration:
      'Lā ilāha illa llāhu waḥdahu lā sharīka lah, lahu l-mulku wa lahu l-ḥamdu wa huwa ʿalā kulli shayʾin qadīr. Lā ilāha illa llāhu waḥdah, anjaza waʿdah, wa naṣara ʿabdah, wa hazama l-aḥzāba waḥdah',
    meaning:
      'There is no god but Allah alone, without partner. His is the sovereignty and His is the praise, and He has power over all things. There is no god but Allah alone. He fulfilled His promise, helped His servant, and alone defeated the confederates.',
    reference: 'Sahih Muslim 1218',
    ayah: '2:158',
    note: 'Say it three times, making your own dua in between.',
  },
  arafahDhikr: {
    arabic: arabic.arafahDhikr,
    transliteration: 'Lā ilāha illa llāhu waḥdahu lā sharīka lah, lahu l-mulku wa lahu l-ḥamdu wa huwa ʿalā kulli shayʾin qadīr',
    meaning: 'There is no god but Allah alone, without partner. His is the sovereignty and His is the praise, and He has power over all things.',
    reference: 'Jami at-Tirmidhi 3585',
    ayah: '2:198',
    note: 'Scholars differ on this chain: some grade it hasan (good) and others weak.',
  },
  sacrifice: {
    arabic: arabic.sacrifice,
    transliteration: 'Bismillāhi wa llāhu akbar',
    meaning: 'In the name of Allah, and Allah is the Greatest.',
    reference: 'Sunan Abi Dawud 2810',
    ayah: '22:36',
  },
} satisfies Record<string, Dua>;

export type DuaId = keyof typeof DUAS;
export const getDua = (id: DuaId): Dua => DUAS[id];

export const HADITH = {
  miqat: {
    reference: 'Sahih al-Bukhari 1524',
    slug: 'bukhari:1524',
    summary: 'The Prophet ﷺ fixed a miqat for each direction. Anyone passing it for Hajj or Umrah enters ihram there; those living closer start from home, and the people of Makkah from Makkah.',
    ayah: '2:196',
  },
  ghusl: {
    reference: 'Sahih Muslim 1209',
    slug: 'muslim:1209',
    summary: 'Asma bint Umays, who had just given birth, was told to take a bath and then enter ihram.',
    ayah: '2:196',
  },
  clothes: {
    reference: 'Sahih al-Bukhari 1542',
    slug: 'bukhari:1542',
    summary: 'A man in ihram does not wear shirts, turbans, trousers, hooded cloaks or leather socks, nor clothes scented with saffron or wars.',
    ayah: '2:197',
  },
  womenClothes: {
    reference: 'Sahih al-Bukhari 1838',
    slug: 'bukhari:1838',
    summary: 'A woman in ihram does not wear a face veil (niqab) or gloves.',
    ayah: '2:197',
  },
  talbiyah: {
    reference: 'Sahih al-Bukhari 1549',
    slug: 'bukhari:1549',
    summary: 'Ibn Umar reports the exact words of the Prophet’s ﷺ talbiyah.',
    ayah: '22:27',
  },
  mosque: {
    reference: 'Sahih Muslim 713',
    slug: 'muslim:713a',
    summary: 'On entering a mosque, ask Allah to open the doors of His mercy; on leaving, ask Him of His bounty.',
    ayah: '48:27',
  },
  pointing: {
    reference: 'Sahih al-Bukhari 1613',
    slug: 'bukhari:1613',
    summary: 'The Prophet ﷺ made tawaf on a camel. Each time he reached the corner of the Black Stone he pointed to it and said the takbir.',
    ayah: '22:29',
  },
  stone: {
    reference: 'Sahih al-Bukhari 1597',
    slug: 'bukhari:1597',
    summary: 'Umar kissed the Black Stone and said it can neither harm nor benefit; he kissed it only because he saw the Prophet ﷺ do so.',
    ayah: '22:29',
  },
  ramal: {
    reference: 'Sahih al-Bukhari 1616',
    slug: 'bukhari:1616',
    summary: 'On arriving for Hajj or Umrah the Prophet ﷺ walked briskly for three rounds and at a normal pace for four, prayed two rakahs, then went between Safa and Marwah.',
    ayah: '22:29',
  },
  idtiba: {
    reference: 'Sunan Abi Dawud 1883',
    slug: 'abudawud:1883',
    summary: 'The Prophet ﷺ made tawaf with his upper garment passed under his right arm and over his left shoulder.',
    ayah: '22:29',
  },
  corners: {
    reference: 'Sunan Abi Dawud 1892',
    slug: 'abudawud:1892',
    summary: 'Between the two corners (Yemeni and Black Stone) the Prophet ﷺ recited “Rabbana atina…”.',
    ayah: '2:201',
  },
  maqam: {
    reference: 'Sahih al-Bukhari 1623',
    slug: 'bukhari:1623',
    summary: 'The Prophet ﷺ went round the Kaaba seven times, prayed two rakahs behind Maqam Ibrahim, then went between Safa and Marwah.',
    ayah: '2:125',
  },
  jabirMaqam: {
    reference: 'Sahih Muslim 1218',
    slug: 'muslim:1218a',
    summary: 'Jabir’s account of the Farewell Hajj: at the Maqam the Prophet ﷺ recited the ayah of Maqam Ibrahim and prayed two rakahs with al-Kafirun and al-Ikhlas.',
    ayah: '2:125',
  },
  zamzam: {
    reference: 'Sahih al-Bukhari 1637',
    slug: 'bukhari:1637',
    summary: 'Ibn Abbas gave the Prophet ﷺ Zamzam water and he drank it standing.',
    ayah: '14:37',
  },
  jabirSafa: {
    reference: 'Sahih Muslim 1218',
    slug: 'muslim:1218a',
    summary: 'The Prophet ﷺ began at Safa, climbed until he saw the Kaaba, faced it, and declared Allah’s oneness three times with dua in between. He hurried in the valley floor, walked the rest, and did the same on Marwah.',
    ayah: '2:158',
  },
  sevenSai: {
    reference: 'Sahih al-Bukhari 1645',
    slug: 'bukhari:1645',
    summary: 'For Umrah the Prophet ﷺ made seven rounds of tawaf, prayed two rakahs behind the Maqam and went seven times between Safa and Marwah.',
    ayah: '2:158',
  },
  shaving: {
    reference: 'Sahih al-Bukhari 1727',
    slug: 'bukhari:1727',
    summary: 'The Prophet ﷺ prayed for mercy on those who shave their heads, repeating it, and then on those who cut their hair short.',
    ayah: '48:27',
  },
  womenHair: {
    reference: 'Sunan Abi Dawud 1985',
    slug: 'abudawud:1985',
    summary: 'Women do not shave their heads; they only trim their hair.',
    ayah: '48:27',
  },
  menses: {
    reference: 'Sahih al-Bukhari 1650',
    slug: 'bukhari:1650',
    summary: 'When Aisha’s period began, the Prophet ﷺ told her to do everything other pilgrims do except tawaf until she was clean.',
    ayah: '2:197',
  },
  tamattu: {
    reference: 'Sahih al-Bukhari 1691',
    slug: 'bukhari:1691',
    summary: 'Those without a sacrificial animal completed Umrah, cut their hair and left ihram, then entered ihram again for Hajj and offered a sacrifice. Whoever could not afford one fasted three days during Hajj and seven at home.',
    ayah: '2:196',
  },
  mina: {
    reference: 'Sahih al-Bukhari 1653',
    slug: 'bukhari:1653',
    summary: 'Anas said that the Prophet ﷺ prayed Dhuhr and Asr at Mina on the 8th of Dhul Hijjah.',
    ayah: '22:28',
  },
  jabirMina: {
    reference: 'Sahih Muslim 1218',
    slug: 'muslim:1218a',
    summary: 'On the 8th they entered ihram for Hajj and went to Mina, where the Prophet ﷺ led Dhuhr, Asr, Maghrib, Isha and Fajr, leaving after sunrise.',
    ayah: '22:27',
  },
  arafahIsHajj: {
    reference: 'Jami at-Tirmidhi 889',
    slug: 'tirmidhi:889',
    summary: '“The Hajj is Arafah”: whoever reaches it before dawn on the night of Muzdalifah has caught the Hajj.',
    ayah: '2:198',
  },
  arafahDay: {
    reference: 'Sahih Muslim 1348',
    slug: 'muslim:1348',
    summary: 'There is no day on which Allah frees more servants from the Fire than the Day of Arafah.',
    ayah: '2:199',
  },
  jabirArafah: {
    reference: 'Sahih Muslim 1218',
    slug: 'muslim:1218a',
    summary: 'The Prophet ﷺ prayed Dhuhr and Asr together with one adhan and two iqamahs, then stood facing the qibla until the sun had set.',
    ayah: '2:198',
  },
  muzdalifah: {
    reference: 'Sahih al-Bukhari 1672',
    slug: 'bukhari:1672',
    summary: 'The Prophet ﷺ delayed Maghrib until he reached Muzdalifah, and prayed Maghrib and then Isha there.',
    ayah: '2:198',
  },
  jabirMuzdalifah: {
    reference: 'Sahih Muslim 1218',
    slug: 'muslim:1218a',
    summary: 'He slept until dawn, prayed Fajr, then faced the qibla at al-Mashar al-Haram making dua and dhikr until it was bright, and left before sunrise.',
    ayah: '2:198',
  },
  leaveEarly: {
    reference: 'Sahih al-Bukhari 1676',
    slug: 'bukhari:1676',
    summary: 'Ibn Umar sent the weak members of his family from Muzdalifah to Mina during the night, and said the Prophet ﷺ had permitted it.',
    ayah: '2:198',
  },
  pebbleSize: {
    reference: 'Sunan an-Nasai 3057',
    slug: 'nasai:3057',
    summary: 'On the morning of the 10th Ibn Abbas picked up small pebbles for the Prophet ﷺ, who approved their size and warned against going to extremes in religion.',
    ayah: '22:32',
  },
  rami: {
    reference: 'Sahih al-Bukhari 1750',
    slug: 'bukhari:1750',
    summary: 'Ibn Masud stoned Jamrat al-Aqabah with seven pebbles, saying the takbir with each, and said this is where the Prophet ﷺ stood.',
    ayah: '22:32',
  },
  talbiyahEnds: {
    reference: 'Sahih al-Bukhari 1544',
    slug: 'bukhari:1544',
    summary: 'The Prophet ﷺ kept reciting the talbiyah until he stoned Jamrat al-Aqabah.',
    ayah: '22:32',
  },
  sacrifice: {
    reference: 'Sahih al-Bukhari 5565',
    slug: 'bukhari:5565',
    summary: 'The Prophet ﷺ sacrificed two rams with his own hand, mentioning Allah’s name and saying the takbir.',
    ayah: '22:36',
  },
  ifadah: {
    reference: 'Sahih Muslim 1218',
    slug: 'muslim:1218a',
    summary: 'After the sacrifice on the 10th the Prophet ﷺ rode to the Kaaba, prayed Dhuhr in Makkah and drank Zamzam.',
    ayah: '22:29',
  },
  ifadahRequired: {
    reference: 'Sahih al-Bukhari 1757',
    slug: 'bukhari:1757',
    summary: 'When Safiyyah’s period began, the Prophet ﷺ asked if she would delay them; as she had already made Tawaf al-Ifadah, she could leave.',
    ayah: '22:29',
  },
  threeJamarat: {
    reference: 'Sahih al-Bukhari 1751',
    slug: 'bukhari:1751',
    summary: 'Ibn Umar stoned the first and middle jamarat with seven pebbles each, standing for a long dua facing the qibla after both, then Aqabah without stopping, and said he saw the Prophet ﷺ do this.',
    ayah: '2:203',
  },
  ramiTime: {
    reference: 'Sahih Muslim 1299',
    slug: 'muslim:1299b',
    summary: 'The Prophet ﷺ stoned after sunrise on the 10th, and after the sun had passed its highest point on the following days.',
    ayah: '2:203',
  },
  tashriq: {
    reference: 'Sahih Muslim 1141',
    slug: 'muslim:1141a',
    summary: 'The days of Tashriq are days of eating, drinking and remembering Allah.',
    ayah: '2:203',
  },
  farewell: {
    reference: 'Sahih al-Bukhari 1755',
    slug: 'bukhari:1755',
    summary: 'People were told to make the Kaaba the last thing they visit; menstruating women are excused.',
    ayah: '2:125',
  },
} satisfies Record<string, Hadith>;

export type HadithId = keyof typeof HADITH;
export const getHadith = (id: HadithId): Hadith => HADITH[id];

const TAWAF_CAPTION = 'Go around the Kaaba anticlockwise, with it on your left, seven times. The gold quarter is where “Rabbana atina” is recited.';
const SAI_CAPTION = 'Safa to Marwah is one lap and back is another. The seventh ends at Marwah. Men hurry between the green lights.';
const HAIR_CAPTION = 'Men shave or shorten the hair of the whole head. Women trim about a fingertip’s length.';

const UMRAH_STEPS: GuideStep[] = [
  {
    id: 'ihram',
    title: { en: 'Prepare for ihram', ar: 'الاستعداد للإحرام' },
    when: 'At or before the miqat',
    scene: 'ihram',
    sceneCaption: 'Men wrap one white cloth around the waist and drape the other over the shoulders.',
    actions: [
      'Trim your nails and remove unwanted hair if needed, then take a full bath (ghusl). Women do this even during menstruation.',
      'Men put on two clean, unstitched white cloths: one around the waist, one over both shoulders. The head stays uncovered.',
      'Women wear their normal modest clothes, without a niqab or gloves.',
      'Be ready before you cross the miqat. If you are flying, prepare before boarding or before the miqat is announced.',
    ],
    duas: [],
    hadith: ['miqat', 'ghusl', 'clothes', 'womenClothes'],
  },
  {
    id: 'niyyah',
    title: { en: 'Intention and talbiyah', ar: 'النية والتلبية' },
    when: 'At the miqat, until you begin tawaf',
    scene: 'talbiyah',
    sceneCaption: 'Recite the talbiyah often on the way. Men raise their voices; women recite quietly.',
    actions: [
      'Intend Umrah in your heart and say “Labbayka umrah”. You are now in ihram.',
      'Keep reciting the talbiyah until you reach the Kaaba to begin tawaf.',
      'In ihram, avoid perfume, cutting hair or nails, hunting, marriage contracts and marital relations. Guard your tongue from arguments.',
    ],
    duas: ['labbaykUmrah', 'talbiyah'],
    hadith: ['talbiyah', 'miqat'],
  },
  {
    id: 'enter',
    title: { en: 'Enter al-Masjid al-Haram', ar: 'دخول المسجد الحرام' },
    when: 'On arriving in Makkah',
    scene: 'enter',
    sceneCaption: 'Step in with your right foot first and make the dua for entering a mosque.',
    actions: ['Be in wudu.', 'Enter with your right foot and say the dua for entering the mosque.', 'Walk calmly towards the Kaaba.'],
    duas: ['enterMosque'],
    hadith: ['mosque'],
  },
  {
    id: 'istilam',
    title: { en: 'Face the Black Stone', ar: 'استلام الحجر الأسود' },
    when: 'At the start of tawaf and of every round',
    scene: 'istilam',
    sceneCaption: 'Raise your right hand towards the Black Stone and say “Allahu akbar”.',
    actions: [
      'Men uncover the right shoulder: pass the upper cloth under the right arm and over the left shoulder. This is for this tawaf only.',
      'Stand in line with the Black Stone; a green light on the wall marks the line.',
      'Touch or kiss it only if you can do so without pushing. Otherwise point to it with your hand and say the takbir.',
    ],
    duas: ['takbir'],
    hadith: ['pointing', 'stone', 'idtiba'],
  },
  {
    id: 'tawaf',
    title: { en: 'Tawaf: seven rounds', ar: 'الطواف سبعة أشواط' },
    when: 'Around the Kaaba',
    scene: 'tawaf',
    sceneCaption: TAWAF_CAPTION,
    actions: [
      'Walk around the Kaaba with it on your left. Stay outside the low curved wall (Hijr Ismail).',
      'Men walk briskly with short steps in the first three rounds if there is space, then normally for four.',
      'Make any dua or dhikr you like, or recite Quran. Between the Yemeni corner and the Black Stone recite “Rabbana atina”.',
      'Each return to the Black Stone is one round. Point to it and say the takbir each time.',
    ],
    duas: ['takbir', 'rabbana'],
    hadith: ['ramal', 'corners', 'menses'],
    notes: ['During menstruation, wait until it ends before making tawaf. The sai follows tawaf, so it waits too.'],
  },
  {
    id: 'maqam',
    title: { en: 'Two rakahs at Maqam Ibrahim', ar: 'ركعتان خلف مقام إبراهيم' },
    when: 'After tawaf',
    scene: 'prayer',
    sceneCaption: 'Pray two rakahs facing the Kaaba.',
    actions: [
      'Men cover both shoulders again.',
      'Recite the ayah of Maqam Ibrahim, then pray two rakahs behind the Maqam. If it is crowded, pray anywhere in the mosque.',
      'Recite al-Kafirun in the first rakah and al-Ikhlas in the second, after al-Fatihah.',
    ],
    duas: ['maqam'],
    hadith: ['maqam', 'jabirMaqam'],
  },
  {
    id: 'zamzam',
    title: { en: 'Drink Zamzam', ar: 'شرب ماء زمزم' },
    when: 'After the two rakahs',
    scene: 'zamzam',
    sceneCaption: 'Drink Zamzam water and make dua.',
    actions: ['Drink your fill of Zamzam water and make any dua you wish. No fixed dua is cited here.'],
    duas: [],
    hadith: ['zamzam'],
  },
  {
    id: 'sai',
    title: { en: 'Sai between Safa and Marwah', ar: 'السعي بين الصفا والمروة' },
    when: 'After Zamzam',
    scene: 'sai',
    sceneCaption: SAI_CAPTION,
    actions: [
      'As you approach Safa, recite the ayah of Safa and Marwah, and say “I begin with what Allah began with”. This is said once.',
      'On Safa, face the Kaaba, raise your hands, and say the dhikr three times with your own dua in between.',
      'Walk to Marwah. Men hurry between the green lights; women walk normally.',
      'Do the same on Marwah. That is one lap. Finish the seventh lap at Marwah.',
    ],
    duas: ['safaAyah', 'safaBegin', 'takbir', 'safaDhikr'],
    hadith: ['jabirSafa', 'sevenSai'],
  },
  {
    id: 'hair',
    title: { en: 'Shave or trim the hair', ar: 'الحلق أو التقصير' },
    when: 'After sai',
    scene: 'hair',
    sceneCaption: HAIR_CAPTION,
    actions: [
      'Men shave the head, which is better, or shorten the hair all over. If Hajj is only days away, shorten now and shave at Hajj.',
      'Women gather their hair and trim about a fingertip’s length.',
      'Your Umrah is complete and the restrictions of ihram are lifted. Leave the mosque with its dua.',
    ],
    duas: ['leaveMosque'],
    hadith: ['shaving', 'womenHair'],
  },
];

const HAJJ_STEPS: GuideStep[] = [
  {
    id: 'umrah-first',
    title: { en: 'Complete your Umrah', ar: 'أداء العمرة أولاً' },
    when: 'In the months of Hajj, before 8 Dhul Hijjah',
    actions: [
      'This guide follows Hajj tamattu, which most visitors from abroad perform: Umrah first, then Hajj in the same season.',
      'Follow the Umrah guide from start to finish, then leave ihram and wait in normal clothes until the 8th.',
      'Hajj tamattu requires a sacrifice on the 10th. Book it early through an authorised provider.',
    ],
    duas: [],
    hadith: ['tamattu'],
    notes: ['In qiran, Umrah and Hajj share one ihram; in ifrad, only Hajj is performed. Some steps differ, so ask your group’s scholar.'],
  },
  {
    id: 'ihram',
    title: { en: 'Enter ihram for Hajj', ar: 'الإحرام بالحج' },
    when: '8 Dhul Hijjah, from where you are staying',
    scene: 'ihram',
    sceneCaption: 'Men wrap one white cloth around the waist and drape the other over the shoulders.',
    actions: [
      'Bathe and put on ihram as you did for Umrah, from your own lodging in Makkah.',
      'Intend Hajj in your heart and say the talbiyah for Hajj.',
      'Keep reciting the talbiyah until you stone Jamrat al-Aqabah on the 10th.',
    ],
    duas: ['labbaykHajj', 'talbiyah'],
    hadith: ['jabirMina', 'talbiyahEnds', 'menses'],
  },
  {
    id: 'mina',
    title: { en: 'Stay at Mina', ar: 'المبيت بمنى' },
    when: '8 Dhul Hijjah, until sunrise on the 9th',
    scene: 'prayer',
    sceneCaption: 'Pray each prayer at its own time at Mina.',
    actions: [
      'Go to Mina and pray Dhuhr, Asr, Maghrib, Isha and Fajr there, each at its own time.',
      'The four-rakah prayers are shortened to two. Schools differ for residents of Makkah, so follow your group.',
      'Spend the night in Mina and fill the time with talbiyah and dhikr.',
    ],
    duas: ['talbiyah'],
    hadith: ['mina', 'jabirMina'],
  },
  {
    id: 'arafah',
    title: { en: 'Stand at Arafah', ar: 'الوقوف بعرفة' },
    when: '9 Dhul Hijjah, from midday until sunset',
    scene: 'arafah',
    sceneCaption: 'Face the qibla, raise your hands and make dua until the sun sets.',
    actions: [
      'Leave Mina after sunrise. Make sure you are inside the marked boundary of Arafah; Hajj is not valid without this.',
      'Pray Dhuhr and Asr together, shortened, at the time of Dhuhr.',
      'Face the qibla, raise your hands, and spend the afternoon in dua, dhikr and seeking forgiveness.',
      'Stay until the sun has fully set. Leave without praying Maghrib.',
    ],
    duas: ['arafahDhikr', 'talbiyah', 'rabbana'],
    hadith: ['arafahIsHajj', 'jabirArafah', 'arafahDay'],
    notes: ['You do not need to climb Jabal ar-Rahmah. All of Arafah is a place of standing.'],
  },
  {
    id: 'muzdalifah',
    title: { en: 'Night at Muzdalifah', ar: 'المبيت بمزدلفة' },
    when: 'Night before 10 Dhul Hijjah',
    scene: 'pebbles',
    sceneCaption: 'Pick up small pebbles, a little larger than a chickpea.',
    actions: [
      'On arriving, pray Maghrib and Isha together, with Isha shortened to two rakahs.',
      'Sleep, then pray Fajr early. Face the qibla and make dua and dhikr until it is bright.',
      'Pick up seven pebbles for the 10th. They may also be picked up in Mina.',
      'Leave for Mina shortly before sunrise. The elderly, the weak and those with them may leave during the night.',
    ],
    duas: ['takbir', 'talbiyah'],
    hadith: ['muzdalifah', 'jabirMuzdalifah', 'leaveEarly', 'pebbleSize'],
  },
  {
    id: 'rami',
    title: { en: 'Stone Jamrat al-Aqabah', ar: 'رمي جمرة العقبة' },
    when: '10 Dhul Hijjah (Eid day), from sunrise',
    scene: 'rami',
    sceneCaption: 'Throw seven pebbles one at a time, saying “Allahu akbar” with each.',
    actions: [
      'Stop reciting the talbiyah when you reach the largest jamrah, the one nearest Makkah.',
      'Throw seven pebbles one after another, saying the takbir with each. They should land in the basin.',
      'Throw gently, and never throw shoes or large stones. Someone unable to go may appoint another pilgrim.',
    ],
    duas: ['takbir'],
    hadith: ['rami', 'talbiyahEnds', 'ramiTime'],
  },
  {
    id: 'sacrifice',
    title: { en: 'Offer the sacrifice', ar: 'ذبح الهدي' },
    when: '10 Dhul Hijjah, or the days of Tashriq',
    scene: 'sacrifice',
    sceneCaption: 'The name of Allah and the takbir are said over the animal.',
    actions: [
      'Most pilgrims appoint an authorised provider, who sacrifices on their behalf. Keep your receipt.',
      'If you are present, the name of Allah and the takbir are said at the sacrifice.',
      'Whoever cannot afford it fasts three days during Hajj and seven after returning home.',
    ],
    duas: ['sacrifice'],
    hadith: ['sacrifice', 'tamattu'],
  },
  {
    id: 'hair',
    title: { en: 'Shave or trim the hair', ar: 'الحلق أو التقصير' },
    when: '10 Dhul Hijjah',
    scene: 'hair',
    sceneCaption: HAIR_CAPTION,
    actions: [
      'Men shave the head, which is better, or shorten the hair all over. Women trim about a fingertip’s length.',
      'You may now wear normal clothes and use perfume. Marital relations remain forbidden until after Tawaf al-Ifadah.',
    ],
    duas: [],
    hadith: ['shaving', 'womenHair'],
  },
  {
    id: 'ifadah',
    title: { en: 'Tawaf al-Ifadah', ar: 'طواف الإفاضة' },
    when: '10 Dhul Hijjah, or in the following days',
    scene: 'tawaf',
    sceneCaption: TAWAF_CAPTION,
    actions: [
      'Go to Makkah and make seven rounds of tawaf. This is an essential part of Hajj.',
      'Pray two rakahs, at Maqam Ibrahim if you can, and drink Zamzam.',
      'It can be made in normal clothes, with the shoulders covered and at a normal pace.',
    ],
    duas: ['takbir', 'rabbana', 'maqam'],
    hadith: ['ifadah', 'ifadahRequired', 'corners'],
    notes: ['During menstruation, delay this tawaf until it ends. If your travel does not allow that, ask a scholar before you leave.'],
  },
  {
    id: 'sai',
    title: { en: 'Sai for Hajj', ar: 'سعي الحج' },
    when: 'After Tawaf al-Ifadah',
    scene: 'sai',
    sceneCaption: SAI_CAPTION,
    actions: [
      'Make seven laps between Safa and Marwah as you did for Umrah, ending at Marwah.',
      'All restrictions of ihram are now lifted. Return to Mina to spend the night.',
    ],
    duas: ['safaAyah', 'safaBegin', 'takbir', 'safaDhikr'],
    hadith: ['jabirSafa', 'sevenSai'],
  },
  {
    id: 'tashriq',
    title: { en: 'Stone the three jamarat', ar: 'رمي الجمرات الثلاث' },
    when: '11 and 12 Dhul Hijjah, and the 13th if you stay',
    scene: 'rami',
    sceneCaption: 'Seven pebbles at each jamrah, saying “Allahu akbar” with each: 21 a day.',
    actions: [
      'Spend the nights in Mina. Stone each day after midday (Dhuhr).',
      'Start with the small jamrah, then the middle, then Aqabah, with seven pebbles at each.',
      'After the first and the second, step aside, face the qibla and make a long dua. Do not stop after Aqabah.',
      'You may leave on the 12th after stoning, before sunset. If you stay, stone again on the 13th.',
    ],
    duas: ['takbir', 'rabbana'],
    hadith: ['threeJamarat', 'ramiTime', 'tashriq'],
  },
  {
    id: 'farewell',
    title: { en: 'Farewell tawaf', ar: 'طواف الوداع' },
    when: 'Just before leaving Makkah',
    scene: 'tawaf',
    sceneCaption: TAWAF_CAPTION,
    actions: [
      'Make seven rounds of tawaf in normal clothes as the last thing you do in Makkah, then pray two rakahs.',
      'There is no sai. Women who are menstruating are excused.',
      'Your Hajj is complete. May Allah accept it.',
    ],
    duas: ['takbir', 'rabbana', 'leaveMosque'],
    hadith: ['farewell', 'ifadahRequired'],
  },
];

export const GUIDES: Record<GuideId, Guide> = {
  umrah: {
    id: 'umrah',
    title: { en: 'Umrah', ar: 'العمرة' },
    summary: 'Ihram, tawaf, sai and cutting the hair. Can be done at any time of year.',
    steps: UMRAH_STEPS,
  },
  hajj: {
    id: 'hajj',
    title: { en: 'Hajj', ar: 'الحج' },
    summary: 'Day by day from 8 to 13 Dhul Hijjah, for Hajj tamattu.',
    steps: HAJJ_STEPS,
  },
};

export const getGuide = (id: string | undefined): Guide | undefined => (id === 'umrah' || id === 'hajj' ? GUIDES[id] : undefined);

/** Every dua of a guide once, in the order it is first needed. */
export function duasOf(guide: Guide): DuaId[] {
  return [...new Set(guide.steps.flatMap((s) => s.duas))];
}
