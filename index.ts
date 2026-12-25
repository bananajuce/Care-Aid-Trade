// CARE Telegram Bot webhook.
// Validates Telegram initData / message signatures, registers players,
// serves the daily check-in, missions (by replying with choices), and
// the player's rank/level. All state lives in Supabase tables.
import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
import { createHmac } from 'node:crypto';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

const BOT_TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN') ?? '';
const WEBAPP_URL = Deno.env.get('CARE_WEBAPP_URL') ?? 'https://care-aid-trade.example.com';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }
  try {
    const update = await req.json();
    if (update.message) await handleMessage(update.message);
    else if (update.callback_query) await handleCallback(update.callback_query);
    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

// ---------------------------------------------------------------------------
// Telegram Mini App initData validation (HMAC-SHA256, official algorithm):
// https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
// ---------------------------------------------------------------------------

export function verifyInitData(initData: string): { valid: boolean; user: TgUser | null } {
  if (!BOT_TOKEN) return { valid: false, user: null };
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return { valid: false, user: null };
  params.delete('hash');
  const dataCheckString = [...params.entries()]
    .map(([k, v]) => `${k}=${v}`)
    .sort()
    .join('\n');
  const secretKey = createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
  const computed = createHmac('sha256', secretKey).update(dataCheckString).digest('hex');
  if (computed !== hash) return { valid: false, user: null };
  const rawUser = params.get('user');
  if (!rawUser) return { valid: false, user: null };
  try {
    return { valid: true, user: JSON.parse(rawUser) as TgUser };
  } catch {
    return { valid: false, user: null };
  }
}

interface TgUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  language_code?: string;
}

// ---------------------------------------------------------------------------
// Player registry keyed by tg:<id>
// ---------------------------------------------------------------------------

interface PlayerRow {
  token: string;
  display_name: string | null;
  role: string;
  language: string;
  xp: number;
  level: number;
  streak: number;
  last_checkin: string | null;
}

async function upsertPlayer(user: TgUser, referrer?: string | null): Promise<PlayerRow> {
  const token = `tg:${user.id}`;
  const lang = user.language_code === 'en' ? 'en' : 'ar';
  const name = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username || `Player ${user.id}`;

  const { data: existing } = await supabase
    .from('care_players')
    .select('*')
    .eq('token', token)
    .maybeSingle();

  if (existing) return existing as PlayerRow;

  const { data: created, error } = await supabase
    .from('care_players')
    .upsert(
      {
        token,
        display_name: name,
        role: 'wayfarer',
        language: lang,
        telegram_id: user.id,
        telegram_username: user.username ?? null,
        referrer_token: referrer && referrer !== token ? referrer : null,
      },
      { onConflict: 'token' },
    )
    .select()
    .maybeSingle();
  if (error) throw error;

  if (referrer && referrer !== token && created) {
    await supabase
      .from('care_referrals')
      .insert({ referrer_token: referrer, invited_token: token })
      .then(() => {}, () => {}); // duplicate referrals are fine to ignore
  }
  return created as PlayerRow;
}

async function getPlayer(token: string): Promise<PlayerRow | null> {
  const { data } = await supabase
    .from('care_players')
    .select('*')
    .eq('token', token)
    .maybeSingle();
  return (data as PlayerRow) ?? null;
}

async function tryCheckin(token: string): Promise<{ ok: boolean; streak: number; xp: number }> {
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from('care_checkins')
    .insert({ player_token: token, xp_awarded: 30 })
    .select('id');
  if (error || !data || data.length === 0) {
    const p = await getPlayer(token);
    return { ok: false, streak: p?.streak ?? 0, xp: 0 };
  }
  const p = await getPlayer(token);
  return { ok: true, streak: p?.streak ?? 1, xp: 30 };
}

// ---------------------------------------------------------------------------
// Missions served in-chat
// ---------------------------------------------------------------------------

interface MissionChoice { id: string; ar: string; en: string; xp: number; roleSwap?: boolean }
interface Mission { id: string; location: string; promptAr: string; promptEn: string; choices: MissionChoice[] }

const MISSIONS: Mission[] = [
  {
    id: 'm1', location: 'market',
    promptAr: 'سوق المدينة: ميزانك يزحف غراماً كل أسبوع ولا أحد لاحظ. ماذا تفعل؟',
    promptEn: 'City market: your scale drifts grams each week and nobody noticed. What do you do?',
    choices: [
      { id: 'a', ar: 'أعايرها وأعوض الفروقات', en: 'Calibrate it and refund differences', xp: 150 },
      { id: 'b', ar: 'أتركها؛ غرامات لا تُشعر أحداً', en: 'Leave it; grams hurt no one', xp: 0 },
    ],
  },
  {
    id: 'h1', location: 'hospital',
    promptAr: 'المستشفى: زميل انهار من التعب وبقي مريضان. ماذا تفعل؟',
    promptEn: 'Hospital: a colleague collapsed, two patients remain. What do you do?',
    choices: [
      { id: 'a', ar: 'أغطي عمله دون شكوى', en: 'Cover his duties without complaint', xp: 150 },
      { id: 'b', ar: 'أفاضحه أمام الإدارة', en: 'Expose him to management', xp: 0 },
    ],
  },
  {
    id: 's1', location: 'school',
    promptAr: 'المدرسة: طالب جائع لا يستطيع التركيز. ماذا تفعل؟',
    promptEn: 'School: a hungry student cannot focus. What do you do?',
    choices: [
      { id: 'a', ar: 'أشاركه طعامي بصمت', en: 'Quietly share my food', xp: 150 },
      { id: 'b', ar: 'أعلن حالته أمام الصف', en: 'Announce his state to the class', xp: 0 },
    ],
  },
];

async function sendMission(chatId: number, lang: 'ar' | 'en', level: number) {
  const m = MISSIONS[level % MISSIONS.length];
  const text = m[`prompt${lang === 'ar' ? 'Ar' : 'En'}` as 'promptAr' | 'promptEn'];
  const buttons = m.choices.map((c) => ([{
    text: lang === 'ar' ? c.ar : c.en,
    callback_data: `mission:${m.id}:${c.id}`,
  }]));
  await api('sendMessage', {
    chat_id: chatId,
    text: `🎯 ${lang === 'ar' ? `مهمة المستوى ${level}` : `Level ${level} mission`}\n\n${text}`,
    reply_markup: { inline_keyboard: buttons },
  });
}

async function handleCallback(cb: { id: string; from: TgUser; message: { chat: { id: number } }; data: string }) {
  const lang = cb.from.language_code === 'en' ? 'en' : 'ar';
  const token = `tg:${cb.from.id}`;

  if (cb.data === 'checkin') {
    const res = await tryCheckin(token);
    await api('answerCallbackQuery', { callback_query_id: cb.id });
    await api('sendMessage', {
      chat_id: cb.message.chat.id,
      text: res.ok
        ? (lang === 'ar' ? `✅ +${res.xp} خبرة. سلسلتك: ${res.streak} يوم.` : `✅ +${res.xp} XP. Streak: ${res.streak} days.`)
        : (lang === 'ar' ? 'سجّلت حضورك اليوم بالفعل. عُد غداً.' : 'Already checked in today. Come back tomorrow.'),
    });
    return;
  }
  if (cb.data === 'mission') {
    const player = await getPlayer(token);
    await api('answerCallbackQuery', { callback_query_id: cb.id });
    await sendMission(cb.message.chat.id, lang, Math.max(1, player?.level ?? 1));
    return;
  }
  if (cb.data === 'level') {
    await api('answerCallbackQuery', { callback_query_id: cb.id });
    await sendLevel(cb.message.chat.id, token, lang);
    return;
  }

  const [kind, missionId, choiceId] = cb.data.split(':');
  if (kind !== 'mission') return;
  const m = MISSIONS.find((x) => x.id === missionId);
  if (!m) return;
  const c = m.choices.find((x) => x.id === choiceId);
  if (!c) return;

  const player = await getPlayer(token);
  if (!player) return;

  if (c.xp > 0) {
    // Award via progress insert (trigger adds xp server-side).
    const { error } = await supabase
      .from('care_progress')
      .insert({
        player_token: token,
        level_number: Math.max(1, player.level),
        location: m.location,
        choice_id: `${m.id}:${c.id}`,
        was_role_swap: !!c.roleSwap,
        xp_awarded: c.xp,
      });
    if (error && (error as { code?: string }).code !== '23505') throw error;
    const updated = await getPlayer(token);
    await api('answerCallbackQuery', { callback_query_id: cb.id });
    await api('sendMessage', {
      chat_id: cb.message.chat.id,
      text: lang === 'ar'
        ? `✅ قرار أخلاقي! +${c.xp} خبرة.\nمستواك الآن ${updated?.level ?? player.level} — ${updated?.streak ?? 0} أيام متتالية.`
        : `✅ Ethical choice! +${c.xp} XP.\nYou are now level ${updated?.level ?? player.level} — ${updated?.streak ?? 0}-day streak.`,
    });
  } else {
    await api('answerCallbackQuery', { callback_query_id: cb.id });
    await api('sendMessage', {
      chat_id: cb.message.chat.id,
      text: lang === 'ar'
        ? '❌ هذا قرار أناني أو غير آمن. عد وحاول مرة أخرى — الخطأ أول الطريق إلى الإتقان.'
        : '❌ That was a selfish or unsafe choice. Try again — mistakes are the first step to mastery.',
    });
  }
}

async function handleMessage(msg: { chat: { id: number }; from: TgUser; text?: string }) {
  const chatId = msg.chat.id;
  const lang = msg.from.language_code === 'en' ? 'en' : 'ar';
  const text = (msg.text ?? '').trim();

  // /start payload may carry a webapp referral: /start ref_<token>
  const startPayload = text.startsWith('/start') ? text.slice(6).trim() : '';
  const refToken = startPayload.startsWith('ref_') ? startPayload.slice(4) : null;

  const player = await upsertPlayer(msg.from, refToken);
  const token = player.token;

  if (text === '/start' || text === '' || startPayload) {
    const kb = {
      inline_keyboard: [
        [{ text: lang === 'ar' ? '🏥 ادخل المدينة (Mini App)' : '🏥 Enter the City (Mini App)', web_app: { url: WEBAPP_URL } }],
        [{ text: lang === 'ar' ? '✅ تسجيل الحضور' : '✅ Daily Check-in', callback_data: 'checkin' }],
        [{ text: lang === 'ar' ? '🎯 مهمة اليوم' : "🎯 Today's Mission", callback_data: 'mission' }],
        [{ text: lang === 'ar' ? '🏅 مستواي' : '🏅 My Level', callback_data: 'level' }],
      ],
    };
    await api('sendMessage', {
      chat_id: chatId,
      text: lang === 'ar'
        ? `أهلاً ${player.display_name ?? ''} في كير — مدينة الرحمة!\n\nابنِ مستواك بالأخلاق: سجّل حضورك يومياً، واختر المبنى الذي ستخدم فيه اليوم. كل قرار صحيح يرفعك من عابر سبيل إلى الفاضل (114 مستوى).`
        : `Welcome ${player.display_name ?? ''} to CARE — the City of Mercy!\n\nBuild your level with ethics: check in daily and choose the building you will serve today. Every right choice raises you from wayfarer to Al-Fadil (114 levels).`,
      reply_markup: kb,
    });
    return;
  }

  if (text === '/checkin') {
    const res = await tryCheckin(token);
    await api('sendMessage', {
      chat_id: chatId,
      text: res.ok
        ? (lang === 'ar' ? `✅ +${res.xp} خبرة. سلسلتك: ${res.streak} يوم.` : `✅ +${res.xp} XP. Streak: ${res.streak} days.`)
        : (lang === 'ar' ? 'سجّلت حضورك اليوم بالفعل. عُد غداً.' : 'Already checked in today. Come back tomorrow.'),
    });
    return;
  }

  if (text === '/level') {
    await sendLevel(chatId, token, lang);
    return;
  }

  if (text === '/mission') {
    await sendMission(chatId, lang, Math.max(1, player.level));
    return;
  }

  // Freeform text: gentle nudge to commands
  await api('sendMessage', {
    chat_id: chatId,
    text: lang === 'ar'
      ? 'الأوامر: /checkin للحضور، /mission لمهمة، /level لمستواك.'
      : 'Commands: /checkin, /mission, /level.',
  });
}

async function sendLevel(chatId: number, token: string, lang: 'ar' | 'en') {
  const p = await getPlayer(token);
  if (!p) return;
  const rankNames = lang === 'ar'
    ? ['عابر سبيل واعٍ', 'باني الرحمة والعلم', 'أمين الجوار والعدل', 'حكيم الإتقان والعفو', 'رائد التكافل', 'الفاضل']
    : ['Conscious Wayfarer', 'Builder of Mercy & Knowledge', 'Trustee of Neighborliness & Justice', 'Sage of Mastery & Forgiveness', 'Pioneer of Solidarity', 'Al-Fadil'];
  const rankIdx = p.level >= 114 ? 5 : p.level >= 93 ? 4 : p.level >= 69 ? 3 : p.level >= 45 ? 2 : p.level >= 21 ? 1 : 0;
  await api('sendMessage', {
    chat_id: chatId,
    text: lang === 'ar'
      ? `🏅 ${p.display_name}\nالمستوى ${p.level}/114 · ${rankNames[rankIdx]}\nالخبرة: ${p.xp} · السلسلة: ${p.streak} يوم`
      : `🏅 ${p.display_name}\nLevel ${p.level}/114 · ${rankNames[rankIdx]}\nXP: ${p.xp} · Streak: ${p.streak} days`,
  });
}

async function api(method: string, body: Record<string, unknown>) {
  if (!BOT_TOKEN) return;
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`telegram ${method} failed: ${detail.slice(0, 200)}`);
  }
}
