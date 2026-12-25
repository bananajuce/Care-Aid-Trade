import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Heart, Globe, Gamepad2, Users, Flame, Zap, Coins, User, LogOut,
  Copy, Check, Send, ShieldCheck, Sparkles, Lock, Star,
} from 'lucide-react';
import CityCanvas from '@/components/CityCanvas';
import MembershipSection from '@/components/MembershipSection';
import MissionModal from '@/components/MissionModal';
import CountrySelect from '@/components/CountrySelect';
import PortalPage, { type PageView } from '@/components/PortalPages';
import { BUILDINGS, PROFESSIONS, RANKS, rankForLevel } from '@/game/ranks';
import { CARE_CHAPTERS, chapterForLevel, type Choice, type LocationId } from '@/game/scenarios';
import {
  supabaseConfigured, getPlayerToken, fetchPlayer, registerPlayer, updatePlayerProfile,
  recordCheckin, completeLevel, fetchMyProgress, type CarePlayer, type ProgressRow,
} from '@/lib/supabase';
import { makeT, COUNTRIES, type Lang } from '@/lib/i18n';

const TELEGRAM_BOT_URL = 'https://t.me/CareAidTradeBot';

export default function App() {
  const [lang, setLang] = useState<Lang>('ar');
  const t = makeT(lang);
  const [player, setPlayer] = useState<CarePlayer | null>(null);
  const [progress, setProgress] = useState<ProgressRow[]>([]);
  const [showRegister, setShowRegister] = useState(false);
  const [mission, setMission] = useState<{ level: number; location: LocationId } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [checkedToday, setCheckedToday] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activePage, setActivePage] = useState<PageView>('home');
  const bootRef = useRef(false);

  useEffect(() => {
    const dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
  }, [lang]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Detect Telegram Mini App start parameter (referral)
  const refFromUrl = useMemo(() => {
    const p = new URLSearchParams(window.location.search);
    return p.get('ref');
  }, []);

  useEffect(() => {
    if (bootRef.current) return;
    bootRef.current = true;
    (async () => {
      if (!supabaseConfigured) {
        // Backend keys not injected in this environment: run the game in
        // local-only mode instead of crashing the preview.
        setShowRegister(true);
        return;
      }
      try {
        const token = getPlayerToken();
        const p = await fetchPlayer(token);
        if (p) {
          setPlayer(p);
          setLang(p.language === 'en' ? 'en' : 'ar');
          setCheckedToday(p.last_checkin === new Date().toISOString().slice(0, 10));
          const prog = await fetchMyProgress(token);
          setProgress(prog);
        } else {
          const savedLang = localStorage.getItem('care_lang');
          if (savedLang === 'en') setLang('en');
          setShowRegister(true);
        }
      } catch {
        setShowRegister(true);
      }
    })();
  }, []);

  async function handleRegister(form: { name: string; email: string; country: string; role: string }) {
    if (!supabaseConfigured) {
      // Local-only demo mode: keep the player in memory so the UI still works.
      setShowRegister(false);
      setPlayer({
        token: getPlayerToken(),
        display_name: form.name,
        email: form.email,
        role: form.role,
        language: lang,
        country: form.country,
        telegram_id: null,
        telegram_username: null,
        xp: 0,
        level: 1,
        streak: 0,
        last_checkin: null,
        referrer_token: null,
      });
      showToast(lang === 'ar' ? 'أهلاً بك في المدينة! (وضع محلي)' : 'Welcome to the city! (local mode)');
      return;
    }
    const token = getPlayerToken();
    const p = await registerPlayer({
      token,
      display_name: form.name,
      email: form.email,
      role: form.role,
      language: lang,
      country: form.country,
      referrer_token: refFromUrl,
    });
    setPlayer(p);
    setShowRegister(false);
    showToast(lang === 'ar' ? 'أهلاً بك في المدينة!' : 'Welcome to the city!');
  }

  async function handleCheckin() {
    if (!player || checkedToday) return;
    if (!supabaseConfigured) {
      setCheckedToday(true);
      showToast(lang === 'ar' ? '+30 خبرة (وضع محلي)' : '+30 XP (local mode)');
      return;
    }
    try {
      const res = await recordCheckin(player.token);
      if (res) {
        setCheckedToday(true);
        const updated = await fetchPlayer(player.token);
        if (updated) setPlayer(updated);
        showToast(lang === 'ar' ? `+${res.xp} خبرة · سلسلة ${res.streak} أيام` : `+${res.xp} XP · ${res.streak}-day streak`);
      } else {
        setCheckedToday(true);
      }
    } catch {
      showToast(t('errorGeneric'));
    }
  }

  async function handleMissionComplete(choice: Choice, _retry: boolean) {
    if (!mission || !player) return;
    setMission(null);
    if (!supabaseConfigured) {
      showToast(choice.xp > 0 ? `+${choice.xp} XP (local mode)` : t('retry'));
      return;
    }
    try {
      const res = await completeLevel(
        player.token, mission.level, mission.location, choice.id, !!choice.roleSwap, Math.max(0, choice.xp),
      );
      if (res.ok) {
        const [updated, prog] = await Promise.all([fetchPlayer(player.token), fetchMyProgress(player.token)]);
        if (updated) setPlayer(updated);
        setProgress(prog);
        showToast(choice.xp > 0 ? `+${choice.xp} XP` : t('retry'));
      } else if (res.reason === 'already_completed') {
        showToast(lang === 'ar' ? 'أكملت هذا المستوى في هذا المبنى بالفعل — جرّب مبنى آخر!' : 'Already completed at this building — try another!');
      }
    } catch {
      showToast(t('errorGeneric'));
    }
  }

  const completedLocationsByLevel = useMemo(() => {
    const m = new Map<number, Set<string>>();
    for (const row of progress) {
      const set = m.get(row.level_number) ?? new Set<string>();
      set.add(row.location);
      m.set(row.level_number, set);
    }
    return m;
  }, [progress]);

  const currentLevel = player?.level ?? 1;
  const rank = rankForLevel(currentLevel);
  const chapter = chapterForLevel(currentLevel);
  const invitedCount = progress.length > 0 ? progress.length : 0;

  const referralLink = useMemo(() => {
    if (!player) return '';
    return `${window.location.origin}?ref=${encodeURIComponent(player.token)}`;
  }, [player]);

  function copyReferral() {
    navigator.clipboard.writeText(referralLink).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  }

  async function handleLogout() {
    localStorage.removeItem('care_player_token');
    window.location.reload();
  }

  const xpInRank = currentLevel >= 114 ? 1 : player ? player.xp : 0;
  const pctToNext = currentLevel >= 114
    ? 100
    : Math.min(100, Math.round(((xpInRank % 100) / 100) * 100));

  if (activePage !== 'home') {
    return <PortalPage page={activePage} lang={lang} onNavigate={setActivePage} />;
  }

  return (
    <div className="min-h-screen bg-white text-ink" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header */}
      <header className="sticky top-0 z-40 glass border-b border-black/5">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-2xl bg-ink flex items-center justify-center">
              <Heart className="w-5 h-5 text-crimson fill-crimson" />
            </span>
            <div className="leading-tight">
              <p className="font-black text-lg">{t('appName').split('—')[0].trim()}</p>
              <p className="text-[10px] text-neutral-500 -mt-0.5">{lang === 'ar' ? 'عالم الرحمة' : 'The World of Mercy'}</p>
            </div>
          </div>
          <nav className="hidden lg:flex items-center gap-1 text-xs font-bold">
            <button onClick={() => setActivePage('welcome')} className="rounded-full px-3 py-2 hover:bg-black/5 hover:text-crimson transition">{lang === 'ar' ? 'الترحيب' : 'Welcome'}</button>
            <button onClick={() => setActivePage('members')} className="rounded-full px-3 py-2 hover:bg-black/5 hover:text-crimson transition">{lang === 'ar' ? 'الأعضاء' : 'Members'}</button>
            <button onClick={() => setActivePage('journey')} className="rounded-full px-3 py-2 hover:bg-black/5 hover:text-crimson transition">{lang === 'ar' ? 'المسيرة' : 'Journey'}</button>
            <button onClick={() => setActivePage('finance')} className="rounded-full px-3 py-2 hover:bg-black/5 hover:text-crimson transition">{lang === 'ar' ? 'المالية' : 'Finance'}</button>
            <button onClick={() => setActivePage('bot')} className="rounded-full px-3 py-2 hover:bg-black/5 hover:text-crimson transition">{lang === 'ar' ? 'البوت' : 'Bot'}</button>
            <button onClick={() => setActivePage('documentary')} className="rounded-full px-3 py-2 hover:bg-black/5 hover:text-crimson transition">{lang === 'ar' ? 'الوثائقي' : 'Documentary'}</button>
            <button onClick={() => setActivePage('trading')} className="rounded-full bg-ink text-white px-3 py-2 hover:bg-crimson transition">{lang === 'ar' ? 'التداول' : 'Trading'}</button>
          </nav>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))}
              className="flex items-center gap-1.5 rounded-full border border-black/10 px-3 py-1.5 text-sm font-bold hover:border-crimson hover:text-crimson transition"
            >
              <Globe className="w-4 h-4" /> {lang === 'ar' ? 'EN' : 'ع'}
            </button>
            {player && (
              <div className="flex items-center gap-2 rounded-full bg-ink text-white ps-1 pe-3 py-1">
                <span className="w-7 h-7 rounded-full bg-crimson flex items-center justify-center text-xs font-black">
                  {player.display_name?.[0] ?? '?'}
                </span>
                <span className="text-xs font-bold">{t('level')} {player.level}</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 pt-14 pb-10 grid md:grid-cols-2 gap-10 items-center">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full bg-crimson/10 text-crimson font-bold text-xs px-3 py-1.5 mb-4">
              <ShieldCheck className="w-3.5 h-3.5" /> {t('membersTarget')}
            </span>
            <h1 className="text-4xl md:text-5xl font-black leading-[1.15] mb-4">
              {t('heroTitle')}
              <span className="text-crimson">.</span>
            </h1>
            <p className="text-neutral-600 leading-relaxed mb-6 max-w-lg">{t('heroBody')}</p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => (player ? document.getElementById('game')?.scrollIntoView({ behavior: 'smooth' }) : setShowRegister(true))}
                className="btn-crimson rounded-2xl px-6 py-3.5 font-black flex items-center gap-2"
              >
                <Gamepad2 className="w-5 h-5" /> {player ? t('enterCity') : t('startPlaying')}
              </button>
              <a
                href={TELEGRAM_BOT_URL}
                target="_blank"
                rel="noreferrer"
                className="rounded-2xl px-6 py-3.5 font-black bg-ink text-white flex items-center gap-2 hover:bg-neutral-800 transition"
              >
                <Send className="w-5 h-5" /> {t('openBot')}
              </a>
            </div>
          </div>
          <div className="relative animate-floaty">
            <div className="rounded-[2rem] overflow-hidden shadow-2xl border-8 border-white/70 bg-ink">
              <img src="/game1.png" alt={lang === 'ar' ? 'مدينة CARE الفاضلة' : 'CARE ideal city'} className="w-full h-[390px] object-cover" />
              <div className="px-5 py-4 bg-ink text-white flex items-center justify-between gap-3">
                <span className="text-xs font-black">{lang === 'ar' ? 'PLAY · BUILD · HELP · EARN' : 'PLAY · BUILD · HELP · EARN'}</span>
                <button onClick={() => setActivePage('welcome')} className="text-xs text-crimsonBright font-black hover:underline">{lang === 'ar' ? 'اكتشف القصة' : 'Discover the story'} →</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Game */}
      <section id="game" className="max-w-6xl mx-auto px-4 py-10">
        {player ? (
          <>
            {/* Player dashboard */}
            <div className="glass-dark rounded-3xl p-6 text-white mb-8">
              <div className="flex flex-wrap items-center gap-6 justify-between">
                <div className="flex items-center gap-4">
                  <span className="w-14 h-14 rounded-3xl bg-crimson flex items-center justify-center text-xl font-black">
                    {player.display_name?.[0] ?? '?'}
                  </span>
                  <div>
                    <p className="font-black text-lg">{player.display_name}</p>
                    <p className="text-sm text-white/60">{lang === 'ar' ? rank.ar : rank.en} · {t('verifiedMember')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-5">
                  <div className="text-center">
                    <p className="text-2xl font-black text-crimsonBright">{player.level}</p>
                    <p className="text-[11px] text-white/50">{t('yourLevel')}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-black">{player.xp}</p>
                    <p className="text-[11px] text-white/50">{t('xp')}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-black flex items-center gap-1"><Flame className="w-5 h-5 text-orange-400" />{player.streak}</p>
                    <p className="text-[11px] text-white/50">{t('streak')}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition"
                    aria-label={t('logout')}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="mt-5">
                <div className="flex justify-between text-[11px] text-white/50 mb-1.5">
                  <span>{t('chapter')} {chapter.id} · {lang === 'ar' ? chapter.ar : chapter.en}</span>
                  <span>{t('nextLevel')} {currentLevel < 114 ? `${pctToNext}%` : '—'}</span>
                </div>
                <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-crimson to-crimsonBright transition-all duration-700" style={{ width: `${currentLevel >= 114 ? 100 : pctToNext}%` }} />
                </div>
              </div>
              {/* Daily check-in */}
              <button
                onClick={handleCheckin}
                disabled={checkedToday}
                className={`mt-5 w-full rounded-2xl py-3.5 font-black flex items-center justify-center gap-2 transition ${
                  checkedToday ? 'bg-white/10 text-white/50 cursor-default' : 'btn-crimson animate-pulse-ring'
                }`}
              >
                <Zap className="w-5 h-5" />
                {checkedToday ? t('checkedToday') : `${t('dailyCheckin')} · +30 XP`}
              </button>
              {/* Referral */}
              <div className="mt-4 flex items-center gap-2 rounded-2xl bg-white/5 p-3">
                <Users className="w-4 h-4 text-crimsonBright shrink-0" />
                <input readOnly value={referralLink} className="bg-transparent text-xs flex-1 outline-none text-white/70" />
                <button onClick={copyReferral} className="rounded-xl bg-white/10 hover:bg-white/20 transition px-3 py-1.5 text-xs font-bold flex items-center gap-1">
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? t('copied') : t('copy')}
                </button>
              </div>
            </div>

            {/* City map */}
            <h2 className="text-2xl font-black mb-1">{t('chooseBuilding')}</h2>
            <p className="text-sm text-neutral-500 mb-5">{t('progressInCity')} — {progress.length} {t('completed')}</p>
            <CityCanvas
              unlocked={(unlockLevel) => currentLevel >= unlockLevel}
              onBuildingClick={(id) => setMission({ level: currentLevel, location: id as LocationId })}
            />
            {/* Building legend */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-6">
              {BUILDINGS.map((b) => {
                const locked = currentLevel < b.unlockLevel;
                const doneHere = completedLocationsByLevel.get(currentLevel)?.has(b.id);
                return (
                  <button
                    key={b.id}
                    disabled={locked}
                    onClick={() => setMission({ level: currentLevel, location: b.id as LocationId })}
                    className={`rounded-2xl p-4 text-start border-2 transition ${
                      locked ? 'opacity-50 border-neutral-200 cursor-not-allowed' : 'border-neutral-200 hover:border-crimson hover:shadow-lg'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-black text-sm" style={{ color: locked ? undefined : b.color }}>
                        {lang === 'ar' ? b.ar : b.en}
                      </span>
                      {locked ? <Lock className="w-4 h-4" /> : doneHere ? <Check className="w-4 h-4 text-emerald-600" /> : null}
                    </div>
                    <p className="text-xs text-neutral-500 leading-relaxed">{lang === 'ar' ? b.descAr : b.descEn}</p>
                    {locked && <p className="text-[11px] font-bold text-crimson mt-1">{t('lockedUntil')} {b.unlockLevel}</p>}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <div className="text-center py-16">
            <Gamepad2 className="w-12 h-12 mx-auto text-crimson mb-4 animate-floaty" />
            <p className="font-black text-xl mb-2">{t('theGame')}</p>
            <p className="text-neutral-500 mb-6 max-w-md mx-auto text-sm leading-relaxed">{t('botNote')}</p>
            <button onClick={() => setShowRegister(true)} className="btn-crimson rounded-2xl px-8 py-3.5 font-black">
              {t('register')}
            </button>
          </div>
        )}
      </section>

      {/* Ranks */}
      <section className="max-w-6xl mx-auto px-4 pb-8">
        <div className="rounded-3xl overflow-hidden border border-black/5 shadow-xl bg-ink relative">
          <img src="/Gemini_Generated_Image_7np6xp7np6xp7np6.jpeg" alt={lang === 'ar' ? 'خريطة المدينة' : 'City map'} className="w-full h-64 md:h-80 object-cover opacity-80" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
          <div className="absolute bottom-5 start-5 end-5 flex flex-wrap items-end justify-between gap-3 text-white">
            <div><p className="text-xs text-crimsonBright font-black tracking-widest">{lang === 'ar' ? 'المدينة الفاضلة' : 'THE IDEAL CITY'}</p><h2 className="text-2xl md:text-3xl font-black mt-1">{lang === 'ar' ? 'كل مبنى يفتح قصة جديدة' : 'Every building opens a new story'}</h2></div>
            <button onClick={() => document.getElementById('game')?.scrollIntoView({ behavior: 'smooth' })} className="btn-crimson rounded-xl px-4 py-2.5 text-xs font-black">{lang === 'ar' ? 'ادخل اللعبة' : 'Enter game'}</button>
          </div>
        </div>
      </section>

      <section id="ranks" className="bg-neutral-50 py-14">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-black mb-2">{t('ranks')}</h2>
          <p className="text-neutral-500 mb-8 text-sm">114 {t('levelsCount')} · 6 {lang === 'ar' ? 'رتب' : 'ranks'}</p>
          <div className="space-y-3">
            {RANKS.map((r) => (
              <div key={r.id} className="rounded-3xl bg-white p-5 flex items-center gap-4 border border-black/5 hover:shadow-lg transition">
                <span className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style={{ background: `${r.color}1a` }}>
                  <Star className="w-6 h-6" style={{ color: r.color }} />
                </span>
                <div className="flex-1">
                  <p className="font-black">{lang === 'ar' ? r.ar : r.en}</p>
                  <p className="text-xs text-neutral-500">
                    {t('level')} {r.minLevel}{r.maxLevel !== r.minLevel ? `–${r.maxLevel}` : ''} · {r.minXp.toLocaleString()}–{r.maxXp > 99999 ? '+' : r.maxXp.toLocaleString()} {t('xp')}
                  </p>
                </div>
                {rank.id === r.id && player && (
                  <span className="rounded-full bg-crimson text-white text-xs font-black px-3 py-1">{t('yourLevel')}</span>
                )}
                {r.id === 6 && (
                  <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-700 text-[11px] font-bold px-3 py-1">
                    <Sparkles className="w-3 h-3" /> {lang === 'ar' ? 'بالأخلاق فقط، لا بالمال' : 'Ethics only, never purchasable'}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Professions */}
      <section id="professions" className="max-w-6xl mx-auto px-4 py-14">
        <h2 className="text-3xl font-black mb-2">{t('professions')}</h2>
        <p className="text-neutral-500 mb-8 text-sm">
          {lang === 'ar' ? 'عِش كل مهنة من الداخل عبر قاعدة المقعد الآخر.' : 'Live each profession from inside via the Other Seat rule.'}
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PROFESSIONS.map((p) => (
            <div key={p.id} className="rounded-3xl border border-black/5 p-5 hover:shadow-lg hover:border-crimson/30 transition bg-white">
              <div className="w-10 h-10 rounded-2xl bg-crimson/10 flex items-center justify-center mb-3">
                <User className="w-5 h-5 text-crimson" />
              </div>
              <p className="font-black mb-1">{lang === 'ar' ? p.ar : p.en}</p>
              <p className="text-xs text-neutral-500 leading-relaxed">{lang === 'ar' ? p.dutyAr : p.dutyEn}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Chapters strip */}
      <section className="bg-ink text-white py-14">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-black mb-2">
            {lang === 'ar' ? '10 فصول · 114 مستوى' : '10 Chapters · 114 Levels'}
          </h2>
          <p className="text-white/50 mb-8 text-sm">
            {lang === 'ar' ? 'كل مستوى يتغير بحسب المبنى الذي تدخله — المستوى الواحد له مهام مختلفة في كل موقع.' : 'Every level changes by the building you enter — one level, different missions per location.'}
          </p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {CARE_CHAPTERS.map((c) => (
              <div key={c.id} className={`rounded-2xl p-4 border transition ${chapter.id === c.id && player ? 'border-crimson bg-crimson/20' : 'border-white/10 bg-white/5'}`}>
                <p className="text-xs font-black text-crimsonBright mb-1">{t('chapter')} {c.id}</p>
                <p className="text-sm font-bold leading-snug">{lang === 'ar' ? c.ar : c.en}</p>
                <p className="text-[11px] text-white/40 mt-1">{t('level')} {c.range[0]}–{c.range[1]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Membership, wallet connect, transparent treasury, email subscribe */}
      <MembershipSection lang={lang} />

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-4 py-10 text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Coins className="w-4 h-4 text-crimson" />
          <span className="font-black">CARE</span>
        </div>
        <p className="text-xs text-neutral-500 max-w-2xl mx-auto leading-relaxed">{t('footerNote')}</p>
        <a href={TELEGRAM_BOT_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 mt-4 text-sm font-bold text-crimson hover:underline">
          <Send className="w-4 h-4" /> @CareAidTradeBot
        </a>
      </footer>

      {/* Modals */}
      {showRegister && !player && (
        <RegisterModal lang={lang} onClose={() => setShowRegister(false)} onSubmit={handleRegister} />
      )}
      {mission && player && (
        <MissionModal
          level={mission.level}
          location={mission.location}
          lang={lang}
          onClose={() => setMission(null)}
          onComplete={handleMissionComplete}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] bg-ink text-white rounded-2xl px-5 py-3 shadow-2xl font-bold text-sm animate-rise">
          {toast}
        </div>
      )}
    </div>
  );
}

function RegisterModal({ lang, onClose, onSubmit }: {
  lang: Lang;
  onClose: () => void;
  onSubmit: (form: { name: string; email: string; country: string; role: string }) => Promise<void>;
}) {
  const t = makeT(lang);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('EG');
  const [role, setRole] = useState('wayfarer');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError(lang === 'ar' ? 'أكمل الاسم والبريد' : 'Complete name and email');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSubmit({ name: name.trim(), email: email.trim(), country, role });
    } catch {
      setError(t('errorGeneric'));
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <form onSubmit={submit} className="bg-white rounded-3xl max-w-md w-full p-7 shadow-2xl animate-rise">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-xl font-black">{t('register')}</h3>
          <button type="button" onClick={onClose} className="text-neutral-400 hover:text-ink text-2xl leading-none">×</button>
        </div>
        <label className="block text-sm font-bold mb-1.5">{t('fullName')}</label>
        <input
          value={name} onChange={(e) => setName(e.target.value)}
          className="w-full rounded-2xl border-2 border-neutral-200 focus:border-crimson outline-none px-4 py-3 mb-4 transition"
          placeholder={lang === 'ar' ? 'مثال: أحمد بجد' : 'e.g. Ahmed Begad'}
        />
        <label className="block text-sm font-bold mb-1.5">{t('email')}</label>
        <input
          type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-2xl border-2 border-neutral-200 focus:border-crimson outline-none px-4 py-3 mb-4 transition"
          placeholder="you@example.com"
        />
        <label className="block text-sm font-bold mb-1.5">{t('country')}</label>
        <div className="mb-4">
          <CountrySelect value={country} onChange={setCountry} lang={lang} />
        </div>
        <label className="block text-sm font-bold mb-1.5">{t('role')}</label>
        <div className="grid grid-cols-2 gap-2 mb-2">
          {[
            { id: 'wayfarer', label: t('roleWayfarer') },
            { id: 'trader', label: t('roleTrader') },
            { id: 'investor', label: t('roleInvestor') },
            { id: 'founder', label: t('roleFounder') },
          ].map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRole(r.id)}
              className={`rounded-2xl border-2 py-2.5 text-sm font-bold transition ${
                role === r.id ? 'border-crimson bg-crimson/10 text-crimson' : 'border-neutral-200 hover:border-neutral-300'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
        {error && <p className="text-red-600 text-sm font-bold mb-3">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="btn-crimson w-full rounded-2xl py-3.5 font-black mt-2 disabled:opacity-60"
        >
          {busy ? t('loading') : t('submit')}
        </button>
        <p className="text-[11px] text-neutral-400 text-center mt-3 leading-relaxed">
          {lang === 'ar'
            ? 'بالانضمام أنت توافق على أن هذه منصة تعليمية. لا تجمع هنا أي أموال أو أصول رقمية.'
            : 'By joining you agree this is an educational platform. No funds or digital assets are collected here.'}
        </p>
      </form>
    </div>
  );
}
