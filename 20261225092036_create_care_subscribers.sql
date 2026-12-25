/*
# Email subscribers list for CARE

1. New Tables
- `care_subscribers` — public newsletter / updates subscription.
  - `id` uuid primary key
  - `email` text unique not null
  - `language` text ('ar' | 'en')
  - `created_at` timestamptz

2. Security
- RLS enabled. Anyone (anon, authenticated) may INSERT their own email and
  SELECT only rows matching their own email via exact token... simplified:
  insert-only for anon; no public SELECT (prevents email list harvesting).
- The bot/backend reads via service_role when needed.
*/

CREATE TABLE IF NOT EXISTS care_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  language text NOT NULL DEFAULT 'ar',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE care_subscribers ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON care_subscribers TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON care_subscribers TO service_role;

DROP POLICY IF EXISTS "anyone can subscribe" ON care_subscribers;
CREATE POLICY "anyone can subscribe"
ON care_subscribers FOR INSERT
TO anon, authenticated
WITH CHECK (true);