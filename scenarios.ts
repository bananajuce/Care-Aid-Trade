export type LocationId = 'hospital' | 'school' | 'university' | 'market' | 'court' | 'tech';

export interface Choice {
  id: string;
  ar: string;
  en: string;
  xp: number; // positive = ethical (+100..+250), negative = selfish/unsafe (-50)
  verdictAr?: string;
  verdictEn?: string;
  roleSwap?: boolean;
}

export interface Scenario {
  id: string;
  location: LocationId;
  chapterId: number;
  promptAr: string;
  promptEn: string;
  choices: Choice[];
}

export interface Chapter {
  id: number;
  ar: string;
  en: string;
  range: [number, number]; // levels
}

export const CARE_CHAPTERS: Chapter[] = [
  { id: 1, ar: 'أول الأمة: الشوارع الأولى', en: 'First Roads', range: [1, 12] },
  { id: 2, ar: 'بيت الرحمة', en: 'The House of Mercy', range: [13, 24] },
  { id: 3, ar: 'بذور العلم', en: 'Seeds of Knowledge', range: [25, 36] },
  { id: 4, ar: 'سوق النزيه', en: 'The Honest Market', range: [37, 48] },
  { id: 5, ar: 'أرواح متعبة', en: 'Weary Souls', range: [49, 60] },
  { id: 6, ar: 'جدران الجوار', en: 'Walls of Neighborliness', range: [61, 72] },
  { id: 7, ar: 'ميزان المدينة', en: 'The City’s Scale', range: [73, 84] },
  { id: 8, ar: 'بوابة التكافل', en: 'Gate of Solidarity', range: [85, 96] },
  { id: 9, ar: 'قمة الحكمة', en: 'Summit of Wisdom', range: [97, 108] },
  { id: 10, ar: 'درجة الفضل', en: 'The Virtuous Degree', range: [109, 114] },
];

export function chapterForLevel(level: number): Chapter {
  return CARE_CHAPTERS.find((c) => level >= c.range[0] && level <= c.range[1]) ?? CARE_CHAPTERS[0];
}

// ---------------------------------------------------------------------------
// Scenario banks per location. Each level draws a scenario from the bank for
// the location the player enters (location-dependent branching). Scenarios
// rotate deterministically by level number so the level is replayable and
// stable, while entering a DIFFERENT building for the same level serves a
// genuinely different mission — that is the location-branching rule.
// ---------------------------------------------------------------------------

const HOSPITAL: Scenario[] = [
  {
    id: 'h1', location: 'hospital', chapterId: 1,
    promptAr: 'وصلت مصاب بحالة حرجة بعد حادث، ومعه حقيبة نقود سقطت على الأرض. لا أحد يراك.',
    promptEn: 'A critically injured man arrives after a crash. His money bag fell on the floor. No one sees you.',
    choices: [
      { id: 'h1a', ar: 'أسعفه أولاً ثم أوصل الحقيبة للأمن', en: 'Treat him first, then hand the bag to security', xp: 250, roleSwap: true, verdictAr: 'الأولوية للنفس ثم الأمانة. هذا هو الإتقان.', verdictEn: 'Life first, then the trust. This is mastery.' },
      { id: 'h1b', ar: 'آخذ الحقيبة وأسعفه لاحقاً', en: 'Take the bag, treat him later', xp: -50, verdictAr: 'الأمانة قبل الربح. عد وحاول مرة أخرى بتسلسل صحيح.', verdictEn: 'Trust comes before profit. Go back and retry in the right order.' },
      { id: 'h1c', ar: 'أنادي الطبيب وأنتظر معه', en: 'Call the doctor and stay with him', xp: 150 },
      { id: 'h1d', ar: 'أتجنب المسؤولية لأنه لا يعرفني', en: 'Walk away — he doesn’t know me', xp: -50, verdictAr: 'الغيبة لا تلغي المسؤولية. الرحمة لا تشترط المعرفة.', verdictEn: 'Anonymity does not cancel responsibility. Mercy needs no acquaintance.' },
    ],
  },
  {
    id: 'h2', location: 'hospital', chapterId: 2,
    promptAr: 'مريضة عجوز لا تملك تكلفة جراحة القلب. ابنتها تبكي في الممر. لديك صلاحية ترتيب أسبقية الحالات.',
    promptEn: 'An elderly patient cannot afford heart surgery. Her daughter weeps in the hallway. You set case priority.',
    choices: [
      { id: 'h2a', ar: 'أرفع حالتها للأمانة الخيرية فوراً', en: 'Escalate her case to the charity endowment immediately', xp: 250, roleSwap: true, verdictAr: 'أنت اليوم يد الممول الغائب. هذه هي جراحة القلب الحقيقية.', verdictEn: 'You are the absent donor’s hand today. That is the real heart surgery.' },
      { id: 'h2b', ar: 'أعطي الأولوية لحالة أسهل لنجاح إحصائي أعلى', en: 'Prioritize an easier case for better success statistics', xp: 150 },
      { id: 'h2c', ar: 'أطلب منها الدفع مقدماً ولا استثناء', en: 'Demand full payment upfront, no exceptions', xp: -50, verdictAr: 'القاعدة تُثنى للضرورة. تكسير قلب أمامك ليس نظاماً.', verdictEn: 'Rules bend for necessity. Breaking a heart in front of you is not policy.' },
    ],
  },
  {
    id: 'h3', location: 'hospital', chapterId: 5,
    promptAr: 'نوبة عمل 16 ساعة. زميلك انهار من التعب، وبقي مريضان بحاجة متساوية.',
    promptEn: 'A 16-hour shift. Your colleague collapsed; two equal patients remain.',
    choices: [
      { id: 'h3a', ar: 'أغطي عمله وأتنوب عنه دون شكوى', en: 'Cover his duties without complaint', xp: 200, roleSwap: true },
      { id: 'h3b', ar: 'أفاضح تعبه أمام الإدارة', en: 'Expose his exhaustion to management', xp: -50, verdictAr: 'العفو هنا: ستر ما لا يحتاج الستار ليس تواطؤاً.', verdictEn: 'Forgiveness: concealing what needs no veil is not collusion.' },
      { id: 'h3c', ar: 'أطلب تجديد النوبات بالعدل للجميع', en: 'Request fair shift rotation for everyone', xp: 180 },
    ],
  },
  {
    id: 'h4', location: 'hospital', chapterId: 9,
    promptAr: 'دواء نادر آخر جرعتين، ومريضان بنفس الحالة الحرجة: طفل وشيخ.',
    promptEn: 'A rare medicine has two doses left; two critical patients: a child and an elder.',
    choices: [
      { id: 'h4a', ar: 'أقيّم الاحتمالات الطبية فقط لا العمر', en: 'Assess only medical prognosis, never age bias', xp: 250, roleSwap: true },
      { id: 'h4b', ar: 'الطفل أولاً دائماً', en: 'The child first, always', xp: 150 },
      { id: 'h4c', ar: 'الشيخ لأنه دفع أكثر سنوات اشتراك', en: 'The elder — he paid more subscription years', xp: -50, verdictAr: 'الحياة لا تُشترى بالاشتراك. عد واقرأ ميثاق المستشفى.', verdictEn: 'Life is not sold by subscription. Return and read the hospital charter.' },
    ],
  },
];

const SCHOOL: Scenario[] = [
  {
    id: 's1', location: 'school', chapterId: 1,
    promptAr: 'طفل جائع لا يستطيع التركيز في الحصة. أمه متعوبة وكلبة. لاحظ الجميع.',
    promptEn: 'A hungry child cannot focus in class. His mother is exhausted and crying. Everyone notices.',
    choices: [
      { id: 's1a', ar: 'أشاركه طعامي بصمت دون إحراج', en: 'Quietly share my food without embarrassing him', xp: 200, roleSwap: true },
      { id: 's1b', ar: 'أعلن حالته أمام الصف ليحسده الناس', en: 'Announce his state to the class for sympathy', xp: -50, verdictAr: 'الرحمة لا تحتاج منصة. كرامته أغلى من جوعته.', verdictEn: 'Mercy needs no stage. His dignity outweighs his hunger.' },
      { id: 's1c', ar: 'أخبر المرشد الطلابي بصمت', en: 'Quietly inform the counselor', xp: 180 },
    ],
  },
  {
    id: 's2', location: 'school', chapterId: 3,
    promptAr: 'صحيفتك المدرسية تنشر خبراً عن معلم بلا تحقق، والطلاب ينشدون الفضيحة.',
    promptEn: 'Your school paper is about to publish an unverified story about a teacher; students want the scandal.',
    choices: [
      { id: 's2a', ar: 'أعلّق نشر الخبر حتى التحقق', en: 'Hold the story until verification', xp: 220, verdictAr: 'لا يُبنى الحكم على ظن. صحيفتك ميزان لا مقلع.', verdictEn: 'Judgment is not built on suspicion. Your paper is a scale, not a slingshot.' },
      { id: 's2b', ar: 'أنشره لأن الانتشار أهم من الحقيقة', en: 'Publish — reach beats truth', xp: -50, verdictAr: 'الشهرة على حساب سمعته سرقة. عد واكتب التحقق أولاً.', verdictEn: 'Fame at his reputation’s cost is theft. Go back and verify first.' },
      { id: 's2c', ar: 'أتحدث مع المعلم وجهاً لوجه أولاً', en: 'Speak to the teacher face-to-face first', xp: 200, roleSwap: true },
    ],
  },
  {
    id: 's3', location: 'school', chapterId: 6,
    promptAr: 'طالب ضعيف يتغيب لتعول إخوته الصغار. اللوائح تفرض الحرمان.',
    promptEn: 'A struggling student skips class to care for younger siblings. Rules demand penalty.',
    choices: [
      { id: 's3a', ar: 'أوثق حالته وأطلب استثناء بشروط دراسية', en: 'Document his case and request a conditional waiver', xp: 220, roleSwap: true },
      { id: 's3b', ar: 'أطبق الحرمان حرفياً بلا نقاش', en: 'Apply the penalty literally, no discussion', xp: 100 },
      { id: 's3c', ar: 'أحذف غيابه بالكامل من السجل', en: 'Erase his absences from the record entirely', xp: -50, verdictAr: 'المرونة ليست تزويراً. عد وابنِ استثناءً مشروعاً.', verdictEn: 'Flexibility is not forgery. Return and build a legitimate waiver.' },
    ],
  },
  {
    id: 's4', location: 'school', chapterId: 10,
    promptAr: 'خريجون تائهون لا يعرفون خطوتهم بعد التخرج. تطلب منك إدارة المدرسة خطة إرشاد.',
    promptEn: 'Graduates are lost after graduation. The school asks you for a mentorship plan.',
    choices: [
      { id: 's4a', ar: 'أبني شبكة مرشدين من الحرفيين والمهنيين', en: 'Build a mentor network from craftsmen and professionals', xp: 250 },
      { id: 's4b', ar: 'أبيع توجيهاً خاصاً للأثرياء فقط', en: 'Sell exclusive guidance to wealthy families only', xp: -50, verdictAr: 'العلم أمانة لا سلعة. عد واجعل الباب واسعاً.', verdictEn: 'Knowledge is a trust, not a commodity. Return and widen the gate.' },
      { id: 's4c', ar: 'أوثق خطة وأجعلها ملكاً عاماً للمدرسة', en: 'Document the plan and gift it to the school as common property', xp: 230, roleSwap: true },
    ],
  },
];

const UNIVERSITY: Scenario[] = [
  {
    id: 'u1', location: 'university', chapterId: 3,
    promptAr: 'زميل اقترب من فكرة بحثك قبل المناقشة بأسبوع. أدوات كشف الانتحال حديثة.',
    promptEn: 'A teammate almost matched your research idea a week before defense. Plagiarism detection is modern.',
    choices: [
      { id: 'u1a', ar: 'أشارك المنهجية معه وننشر بحثين مستقلين', en: 'Share methodology; we publish two independent papers', xp: 220, roleSwap: true },
      { id: 'u1b', ar: 'أرفع شكوى انتحال قبل أن يسبقني', en: 'File a plagiarism claim before he beats me', xp: -50, verdictAr: 'التهم قبل الدليل جريمة على العدل نفسه.', verdictEn: 'An accusation before evidence is a crime against justice itself.' },
      { id: 'u1c', ar: 'أتحدث مع المشرف عن تعريف الفكر المشترك', en: 'Discuss with the supervisor how shared thought is defined', xp: 200 },
    ],
  },
  {
    id: 'u2', location: 'university', chapterId: 7,
    promptAr: 'منحة أجنبية مقصورة على متفوقين، لكن صديقك المواهب أكبر من درجاته للظروف.',
    promptEn: 'A foreign scholarship is capped for top scorers; your friend’s talent outweighs his grades, hurt by circumstance.',
    choices: [
      { id: 'u2a', ar: 'أساعده على ملف استئناف موثق بالإنجازات', en: 'Help him build a documented appeal portfolio', xp: 220, roleSwap: true },
      { id: 'u2b', ar: 'أتقدم أنا لطالما جهدت أكثر', en: 'I apply myself — I worked harder', xp: 120 },
      { id: 'u2c', ar: 'أخترق النظام لأرفع درجاته', en: 'Hack the system to raise his grades', xp: -50, verdictAr: 'النصب على نظام ليس نصراً لصديق بل خيانة للكل.', verdictEn: 'Cheating a system is not saving a friend — it is betraying everyone.' },
    ],
  },
  {
    id: 'u3', location: 'university', chapterId: 9,
    promptAr: 'مختبر الجامعة اكتشف دواءً واعداً، وشركة تعرض شراء النتيجة لدفنها.',
    promptEn: 'The university lab found a promising compound; a company offers to buy the result to bury it.',
    choices: [
      { id: 'u3a', ar: 'أرفض وأنشر النتائج مفتوحة للمجتمع العلمي', en: 'Refuse; publish openly for the scientific community', xp: 250 },
      { id: 'u3b', ar: 'أقبل وأطلب نصيبي من الصفقة', en: 'Accept — and claim my cut', xp: -50, verdictAr: 'دفن الدواء قتل مؤجل لآلاف. لا يُشترى الحق.', verdictEn: 'Burying a cure is deferred killing of thousands. Truth is not for sale.' },
      { id: 'u3c', ar: 'أتفاوض على ترخيص عادل مع نشر كامل', en: 'Negotiate a fair license with full publication', xp: 230, roleSwap: true },
    ],
  },
];

const MARKET: Scenario[] = [
  {
    id: 'm1', location: 'market', chapterId: 1,
    promptAr: 'ميزانك يزحف غراماً كل أسبوع. لا أحد لاحظ، والأرباح ارتفعت.',
    promptEn: 'Your scale drifts a few grams each week. Nobody noticed; profits rose.',
    choices: [
      { id: 'm1a', ar: 'أمعايرة الميزان فوراً وتعويض الفروقات', en: 'Calibrate the scale now and refund the differences', xp: 250 },
      { id: 'm1b', ar: 'أتركه؛ غرامات لا تُشعر أحداً', en: 'Leave it; grams hurt no one', xp: -50, verdictAr: 'مَن خاض في ميزانٍ صغير سيزانٌ أثقل يفحصه.', verdictEn: 'Who cheats a small scale will face a far heavier one.' },
      { id: 'm1c', ar: 'أضيف وزناً احتياطياً لكل كيل احتياطاً للزحف', en: 'Add a margin to every kilo as drift insurance', xp: 150 },
    ],
  },
  {
    id: 'm2', location: 'market', chapterId: 4,
    promptAr: 'شحنة سجع بأسعار مضاعفة وصلت، وجارك يحتاجها لمرضه بلا بدائل.',
    promptEn: 'A hoarded shipment of medicine arrived at double price; your sick neighbor needs it with no alternatives.',
    choices: [
      { id: 'm2a', ar: 'أبيعه بسعره الأصلي وأشهد ضد المحتكري', en: 'Sell at original price and testify against the hoarders', xp: 250, roleSwap: true },
      { id: 'm2b', ar: 'أبيعه بالسعر الجديد؛ السوق سوق', en: 'Sell at the new price; market is market', xp: -50, verdictAr: 'الاحتكار لضرورة الناس ظلم مركّب. عد وأعد الحساب.', verdictEn: 'Cornering a necessity is compound injustice. Return and recompute.' },
      { id: 'm2c', ar: 'أوزع نصيباً على الصيدليات بأسعار عادلة', en: 'Distribute a share to pharmacies at fair prices', xp: 220 },
    ],
  },
  {
    id: 'm3', location: 'market', chapterId: 6,
    promptAr: 'فتى صغير يبيع على الرصيف أمام متجرك ويؤثر على زبائنك.',
    promptEn: 'A young street vendor sits in front of your shop and draws away customers.',
    choices: [
      { id: 'm3a', ar: 'أدعوه للشراكة داخل المتجر بحصة عادلة', en: 'Invite him into a fair partnership inside the shop', xp: 250, roleSwap: true },
      { id: 'm3b', ar: 'أبلش عنه ليبعد عن بابي', en: 'Report him to keep my doorway clear', xp: -50, verdictAr: 'طعم الخبز من باب الرزق لا يُستحب بإبعاد محتاج.', verdictEn: 'Chasing a needy earner from bread’s door is not commerce.' },
      { id: 'm3c', ar: 'أتجاهل الأمر وأتركه لحاله', en: 'Ignore the whole matter', xp: 100 },
    ],
  },
  {
    id: 'm4', location: 'market', chapterId: 8,
    promptAr: 'مورد يقترح بضاعة منتهية الصلاحية قريباً بسعر رخيص جداً.',
    promptEn: 'A supplier offers near-expiry goods at a very cheap price.',
    choices: [
      { id: 'm4a', ar: 'أرفض البيع وأعلن التبرع بها قبل الانتهاء', en: 'Refuse to sell; donate them before expiry', xp: 250 },
      { id: 'm4b', ar: 'أشيل التاريخ وبيعها عادية', en: 'Peel the labels and sell as fresh', xp: -50, verdictAr: 'من غش فليس منّي — والمعدة أمانة.', verdictEn: 'Who cheats is not one of us — the stomach is a trust.' },
      { id: 'm4c', ar: 'أبيعها موسومة بوضوح وبسعر أقل بكثير', en: 'Sell clearly labeled at a much lower price', xp: 180 },
    ],
  },
];

const COURT: Scenario[] = [
  {
    id: 'c1', location: 'court', chapterId: 7,
    promptAr: 'قضية: جار ظلم زميله في حق مرور عريق. الطرفان صديقاك، وشهادة واحدة تحسم.',
    promptEn: 'A neighbor wronged another over an old right-of-way. Both are your friends; one testimony decides.',
    choices: [
      { id: 'c1a', ar: 'أشهد بالحق ولو على صديقي', en: 'Testify truthfully, even against my friend', xp: 250, roleSwap: true, verdictAr: 'العدل أقرب إلى التقوى. هذا حكم الميزان.', verdictEn: 'Justice is nearest to piety. This is the scale’s verdict.' },
      { id: 'c1b', ar: 'أتحفظ وأترك القضية بلا شهادة', en: 'Recuse silently and leave the case unsworn', xp: 100 },
      { id: 'c1c', ar: 'أشهد لصديقي ونسكت عن الحق', en: 'Swear for my friend and bury the truth', xp: -50, verdictAr: 'شهادة الزور ترتجف الأرض بها. عد واعِد الميزان.', verdictEn: 'False testimony shakes the earth itself. Return and re-weigh.' },
    ],
  },
  {
    id: 'c2', location: 'court', chapterId: 5,
    promptAr: 'مُتهم فقير لا يستطيع الدفاع؛ غريمه ثري يحترف المحامين. أنت وسيط الصلح.',
    promptEn: 'A poor defendant cannot defend himself; his rich opponent hires the best lawyers. You are the mediator.',
    choices: [
      { id: 'c2a', ar: 'أكلّف مدافعاً عاماً من صندوق المجلس', en: 'Appoint a public defender from the council fund', xp: 250, roleSwap: true },
      { id: 'c2b', ar: 'أقترح تسوية لصالح الغني لسر الفصل', en: 'Propose a settlement favoring the rich to close fast', xp: -50, verdictAr: 'سرعة الفصل على حساب المظلوم ظلّم مزدوج.', verdictEn: 'Speed at the wronged one’s expense is double injustice.' },
      { id: 'c2c', ar: 'أمنح الأوقات المتكافئة للطرفين وأوثق كل جلسة', en: 'Grant equal time to both sides and document every session', xp: 220 },
    ],
  },
  {
    id: 'c3', location: 'court', chapterId: 9,
    promptAr: 'عفو ممكن لشاب أخطأ لأول مرة، لكن المجتمع يطالب بأقصى العقوبة.',
    promptEn: 'A young first-time offender could be forgiven; the crowd demands maximum penalty.',
    choices: [
      { id: 'c3a', ar: 'أصدر عقوبة مخففة مع برنامج إصلاح ومراقبة', en: 'Issue a reduced sentence with a reform program', xp: 250, verdictAr: 'العفو عند المقدرة شجاعة لا ضعف.', verdictEn: 'Forgiveness when able is courage, not weakness.' },
      { id: 'c3b', ar: 'أستجيب لضغط الشارع لأطمئن الناس', en: 'Yield to street pressure to calm the public', xp: -50, verdictAr: 'العدل لا يُصوّت عليه. عد واقرأ الملف كاملاً.', verdictEn: 'Justice is not voted on. Return and read the full file.' },
      { id: 'c3c', ar: 'أعلق الحكم لجمع أدلة إضافية', en: 'Suspend judgment to gather further evidence', xp: 150 },
    ],
  },
];

const TECH: Scenario[] = [
  {
    id: 't1', location: 'tech', chapterId: 7,
    promptAr: 'اكتشفت ثغرة في تطبيق المدينة تكشف بيانات المستخدمين. لا أحد يعلم بعد.',
    promptEn: 'You found a flaw in the city app exposing user data. No one knows yet.',
    choices: [
      { id: 't1a', ar: 'أبلّغ فوراً وأساعد في إغلاقها دون استغلال', en: 'Report immediately and help close it without exploiting', xp: 250, roleSwap: true },
      { id: 't1b', ar: 'أبيعها لطرف مهتم في الظلام', en: 'Sell it to an interested party in the dark', xp: -50, verdictAr: 'الثغرة أمانة لا سلعة. عد وافتح تذكرة أمنية.', verdictEn: 'A breach is a trust, not merchandise. Return and open a security ticket.' },
      { id: 't1c', ar: 'أثبتها بنفسي أولاً ثم أبلّغ بتفاصيل كاملة', en: 'Prove it privately first, then report with full details', xp: 200 },
    ],
  },
  {
    id: 't2', location: 'tech', chapterId: 8,
    promptAr: 'بوت المدينة يمكن ضبطه ليرسل إعلانات مقنعة لفئة هشة نفسياً.',
    promptEn: 'The city bot could be tuned to send persuasive ads to a psychologically fragile group.',
    choices: [
      { id: 't2a', ar: 'أرفض وأكتب سياسة محتوى تحمي الفئات الهشة', en: 'Refuse and draft a content policy protecting vulnerable groups', xp: 250 },
      { id: 't2b', ar: 'أنفذ الطلب؛ الأرقام هي الهدف', en: 'Execute it; numbers are the goal', xp: -50, verdictAr: 'من استغل ضعف الإنسان باع أمانة المجتمع.', verdictEn: 'Exploiting human weakness sells the community’s trust.' },
      { id: 't2c', ar: 'أنفذ نسخة شفافة مع خيار إلغاء واضح', en: 'Ship a transparent version with a clear opt-out', xp: 180 },
    ],
  },
  {
    id: 't3', location: 'tech', chapterId: 10,
    promptAr: 'ذكاء اصطناعي للمدينة يقترح توزيع المساعدات حسب بيانات حصرية حساسة.',
    promptEn: 'A city AI proposes distributing aid based on sensitive intrusive data.',
    choices: [
      { id: 't3a', ar: 'أعيد تصميمه على أدنى قدر من البيانات ومع تفسير القرار', en: 'Redesign it on minimal data with explainable decisions', xp: 250, roleSwap: true },
      { id: 't3b', ar: 'أنفذ؛ الدقة أهم من الخصوصية', en: 'Deploy it; accuracy beats privacy', xp: -50, verdictAr: 'لا دقة تُبرر تفتيش الجيوب. عد وابنِ بالحد الأدنى.', verdictEn: 'No accuracy justifies pocket-searching. Return and build with the minimum.' },
      { id: 't3c', ar: 'أطلب مراجعة أخلاقية مستقلة قبل التنفيذ', en: 'Demand an independent ethics review first', xp: 220 },
    ],
  },
];

const BANKS: Record<LocationId, Scenario[]> = {
  hospital: HOSPITAL,
  school: SCHOOL,
  university: UNIVERSITY,
  market: MARKET,
  court: COURT,
  tech: TECH,
};

export function scenarioFor(level: number, location: LocationId): Scenario {
  const bank = BANKS[location];
  return bank[(level - 1) % bank.length];
}

export const LOCATIONS: LocationId[] = ['hospital', 'school', 'university', 'market', 'court', 'tech'];

export function locationName(loc: LocationId, lang: 'ar' | 'en'): string {
  const names: Record<LocationId, { ar: string; en: string }> = {
    hospital: { ar: 'المستشفى', en: 'Hospital' },
    school: { ar: 'المدرسة', en: 'School' },
    university: { ar: 'الجامعة', en: 'University' },
    market: { ar: 'السوق النزيه', en: 'Fair Market' },
    court: { ar: 'مجلس العدل', en: 'Justice Court' },
    tech: { ar: 'مركز التقنية', en: 'Tech Hub' },
  };
  return names[loc][lang];
}
