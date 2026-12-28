/**
 * Names, stories and subjects people search for, with the passages about them.
 *
 * Only places in the Quran are listed here, never an explanation: the ayat, the
 * footnotes and the hadith speak for themselves. Tests check every reference,
 * and that a person marked `unnamed` really is not named in the Arabic text.
 */
export interface Topic {
  id: string;
  en: string;
  ar: string;
  /** What people type, in any spelling or script, separated by "|". */
  names: string;
  /** Passages, main one first: "surah:ayah" or "surah:from-to", separated by spaces. */
  refs?: string;
  /** English words of the subject, which widen the search in the translation and the hadith. */
  words?: string;
  /** A person: found by name only, as a name has no meaning to compare. */
  person?: boolean;
  /** Not mentioned by name in the Quran, so the screen says so. */
  unnamed?: boolean;
  /** The search may come from someone in danger, so the screen first points to help. */
  support?: boolean;
  /** Phrases to look for instead of `names`, where a name is also an ordinary word. */
  find?: string;
}

const story = (id: string, en: string, ar: string, refs: string, words: string, names: string): Topic => ({ id, en, ar, refs, words, names });
const person = (id: string, en: string, ar: string, refs: string, names: string, find?: string): Topic => ({ id, en, ar, refs, names, person: true, find });
const unnamed = (id: string, en: string, ar: string, names: string, find?: string, refs?: string): Topic => ({ id, en, ar, names, find, refs, person: true, unnamed: true });

export const TOPICS: readonly Topic[] = [
  /* ---------- Stories and events ---------- */
  story('elephant', 'The people of the Elephant', 'أصحاب الفيل', '105:1-5', 'elephant', 'elephant|elephants|people of the elephant|owners of the elephant|companions of the elephant|army of the elephant|year of the elephant|abraha|abrahah|ashab al fil|ashabul feel|hathi wale|hathi|haathi|أصحاب الفيل|الفيل|أبرهة|عام الفيل|اصحاب الفیل|ہاتھی والے|ہاتھی|ابرہہ|हाथी वाले|हाथी|अबरहा|असहाबे फील'),
  story('cave', 'The people of the Cave', 'أصحاب الكهف', '18:9-26', 'cave kahf', 'cave|people of the cave|companions of the cave|sleepers of the cave|seven sleepers|ashab al kahf|ashabul kahf|ashab e kahf|gar wale|أصحاب الكهف|أهل الكهف|اصحاب کہف|غار والے|गुफा वाले|असहाबे कहफ|कहफ'),
  story('two-gardens', 'The man with two gardens', 'صاحب الجنتين', '18:32-44', 'two gardens grapes', 'two gardens|man with two gardens|owner of two gardens|صاحب الجنتين|دو باغ والا|दो बाग'),
  story('khidr', 'Musa and Al-Khidr', 'موسى والخضر', '18:60-82', 'khidr knowledge boat wall', 'khidr|khizr|khizar|al khidr|musa and khidr|musa and khizr|moses and khidr|الخضر|موسى والخضر|خضر|حضرت خضر|موسیٰ اور خضر|खिज्र|खिज़्र|ख़िज़्र'),
  story('dhul-qarnayn', 'Dhul-Qarnayn', 'ذو القرنين', '18:83-98', 'qarnain barrier', 'dhul qarnayn|dhul qarnain|zulqarnain|zul qarnain|zulqarnayn|dhulqarnayn|ذو القرنين|ذوالقرنین|जुलकरनैन|ज़ुलक़रनैन'),
  story('gog-magog', 'Gog and Magog', 'يأجوج ومأجوج', '18:94-99 21:96-97', 'yajuj majuj gog magog', 'gog and magog|gog magog|yajuj and majuj|yajuj majuj|yajooj majooj|yajuj wa majuj|يأجوج ومأجوج|یاجوج ماجوج|یاجوج و ماجوج|याजूज माजूज'),
  story('ditch', 'The people of the Ditch', 'أصحاب الأخدود', '85:4-10', 'ditch fire believers', 'people of the ditch|people of the trench burned|ashab al ukhdud|ukhdud|أصحاب الأخدود|اصحاب الاخدود|خندق والے|खाई वाले'),
  story('sabbath', 'The breakers of the Sabbath', 'أصحاب السبت', '7:163-166 2:65-66', 'sabbath fish monkeys', 'sabbath|sabbath breakers|people of the sabbath|ashab al sabt|أصحاب السبت|ہفتے والے|शनिवार वाले'),
  story('cow', 'The cow of the Children of Israel', 'بقرة بني إسرائيل', '2:67-73', 'cow slaughter', 'story of the cow|cow|yellow cow|cow of bani israel|bani israel cow|قصة البقرة|بقرة بني إسرائيل|گائے کا قصہ|گائے|गाय'),
  story('calf', 'The golden calf', 'عجل السامري', '20:83-98 7:148-154 2:51-54', 'calf samiri worship', 'golden calf|calf|calf worship|العجل|عجل السامري|بچھڑا|बछड़ा'),
  story('burnt-garden', 'The owners of the garden', 'أصحاب الجنة', '68:17-33', 'garden pluck fruits morning', 'owners of the garden|people of the garden|burnt garden|باغ والے|बाग वाले'),
  story('habil-qabil', 'The two sons of Adam', 'ابنا آدم', '5:27-31', 'two sons adam killed brother raven', 'habil and qabil|habil qabil|cain and abel|cain abel|abel and cain|habil|qabil|cain|abel|two sons of adam|هابيل وقابيل|قابيل|هابيل|ہابیل قابیل|ہابیل اور قابیل|हाबील और काबील|हाबील|काबील'),
  story('ad', 'The people of Ad and Prophet Hud', 'عاد وهود', '11:50-60 7:65-72 46:21-26 69:6-8', 'ad hud wind', 'people of ad|ad|aad|hud|hood|prophet hud|عاد|هود|قوم عاد|ہود|قوم ہود|हूद|आद|कौमे आद'),
  story('thamud', 'The people of Thamud and Prophet Salih', 'ثمود وصالح', '11:61-68 7:73-79 26:141-159 91:11-15', 'thamud salih camel', 'thamud|samood|samud|thamood|salih|saleh|prophet salih|prophet saleh|she camel|she camel of allah|camel of salih|ثمود|صالح|ناقة صالح|قوم ثمود|اونٹنی|समूद|सालेह|ऊँटनी'),
  story('madyan', 'The people of Madyan and Prophet Shuayb', 'مدين وشعيب', '11:84-95 7:85-93 26:176-191', 'madyan shuaib measure weight', 'madyan|midian|shuayb|shuaib|shoaib|shuayb and madyan|prophet shuaib|مدين|شعيب|شعیب|मदयन|शुऐब'),
  story('lut', 'Prophet Lut and his people', 'لوط وقومه', '11:77-83 7:80-84 15:57-77 26:160-175 29:28-35', 'lut lot', 'lut|lot|loot|prophet lut|people of lut|people of lot|sodom|لوط|قوم لوط|لوط علیہ السلام|लूत|कौमे लूत'),
  story('saba', 'The people of Saba', 'قوم سبأ', '34:15-19', 'saba dam flood gardens', 'saba|people of saba|people of sheba|dam of marib|سبأ|قوم سبأ|قوم سبا|सबा|कौमे सबा'),
  story('sheba', 'The queen of Sheba', 'ملكة سبأ', '27:22-44', 'queen throne saba sulaiman hoopoe', 'queen of sheba|queen sheba|sheba|bilqis|bilquis|bilqees|hoopoe|hud hud|hudhud|بلقيس|ملكة سبأ|الهدهد|بلقیس|ملکہ سبا|ہدہد|बिलकीस|मलिका सबा|हुदहुद'),
  story('town', 'The people of the town', 'أصحاب القرية', '36:13-29', 'town messengers', 'people of the town|companions of the city|habib al najjar|أصحاب القرية|بستی والے|बस्ती वाले'),
  story('talut', 'Talut and Jalut', 'طالوت وجالوت', '2:246-251', 'talut jalut saul goliath dawud', 'talut|jalut|talut and jalut|saul|goliath|david and goliath|saul and goliath|طالوت|جالوت|طالوت وجالوت|طالوت اور جالوت|तालूत|जालूत'),
  story('harut-marut', 'Harut and Marut', 'هاروت وماروت', '2:102', 'harut marut magic babylon', 'harut and marut|harut marut|haroot maroot|هاروت وماروت|ہاروت ماروت|ہاروت اور ماروت|हारूत मारूत'),
  story('hundred-years', 'The man who died for a hundred years', 'الذي مر على قرية', '2:259', 'hundred years donkey town', 'hundred years|man who slept for a hundred years|سو سال|مائة عام|सौ साल'),
  story('isra', 'The Night Journey and Ascension', 'الإسراء والمعراج', '17:1 53:1-18', 'night journey isra miraj heavens', 'isra|miraj|meraj|mi raj|isra and miraj|isra wal miraj|night journey|ascension|shab e meraj|الإسراء|المعراج|الإسراء والمعراج|معراج|شب معراج|मेराज|शबे मेराज'),
  story('moon-split', 'The splitting of the moon', 'انشقاق القمر', '54:1-2', 'moon cleft split', 'splitting of the moon|moon split|split moon|split of the moon|shaqq al qamar|انشقاق القمر|شق القمر|چاند کے دو ٹکڑے|चाँद के दो टुकड़े'),
  story('badr', 'The battle of Badr', 'غزوة بدر', '3:123-127 8:5-19 8:41-44', 'badr battle', 'badr|badar|battle of badr|ghazwa badr|jang e badr|بدر|غزوة بدر|غزوہ بدر|جنگ بدر|बद्र|जंगे बद्र|ग़ज़वा बद्र'),
  story('uhud', 'The battle of Uhud', 'غزوة أحد', '3:121-122 3:139-155 3:165-168', 'uhud battle', 'uhud|ohud|battle of uhud|ghazwa uhud|jang e uhud|غزوة أحد|غزوہ احد|جنگ احد|उहुद|जंगे उहुद'),
  story('khandaq', 'The battle of the Trench', 'غزوة الأحزاب', '33:9-27', 'confederates trench ahzab khandaq', 'battle of the trench|battle of trench|khandaq|battle of khandaq|battle of the confederates|ahzab battle|غزوة الخندق|غزوة الأحزاب|الخندق|غزوہ خندق|جنگ خندق|خندق|खंदक|जंगे खंदक'),
  story('hunayn', 'The battle of Hunayn', 'غزوة حنين', '9:25-27', 'hunain battle', 'hunayn|hunain|battle of hunayn|battle of hunain|غزوة حنين|حنين|غزوہ حنین|हुनैन'),
  story('tabuk', 'The expedition of Tabuk', 'غزوة تبوك', '9:38-49 9:81-83 9:117-118', 'tabuk expedition', 'tabuk|battle of tabuk|expedition of tabuk|three who stayed behind|kab ibn malik|تبوك|غزوة تبوك|غزوہ تبوک|तबूक'),
  story('hudaybiyyah', 'The treaty of Hudaybiyyah', 'صلح الحديبية', '48:1-3 48:18-27', 'hudaibiyah tree pledge', 'hudaybiyyah|hudaibiya|hudaybiyah|treaty of hudaybiyyah|pledge under the tree|bayah ridwan|صلح الحديبية|الحديبية|بيعة الرضوان|صلح حدیبیہ|हुदैबिया|सुलह हुदैबिया'),
  story('conquest', 'The conquest of Makkah', 'فتح مكة', '110:1-3 48:27', 'conquest makkah', 'conquest of makkah|conquest of mecca|fath makkah|fatah makkah|فتح مكة|فتح مکہ|फतह मक्का'),
  story('hijrah', 'The Hijrah, and the two in the cave', 'الهجرة', '9:40 8:30 59:8-9', 'emigrate migration madinah', 'hijrah|hijra|migration|migration to madinah|migration to medina|emigration|two in the cave|cave of thawr|ghar e saur|الهجرة|ہجرت|غار ثور|हिजरत|ग़ारे सौर'),
  story('ifk', 'The slander against Aishah', 'حادثة الإفك', '24:11-20', 'slander aishah', 'ifk|slander of aisha|slander against aisha|incident of ifk|necklace of aisha|حادثة الإفك|الإفك|واقعہ افک|इफ्क|वाक़िआ इफ्क'),
  story('qiblah', 'The change of the Qiblah', 'تحويل القبلة', '2:142-150', 'qiblah direction makkah', 'qiblah|qibla|change of qiblah|change of qibla|direction of prayer|القبلة|تحويل القبلة|قبلہ|تحویل قبلہ|क़िबला|किब्ला'),
  story('masjid-dirar', 'The mosque built to cause harm', 'مسجد الضرار', '9:107-110', 'mosque harm', 'masjid dirar|masjid al dirar|mosque of harm|مسجد الضرار|مسجد ضرار|मस्जिद ज़िरार'),
  story('first-revelation', 'The first revelation', 'بدء الوحي', '96:1-5', 'read revelation jibril hira', 'first revelation|first wahi|first verses revealed|iqra|cave of hira|hira|beginning of revelation|بدء الوحي|أول ما نزل|غار حراء|اقرأ|پہلی وحی|غار حرا|पहली वही|इक़रा'),
  story('mubahala', 'The invitation to invoke the curse', 'المباهلة', '3:59-61', 'pray invoke curse sons isa', 'mubahala|mubahila|najran|المباهلة|مباہلہ|मुबाहला'),

  /* ---------- Prophets and others the Quran names ---------- */
  person('adam', 'Prophet Adam', 'آدم عليه السلام', '2:30-39 7:11-25 20:115-123', 'adam|adam and eve|adam and hawwa|creation of adam|hawwa|hawa|eve|آدم|آدم وحواء|حواء|حوا|आदम|हव्वा', 'adam|آدم|आदम'),
  person('idris', 'Prophet Idris', 'إدريس عليه السلام', '19:56-57 21:85', 'idris|idrees|enoch|إدريس|ادریس|इदरीस'),
  person('nuh', 'Prophet Nuh', 'نوح عليه السلام', '11:25-48 71:1-28 23:23-30 7:59-64', 'nuh|nooh|noah|noahs ark|ark|ark of noah|flood|flood of nuh|نوح|سفينة نوح|طوفان نوح|کشتی نوح|नूह|नूह की कश्ती', 'nuh|noah|نوح|नूह'),
  person('ibrahim', 'Prophet Ibrahim', 'إبراهيم عليه السلام', '2:124-132 6:74-83 21:51-70 14:35-41 19:41-50', 'ibrahim|ebrahim|ibraheem|abraham|ibrahim and the fire|abraham and the fire|ibrahim and namrud|namrud|nimrod|إبراهيم|ابراہیم|इब्राहीम|इब्राहिम', 'ibrahim|abraham|إبراهيم|ابراہیم|इबराहीम|इब्राहीम'),
  story('sacrifice', 'The sacrifice of Ibrahim and his son', 'قصة الذبح', '37:99-111', 'slaughter son dream ibrahim sacrifice', 'sacrifice of ibrahim|sacrifice of ismail|ibrahim sacrifice|abraham sacrifice|sacrifice of abraham|ibrahim and ismail|zabihullah|الذبيح|قربانی ابراہیم|ابراہیم کی قربانی|इब्राहीम की कुर्बानी'),
  person('ismail', 'Prophet Ismail', 'إسماعيل عليه السلام', '19:54-55 2:125-129 37:101-107', 'ismail|ismaeel|ishmael|إسماعيل|اسماعیل|اسمعیل|इस्माईल|इसमाईल'),
  person('ishaq', 'Prophet Ishaq', 'إسحاق عليه السلام', '37:112-113 11:69-73 51:24-30', 'ishaq|ishaaq|isaac|إسحاق|اسحاق|इसहाक़|इस्हाक़'),
  person('yaqub', 'Prophet Yaqub', 'يعقوب عليه السلام', '2:132-133 12:83-87 12:94-98', 'yaqub|yaqoob|jacob|يعقوب|یعقوب|याक़ूब|याकूब'),
  person('yusuf', 'Prophet Yusuf', 'يوسف عليه السلام', '12:4-101', 'yusuf|yousuf|yusof|yousaf|joseph|brothers of yusuf|يوسف|یوسف|यूसुफ़|यूसुफ'),
  person('ayyub', 'Prophet Ayyub', 'أيوب عليه السلام', '21:83-84 38:41-44', 'ayyub|ayub|ayoub|job|patience of ayyub|sabr of ayyub|أيوب|ایوب|अय्यूब'),
  person('musa', 'Prophet Musa', 'موسى عليه السلام', '20:9-98 28:3-43 26:10-68 7:103-156', 'musa|moosa|mousa|moses|burning bush|staff of musa|musa and pharaoh|moses and pharaoh|musa and firaun|موسى|موسیٰ|موسی|موسى وفرعون|موسیٰ اور فرعون|मूसा', 'musa|moses|موسى|موسیٰ|मूसा'),
  person('harun', 'Prophet Harun', 'هارون عليه السلام', '20:29-36 19:53 20:90-94', 'harun|haroon|aaron|هارون|ہارون|हारून'),
  person('pharaoh', 'Pharaoh', 'فرعون', '10:75-92 28:3-6 28:38-42 79:15-26', 'pharaoh|firaun|firon|firawn|fir aun|body of pharaoh|فرعون|फ़िरऔन|फिरऔन', 'firaun|pharaoh|فرعون|फ़िरऔन'),
  story('sea', 'The parting of the sea', 'فلق البحر', '26:52-68 20:77-79 2:50 10:90-92', 'sea parted drowned musa', 'parting of the sea|parting the sea|splitting of the sea|red sea|moses sea|فلق البحر|سمندر کا پھٹنا|दरिया का फटना'),
  person('dawud', 'Prophet Dawud', 'داود عليه السلام', '38:17-26 34:10-11 21:78-80 2:251', 'dawud|dawood|daud|david|داود|داؤد|दाऊद|दावूद'),
  person('sulayman', 'Prophet Sulayman', 'سليمان عليه السلام', '27:15-44 38:30-40 34:12-14 21:81-82', 'sulayman|sulaiman|suleman|suleiman|solomon|سليمان|سلیمان|सुलैमान'),
  story('ants', 'The valley of the ants', 'وادي النمل', '27:17-19', 'ants valley sulaiman', 'ant|ants|valley of the ants|النمل|نملة|چیونٹی|चींटी'),
  person('yunus', 'Prophet Yunus', 'يونس عليه السلام', '37:139-148 21:87-88 68:48-50 10:98', 'yunus|younus|yoonus|jonah|dhun nun|zun nun|whale|jonah and the whale|yunus and the whale|fish of yunus|dua of yunus|ayat e karima|ayate karima|يونس|ذو النون|یونس|مچھلی والے|आयते करीमा|यूनुस', 'yunus|jonah|nun|ذا النون|يونس|یونس|यूनुस'),
  person('ilyas', 'Prophet Ilyas', 'إلياس عليه السلام', '37:123-132 6:85', 'ilyas|elijah|elias|إلياس|الیاس|इलयास'),
  person('alyasa', 'Prophet Al-Yasa', 'اليسع عليه السلام', '38:48 6:86', 'al yasa|alyasa|elisha|اليسع|الیسع|यसअ'),
  person('dhul-kifl', 'Prophet Dhul-Kifl', 'ذو الكفل عليه السلام', '21:85-86 38:48', 'dhul kifl|zul kifl|zulkifl|ذو الكفل|ذوالکفل|जुलकिफ्ल', 'dhul kifl|الكفل|ذوالکفل|जुल किफ्ल'),
  person('zakariya', 'Prophet Zakariyya', 'زكريا عليه السلام', '19:2-11 3:37-41 21:89-90', 'zakariya|zakariyya|zakaria|zechariah|zachariah|زكريا|زکریا|ज़करिया|ज़करीया'),
  person('yahya', 'Prophet Yahya', 'يحيى عليه السلام', '19:7-15 3:39', 'yahya|yahia|john the baptist|يحيى|یحییٰ|यह़या|यहया'),
  person('isa', 'Prophet Isa', 'عيسى عليه السلام', '3:45-59 19:16-36 5:110-118 4:157-159 61:6', 'isa|eesa|essa|jesus|jesus christ|messiah|isa ibn maryam|jesus son of mary|birth of jesus|crucifixion|عيسى|المسيح|عیسیٰ|عیسی|مسیح|ईसा|मसीह', 'isa|jesus|عيسى|عیسیٰ|ईसा'),
  person('maryam', 'Maryam, mother of Isa', 'مريم عليها السلام', '3:35-47 19:16-34 66:12 21:91', 'maryam|mariam|miriam|mary|mary mother of jesus|virgin mary|bibi maryam|مريم|مریم|بی بی مریم|मरयम|मरियम', 'maryam|mary|مريم|مریم|मरयम'),
  person('luqman', 'Luqman and his advice', 'لقمان', '31:12-19', 'luqman|luqmaan|lokman|advice of luqman|luqman and his son|wasiyat of luqman|لقمان|لقمان کی نصیحت|लुक़मान|लुकमान', 'luqman|لقمان|लुक़मान'),
  person('muhammad', 'Prophet Muhammad ﷺ', 'محمد ﷺ', '33:40 48:29 3:144 47:2 61:6 21:107 68:4 33:21', 'muhammad|mohammad|mohammed|muhammed|mohamed|mohamad|muhamad|ahmad|prophet muhammad|last prophet|seal of the prophets|final prophet|rasulullah|محمد|أحمد|خاتم النبيين|محمد صلی اللہ علیہ وسلم|آخری نبی|मुहम्मद|मुह़म्मद|मोहम्मद|आख़िरी नबी', 'muhammad|محمد|मुहम्मद|मुह़म्मद'),
  person('iblis', 'Iblis (Satan)', 'إبليس', '7:11-18 15:28-43 17:61-65 38:71-85 14:22', 'iblis|iblees|satan|shaytan|shaitan|shaitaan|shaytaan|devil|إبليس|الشيطان|شیطان|ابلیس|शैतान|इबलीस', 'iblis|satan|shaitan|إبليس|ابلیس|شیطان|शैतान|इबलीस'),
  person('jibril', 'Jibril (Gabriel)', 'جبريل عليه السلام', '2:97-98 66:4 26:192-195 53:5-10 81:19-21', 'jibril|jibreel|jibrail|gabriel|angel gabriel|جبريل|جبرائیل|جبرئیل|जिबरील|जिब्रील', 'jibril|jibrael|gabriel|جبريل|جبرائیل|جبریل|जिबरील|जिब्रील'),
  person('mikail', 'Mikail (Michael)', 'ميكال عليه السلام', '2:98', 'mikail|mikaeel|michael|ميكال|ميكائيل|میکائیل|मीकाईल', 'mikael|michael|ميكال|میکائیل|मीकाईल'),
  person('qarun', 'Qarun', 'قارون', '28:76-82', 'qarun|qaroon|karun|korah|قارون|क़ारून|कारून'),
  person('haman', 'Haman', 'هامان', '28:38-40 28:6-8 40:36-37', 'haman|hamaan|هامان|ہامان|हामान'),
  person('samiri', 'As-Samiri', 'السامري', '20:85-97', 'samiri|al samiri|السامري|سامری|सामिरी'),
  person('azar', 'Azar, father of Ibrahim', 'آزر', '6:74 19:42-48', 'azar|father of ibrahim|father of abraham|آزر|आज़र'),
  person('abu-lahab', 'Abu Lahab', 'أبو لهب', '111:1-5', 'abu lahab|abu lahab and his wife|wife of abu lahab|umm jamil|أبو لهب|أبي لهب|ابولہب|ابو لہب|अबू लहब', 'abu lahab|أبي لهب|ابولہب|ابو لہب|अबू लहब'),
  person('zayd', 'Zayd ibn Harithah', 'زيد بن حارثة', '33:37', 'zayd|zaid|zayd ibn harithah|zaid bin harisa|زيد|زيد بن حارثة|زید|زید بن حارثہ|ज़ैद|ज़ैद बिन हारिसा', 'zaid bin harithah|zayd ibn harithah|زيد بن حارثة|زید بن حارثہ|ज़ैद बिन ह़ारिसा'),
  person('uzayr', 'Uzayr', 'عزير', '9:30', 'uzayr|uzair|ezra|عزير|عزیر|उज़ैर'),

  /* ---------- People the Quran does not name ---------- */
  unnamed('umar', 'Umar ibn al-Khattab', 'عمر بن الخطاب', 'umar|omar|omer|umer|omer bin khattab|umer bin khattab|umer farooq|umar ibn al khattab|umar bin khattab|omar ibn khattab|umar farooq|umar al faruq|farooq e azam|hazrat umar|عمر|عمر بن الخطاب|حضرت عمر|عمر فاروق|उमर|उमर फ़ारूक़|हज़रत उमर', 'umar|عمر بن الخطاب|حضرت عمر|عمر رضي|عمر فاروق|उमर'),
  unnamed('abu-bakr', 'Abu Bakr as-Siddiq', 'أبو بكر الصديق', 'abu bakr|abu bakar|abubakr|abubakar|abu bakr siddiq|siddiq|abu bakr al siddiq|hazrat abu bakr|أبو بكر|أبو بكر الصديق|ابوبکر|ابو بکر|ابوبکر صدیق|अबू बक्र|अबु बकर|अबू बकर', 'abu bakr|أبو بكر|أبي بكر|أبا بكر|ابوبکر|ابو بکر|अबू बक्र|अबू बकर', '9:40'),
  unnamed('uthman', 'Uthman ibn Affan', 'عثمان بن عفان', 'uthman|usman|osman|othman|uthman ibn affan|usman ghani|hazrat usman|عثمان|عثمان بن عفان|عثمان غنی|उस्मान|उसमान', 'uthman|عثمان|उस्मान|उसमान'),
  unnamed('ali', 'Ali ibn Abi Talib', 'علي بن أبي طالب', 'ali|ali ibn abi talib|ali bin abi talib|hazrat ali|imam ali|علي|علي بن أبي طالب|علی|حضرت علی|अली|हज़रत अली', 'ali|علي بن أبي طالب|علي رضي|حضرت علی|علی رضی|अली'),
  unnamed('aisha', 'Aishah, wife of the Prophet ﷺ', 'عائشة أم المؤمنين', 'aisha|aishah|ayesha|aysha|aicha|hazrat aisha|bibi aisha|عائشة|عائشہ|حضرت عائشہ|आइशा|आयशा', 'aishah|aisha|عائشة|عائشہ|आइशा|आयशा', '24:11-20'),
  unnamed('khadijah', 'Khadijah, wife of the Prophet ﷺ', 'خديجة أم المؤمنين', 'khadijah|khadija|khadeeja|bibi khadija|خديجة|خدیجہ|ख़दीजा|खदीजा'),
  unnamed('fatimah', 'Fatimah, daughter of the Prophet ﷺ', 'فاطمة الزهراء', 'fatimah|fatima|fatema|bibi fatima|fatima zahra|فاطمة|فاطمہ|फ़ातिमा|फातिमा'),
  unnamed('hasan-husayn', 'Al-Hasan and Al-Husayn', 'الحسن والحسين', 'hasan and husayn|hassan and hussain|hasan and hussain|husayn|hussain|husain|hussein|imam hussain|karbala|الحسن والحسين|الحسين|حسین|حسن اور حسین|کربلا|हुसैन|हसन और हुसैन|कर्बला', 'husayn|husain|hussain|al hasan and|الحسين|حسین|हुसैन'),
  unnamed('bilal', 'Bilal ibn Rabah', 'بلال بن رباح', 'bilal|bilal ibn rabah|bilal habshi|بلال|بلال حبشی|बिलाल'),
  unnamed('hamzah', 'Hamzah ibn Abd al-Muttalib', 'حمزة بن عبد المطلب', 'hamzah|hamza|hamza uncle of the prophet|حمزة|حمزہ|हमज़ा', 'hamzah ibn abd|hamzah bin abd|hamzah|حمزة بن عبد|حضرت حمزہ|حمزہ رضی|हमज़ा'),
  unnamed('abu-talib', 'Abu Talib', 'أبو طالب', 'abu talib|uncle of the prophet|أبو طالب|ابوطالب|ابو طالب|अबू तालिब', 'uncle abu talib|abu talib was|abu talib approached|أبا طالب|ابوطالب|ابو طالب|अबू तालिब', '28:56'),
  unnamed('abu-jahl', 'Abu Jahl', 'أبو جهل', 'abu jahl|abu jahal|amr ibn hisham|أبو جهل|ابوجہل|ابو جہل|अबू जहल|अबू जह्ल', 'abu jahl|أبو جهل|أبا جهل|ابوجہل|ابو جہل|अबू जहल|अबू जह्ल', '96:9-19'),
  unnamed('khalid', 'Khalid ibn al-Walid', 'خالد بن الوليد', 'khalid|khalid ibn walid|khalid bin waleed|khalid ibn al walid|خالد بن الوليد|خالد بن ولید|ख़ालिद बिन वलीद', 'khalid ibn al walid|khalid bin al walid|خالد بن الوليد|خالد بن ولید|ख़ालिद बिन वलीद'),
  unnamed('dajjal', 'The Dajjal (False Messiah)', 'المسيح الدجال', 'dajjal|dajal|antichrist|anti christ|false messiah|الدجال|دجال|दज्जाल', 'dajjal|antichrist|false messiah|الدجال|دجال|दज्जाल'),
  unnamed('mahdi', 'Al-Mahdi', 'المهدي', 'mahdi|imam mahdi|al mahdi|المهدي|امام مہدی|महदी|इमाम महदी', 'mahdi|امام مہدی|महदी'),
  unnamed('asiyah', 'The wife of Pharaoh (Asiyah)', 'آسية امرأة فرعون', 'asiyah|asiya|aasiya|wife of pharaoh|wife of firaun|آسية|امرأة فرعون|آسیہ|आसिया', 'asiyah|asiya|wife of firaun|wife of pharaoh|آسية|آسیہ|आसिया', '66:11 28:9'),
  unnamed('zulaykha', 'The wife of Al-Aziz', 'امرأة العزيز', 'zulaykha|zulaikha|zuleikha|zulekha|wife of al aziz|wife of aziz|زليخا|امرأة العزيز|زلیخا|जुलैखा|ज़ुलैख़ा', 'zulaikha|wife of al aziz|امرأة العزيز|زلیخا|ज़ुलैख़ा', '12:23-32 12:51-53'),
  unnamed('hajar', 'Hajar, mother of Ismail', 'هاجر أم إسماعيل', 'hajar|hajira|hagar|zamzam|zam zam|هاجر|زمزم|ہاجرہ|آب زمزم|हाजरा|ज़मज़म', 'hajar|zamzam|mother of ismail|أم إسماعيل|زمزم|ہاجرہ|हाजरा|ज़मज़म', '14:37 2:158'),

  /* ---------- Well-known ayat ---------- */
  story('kursi', 'Ayat al-Kursi', 'آية الكرسي', '2:255', 'kursi living sustains', 'ayatul kursi|ayat al kursi|ayat ul kursi|ayatal kursi|aytul kursi|ayat kursi|kursi|throne verse|verse of the throne|آية الكرسي|الكرسي|آیت الکرسی|आयतुल कुर्सी|आयतल कुर्सी'),
  story('baqarah-end', 'The last two ayat of Al-Baqarah', 'خواتيم سورة البقرة', '2:285-286', 'last two verses baqarah', 'last two verses of baqarah|last two ayat of baqarah|last 2 ayat of surah baqarah|last two verses of surah al baqarah|end of baqarah|amanar rasul|خواتيم سورة البقرة|آمن الرسول|سورہ بقرہ کی آخری آیات|सूरह बक़रह की आख़िरी आयतें'),
  story('light', 'The ayah of Light', 'آية النور', '24:35', 'light heavens niche lamp', 'verse of light|ayat an nur|ayat al nur|light upon light|آية النور|نور على نور|آیت نور|आयते नूर'),
  story('protection', 'The two surahs of protection', 'المعوذتان', '113:1-5 114:1-6', 'refuge lord daybreak mankind', 'muawwidhatayn|mu awwidhatayn|four quls|protection|protection from evil|المعوذتان|المعوذات|معوذتین|मुअव्विज़तैन|हिफ़ाज़त'),
  story('names', 'The names of Allah', 'أسماء الله الحسنى', '59:22-24 7:180 17:110 20:8', 'best names allah', 'names of allah|99 names|99 names of allah|asma ul husna|asmaul husna|beautiful names|أسماء الله الحسنى|اسماء الحسنیٰ|اللہ کے نام|अल्लाह के नाम|अस्मा उल हुस्ना'),
  story('no-compulsion', 'No compulsion in religion', 'لا إكراه في الدين', '2:256', 'compulsion religion', 'no compulsion|no compulsion in religion|freedom of religion|forced conversion|لا إكراه في الدين|دین میں زبردستی نہیں|दीन में ज़बरदस्ती नहीं'),

  /* ---------- Worship ---------- */
  story('prayer', 'Prayer (Salah)', 'الصلاة', '2:238-239 11:114 17:78-79 29:45 4:103 23:1-9', 'prayer salat perform', 'salah|salat|namaz|namaaz|prayer|prayers|praying|pray|five prayers|5 prayers|importance of prayer|الصلاة|نماز|नमाज़|नमाज'),
  story('wudu', 'Wudu and tayammum', 'الوضوء والتيمم', '5:6 4:43', 'ablution wudu tayammum', 'wudu|wudhu|wuzu|wazu|ablution|how to do wudu|how to make wudu|perform wudu|tayammum|ghusl|dry ablution|ritual bath|الوضوء|التيمم|الغسل|وضو|تیمم|غسل|वुज़ू|वुजू|वज़ू|तयम्मुम|गुस्ल'),
  story('fasting', 'Fasting and Ramadan', 'الصيام ورمضان', '2:183-187', 'fast fasting sawm ramadan', 'fasting|fast|fasts|ramadan|ramadhan|ramzan|sawm|siyam|roza|rozah|roze|suhoor|iftar|الصيام|الصوم|رمضان|روزہ|روزے|रोज़ा|रोज़े|रमज़ान|रमजान'),
  story('qadr', 'The Night of Qadr', 'ليلة القدر', '97:1-5 44:3-4', 'night decree qadr', 'laylatul qadr|laylat al qadr|lailatul qadr|layla tul qadr|night of power|night of decree|shab e qadr|ليلة القدر|شب قدر|لیلۃ القدر|शबे क़द्र|लैलतुल क़द्र'),
  story('zakat', 'Zakat', 'الزكاة', '9:60 9:103 2:43 2:277', 'zakat', 'zakat|zakah|zakaat|who can receive zakat|recipients of zakat|الزكاة|زکوٰۃ|زکوۃ|زکات|ज़कात|जकात'),
  story('charity', 'Charity', 'الصدقة والإنفاق', '2:261-274 3:92 57:18 76:8-9', 'charity spend sadaqah', 'charity|sadaqah|sadqa|sadaqa|giving charity|donation|spending in the way of allah|helping the poor|feeding the poor|generosity|الصدقة|الإنفاق|صدقہ|خیرات|सदक़ा|सदका|ख़ैरात|दान'),
  story('hajj', 'Hajj and Umrah', 'الحج والعمرة', '2:196-203 3:96-97 22:26-37', 'hajj pilgrimage umrah', 'hajj|haj|umrah|umra|pilgrimage|الحج|العمرة|حج|عمرہ|हज|उमरा|उमरह'),
  story('sacrifice-animal', 'Animal sacrifice', 'الأضحية', '22:34-37 108:2', 'sacrifice animals slaughter', 'qurbani|udhiyah|udhiya|animal sacrifice|eid al adha|bakra eid|الأضحية|قربانی|क़ुर्बानी|कुर्बानी'),
  story('safa-marwah', 'Safa and Marwah', 'الصفا والمروة', '2:158', 'safa marwah', 'safa and marwa|safa marwa|safa and marwah|الصفا والمروة|صفا مروہ|सफ़ा मरवा'),
  story('kabah', 'The Kabah', 'الكعبة', '2:125-127 3:96-97 5:97 22:26', 'kabah house makkah', 'kaaba|kabah|kaba|ka bah|house of allah|الكعبة|کعبہ|خانہ کعبہ|काबा|ख़ाना काबा'),
  story('friday', 'Friday prayer', 'صلاة الجمعة', '62:9-11', 'friday jumuah', 'jummah|jumma|jumuah|juma|friday|friday prayer|الجمعة|جمعہ|जुमा|जुमुआ'),
  story('tahajjud', 'Night prayer', 'قيام الليل والتهجد', '17:79 73:1-8 73:20 51:15-18 32:16', 'night prayer tahajjud', 'tahajjud|tahajud|qiyam al layl|qiyamul layl|night prayer|التهجد|قيام الليل|تہجد|तहज्जुद'),
  story('dua', 'Calling upon Allah (Dua)', 'الدعاء', '2:186 40:60 7:55-56 27:62', 'invoke supplication call answer', 'dua|duaa|supplication|does allah answer prayers|answered prayers|الدعاء|دعا|दुआ'),
  story('dhikr', 'Remembrance of Allah', 'ذكر الله', '13:28 33:41-42 2:152 3:191', 'remembrance remember allah', 'dhikr|zikr|remembrance of allah|remembering allah|ذكر الله|ذکر|اللہ کا ذکر|ज़िक्र'),

  /* ---------- Conduct and law ---------- */
  story('parents', 'Kindness to parents', 'بر الوالدين', '17:23-24 31:14-15 46:15 29:8', 'parents dutiful mother father', 'parents|mother|father|mother and father|rights of parents|respect parents|kindness to parents|obedience to parents|disrespecting parents|بر الوالدين|الوالدين|والدین|ماں باپ|ماں|माँ बाप|माता पिता|वालिदैन|माँ'),
  story('marriage', 'Marriage', 'النكاح', '30:21 4:3-4 4:22-25 24:32', 'marry wives marriage', 'marriage|marry|nikah|nikkah|wedding|who can i marry|whom can i marry|الزواج|النكاح|نکاح|شادی|निकाह|शादी'),
  story('spouses', 'Husband and wife', 'الزوجان', '30:21 4:19 2:187 4:34-35 25:74', 'husband wife wives', 'husband|wife|husband and wife|spouse|rights of wife|rights of husband|love between husband and wife|الزوج|الزوجة|میاں بیوی|شوہر|بیوی|मियाँ बीवी|पति पत्नी|बीवी|शौहर'),
  story('mahr', 'Mahr (bridal gift)', 'المهر', '4:4 4:20-21 4:24', 'mahr bridal money', 'mahr|mehr|dowry|bridal gift|haq mehr|المهر|مہر|मेहर|महर'),
  story('polygamy', 'More than one wife', 'تعدد الزوجات', '4:3 4:129', 'marry two three four wives justice', 'polygamy|four wives|multiple wives|second wife|تعدد الزوجات|چار شادیاں|चार शादी'),
  story('divorce', 'Divorce', 'الطلاق', '2:226-232 65:1-7 4:35 4:130', 'divorce', 'divorce|talaq|talaaq|khula|triple talaq|الطلاق|طلاق|خلع|तलाक़|तलाक|ख़ुला'),
  story('iddah', 'Iddah (waiting period)', 'العدة', '2:228 2:234-235 65:4', 'iddah waiting period', 'iddah|iddat|waiting period|widow|العدة|عدت|بیوہ|इद्दत|बेवा'),
  story('hijab', 'Hijab and modesty', 'الحجاب والحياء', '24:30-31 33:59 33:53', 'veil veils khimar modesty gaze', 'hijab|hijaab|veil|niqab|purdah|parda|pardah|modesty|headscarf|burqa|lower your gaze|lowering the gaze|الحجاب|الحياء|حجاب|پردہ|हिजाब|परदा|पर्दा'),
  story('inheritance', 'Inheritance', 'المواريث', '4:7-14 4:176', 'inherit inheritance share heirs', 'inheritance|inherit|inheritance for daughters|mirath|meeras|miras|wirasat|virasat|heirs|share of daughters|المواريث|الميراث|وراثت|میراث|विरासत|मीरास'),
  story('will', 'Bequests and wills', 'الوصية', '2:180-182 5:106-108', 'bequest legacy', 'will and testament|wasiyyah|wasiyat|wasiyah|bequest|الوصية|وصیت|वसीयत'),
  story('interest', 'Interest (Riba)', 'الربا', '2:275-281 3:130 30:39 4:161', 'riba usury', 'riba|interest|usury|interest on loans|interest on loan|bank interest|sood|sud|الربا|سود|सूद|ब्याज'),
  story('debt', 'Loans and debt', 'الدين', '2:280-283', 'debt loan creditor debtor', 'debt|debts|loan|loans|borrowing|lending|qarz|karz|qard|القرض|قرض|क़र्ज़|कर्ज'),
  story('alcohol', 'Alcohol and gambling', 'الخمر والميسر', '5:90-91 2:219 4:43', 'intoxicants alcoholic drinks wine gambling', 'alcohol|wine|drinking alcohol|drink alcohol|khamr|sharab|liquor|beer|intoxicants|drunk|gambling|gamble|lottery|betting|juwa|jua|maysir|الخمر|الميسر|شراب|جوا|शराब|जुआ'),
  story('food', 'Halal and haram food', 'الطعام الحلال والحرام', '5:3-5 2:168-173 6:145 6:118-121', 'lawful eat flesh swine dead animals', 'halal|halal food|haram food|halal meat|pork|pig|swine|eating pork|carrion|الطعام الحلال|لحم الخنزير|حلال|حرام|خنزیر|सूअर|हलाल|हराम'),
  story('orphans', 'Orphans', 'اليتامى', '4:2-10 93:9 2:220 107:1-3', 'orphans', 'orphan|orphans|yateem|yatim|اليتيم|اليتامى|یتیم|यतीम|अनाथ'),
  story('neighbours', 'Neighbours', 'الجار', '4:36', 'neighbour', 'neighbour|neighbor|neighbours|neighbors|rights of neighbours|rights of neighbors|الجار|پڑوسی|ہمسایہ|पड़ोसी'),
  story('backbiting', 'Backbiting and mockery', 'الغيبة والسخرية', '49:11-12 104:1 68:10-11', 'backbite scoff slander', 'backbiting|backbite|gheebat|gheebah|ghibah|gibat|gossip|mocking others|mockery|name calling|suspicion|الغيبة|النميمة|غیبت|चुगली|ग़ीबत|गीबत'),
  story('envy', 'Envy', 'الحسد', '113:5 4:32 4:54 2:109', 'envy envious', 'envy|jealousy|jealous|hasad|الحسد|حسد|हसद|जलन|ईर्ष्या'),
  story('evil-eye', 'The evil eye', 'العين', '68:51 113:1-5 12:67', 'evil eye', 'evil eye|nazar|nazr|buri nazar|ayn|العين الحاسدة|نظر بد|नज़र|बुरी नज़र'),
  story('lying', 'Truthfulness and lying', 'الصدق والكذب', '9:119 33:70 22:30 25:72', 'truth lie false speech truthful', 'lying|lie|lies|liar|truth|honesty|truthfulness|false testimony|jhoot|الكذب|الصدق|جھوٹ|سچ|सच|झूठ'),
  story('theft', 'Theft', 'السرقة', '5:38-39 60:12', 'thief steal', 'theft|stealing|steal|thief|robbery|chori|السرقة|چوری|चोरी'),
  story('zina', 'Adultery and unlawful relations', 'الزنا', '17:32 24:2-9 25:68-70', 'illegal sexual intercourse adultery fornication', 'zina|adultery|fornication|sex before marriage|sex outside marriage|cheating wife|cheating husband|الزنا|زنا|ज़िना'),
  story('homosexuality', 'What Prophet Lut said to his people', 'قول لوط لقومه', '7:80-84 26:165-166 27:54-55 29:28-29', 'men lusts lut', 'homosexuality|homosexual|gay|lesbian|lgbt|ہم جنس پرستی|समलैंगिकता'),
  story('killing', 'The sanctity of life', 'تحريم القتل', '5:32 4:92-93 17:33 6:151', 'kill killing life', 'murder|killing|kill|killing innocent people|sanctity of life|terrorism|killing children|القتل|قتل|हत्या|क़त्ल'),
  { ...story('suicide', 'Hope, and the value of your life', 'الأمل وحرمة النفس', '39:53 94:5-6 2:286 2:186 4:29', 'despair mercy hardship ease', 'suicide|suicidal|i want to die|kill myself|killing yourself|end my life|ending my life|take my own life|self harm|harm myself|hurt myself|الانتحار|خودکشی|आत्महत्या|ख़ुदकुशी'), support: true },
  story('justice', 'Justice', 'العدل', '4:135 5:8 16:90 4:58', 'justice just equity', 'justice|fairness|oppression|injustice|zulm|العدل|الظلم|عدل|انصاف|ظلم|इंसाफ़|इंसाफ|न्याय|ज़ुल्म'),
  story('equality', 'All people from one origin', 'أصل الناس واحد', '49:13 30:22 4:1', 'nations tribes honourable', 'racism|equality|race|nations and tribes|black and white|caste|العنصرية|المساواة|نسل پرستی|برابری|बराबरी|जाति'),
  story('unity', 'Brotherhood and unity', 'الأخوة والوحدة', '3:103 49:9-10 8:46', 'brothers rope united divided', 'unity|brotherhood|muslim brotherhood|muslim unity|الوحدة|الأخوة|اتحاد|بھائی چارہ|भाईचारा|इत्तेहाद'),
  story('trade', 'Honest measure and trade', 'الكيل والميزان', '83:1-6 17:35 4:29 55:7-9', 'measure weight balance trade', 'business|trade|weighing|weights and measures|cheating in business|fraud|cheating|التجارة|تجارت|کاروبار|ناپ تول|तिजारत|कारोबार|व्यापार'),
  story('promises', 'Keeping promises and trusts', 'الوفاء بالعهد والأمانة', '17:34 5:1 16:91 4:58 23:8', 'covenant promise trusts fulfil', 'promise|promises|keeping promises|breaking promises|amanah|amanat|contracts|العهد|الأمانة|وعدہ|امانت|वादा|अमानत'),
  story('anger', 'Controlling anger', 'كظم الغيظ', '3:133-134 42:37 41:34-35', 'anger angry forgive restrain', 'anger|angry|control anger|controlling anger|rage|gussa|ghussa|الغضب|كظم الغيظ|غصہ|ग़ुस्सा|गुस्सा|क्रोध'),
  story('arrogance', 'Arrogance and humility', 'الكبر والتواضع', '31:18-19 17:37 25:63 28:83', 'proud arrogant humility', 'arrogance|arrogant|pride|proud|humility|humble|takabbur|kibr|الكبر|التواضع|تکبر|غرور|عاجزی|घमंड|तकब्बुर|अहंकार'),
  story('waste', 'Eating and wasting', 'الإسراف', '7:31 17:26-27 25:67', 'waste extravagance spendthrift', 'waste|wasting|wasting food|extravagance|israf|overeating|الإسراف|التبذير|اسراف|فضول خرچی|फ़ुज़ूलख़र्ची|फिजूलखर्ची'),
  story('knowledge', 'Knowledge', 'العلم', '20:114 39:9 58:11 96:1-5 35:28', 'knowledge learned know', 'knowledge|ilm|education|learning|studying|exam|exams|seeking knowledge|العلم|علم|इल्म|ज्ञान|शिक्षा'),
  story('jihad', 'Fighting and its limits', 'القتال وحدوده', '2:190-194 22:39-40 4:75 8:61', 'fight fighting jihad', 'jihad|war|fighting|holy war|الجهاد|القتال|جہاد|जिहाद|जंग'),
  story('greeting', 'Greeting and entering homes', 'السلام والاستئذان', '4:86 24:27-29 24:61', 'greet greeting permission houses', 'salam|greeting|greetings|assalamu alaikum|saying salam|knocking|asking permission to enter|السلام عليكم|الاستئذان|سلام|सलाम'),
  story('hypocrites', 'The hypocrites', 'المنافقون', '2:8-20 63:1-8 4:142-145 9:67-68', 'hypocrites', 'hypocrite|hypocrites|hypocrisy|munafiq|munafiqun|munafiqeen|المنافقون|النفاق|منافق|منافقین|मुनाफ़िक़|मुनाफिक'),
  story('shirk', 'Associating partners with Allah (Shirk)', 'الشرك', '4:48 31:13 4:116 5:72', 'partners worship polytheism', 'shirk|polytheism|idol worship|idolatry|worshipping idols|الشرك|عبادة الأصنام|شرک|بت پرستی|शिर्क|मूर्ति पूजा'),
  story('tawhid', 'The oneness of Allah', 'التوحيد', '112:1-4 2:163 59:22-24 21:22', 'allah one god ilah', 'tawhid|tauhid|tawheed|oneness of god|oneness of allah|monotheism|who is allah|who is god|التوحيد|توحید|तौहीद'),

  /* ---------- The heart ---------- */
  story('patience', 'Patience', 'الصبر', '2:153-157 39:10 3:200 103:1-3', 'patience patient', 'patience|sabr|saber|patient|being patient|perseverance|الصبر|صبر|सब्र|धैर्य'),
  story('gratitude', 'Gratitude', 'الشكر', '14:7 31:12 2:152 14:34', 'grateful thanks thankful', 'gratitude|thankful|grateful|shukr|shukar|being thankful|thanking allah|الشكر|شکر|शुक्र'),
  story('repentance', 'Repentance and forgiveness', 'التوبة والمغفرة', '39:53 4:110 66:8 25:70 3:135', 'repent repentance forgive forgiveness mercy', 'repentance|repent|tawbah|taubah|tawba|tauba|toba|forgiveness|istighfar|astaghfirullah|forgive my sins|sins|mercy of allah|allahs mercy|can allah forgive me|will allah forgive me|big sins|guilt|guilty|التوبة|المغفرة|الاستغفار|توبہ|معافی|گناہ|तौबा|माफ़ी|मग़फ़िरत|गुनाह'),
  story('forgiving-others', 'Forgiving others', 'العفو عن الناس', '24:22 42:40 42:43 3:134 7:199', 'pardon forgive overlook', 'forgiving others|forgive others|forgive people|forgiving people|pardon|revenge|العفو|درگزر|بدلہ|माफ़ करना|बदला'),
  story('trust', 'Trust in Allah', 'التوكل على الله', '65:2-3 3:159-160 8:2 9:51', 'trust allah sufficient', 'tawakkul|tawakkal|trust in allah|trusting allah|trust allah|rely on allah|reliance|التوكل|توکل|भरोसा|तवक्कुल'),
  story('hardship', 'Ease after hardship', 'اليسر بعد العسر', '94:5-6 2:286 2:155-157 65:7', 'hardship ease burden relief', 'hardship|difficulty|difficulties|hard times|struggle|struggling|trials|tests|problems|problem|why me|suffering|calamity|العسر|البلاء|مشکل|آزمائش|مصیبت|परेशानी|मुश्किल|मुसीबत'),
  story('sadness', 'Sadness and grief', 'الحزن', '9:40 3:139 13:28 12:86 94:5-6 93:3-5', 'grief sorrow sad distress', 'sad|sadness|grief|depression|depressed|i am sad|feeling sad|broken heart|heartbroken|crying|unhappy|losing someone|loss of a loved one|hopeless|hope|despair|lost hope|الحزن|اليأس|غم|اداس|اداسی|مایوسی|ग़म|उदासी|दुखी|मायूसी'),
  story('worry', 'Worry and fear', 'القلق والخوف', '13:28 3:173-174 9:51 2:286 10:62', 'worry anxiety grief distress', 'anxiety|anxious|worry|worried|stress|stressed|fear|afraid|scared|nervous|tension|panic|peace of mind|peace of heart|inner peace|القلق|الخوف|پریشانی|خوف|ڈر|سکون|चिंता|डर|ख़ौफ़|सुकून'),
  story('loneliness', 'Allah is near', 'قرب الله', '2:186 50:16 57:4 93:3 20:46', 'near with you', 'lonely|loneliness|alone|feeling alone|nobody loves me|is allah with me|allah is near|allah is with us|closeness to allah|قرب الله|تنہائی|اکیلا|अकेला|अकेलापन|तनहाई'),
  story('provision', 'Provision (Rizq)', 'الرزق', '65:2-3 11:6 51:58 29:60 17:31', 'provision provide sustenance', 'rizq|rizk|provision|sustenance|poverty|poor|job loss|lost my job|lost job|need a job|looking for a job|jobless|money problems|unemployment|livelihood|wealth and provision|الرزق|الفقر|رزق|روزی|غربت|रिज़्क़|रोज़ी|ग़रीबी|गरीबी'),
  story('wealth', 'Wealth and this world', 'المال والدنيا', '57:20 18:46 63:9 102:1-8 3:14', 'wealth worldly life children', 'wealth|money|greed|worldly life|dunya|duniya|rich|being rich|materialism|المال|الدنيا|مال|دولت|دنیا|दौलत|दुनिया|माल|लालच'),
  story('illness', 'Illness and healing', 'المرض والشفاء', '26:80 17:82 10:57 21:83-84', 'ill healing cure', 'illness|sick|sickness|disease|healing|cure|shifa|shifaa|ill|health|ruqyah|ruqya|dua for sick|المرض|الشفاء|بیماری|شفا|बीमारी|शिफ़ा|शिफा'),
  story('children', 'Children', 'الأولاد', '42:49-50 25:74 18:46 64:15 17:31', 'children offspring sons daughters', 'children|kids|child|having children|childless|infertility|pregnancy|pregnant|baby|daughters|righteous children|الأولاد|الذرية|اولاد|بچے|औलाद|बच्चे'),

  /* ---------- The unseen and creation ---------- */
  story('death', 'Death', 'الموت', '3:185 62:8 21:35 50:19 23:99-100', 'death die taste', 'death|dying|die|maut|after death|life after death|what happens after death|what happens when we die|الموت|موت|मौत|मृत्यु'),
  story('grave', 'The grave and the Barzakh', 'القبر والبرزخ', '23:99-100 40:45-46 14:27', 'grave barzakh punishment', 'grave|barzakh|punishment of the grave|questioning in the grave|qabr|azab e qabr|munkar and nakir|البرزخ|عذاب القبر|القبر|قبر|عذاب قبر|برزخ|क़ब्र|कब्र|बरज़ख़'),
  story('soul', 'The soul', 'الروح والنفس', '17:85 39:42 91:7-10 32:9', 'soul spirit ruh', 'soul|spirit|ruh|rooh|nafs|الروح|النفس|روح|نفس|रूह|आत्मा'),
  story('last-day', 'The Day of Judgement', 'يوم القيامة', '99:1-8 81:1-14 82:1-19 101:1-11 75:1-15 39:67-70', 'day resurrection judgement hour', 'day of judgement|day of judgment|judgement day|judgment day|day of resurrection|qiyamah|qiyamat|qayamat|kayamat|last day|end of the world|end times|resurrection|signs of the hour|signs of qiyamah|signs of the last day|يوم القيامة|الساعة|قیامت|علامات قیامت|क़यामत|क़ियामत|कयामत'),
  story('paradise', 'Paradise', 'الجنة', '55:46-78 56:10-40 76:12-22 47:15 3:133', 'paradise gardens rivers', 'paradise|heaven|jannah|jannat|janna|firdaus|firdaws|description of paradise|houris|hoor|hur|الجنة|الفردوس|جنت|फ़िरदौस|जन्नत|स्वर्ग'),
  story('hell', 'Hellfire', 'النار', '78:21-30 4:56 74:26-31 56:41-56 39:71-72', 'hell fire punishment', 'hell|hellfire|hell fire|jahannam|jahanam|dozakh|description of hell|zaqqum|zaqqoom|النار|جهنم|الزقوم|جہنم|دوزخ|जहन्नम|दोज़ख़|नरक'),
  story('angels', 'Angels', 'الملائكة', '35:1 66:6 82:10-12 13:11 2:285', 'angels', 'angels|angel|malaika|farishte|kiraman katibin|guardian angels|الملائكة|فرشتے|فرشتہ|फ़रिश्ते|फरिश्ते'),
  story('jinn', 'Jinn', 'الجن', '72:1-15 51:56 55:15 46:29-32', 'jinn', 'jinn|jinns|djinn|jin|jinnat|ghosts|ghost|الجن|جنات|जिन्न|जिन्नात|भूत'),
  story('magic', 'Magic', 'السحر', '2:102 20:65-70 113:4 10:81', 'magic sorcery magicians', 'magic|black magic|sorcery|sihr|jadu|jadoo|witchcraft|السحر|جادو|जादू|काला जादू'),
  story('human-creation', 'The creation of man', 'خلق الإنسان', '23:12-14 22:5 32:7-9 76:1-2', 'created man clay nutfah clot', 'creation of man|creation of humans|embryo|embryology|baby in the womb|how were humans created|خلق الإنسان|انسان کی تخلیق|इंसान की पैदाइश'),
  story('universe', 'The creation of the heavens and the earth', 'خلق السماوات والأرض', '21:30-33 41:9-12 51:47 3:190-191 36:37-40', 'created heavens earth sun moon', 'creation|creation of the universe|creation of the world|universe|space|sun and moon|stars|science|science in the quran|خلق السماوات والأرض|الكون|کائنات|آسمان و زمین|कायनात|ब्रह्मांड'),
  story('bees', 'The bee and honey', 'النحل والعسل', '16:68-69', 'bee honey healing', 'bee|bees|honey|النحل|العسل|شہد|شہد کی مکھی|शहद|मधुमक्खी'),
  story('spider', 'The spider’s house', 'بيت العنكبوت', '29:41', 'spider house', 'spider|spiders web|العنكبوت|مکڑی|मकड़ी'),
  story('quran', 'The Quran itself', 'القرآن الكريم', '2:2 17:9 15:9 4:82 17:88 39:23 54:17', 'quran book guidance', 'reading quran|reciting quran|about the quran|preservation of the quran|quran preserved|miracle of the quran|تلاوة القرآن|حفظ القرآن|تلاوت|तिलावत'),
  story('islam', 'Islam, the religion', 'الإسلام', '3:19 3:85 5:3 49:14', 'islam religion submission', 'religion of islam|what is islam|islam|الإسلام|دین اسلام|इस्लाम'),
  story('righteousness', 'What righteousness is', 'البر', '2:177 3:92 49:13', 'righteousness pious', 'righteousness|taqwa|piety|pious|good deeds|being a good muslim|good person|البر|التقوى|تقویٰ|نیکی|तक़वा|नेकी'),
  story('women', 'Women', 'النساء', '4:1 4:32 33:35 16:97 4:124 9:71', 'women men believing', 'women|woman|women rights|rights of women|womens rights|status of women|gender equality|النساء|حقوق المرأة|عورت|عورتوں کے حقوق|औरत|औरतों के हुक़ूक़|महिला'),
  story('menstruation', 'Menstruation', 'الحيض', '2:222', 'menses', 'menstruation|periods|menses|haiz|hayd|الحيض|حیض|हैज़|माहवारी'),
  story('christians-jews', 'The People of the Book', 'أهل الكتاب', '3:64 5:5 5:82 2:62 29:46', 'people scripture jews christians', 'people of the book|jews|christians|jews and christians|christianity|judaism|other religions|non muslims|bible|torah|gospel|injeel|أهل الكتاب|اليهود|النصارى|اہل کتاب|یہودی|عیسائی|अहले किताब|यहूदी|ईसाई'),
];
