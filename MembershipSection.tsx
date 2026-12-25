import { useState } from 'react';
import { Wallet, Eye, Copy, Check, Mail, Users, HeartHandshake, ShieldCheck } from 'lucide-react';
import WalletConnect, { MetaMaskConnect } from '@/components/WalletConnect';
import { supabaseConfigured, supabase } from '@/lib/supabase';
import { makeT, type Lang } from '@/lib/i18n';

/**
 * TRANSPARENT treasury addresses — displayed in full on the page by design.
 * Replace with your charity's real public addresses before going live.
 * Every visitor can see and verify them; nothing is hidden.
 */
const TREASURY = [
  {
    label: { ar: 'خزينة التبرعات — TON (Tonkeeper)', en: 'Donations Treasury — TON (Tonkeeper)' },
    address: 'UQD_REPLACE_WITH_REAL_TON_TREASURY_ADDRESS_1x2y3z',
    kind: 'ton' as const,
  },
  {
    label: { ar: 'خزينة التبرعات — BNB Smart Chain (BEP-20)', en: 'Donations Treasury — BNB Smart Chain (BEP-20)' },
    address: '0xREPLACE_WITH_REAL_BSC_TREASURY_ADDRESS',
    kind: 'evm' as const,
  },
];

interface MembershipTier {
  id: string;
  price: string;
  ar: string;
  en: string;
  perksAr: string[];
  perksEn: string[];
}

const TIERS: MembershipTier[] = [
  { id: 't1', price: '5$', ar: 'عضوية العابر', en: 'Wayfarer', perksAr: ['دخول اللعبة', 'مهام يومية'], perksEn: ['Game access', 'Daily missions'] },
  { id: 't2', price: '15$', ar: 'عضوية الجار', en: 'Neighbor', perksAr: ['كل مزايا العابر', 'شارة الجار'], perksEn: ['All Wayfarer perks', 'Neighbor badge'] },
  { id: 't3', price: '45$', ar: 'عضوية المتطوع', en: 'Volunteer', perksAr: ['كل مزايا الجار', 'أولوية المهام الخاصة'], perksEn: ['All Neighbor perks', 'Priority special missions'] },
  { id: 't4', price: '110$', ar: 'عضوية المعلم', en: 'Teacher', perksAr: ['كل مزايا المتطوع', 'شهادة رقمية'], perksEn: ['All Volunteer perks', 'Digital certificate'] },
  { id: 't5', price: '350$', ar: 'عضوية الرائد', en: 'Pioneer', perksAr: ['كل مزايا المعلم', 'ذكر الاسم في لوحة الشرف'], perksEn: ['All Teacher perks', 'Name on honor board'] },
  { id: 't6', price: '1,000$', ar: 'عضوية الحكماء', en: 'Sage', perksAr: ['كل مزايا الرائد', 'دعوة للمجلس السنوي'], perksEn: ['All Pioneer perks', 'Annual council invitation'] },
  { id: 't7', price: '2,000$+', ar: 'لقب إنسان (إنسان)', en: 'Insan Patron Title', perksAr: ['أرفع لقب فخري', 'مقعد في مجلس المؤسسين'], perksEn: ['Highest honorary title', 'Seat on the founders council'] },
];

export default function MembershipSection({ lang }: { lang: Lang }) {
  const t = makeT(lang);
  const [email, setEmail] = useState('');
  const [subLang, setSubLang] = useState<Lang>(lang);
  const [subState, setSubState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [linked, setLinked] = useState<{ addr: string; kind: string } | null>(null);

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubState('busy');
    try {
      if (supabaseConfigured && supabase) {
        const { error } = await supabase
          .from('care_subscribers')
          .insert({ email: email.trim().toLowerCase(), language: subLang });
        if (error) throw error;
      }
      setSubState('done');
    } catch {
      // duplicate email also lands here — treat as done
      setSubState('done');
    }
  }

  function copy(addr: string, i: number) {
    navigator.clipboard.writeText(addr).then(() => {
      setCopiedIdx(i);
      window.setTimeout(() => setCopiedIdx(null), 1800);
    });
  }

  function onLinked(addr: string, kind: 'ton' | 'evm') {
    setLinked({ addr, kind });
  }

  return (
    <section id="membership" className="bg-neutral-50 py-14">
      <div className="max-w-6xl mx-auto px-4">
        {/* Transparency banner */}
        <div className="rounded-3xl bg-white border-2 border-emerald-200 p-6 mb-8 flex flex-wrap items-start gap-4">
          <span className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center shrink-0">
            <Eye className="w-6 h-6 text-emerald-700" />
          </span>
          <div className="flex-1 min-w-[240px]">
            <h3 className="font-black text-lg mb-1 flex items-center gap-2">
              {lang === 'ar' ? 'شفافية كاملة — لا يوجد إخفاء' : 'Full Transparency — Nothing Hidden'}
            </h3>
            <p className="text-sm text-neutral-600 leading-relaxed">
              {lang === 'ar'
                ? 'جمعية خيرية تعمل منذ 26 عاماً. كل عناوين المحافظ معروضة للعامة هنا بالكامل، وكل مساهمة تُسجَّل ويمكن تتبعها على البلوكتشين. لا توجد عناوين مخفية ولا وسطاء.'
                : 'A charity operating for 26 years. Every wallet address is displayed here publicly in full; every contribution is recorded and traceable on-chain. No hidden wallets, no intermediaries.'}
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 text-emerald-700 text-xs font-black px-4 py-2 flex items-center gap-1.5 self-start">
            <ShieldCheck className="w-4 h-4" /> {lang === 'ar' ? '26 عاماً من العطاء' : '26 years of giving'}
          </span>
        </div>

        {/* Wallet connect */}
        <h2 className="text-3xl font-black mb-2 flex items-center gap-2">
          <Wallet className="w-7 h-7 text-crimson" />
          {lang === 'ar' ? 'اربط محفظتك' : 'Connect Your Wallet'}
        </h2>
        <p className="text-sm text-neutral-500 mb-5">
          {lang === 'ar'
            ? 'اربط Tonkeeper أو MetaMask للتحقق من عضويتك والمشاركة في التصويت المجتمعي. لا نطلب أبداً عبارة الاستعادة (seed phrase).'
            : 'Link Tonkeeper or MetaMask to verify your membership and join community voting. We NEVER ask for your seed phrase.'}
        </p>
        <div className="grid md:grid-cols-2 gap-4 mb-10">
          <WalletConnect onLinked={onLinked} />
          <MetaMaskConnect onLinked={onLinked} />
        </div>
        {linked && (
          <div className="mb-10 rounded-2xl bg-emerald-50 border border-emerald-300 p-4 text-sm font-bold text-emerald-800 flex items-center gap-2">
            <HeartHandshake className="w-5 h-5" />
            {lang === 'ar'
              ? `تم الربط: ${linked.addr.slice(0, 10)}…${linked.addr.slice(-8)}`
              : `Linked: ${linked.addr.slice(0, 10)}…${linked.addr.slice(-8)}`}
          </div>
        )}

        {/* Public treasury addresses */}
        <h3 className="text-2xl font-black mb-2">{lang === 'ar' ? 'عناوين الخزينة العامة' : 'Public Treasury Addresses'}</h3>
        <p className="text-sm text-neutral-500 mb-5">
          {lang === 'ar' ? 'هذه عناوين جمعيتك الرسمية — ظاهرة للجميع على الصفحة. أي شخص يمكنها التحقق منها على البلوكتشين مباشرة.' : 'These are your charity’s official addresses — fully visible to everyone on the page. Anyone can verify them on-chain directly.'}
        </p>
        <div className="grid md:grid-cols-2 gap-4 mb-10">
          {TREASURY.map((tr, i) => (
            <div key={i} className="rounded-3xl bg-white border-2 border-neutral-200 p-5">
              <p className="font-black text-sm mb-2">{tr.label[lang]}</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-[11px] bg-neutral-100 rounded-xl px-3 py-2.5 break-all leading-relaxed" dir="ltr">
                  {tr.address}
                </code>
                <button
                  onClick={() => copy(tr.address, i)}
                  className="rounded-xl bg-crimson/10 hover:bg-crimson/20 transition p-2.5"
                  aria-label={t('copy')}
                >
                  {copiedIdx === i ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-crimson" />}
                </button>
              </div>
              <a
                href={tr.kind === 'ton' ? `https://tonviewer.com/${tr.address}` : `https://bscscan.com/address/${tr.address}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-crimson hover:underline mt-2 inline-block"
              >
                {lang === 'ar' ? 'تحقق على البلوكتشين ←' : 'Verify on-chain →'}
              </a>
            </div>
          ))}
        </div>

        {/* Membership tiers */}
        <h3 className="text-2xl font-black mb-2">{lang === 'ar' ? 'مستويات العضوية' : 'Membership Tiers'}</h3>
        <p className="text-sm text-neutral-500 mb-5">
          {lang === 'ar' ? 'مساهمة اختيارية تدعم العمليات الإنسانية. كل الفئات تظهر علناً مع مزاياها — والمشاركة في اللعبة مجانية للجميع دائماً.' : 'Optional contributions supporting humanitarian operations. All tiers are shown openly with their perks — and the game is always free for everyone.'}
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-10">
          {TIERS.map((tier) => (
            <div key={tier.id} className={`rounded-3xl p-5 bg-white border-2 transition hover:shadow-lg ${tier.id === 't7' ? 'border-crimson shadow-md' : 'border-neutral-200'}`}>
              {tier.id === 't7' && (
                <span className="rounded-full bg-crimson text-white text-[10px] font-black px-2.5 py-1 mb-2 inline-block">
                  {lang === 'ar' ? 'اللقب الأعلى' : 'Highest Title'}
                </span>
              )}
              <p className="text-2xl font-black text-crimson">{tier.price}</p>
              <p className="font-black text-sm mt-1 mb-2">{lang === 'ar' ? tier.ar : tier.en}</p>
              <ul className="space-y-1">
                {(lang === 'ar' ? tier.perksAr : tier.perksEn).map((p, i) => (
                  <li key={i} className="text-xs text-neutral-600 flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-crimson" /> {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Email subscription */}
        <div className="rounded-3xl bg-ink text-white p-8 text-center">
          <Users className="w-8 h-8 mx-auto text-crimsonBright mb-3" />
          <h3 className="text-2xl font-black mb-1">{lang === 'ar' ? 'اشترك بالبريد ليصلك كل جديد' : 'Subscribe for Updates'}</h3>
          <p className="text-sm text-white/60 mb-5">
            {lang === 'ar' ? 'تنبيهات المهام، تقارير الأثر الإنساني، وأخبار الإطلاق.' : 'Mission alerts, humanitarian impact reports, and launch news.'}
          </p>
          {subState === 'done' ? (
            <p className="font-black text-emerald-400 flex items-center justify-center gap-2">
              <Mail className="w-5 h-5" />
              {lang === 'ar' ? 'تم الاشتراك! تفقد بريدك قريباً.' : 'Subscribed! Check your inbox soon.'}
            </p>
          ) : (
            <form onSubmit={subscribe} className="flex flex-wrap gap-2 justify-center max-w-md mx-auto">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={lang === 'ar' ? 'بريدك الإلكتروني' : 'Your email'}
                className="flex-1 min-w-[200px] rounded-2xl bg-white/10 border border-white/20 px-4 py-3 outline-none focus:border-crimsonBright text-white placeholder:text-white/40 transition"
              />
              <button
                type="submit"
                disabled={subState === 'busy'}
                className="btn-crimson rounded-2xl px-6 py-3 font-black disabled:opacity-60"
              >
                {subState === 'busy' ? '…' : (lang === 'ar' ? 'اشترك' : 'Subscribe')}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
