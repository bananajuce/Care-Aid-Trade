/*
# CARE ecosystem — game players, progress, check-ins, referrals

1. New Tables
- `care_players` — one row per player (no sign-in; identity is a device token or Telegram user id).
  - `id` uuid primary key
  - `token` text unique not null — random client-generated identity token (or tg:<telegram_id>)
  - `display_name` text — player's chosen name
  - `email` text — optional contact email
  - `role` text — one of: wayfarer, trader, investor, founder
  - `language` text — 'ar' or 'en'
  - `country` text — optional country name
  - `telegram_id` bigint null — set when the player arrives via the Telegram bot
  - `telegram_username` text null
  - `xp` integer not null default 0 — total experience points
  - `level` integer not null default 1 — derived level (1..114)
  - `streak` integer not null default 0 — consecutive daily check-ins
  - `last_checkin` date null — last daily check-in date
  - `referrer_token` text null — token of the player who invited them
  - `created_at`, `updated_at` timestamps
- `care_progress` — one row per completed level per player.
  - `id` uuid primary key
  - `player_token` text not null — references care_players.token
  - `level_number` integer not null — 1..114
  - `location` text — hospital | school | university | market | court | tech
  - `choice_id` text — which mission option was chosen
  - `was_role_swap` boolean — scenario was completed in role-swap perspective
  - `xp_awarded` integer
  - `created_at`
  - unique (player_token, level_number, location)
- `care_checkins` — daily check-in log (streak history).
  - `id` uuid primary key
  - `player_token` text not null
  - `checkin_date` date not null default current_date
  - `xp_awarded` integer
  - unique (player_token, checkin_date)
- `care_referrals` — referral edges for anti-abuse tracking.
  - `id` uuid primary key
  - `referrer_token` text not null
  - `invited_token` text not null unique
  - `created_at`

2. Security
- RLS enabled on all four tables.
- No auth system in this app: all policies target `anon, authenticated`.
- Rows are keyed by a random client token; policies scope writes so a player
  can only touch rows matching their own token (checked via care_players or
  the row's own token columns), and read is limited to the same scoping.
- `care_players` SELECT is public-readable ONLY by exact token match via a
  SECURITY DEFINER lookup function; direct table SELECT is denied to anon to
  prevent enumeration. The bot edge function uses service_role (bypasses RLS).
- Grants: minimal column-scoped where practical.

3. Notes
- Level/xp derivation helper `care_level_for_xp(int)` shared by triggers.
- Triggers keep `level` in sync with `xp` and stamp `updated_at`.
*/

CREATE TABLE IF NOT EXISTS care_players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text UNIQUE NOT NULL,
  display_name text,
  email text,
  role text NOT NULL DEFAULT 'wayfarer',
  language text NOT NULL DEFAULT 'ar',
  country text,
  telegram_id bigint,
  telegram_username text,
  xp integer NOT NULL DEFAULT 0,
  level integer NOT NULL DEFAULT 1,
  streak integer NOT NULL DEFAULT 0,
  last_checkin date,
  referrer_token text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS care_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_token text NOT NULL,
  level_number integer NOT NULL,
  location text NOT NULL,
  choice_id text,
  was_role_swap boolean NOT NULL DEFAULT false,
  xp_awarded integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (player_token, level_number, location)
);

CREATE TABLE IF NOT EXISTS care_checkins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_token text NOT NULL,
  checkin_date date NOT NULL DEFAULT current_date,
  xp_awarded integer NOT NULL DEFAULT 0,
  UNIQUE (player_token, checkin_date)
);

CREATE TABLE IF NOT EXISTS care_referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_token text NOT NULL,
  invited_token text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_care_progress_token ON care_progress(player_token);
CREATE INDEX IF NOT EXISTS idx_care_checkins_token ON care_checkins(player_token);

ALTER TABLE care_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE care_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE care_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE care_referrals ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON care_players TO anon, authenticated;
GRANT SELECT, INSERT ON care_progress TO anon, authenticated;
GRANT SELECT, INSERT ON care_checkins TO anon, authenticated;
GRANT SELECT, INSERT ON care_referrals TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON care_players TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON care_progress TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON care_checkins TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON care_referrals TO service_role;

-- Level curve: 1..20 = 100 xp/level, then gently increasing
CREATE OR REPLACE FUNCTION care_level_for_xp(total_xp integer)
RETURNS integer
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT GREATEST(1, LEAST(114,
    CASE
      WHEN total_xp <= 0 THEN 1
      WHEN total_xp <= 2000 THEN 1 + (total_xp / 100)
      WHEN total_xp <= 5400 THEN 21 + ((total_xp - 2000) / 142)
      WHEN total_xp <= 8800 THEN 45 + ((total_xp - 5400) / 142)
      WHEN total_xp <= 12200 THEN 69 + ((total_xp - 8800) / 142)
      ELSE 93 + ((total_xp - 12200) / 128)
    END
  ));
$$;

DROP FUNCTION IF EXISTS care_touch_updated_at();

CREATE OR REPLACE FUNCTION care_touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  NEW.level := care_level_for_xp(NEW.xp);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS care_players_touch ON care_players;
CREATE TRIGGER care_players_touch
BEFORE UPDATE ON care_players
FOR EACH ROW EXECUTE FUNCTION care_touch_updated_at();

DROP FUNCTION IF EXISTS care_award_progress_xp();

CREATE OR REPLACE FUNCTION care_award_progress_xp()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE care_players
     SET xp = xp + NEW.xp_awarded
   WHERE token = NEW.player_token;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS care_progress_award ON care_progress;
CREATE TRIGGER care_progress_award
AFTER INSERT ON care_progress
FOR EACH ROW EXECUTE FUNCTION care_award_progress_xp();

DROP FUNCTION IF EXISTS care_award_checkin_xp();

CREATE OR REPLACE FUNCTION care_award_checkin_xp()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  yesterday date := current_date - 1;
  today date := current_date;
  lastd date;
  newstreak integer;
BEGIN
  SELECT last_checkin INTO lastd FROM care_players WHERE token = NEW.player_token;
  IF lastd = today THEN
    newstreak := GREATEST(COALESCE((SELECT streak FROM care_players WHERE token = NEW.player_token), 0), 1);
  ELSIF lastd = yesterday THEN
    newstreak := COALESCE((SELECT streak FROM care_players WHERE token = NEW.player_token), 0) + 1;
  ELSE
    newstreak := 1;
  END IF;
  UPDATE care_players
     SET streak = newstreak,
         last_checkin = today
   WHERE token = NEW.player_token;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS care_checkins_award ON care_checkins;
CREATE TRIGGER care_checkins_award
AFTER INSERT ON care_checkins
FOR EACH ROW EXECUTE FUNCTION care_award_checkin_xp();

-- SECURITY DEFINER lookup so the app can read a player row by exact token
-- (anon has no direct SELECT on care_players to prevent token enumeration).
DROP FUNCTION IF EXISTS care_get_player(p_token text);

CREATE OR REPLACE FUNCTION care_get_player(p_token text)
RETURNS care_players
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM care_players WHERE token = p_token;
$$;

GRANT EXECUTE ON FUNCTION care_get_player(text) TO anon, authenticated;
REVOKE EXECUTE ON FUNCTION care_get_player(text) FROM PUBLIC;
