import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Supabase connection. VITE_ vars are normally injected at build time; when
// they are absent (local preview), we fall back to window.__SUPABASE_CONFIG__
// which the hosting environment can define, so the app degrades gracefully
// instead of crashing with "supabaseUrl is required".
interface SupabaseConfig {
  url: string;
  anonKey: string;
}

declare global {
  interface Window {
    __SUPABASE_CONFIG__?: SupabaseConfig;
  }
}

function resolveConfig(): SupabaseConfig | null {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (url && anonKey) return { url, anonKey };
  if (typeof window !== 'undefined' && window.__SUPABASE_CONFIG__) {
    return window.__SUPABASE_CONFIG__;
  }
  return null;
}

const config = resolveConfig();

export const supabase: SupabaseClient = config
  ? createClient(config.url, config.anonKey)
  : (null as unknown as SupabaseClient);

export const supabaseConfigured = !!config;

const TOKEN_KEY = 'care_player_token';

export function getPlayerToken(): string {
  let t = localStorage.getItem(TOKEN_KEY);
  if (!t) {
    const bytes = new Uint8Array(24);
    crypto.getRandomValues(bytes);
    t = 'wc_' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(TOKEN_KEY, t);
  }
  return t;
}

// No auth system in this app: the anon client has no authenticated session, so
// the RLS ownership check reads the player token from this request header.
async function scoped<T>(
  run: (client: SupabaseClient) => PromiseLike<{ data: T | null; error: { message: string; code?: string } | null }>,
): Promise<T> {
  if (!supabase) throw new Error('supabase-not-configured');
  const { data, error } = await run(supabase);
  if (error) throw error;
  return data as T;
}

export interface CarePlayer {
  token: string;
  display_name: string | null;
  email: string | null;
  role: string;
  language: string;
  country: string | null;
  telegram_id: number | null;
  telegram_username: string | null;
  xp: number;
  level: number;
  streak: number;
  last_checkin: string | null;
  referrer_token: string | null;
}

export async function fetchPlayer(token: string): Promise<CarePlayer | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('care_get_player', { p_token: token });
  if (error) throw error;
  return (data as unknown as CarePlayer | null) ?? null;
}

export async function registerPlayer(input: {
  token: string;
  display_name: string;
  email: string;
  role: string;
  language: string;
  country: string;
  referrer_token?: string | null;
}): Promise<CarePlayer> {
  if (!supabase) throw new Error('supabase-not-configured');
  const { error } = await supabase.from('care_players').insert({
    token: input.token,
    display_name: input.display_name,
    email: input.email,
    role: input.role,
    language: input.language,
    country: input.country,
    referrer_token: input.referrer_token ?? null,
  });
  if (error) {
    if (error.code === '23505') {
      const existing = await fetchPlayer(input.token);
      if (existing) return existing;
    }
    throw error;
  }
  if (input.referrer_token) {
    try {
      await supabase.from('care_referrals').insert({
        referrer_token: input.referrer_token,
        invited_token: input.token,
      });
    } catch {
      // duplicate referral edges are harmless
    }
  }
  const player = await fetchPlayer(input.token);
  if (!player) throw new Error('registration failed');
  return player;
}

export async function updatePlayerProfile(
  token: string,
  patch: Partial<Pick<CarePlayer, 'display_name' | 'email' | 'role' | 'language' | 'country'>>,
): Promise<void> {
  if (!supabase) throw new Error('supabase-not-configured');
  const { error } = await supabase.from('care_players').update(patch).eq('token', token);
  if (error) throw error;
}

export async function recordCheckin(token: string): Promise<{ xp: number; streak: number } | null> {
  const data = await scoped((c) =>
    c.from('care_checkins').insert({ player_token: token, xp_awarded: 30 }).select('xp_awarded'),
  );
  if (!data || (data as unknown[]).length === 0) return null;
  const player = await fetchPlayer(token);
  return { xp: 30, streak: player?.streak ?? 1 };
}

export async function completeLevel(
  token: string,
  levelNumber: number,
  location: string,
  choiceId: string,
  wasRoleSwap: boolean,
  xpAwarded: number,
): Promise<{ ok: boolean; reason?: string }> {
  if (!supabase) throw new Error('supabase-not-configured');
  const { error } = await supabase.from('care_progress').insert({
    player_token: token,
    level_number: levelNumber,
    location,
    choice_id: choiceId,
    was_role_swap: wasRoleSwap,
    xp_awarded: Math.max(0, xpAwarded),
  });
  if (error) {
    if (error.code === '23505') return { ok: false, reason: 'already_completed' };
    throw error;
  }
  return { ok: true };
}

export interface ProgressRow {
  level_number: number;
  location: string;
  choice_id: string | null;
  was_role_swap: boolean;
  xp_awarded: number;
  created_at: string;
}

export async function fetchMyProgress(token: string): Promise<ProgressRow[]> {
  return scoped((c) =>
    c
      .from('care_progress')
      .select('level_number, location, choice_id, was_role_swap, xp_awarded, created_at')
      .eq('player_token', token)
      .order('level_number', { ascending: true }),
  );
}
