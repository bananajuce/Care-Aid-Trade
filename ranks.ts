export interface Rank {
  id: number;
  ar: string;
  en: string;
  minLevel: number;
  maxLevel: number;
  minXp: number;
  maxXp: number;
  color: string;
  icon: string;
}

export const RANKS: Rank[] = [
  { id: 1, ar: 'عابر سبيل واعٍ', en: 'Conscious Wayfarer', minLevel: 1, maxLevel: 20, minXp: 0, maxXp: 2200, color: '#7BA05B', icon: 'Footprints' },
  { id: 2, ar: 'باني الرحمة والعلم', en: 'Builder of Mercy & Knowledge', minLevel: 21, maxLevel: 44, minXp: 2201, maxXp: 5400, color: '#2E86AB', icon: 'Hammer' },
  { id: 3, ar: 'أمين الجوار والعدل', en: 'Trustee of Neighborliness & Justice', minLevel: 45, maxLevel: 68, minXp: 5401, maxXp: 8800, color: '#C9922B', icon: 'Scale' },
  { id: 4, ar: 'حكيم الإتقان والعفو', en: 'Sage of Mastery & Forgiveness', minLevel: 69, maxLevel: 92, minXp: 8801, maxXp: 12200, color: '#DC143C', icon: 'Sparkles' },
  { id: 5, ar: 'رائد التكافل', en: 'Pioneer of Solidarity', minLevel: 93, maxLevel: 113, minXp: 12201, maxXp: 14999, color: '#8E44AD', icon: 'Flag' },
  { id: 6, ar: 'الفاضل', en: 'Al-Fadil · The Virtuous', minLevel: 114, maxLevel: 114, minXp: 15000, maxXp: 999999, color: '#B8860B', icon: 'Crown' },
];

export function rankForLevel(level: number): Rank {
  return RANKS.find((r) => level >= r.minLevel && level <= r.maxLevel) ?? RANKS[0];
}

export interface Building {
  id: 'hospital' | 'school' | 'university' | 'market' | 'court' | 'tech';
  ar: string;
  en: string;
  icon: string;
  color: string;
  x: number; // % position on city map
  y: number;
  unlockLevel: number;
  descAr: string;
  descEn: string;
}

export const BUILDINGS: Building[] = [
  {
    id: 'hospital', ar: 'المستشفى ومركز جراحات القلب', en: 'Hospital & Heart Surgery Center',
    icon: 'HeartPulse', color: '#DC143C', x: 16, y: 26, unlockLevel: 1,
    descAr: 'طبيب أو ممرض اليوم: قرارات سريعة تصنع الفرق بين حياة وموت.',
    descEn: "Today you are the doctor or nurse: quick decisions that mean life or death.",
  },
  {
    id: 'school', ar: 'المدرسة', en: 'School', icon: 'School', color: '#2E86AB',
    x: 42, y: 14, unlockLevel: 1,
    descAr: 'علّم الطفل الصغير بالصبر، وتعلم منه البراءة والفضول.',
    descEn: 'Teach the little ones with patience, and learn their innocence and curiosity.',
  },
  {
    id: 'university', ar: 'الجامعة', en: 'University', icon: 'GraduationCap', color: '#C9922B',
    x: 66, y: 24, unlockLevel: 21,
    descAr: 'البحث والمعرفة العليا: مناظرات علمية وقرارات أخلاقية معقدة.',
    descEn: 'Higher research: scholarly debates and complex ethical decisions.',
  },
  {
    id: 'market', ar: 'الميناء والسوق النزيه', en: 'Port & Fair-Trade Market', icon: 'Store', color: '#7BA05B',
    x: 24, y: 62, unlockLevel: 1,
    descAr: 'تاجر اليوم: ربح عادل، كيلو صادق، وسلعة بلا غش.',
    descEn: 'Be the merchant today: honest profit, honest scales, honest goods.',
  },
  {
    id: 'court', ar: 'مجلس الصلح والعدل', en: 'Civic Justice Court', icon: 'Scale', color: '#8E44AD',
    x: 52, y: 56, unlockLevel: 45,
    descAr: 'قاضي اليوم: اسمع الطرفين، وازن الشهادات، واصدر حكماً عادلاً.',
    descEn: 'Be the judge today: hear both sides, weigh testimony, rule justly.',
  },
  {
    id: 'tech', ar: 'مركز تطوير البوت', en: 'Bot & Tech Command Center', icon: 'Cpu', color: '#0A0A0A',
    x: 78, y: 70, unlockLevel: 69,
    descAr: 'حارس سيبراني: حماية بيانات الناس وحساباتهم من الاختراق والنصب.',
    descEn: 'Cyber guardian: protect people’s data and accounts from hacks and scams.',
  },
];

export interface Profession {
  id: string;
  ar: string;
  en: string;
  icon: string;
  dutyAr: string;
  dutyEn: string;
}

export const PROFESSIONS: Profession[] = [
  { id: 'doctor', ar: 'الطبيب', en: 'Doctor', icon: 'Stethoscope', dutyAr: 'تشخيص صادق، لا علاج إلا بالعلم، والمريض أمانة.', dutyEn: 'Honest diagnosis; no treatment without knowledge; the patient is a trust.' },
  { id: 'nurse', ar: 'الممرض/الممرضة', en: 'Nurse', icon: 'HeartHandshake', dutyAr: 'الرحمة قبل الدواء، والسهر حرس على النفس.', dutyEn: 'Mercy before medicine; vigilance is a guard over every soul.' },
  { id: 'teacher', ar: 'المعلم', en: 'Teacher', icon: 'BookOpen', dutyAr: 'الصبر على الجهل، واحترام سؤال الطفل.', dutyEn: 'Patience with ignorance; respect for every child’s question.' },
  { id: 'judge', ar: 'القاضي', en: 'Judge', icon: 'Scale', dutyAr: 'العدل أساس الملك، والحكم بالحق ولو على النفس.', dutyEn: 'Justice is the foundation; rule by truth even against yourself.' },
  { id: 'merchant', ar: 'التاجر', en: 'Merchant', icon: 'Coins', dutyAr: 'الكيل الصادق، والربح لا يبتلع حق الجار.', dutyEn: 'Honest measures; profit must never swallow a neighbor’s right.' },
  { id: 'engineer', ar: 'المهندس المدني', en: 'Civil Engineer', icon: 'HardHat', dutyAr: 'الإتقان في البناء، فحياة الناس على كتفك.', dutyEn: 'Excellence in building; lives rest on your shoulders.' },
  { id: 'volunteer', ar: 'المتطوع الإنساني', en: 'Humanitarian Volunteer', icon: 'HandHeart', dutyAr: 'أنت يد الغيبيين، ولا تتبرأ من حاجة أحد.', dutyEn: 'You are the absent people’s hand; never turn away a need.' },
  { id: 'cyberguardian', ar: 'الحارس السيبراني', en: 'Cyber Guardian', icon: 'ShieldCheck', dutyAr: 'حماية بيانات الناس أمانة، والثغرة تُغلق ولا تُستغل.', dutyEn: 'Protecting data is a trust; close breaches, never exploit them.' },
  { id: 'neighbor', ar: 'الجار', en: 'Neighbor', icon: 'Home', dutyAr: 'من سلم من لسانه وأذاه فهو الجار الفاضل.', dutyEn: 'Safe tongue, safe hand — that is the virtuous neighbor.' },
];
