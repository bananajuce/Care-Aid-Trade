import { useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowRight, BarChart3, BookOpen, Bot, Check, ChevronDown,
  CircleDollarSign, Clock3, Film, Flame, Globe2, Heart, Image as ImageIcon,
  LockKeyhole, Mail, Play, Radio, Send, ShieldCheck, Sparkles, Star,
  TrendingDown, TrendingUp, Users, WalletCards, Volume2, X,
} from 'lucide-react';
import MembershipSection from '@/components/MembershipSection';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import type { Lang } from '@/lib/i18n';

export type PageView = 'home' | 'welcome' | 'members' | 'journey' | 'finance' | 'bot' | 'documentary' | 'trading';

interface PortalPageProps {
  page: Exclude<PageView, 'home'>;
  lang: Lang;
  onNavigate: (page: PageView) => void;
}

const imageAssets = {
  hero: '/game1.png',
  city: '/Gemini_Generated_Image_7np6xp7np6xp7np6.jpeg',
  welcome: '/Gemini_Generated_Image_uptnhruptnhruptn.jpeg',
  security: '/image_449cd6de.jpg',
  securityAlt: '/image_8177c451.jpg',
};

const copy = {
  ar: {
    nav: ['الترحيب', 'الأعضاء', 'المسيرة', 'المالية', 'بوت اللعبة', 'الوثائقي', 'التداول'],
    welcomeKicker: 'أهلاً بك في عالم CARE',
    welcomeTitle: 'مدينة الرحمة التي تتعلم من سكانها',
    welcomeBody: 'منذ 26 عاماً، بدأت الحكاية بخدمة الناس بشكل ذاتي. اليوم تتحول الخبرة المتراكمة إلى مدينة عالمية تعليمية، حيث يلتقي العمل الإنساني باللعبة والمعرفة والتقنية.',
    enter: 'ابدأ رحلتك',
    viewStory: 'شاهد القصة',
    members: 'الأعضاء',
    journey: 'مسيرة العضو',
    finance: 'المالية والشفافية',
    bot: 'لعبة البوت',
    documentary: 'المركز الوثائقي',
    trading: 'مركز التداول',
    back: 'العودة للرئيسية',
    noSeed: 'لا نطلب عبارة الاستعادة أو المفتاح الخاص أبداً.',
  },
  en: {
    nav: ['Welcome', 'Members', 'Journey', 'Finance', 'Bot Game', 'Documentary', 'Trading'],
    welcomeKicker: 'Welcome to CARE',
    welcomeTitle: 'A city of mercy that learns from its people',
    welcomeBody: 'For 26 years, the story began with self-funded service. Today that lived experience becomes a global learning city where humanitarian work meets play, knowledge, and technology.',
    enter: 'Start your journey',
    viewStory: 'Watch the story',
    members: 'Members',
    journey: 'Member journey',
    finance: 'Finance & transparency',
    bot: 'Bot game',
    documentary: 'Documentary center',
    trading: 'Trading center',
    back: 'Back home',
    noSeed: 'We never ask for a seed phrase or private key.',
  },
} as const;

function text(lang: Lang, ar: string, en: string) {
  return lang === 'ar' ? ar : en;
}

export default function PortalPage({ page, lang, onNavigate }: PortalPageProps) {
  const t = copy[lang];
  const content = {
    welcome: <WelcomePage lang={lang} onNavigate={onNavigate} />,
    members: <MembersPage lang={lang} />,
    journey: <JourneyPage lang={lang} />,
    finance: <FinancePage lang={lang} />,
    bot: <BotGamePage lang={lang} onNavigate={onNavigate} />,
    documentary: <DocumentaryPage lang={lang} />,
    trading: <TradingPage lang={lang} />,
  }[page];

  return (
    <div className="min-h-screen bg-[#f8f7f5] text-ink" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090909]/90 text-white backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 h-[72px] flex items-center justify-between gap-4">
          <button onClick={() => onNavigate('home')} className="flex items-center gap-2 shrink-0">
            <span className="w-10 h-10 rounded-2xl bg-crimson flex items-center justify-center shadow-lg shadow-crimson/30"><Heart className="w-5 h-5 fill-white" /></span>
            <span className="text-start leading-tight"><strong className="block font-black tracking-wide">CARE</strong><small className="text-white/50">Care-Aid-Trade</small></span>
          </button>
          <nav className="hidden xl:flex items-center gap-1 text-[11px] font-black">
            {(['welcome', 'members', 'journey', 'finance', 'bot', 'documentary', 'trading'] as const).map((item, i) => (
              <button key={item} onClick={() => onNavigate(item)} className={`rounded-full px-3 py-2 transition ${page === item ? 'bg-crimson text-white' : 'text-white/65 hover:bg-white/10 hover:text-white'}`}>
                {t.nav[i]}
              </button>
            ))}
          </nav>
          <button onClick={() => onNavigate('home')} className="text-xs font-black text-white/70 hover:text-white flex items-center gap-2">
            {t.back} {lang === 'ar' ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
        <div className="xl:hidden overflow-x-auto border-t border-white/10 px-4 py-2 flex gap-2">
          {(['welcome', 'members', 'journey', 'finance', 'bot', 'documentary', 'trading'] as const).map((item, i) => (
            <button key={item} onClick={() => onNavigate(item)} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-black ${page === item ? 'bg-crimson' : 'bg-white/10 text-white/70'}`}>{t.nav[i]}</button>
          ))}
        </div>
      </header>
      <main>{content}</main>
      <footer className="bg-[#090909] text-white/55 px-4 py-10 text-center text-xs">
        <p className="font-black text-white mb-2">CARE — {text(lang, 'عالم الرحمة', 'The World of Mercy')}</p>
        <p>{text(lang, 'تصميم AHMED BEGAD • @EgyptCoiner • @warriorchat', 'Design AHMED BEGAD • @EgyptCoiner • @warriorchat')}</p>
      </footer>
    </div>
  );
}

function WelcomePage({ lang, onNavigate }: { lang: Lang; onNavigate: (p: PageView) => void }) {
  const t = copy[lang];
  return (
    <div className="bg-[#07111b] text-white">
      <section className="relative min-h-[680px] overflow-hidden">
        <img src={imageAssets.welcome} alt="CARE welcome" className="absolute inset-0 w-full h-full object-cover opacity-55" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(255,202,85,.22),transparent_35%),linear-gradient(90deg,#07111b_0%,rgba(7,17,27,.7)_40%,rgba(7,17,27,.25)_100%)]" />
        <div className="relative max-w-7xl mx-auto px-4 py-24 md:py-36">
          <div className="max-w-2xl animate-rise">
            <span className="eyebrow"><Sparkles className="w-4 h-4" /> {t.welcomeKicker}</span>
            <h1 className="mt-5 text-5xl md:text-7xl font-black leading-[1.05] tracking-tight">{t.welcomeTitle}<span className="text-crimson">.</span></h1>
            <p className="mt-6 max-w-xl text-white/75 leading-loose text-base md:text-lg">{t.welcomeBody}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => onNavigate('members')} className="btn-crimson rounded-2xl px-6 py-4 font-black">{t.enter}</button>
              <button onClick={() => onNavigate('documentary')} className="rounded-2xl border border-white/25 bg-white/10 px-6 py-4 font-black hover:bg-white/20 transition flex items-center gap-2"><Play className="w-4 h-4 fill-current" /> {t.viewStory}</button>
            </div>
          </div>
        </div>
        <div className="absolute bottom-7 left-0 right-0 px-4"><div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-3"><Stat dark value="26" label={text(lang, 'عاماً من الخدمة', 'years of service')} /><Stat dark value="114" label={text(lang, 'مستوى أخلاقي', 'ethical levels')} /><Stat dark value="6" label={text(lang, 'رتب مدنية', 'civic ranks')} /><Stat dark value="1" label={text(lang, 'مدينة عالمية', 'global city')} /></div></div>
      </section>
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-3 gap-4">
          <FeatureCard icon={<Users />} title={t.members} body={text(lang, 'ملف عضويتك، محفظتك، مساهمتك، وشارتك الإنسانية في مكان واحد.', 'Your membership, wallet, contribution, and humanitarian badge in one place.')} onClick={() => onNavigate('members')} />
          <FeatureCard icon={<Bot />} title={t.bot} body={text(lang, 'مهام قصيرة داخل تيليجرام، حضور يومي، وقرارات ترفع مستواك.', 'Short Telegram missions, daily check-ins, and decisions that raise your level.')} onClick={() => onNavigate('bot')} />
          <FeatureCard icon={<BarChart3 />} title={t.trading} body={text(lang, 'غرفة بحث منفصلة بكلمة مرور، مع اشتراك مستقل ومخرجات تعليمية.', 'A separate password-gated research room with its own subscription and educational output.')} onClick={() => onNavigate('trading')} />
        </div>
      </section>
    </div>
  );
}

function MembersPage({ lang }: { lang: Lang }) {
  return (
    <div className="pt-8"><PageHero lang={lang} image={imageAssets.hero} title={text(lang, 'مجتمع CARE العالمي', 'The CARE global community')} body={text(lang, 'صفحة العضوية ليست عملية شراء صامتة؛ إنها ملف حي يوضح دورك، رحلتك، محفظتك، ومساهمتك في الأثر.', 'Membership is not a silent purchase; it is a living profile showing your role, journey, wallet, and impact.')} /><MembershipSection lang={lang} /></div>
  );
}

function JourneyPage({ lang }: { lang: Lang }) {
  const steps = [
    [text(lang, 'عابر سبيل واعٍ', 'Conscious Wayfarer'), text(lang, 'تبدأ بالملاحظة: حضور يومي، موقف أخلاقي، وخطوة صغيرة.', 'You begin by noticing: a daily check-in, an ethical moment, a small step.'), '01'],
    [text(lang, 'باني الرحمة والعلم', 'Builder of Mercy & Knowledge'), text(lang, 'تتعلم كيف تبني: المدرسة، المستشفى، والسوق تتحول إلى دروس.', 'You learn to build: school, hospital, and market become lessons.'), '02'],
    [text(lang, 'أمين الجوار والعدل', 'Trustee of Neighborliness & Justice'), text(lang, 'تدخل دور الحكم، وتحمل مسؤولية القرار عندما لا يكون سهلاً.', 'You take the judge’s seat and carry responsibility when choices are hard.'), '03'],
    [text(lang, 'حكيم الإتقان والعفو', 'Sage of Mastery & Forgiveness'), text(lang, 'تجمع بين الدقة والعفو، وتتعلم أن القوة بلا رحمة ناقصة.', 'You combine precision with forgiveness; strength without mercy is incomplete.'), '04'],
    [text(lang, 'رائد التكافل ثم الفاضل', 'Pioneer, then Al-Fadil'), text(lang, 'لا تُشترى القمة. تُكتسب باستكمال المسيرة وقاعدة المقعد الآخر.', 'The summit cannot be bought. It is earned through completion and the Other Seat rule.'), '05'],
  ];
  return (
    <div className="bg-[#f7f5f2] min-h-screen"><PageHero lang={lang} image={imageAssets.city} title={text(lang, 'مسيرة العضو', 'The member journey')} body={text(lang, 'كل مستوى يترك أثراً في طريقة رؤيتك للناس. هذه ليست لوحة أرقام فقط؛ إنها خريطة نمو إنساني.', 'Each level changes how you see people. This is not only a scorecard; it is a map of human growth.')} /><section className="max-w-5xl mx-auto px-4 py-14"><div className="relative space-y-4 before:absolute before:inset-y-0 before:start-7 before:w-px before:bg-crimson/20">{steps.map(([title, body, no]) => <div key={no} className="relative rounded-3xl bg-white border border-black/5 p-6 ps-20 shadow-sm hover:shadow-xl transition"><span className="absolute start-0 top-6 w-14 h-14 rounded-2xl bg-crimson text-white flex items-center justify-center font-black">{no}</span><p className="text-crimson text-xs font-black tracking-widest uppercase">{text(lang, 'محطة في الطريق', 'Milestone')}</p><h2 className="text-xl font-black mt-1">{title}</h2><p className="text-sm text-neutral-600 leading-relaxed mt-2">{body}</p></div>)}</div></section></div>
  );
}

function FinancePage({ lang }: { lang: Lang }) {
  const allocations = [
    [text(lang, 'الوقف الإنساني', 'Humanitarian endowment'), '30%', '4.2B', 'bg-crimson'],
    [text(lang, 'النظام البيئي والأعضاء', 'Ecosystem & members'), '25%', '3.5B', 'bg-sky-600'],
    [text(lang, 'التسويق والمكافآت', 'Marketing & rewards'), '15%', '2.1B', 'bg-amber-500'],
    [text(lang, 'المؤسس مع الاستحقاق', 'Founder vesting'), '13.93%', '1.95B', 'bg-emerald-600'],
    [text(lang, 'الداعمون', 'Supporters'), '10.71%', '1.5B', 'bg-orange-500'],
    [text(lang, 'السيولة الأولية', 'Initial liquidity'), '5.36%', '750M', 'bg-slate-700'],
  ];
  return <div className="bg-white min-h-screen"><PageHero lang={lang} image={imageAssets.securityAlt} title={text(lang, 'المالية والشفافية', 'Finance & transparency')} body={text(lang, 'لوحة قراءة مبسطة للمخصصات والرسوم. الأرقام هنا وصف تقني للمشروع وليست وعداً بالسعر أو العائد.', 'A plain-language view of allocations and fees. These figures describe the project; they are not a price or return promise.')} /><section className="max-w-6xl mx-auto px-4 py-14"><div className="grid lg:grid-cols-3 gap-4 mb-10"><Stat value="14B" label={text(lang, 'إجمالي ثابت', 'fixed total supply')} /><Stat value="3%" label={text(lang, 'رسوم تشغيل تلقائية', 'automatic operating fee')} /><Stat value="5%" label={text(lang, 'حد سحب للدورة', 'cycle withdrawal cap')} /></div><div className="grid lg:grid-cols-2 gap-4">{allocations.map(([name, pct, amount, color]) => <div key={name} className="rounded-3xl border border-black/5 p-5 bg-[#fbfaf8]"><div className="flex items-center justify-between gap-3 mb-3"><span className="font-black text-sm">{name}</span><span className="text-crimson font-black">{pct}</span></div><div className="h-3 rounded-full bg-black/5 overflow-hidden"><div className={`h-full ${color} rounded-full`} style={{ width: pct }} /></div><p className="text-xs text-neutral-500 mt-2">{amount} CARE</p></div>)}</div><div className="mt-8 rounded-3xl bg-[#090909] text-white p-6 grid md:grid-cols-2 gap-5"><div><p className="text-crimsonBright text-xs font-black uppercase tracking-widest">{text(lang, 'توزيع الرسم', 'Fee split')}</p><h3 className="text-xl font-black mt-2">{text(lang, '1.5% بوت ولعبة + 1.5% خيرية', '1.5% bot & game + 1.5% charity')}</h3></div><p className="text-white/60 text-sm leading-relaxed">{text(lang, 'الهدف هو تمويل التشغيل والأثر مع إبقاء اللعبة مجانية. أي تعديل مالي يحتاج إفصاحاً واضحاً قبل تطبيقه.', 'The goal is to fund operations and impact while keeping the game free. Any financial change requires clear disclosure before adoption.')}</p></div></section></div>;
}

function BotGamePage({ lang, onNavigate }: { lang: Lang; onNavigate: (p: PageView) => void }) {
  const missions = [
    [text(lang, 'الحضور اليومي', 'Daily check-in'), '+30 XP', text(lang, 'حافظ على سلسلة حضورك من داخل المحادثة.', 'Keep your streak alive from inside the chat.')],
    [text(lang, 'مهمة السوق', 'Market mission'), '+150 XP', text(lang, 'اختبر قرارك عندما يتحول الربح إلى أمانة.', 'Test your decision when profit becomes a trust.')],
    [text(lang, 'مستواي', 'My level'), '114', text(lang, 'اعرض رتبتك وتقدمك دون مغادرة تيليجرام.', 'View your rank and progress without leaving Telegram.')],
  ];
  return <div className="bg-[#07111b] text-white min-h-screen"><PageHero lang={lang} image={imageAssets.city} dark title={text(lang, 'لعبة البوت وميني آب', 'Bot game & Mini App')} body={text(lang, 'مهمتك اليومية تصل إليك أينما كنت. افتح البوت، اختر قرارك، ثم ادخل المدينة عندما تريد تجربة الخريطة الكاملة.', 'Your daily mission follows you anywhere. Open the bot, choose your decision, then enter the city for the full map experience.')} /><section className="max-w-6xl mx-auto px-4 py-14"><div className="grid md:grid-cols-3 gap-4">{missions.map(([title, xp, body]) => <div key={title} className="rounded-3xl border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition"><Bot className="w-7 h-7 text-crimsonBright mb-5" /><p className="font-black">{title}</p><p className="text-crimsonBright text-2xl font-black mt-2">{xp}</p><p className="text-sm text-white/55 leading-relaxed mt-2">{body}</p></div>)}</div><div className="mt-10 rounded-[2rem] overflow-hidden border border-white/10 relative"><img src={imageAssets.hero} alt="CARE bot city" className="w-full h-[360px] object-cover opacity-65" /><div className="absolute inset-0 bg-gradient-to-t from-[#07111b] via-transparent to-transparent" /><div className="absolute bottom-6 start-6 end-6 flex flex-wrap items-end justify-between gap-4"><div><p className="font-black text-2xl">{text(lang, 'المدينة في جيبك', 'The city in your pocket')}</p><p className="text-white/60 text-sm">@CareAidTradeBot</p></div><a href="https://t.me/CareAidTradeBot" target="_blank" rel="noreferrer" className="btn-crimson rounded-2xl px-5 py-3 font-black flex items-center gap-2"><Send className="w-4 h-4" /> {text(lang, 'افتح البوت', 'Open the bot')}</a></div></div><div className="mt-8 text-center"><button onClick={() => onNavigate('welcome')} className="text-sm font-black text-white/60 hover:text-white">{text(lang, 'تعرف على القصة أولاً', 'Learn the story first')} →</button></div></section></div>;
}

interface MediaItem { id: string; category: 'activities' | 'cases' | 'city'; titleAr: string; titleEn: string; bodyAr: string; bodyEn: string; image: string; duration: string; }
const mediaItems: MediaItem[] = [
  { id: 'm1', category: 'activities', titleAr: 'يوم في مركز الرحمة', titleEn: 'A day at the Mercy Center', bodyAr: 'كيف يتحول الدعم اليومي إلى أثر ملموس.', bodyEn: 'How daily support becomes visible impact.', image: imageAssets.hero, duration: '08:42' },
  { id: 'm2', category: 'cases', titleAr: 'من القرار إلى الجراحة', titleEn: 'From decision to surgery', bodyAr: 'قصة حالة إنسانية تُروى باحترام وخصوصية.', bodyEn: 'A human case told with respect and privacy.', image: imageAssets.security, duration: '12:18' },
  { id: 'm3', category: 'city', titleAr: 'داخل المدينة الفاضلة', titleEn: 'Inside the ideal city', bodyAr: 'جولة في المدارس والمستشفى ومركز التقنية.', bodyEn: 'A tour through school, hospital, and tech hub.', image: imageAssets.city, duration: '15:04' },
  { id: 'm4', category: 'activities', titleAr: 'قاعدة المقعد الآخر', titleEn: 'The Other Seat rule', bodyAr: 'لماذا نطلب من اللاعب أن يعيش دور الآخر؟', bodyEn: 'Why players are asked to live the other role.', image: imageAssets.welcome, duration: '06:31' },
  { id: 'm5', category: 'cases', titleAr: 'أمان المشروع أولاً', titleEn: 'Security first', bodyAr: 'توعية ضد الروابط الوهمية وطلبات عبارة الاستعادة.', bodyEn: 'Education against fake links and seed phrase requests.', image: imageAssets.securityAlt, duration: '04:50' },
  { id: 'm6', category: 'city', titleAr: 'من السوق إلى الجامعة', titleEn: 'From market to university', bodyAr: 'كيف تتغير المهمة عندما يتغير المكان؟', bodyEn: 'How the mission changes when the place changes.', image: imageAssets.city, duration: '10:09' },
];

function DocumentaryPage({ lang }: { lang: Lang }) {
  const [filter, setFilter] = useState<'all' | MediaItem['category']>('all');
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [playing, setPlaying] = useState(false);
  const items = useMemo(() => filter === 'all' ? mediaItems : mediaItems.filter((item) => item.category === filter), [filter]);
  return <div className="bg-[#f4f3f1] min-h-screen"><PageHero lang={lang} image={imageAssets.hero} title={text(lang, 'المركز الوثائقي', 'The documentary center')} body={text(lang, 'قصص الناس، أنشطة الجمعية، ومسيرة المدينة في تجربة بصرية منظمة مثل منصات الفيديو العالمية.', 'People, activities, and the city’s journey in a visual experience inspired by the world’s best video platforms.')} /><section className="max-w-7xl mx-auto px-4 py-10"><div className="flex flex-wrap items-center justify-between gap-4 mb-6"><div><p className="text-xs text-crimson font-black uppercase tracking-widest">CARE ORIGINALS</p><h2 className="text-2xl font-black">{text(lang, 'اختَر مسار المشاهدة', 'Choose a viewing path')}</h2></div><div className="flex gap-2">{(['all', 'activities', 'cases', 'city'] as const).map((f) => <button key={f} onClick={() => setFilter(f)} className={`rounded-full px-4 py-2 text-xs font-black transition ${filter === f ? 'bg-ink text-white' : 'bg-white border border-black/10 hover:border-crimson'}`}>{f === 'all' ? text(lang, 'الكل', 'All') : f === 'activities' ? text(lang, 'أنشطة', 'Activities') : f === 'cases' ? text(lang, 'حالات', 'Cases') : text(lang, 'المدينة', 'City')}</button>)}</div></div><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{items.map((item) => <button key={item.id} onClick={() => { setSelected(item); setPlaying(false); }} className="text-start bg-white rounded-3xl overflow-hidden border border-black/5 hover:-translate-y-1 hover:shadow-xl transition group"><div className="relative aspect-video overflow-hidden"><img src={item.image} alt={lang === 'ar' ? item.titleAr : item.titleEn} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" /><span className="absolute bottom-3 end-3 rounded-lg bg-black/75 text-white px-2 py-1 text-[10px] font-black">{item.duration}</span><span className="absolute inset-0 flex items-center justify-center"><span className="w-12 h-12 rounded-full bg-crimson text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-xl"><Play className="w-5 h-5 fill-current" /></span></span></div><div className="p-5"><p className="font-black leading-snug">{lang === 'ar' ? item.titleAr : item.titleEn}</p><p className="text-xs text-neutral-500 leading-relaxed mt-2">{lang === 'ar' ? item.bodyAr : item.bodyEn}</p><div className="mt-4 flex items-center justify-between text-[11px] text-neutral-400 font-bold"><span className="flex items-center gap-1"><Radio className="w-3 h-3 text-crimson" /> CARE Originals</span><span>{text(lang, 'عرض القصة', 'Watch story')}</span></div></div></button>)}</div><div className="mt-10 rounded-3xl bg-white border border-black/5 p-5 flex flex-wrap items-center gap-4"><span className="w-12 h-12 rounded-2xl bg-crimson/10 flex items-center justify-center"><Volume2 className="w-6 h-6 text-crimson" /></span><div className="flex-1"><p className="font-black">{text(lang, 'صوت من الميدان', 'Field audio')}</p><p className="text-xs text-neutral-500">{text(lang, 'رسائل قصيرة من قلب العمل الإنساني — اضغط للاستماع.', 'Short messages from the field — press to listen.')}</p></div><button onClick={() => setPlaying((p) => !p)} className="btn-crimson rounded-xl px-4 py-2 text-xs font-black flex items-center gap-2"><Play className="w-3.5 h-3.5 fill-current" /> {playing ? text(lang, 'إيقاف', 'Pause') : text(lang, 'استماع', 'Listen')}</button><div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden"><div className={`h-full bg-crimson rounded-full transition-all ${playing ? 'w-2/3' : 'w-1/4'}`} /></div></div></section>{selected && <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelected(null)}><div className="max-w-3xl w-full bg-white rounded-3xl overflow-hidden" onClick={(e) => e.stopPropagation()}><div className="relative"><img src={selected.image} alt="" className="w-full aspect-video object-cover" /><button onClick={() => setSelected(null)} className="absolute top-4 end-4 rounded-full bg-black/60 text-white p-2"><X className="w-5 h-5" /></button><span className="absolute bottom-4 start-4 rounded-xl bg-crimson text-white px-3 py-2 text-xs font-black flex items-center gap-2"><Play className="w-3 h-3 fill-current" /> {text(lang, 'معاينة الوثائقي', 'Documentary preview')}</span></div><div className="p-6"><h3 className="text-2xl font-black">{lang === 'ar' ? selected.titleAr : selected.titleEn}</h3><p className="text-sm text-neutral-600 leading-relaxed mt-2">{lang === 'ar' ? selected.bodyAr : selected.bodyEn}</p><p className="text-xs text-neutral-400 mt-4">{text(lang, 'المواد الكاملة تُنشر بعد اعتمادها وتوثيق مصدرها.', 'Full materials are published after source verification and approval.')}</p></div></div></div>}</div>;
}

function TradingPage({ lang }: { lang: Lang }) {
  const [password, setPassword] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [accessError, setAccessError] = useState('');
  const [asset, setAsset] = useState('BTC');
  const [forecast, setForecast] = useState<{ signal: string; entry: string; target: string; stop: string; confidence: number } | null>(null);
  const [email, setEmail] = useState('');
  const [plan, setPlan] = useState('research');
  const [subscribed, setSubscribed] = useState(false);

  async function unlock(e: React.FormEvent) {
    e.preventDefault();
    setAccessError('');
    const base = import.meta.env.VITE_SUPABASE_URL as string | undefined;
    if (!base) {
      setAccessError(text(lang, 'بوابة التداول تحتاج تفعيل كلمة المرور على الخادم قبل الدخول.', 'The trading gate needs a server password configured before access.'));
      return;
    }
    try {
      const response = await fetch(`${base}/functions/v1/care-terminal-access`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
      if (!response.ok) throw new Error('denied');
      const data = await response.json() as { allowed?: boolean };
      if (!data.allowed) throw new Error('denied');
      setUnlocked(true);
    } catch {
      setAccessError(text(lang, 'كلمة المرور غير صحيحة أو البوابة غير مفعّلة.', 'The password is incorrect or the gate is not configured.'));
    }
  }

  function generateForecast() {
    const base: Record<string, number> = { BTC: 68200, ETH: 2480, TON: 3.1, CARE: 0.0001, BNB: 620, SOL: 152 };
    const value = base[asset] ?? 100;
    const bias = asset.length % 2 === 0 ? 1 : -1;
    setForecast({ signal: bias > 0 ? text(lang, 'مراقبة إيجابية', 'Positive watch') : text(lang, 'مراقبة حذرة', 'Cautious watch'), entry: `$${value.toLocaleString()}`, target: `$${(value * (1 + bias * 0.08)).toLocaleString(undefined, { maximumFractionDigits: 4 })}`, stop: `$${(value * (1 - bias * 0.045)).toLocaleString(undefined, { maximumFractionDigits: 4 })}`, confidence: 58 + asset.length });
  }

  async function subscribeTerminal(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    if (supabaseConfigured && supabase) await supabase.from('care_terminal_subscriptions').insert({ email: email.trim().toLowerCase(), plan, language: lang });
    setSubscribed(true);
  }

  return <div className="bg-[#0a0a0a] text-white min-h-screen"><PageHero lang={lang} dark image={imageAssets.security} title={text(lang, 'غرفة البحث والتداول', 'Research & trading room')} body={text(lang, 'قسم مستقل بكلمة مرور واشتراك منفصل. يعرض مؤشرات تعليمية، لا وعوداً ولا نصائح استثمارية شخصية.', 'A separate password-gated and separately subscribed room. It presents educational indicators, not promises or personal investment advice.')} /><section className="max-w-6xl mx-auto px-4 py-12">{!unlocked ? <div className="max-w-xl mx-auto rounded-[2rem] border border-white/10 bg-white/5 p-7 text-center"><LockKeyhole className="w-10 h-10 mx-auto text-crimsonBright mb-4" /><p className="text-xs tracking-widest uppercase text-crimsonBright font-black">PRIVATE RESEARCH TERMINAL</p><h2 className="text-2xl font-black mt-2">{text(lang, 'أدخل كلمة المرور', 'Enter access password')}</h2><p className="text-sm text-white/55 leading-relaxed mt-3">{text(lang, 'الوصول محصور بالأعضاء المخولين. كلمة المرور لا تُحفظ في المتصفح ولا تظهر في الصفحة.', 'Access is limited to approved members. The password is never stored in the browser or exposed in the page.')}</p><form onSubmit={unlock} className="mt-6 flex gap-2"><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="flex-1 rounded-2xl bg-white/10 border border-white/20 px-4 py-3 text-white outline-none focus:border-crimsonBright" placeholder="••••••••" /><button className="btn-crimson rounded-2xl px-5 py-3 font-black">{text(lang, 'دخول', 'Unlock')}</button></form>{accessError && <p className="text-red-300 text-xs font-bold mt-3">{accessError}</p>}<div className="mt-8 border-t border-white/10 pt-6 text-start"><p className="font-black text-sm">{text(lang, 'اطلب اشتراك الغرفة', 'Request terminal subscription')}</p>{subscribed ? <p className="text-emerald-300 text-sm mt-3 flex items-center gap-2"><Check className="w-4 h-4" /> {text(lang, 'وصل طلبك وسنتواصل معك.', 'Your request is received; we will contact you.')}</p> : <form onSubmit={subscribeTerminal} className="mt-3 grid sm:grid-cols-[1fr_auto_auto] gap-2"><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-xl bg-white/10 border border-white/20 px-3 py-2.5 text-sm outline-none" placeholder="you@example.com" /><select value={plan} onChange={(e) => setPlan(e.target.value)} className="rounded-xl bg-white/10 border border-white/20 px-3 py-2.5 text-sm outline-none"><option value="research">Research</option><option value="pro">Pro</option><option value="institution">Institution</option></select><button className="rounded-xl bg-white text-ink px-4 py-2.5 font-black text-sm">{text(lang, 'طلب', 'Request')}</button></form>}</div></div> : <TerminalDashboard lang={lang} asset={asset} setAsset={setAsset} forecast={forecast} generateForecast={generateForecast} />}</section></div>;
}

function TerminalDashboard({ lang, asset, setAsset, forecast, generateForecast }: { lang: Lang; asset: string; setAsset: (a: string) => void; forecast: { signal: string; entry: string; target: string; stop: string; confidence: number } | null; generateForecast: () => void }) {
  return <div><div className="flex flex-wrap items-end justify-between gap-4 mb-8"><div><p className="text-xs text-crimsonBright font-black tracking-widest uppercase">EDUCATIONAL SIGNAL LAB</p><h2 className="text-3xl font-black mt-2">{text(lang, 'لوحة البحث', 'Research dashboard')}</h2><p className="text-white/45 text-sm mt-2">{text(lang, 'بيانات عرض تجريبية حتى توصيل مصدر السوق الموثق.', 'Illustrative data until a verified market source is connected.')}</p></div><span className="rounded-full bg-emerald-400/10 text-emerald-300 border border-emerald-400/20 px-3 py-1.5 text-xs font-black flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5" /> {text(lang, 'بوابة مفعّلة', 'Gate active')}</span></div><div className="grid md:grid-cols-4 gap-3 mb-6">{[['BTC', '$68,200', '+2.4%'], ['ETH', '$2,480', '+1.8%'], ['TON', '$3.10', '-0.6%'], ['CARE', '$0.0001', 'research']].map(([a, v, c]) => <div key={a} className="rounded-2xl border border-white/10 bg-white/5 p-4"><p className="text-xs text-white/45">{a}</p><p className="text-lg font-black mt-2">{v}</p><p className={`text-xs font-bold mt-1 ${c === 'research' ? 'text-amber-300' : c.startsWith('+') ? 'text-emerald-300' : 'text-red-300'}`}>{c}</p></div>)}</div><div className="grid lg:grid-cols-[1fr_320px] gap-5"><div className="rounded-3xl border border-white/10 bg-white/5 p-6"><div className="flex items-center justify-between"><h3 className="font-black">{text(lang, 'مولد السيناريو التعليمي', 'Educational scenario generator')}</h3><BarChart3 className="w-5 h-5 text-crimsonBright" /></div><p className="text-sm text-white/50 leading-relaxed mt-2">{text(lang, 'اختر أصلاً لعرض منطقة دخول وهدف ووقف افتراضيين لأغراض التعلم فقط.', 'Choose an asset to display illustrative entry, target, and stop zones for learning only.')}</p><div className="flex gap-2 mt-5 flex-wrap">{['BTC', 'ETH', 'TON', 'CARE', 'BNB', 'SOL'].map((a) => <button key={a} onClick={() => setAsset(a)} className={`rounded-xl px-3 py-2 text-xs font-black ${asset === a ? 'bg-crimson' : 'bg-white/10 text-white/65'}`}>{a}</button>)}</div><button onClick={generateForecast} className="mt-5 btn-crimson rounded-2xl px-5 py-3 font-black">{text(lang, 'إنشاء السيناريو', 'Generate scenario')}</button>{forecast && <div className="mt-6 grid sm:grid-cols-2 gap-3"><SignalCard icon={<TrendingUp />} label={text(lang, 'التحيز', 'Bias')} value={forecast.signal} color="text-emerald-300" /><SignalCard icon={<CircleDollarSign />} label={text(lang, 'منطقة الدخول', 'Entry zone')} value={forecast.entry} color="text-white" /><SignalCard icon={<Star />} label={text(lang, 'الهدف الافتراضي', 'Illustrative target')} value={forecast.target} color="text-amber-300" /><SignalCard icon={<TrendingDown />} label={text(lang, 'حد الخطر التعليمي', 'Learning risk stop')} value={forecast.stop} color="text-red-300" /></div>}</div><div className="rounded-3xl bg-crimson p-6"><LockKeyhole className="w-7 h-7 mb-4" /><h3 className="font-black">{text(lang, 'تنبيه مهم', 'Important notice')}</h3><p className="text-sm text-white/80 leading-relaxed mt-3">{text(lang, 'هذه أداة تعليمية وليست مستشاراً مالياً. لا تعتمد على أي رقم دون بحثك المستقل ومراجعة مرخصة.', 'This is an educational tool, not a financial adviser. Do not act on any number without independent research and licensed review.')}</p></div></div></div>;
}

function PageHero({ lang, image, title, body, dark = false }: { lang: Lang; image: string; title: string; body: string; dark?: boolean }) {
  return <section className={`relative overflow-hidden ${dark ? 'bg-[#07111b] text-white' : 'bg-[#efece7] text-ink'}`}><div className="absolute inset-0"><img src={image} alt="" className="w-full h-full object-cover opacity-25" /><div className={`absolute inset-0 ${dark ? 'bg-gradient-to-r from-[#07111b] via-[#07111b]/85 to-transparent' : 'bg-gradient-to-r from-[#efece7] via-[#efece7]/90 to-transparent'}`} /></div><div className="relative max-w-7xl mx-auto px-4 py-20 md:py-28 max-w-7xl"><p className="eyebrow"><Sparkles className="w-4 h-4" /> CARE ORIGINAL</p><h1 className="max-w-3xl text-4xl md:text-6xl font-black leading-tight mt-5">{title}<span className="text-crimson">.</span></h1><p className={`max-w-2xl text-base leading-loose mt-5 ${dark ? 'text-white/65' : 'text-neutral-600'}`}>{body}</p></div></section>;
}

function Stat({ value, label, dark = false }: { value: string; label: string; dark?: boolean }) {
  return <div className={`rounded-2xl p-4 ${dark ? 'bg-black/35 border border-white/10 text-white' : 'bg-white border border-black/5'}`}><p className="text-2xl font-black">{value}</p><p className={`text-xs mt-1 ${dark ? 'text-white/55' : 'text-neutral-500'}`}>{label}</p></div>;
}

function FeatureCard({ icon, title, body, onClick }: { icon: React.ReactNode; title: string; body: string; onClick: () => void }) {
  return <button onClick={onClick} className="rounded-3xl bg-white border border-black/5 p-6 text-start hover:shadow-xl hover:-translate-y-1 transition group"><span className="w-11 h-11 rounded-2xl bg-crimson/10 text-crimson flex items-center justify-center group-hover:bg-crimson group-hover:text-white transition">{icon}</span><h3 className="font-black text-lg mt-5">{title}</h3><p className="text-sm text-neutral-500 leading-relaxed mt-2">{body}</p><span className="inline-flex items-center gap-2 text-xs font-black text-crimson mt-5">{title} <ArrowLeft className="w-3.5 h-3.5 rtl:hidden" /><ArrowRight className="w-3.5 h-3.5 ltr:hidden" /></span></button>;
}

function SignalCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return <div className="rounded-2xl bg-black/20 border border-white/10 p-4"><div className="flex items-center gap-2 text-white/50 text-xs"><span className="text-crimsonBright">{icon}</span>{label}</div><p className={`font-black text-lg mt-2 ${color}`}>{value}</p></div>;
}
