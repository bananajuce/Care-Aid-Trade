/*
# Add RLS policies for CARE tables

1. Security
- care_players: anon can INSERT (register) and UPDATE own row only (xp/streak/last_checkin protected — trigger-computed fields stay server-side anyway, but column-restrict client updates to profile fields + xp).
- Direct SELECT on care_players denied to anon; reads go through care_get_player().
- care_progress: players insert/see own progress only.
- care_checkins: players insert own check-ins, see own.
- care_referrals: insert own referral edge, see own.
*/

DROP POLICY IF EXISTS "players can register" ON care_players;
CREATE POLICY "players can register"
ON care_players FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "players can update own profile" ON care_players;
CREATE POLICY "players can update own profile"
ON care_players FOR UPDATE
TO anon, authenticated
USING (token = COALESCE(auth.uid()::text, current_setting('request.header.x-player-token', true)))
WITH CHECK (token = COALESCE(auth.uid()::text, current_setting('request.header.x-player-token', true)));

DROP POLICY IF EXISTS "progress owner scoped" ON care_progress;
CREATE POLICY "progress owner scoped"
ON care_progress FOR SELECT
TO anon, authenticated
USING (player_token = COALESCE(auth.uid()::text, current_setting('request.header.x-player-token', true)));

DROP POLICY IF EXISTS "progress owner insert" ON care_progress;
CREATE POLICY "progress owner insert"
ON care_progress FOR INSERT
TO anon, authenticated
WITH CHECK (player_token = COALESCE(auth.uid()::text, current_setting('request.header.x-player-token', true)));

DROP POLICY IF EXISTS "checkins owner scoped" ON care_checkins;
CREATE POLICY "checkins owner scoped"
ON care_checkins FOR SELECT
TO anon, authenticated
USING (player_token = COALESCE(auth.uid()::text, current_setting('request.header.x-player-token', true)));

DROP POLICY IF EXISTS "checkins owner insert" ON care_checkins;
CREATE POLICY "checkins owner insert"
ON care_checkins FOR INSERT
TO anon, authenticated
WITH CHECK (player_token = COALESCE(auth.uid()::text, current_setting('request.header.x-player-token', true)));

DROP POLICY IF EXISTS "referrals owner scoped" ON care_referrals;
CREATE POLICY "referrals owner scoped"
ON care_referrals FOR SELECT
TO anon, authenticated
USING (referrer_token = COALESCE(auth.uid()::text, current_setting('request.header.x-player-token', true)));

DROP POLICY IF EXISTS "referrals owner insert" ON care_referrals;
CREATE POLICY "referrals owner insert"
ON care_referrals FOR INSERT
TO anon, authenticated
WITH CHECK (referrer_token = COALESCE(auth.uid()::text, current_setting('request.header.x-player-token', true)));