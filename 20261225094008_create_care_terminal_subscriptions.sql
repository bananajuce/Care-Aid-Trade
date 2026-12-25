/*
# Create terminal access requests

1. New Tables
- `care_terminal_subscriptions` — access requests for the separate CARE
  research terminal plans. `email` stores the contact, `plan` stores the
  selected plan, `language` stores the interface language, and timestamps
  provide a simple audit trail.

2. Security
- Row level security is enabled.
- Anonymous visitors may insert a request but cannot read the table, which
  prevents the subscriber list from being enumerated.
- The service role may read and manage requests from a protected backend.

3. Important Notes
- This table records an access request only; it does not process payment or
  promise returns. The terminal UI labels all market output as educational
  research and not financial advice.
*/

CREATE TABLE IF NOT EXISTS care_terminal_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  plan text NOT NULL,
  language text NOT NULL DEFAULT 'ar',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_care_terminal_subscriptions_created
  ON care_terminal_subscriptions(created_at DESC);

ALTER TABLE care_terminal_subscriptions ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON care_terminal_subscriptions TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON care_terminal_subscriptions TO service_role;

DROP POLICY IF EXISTS "visitors can request terminal access" ON care_terminal_subscriptions;
CREATE POLICY "visitors can request terminal access"
ON care_terminal_subscriptions FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(trim(email)) BETWEEN 5 AND 320
  AND plan IN ('research', 'pro', 'institution')
  AND language IN ('ar', 'en')
);