-- Migration 003: Multi-tenant auth
--
-- Scopes user_data, applications, and reports to individual Supabase Auth
-- users so signed-up users only ever see their own CV/profile/application
-- data. Existing rows (created before auth existed) are NOT deleted — they
-- get a nullable user_id and become invisible under RLS until you claim
-- them (see "ONE-TIME CLAIM" below). This is intentionally non-destructive.

-- === user_data (CV, profile) ===
DROP POLICY IF EXISTS "Allow all access to user_data" ON user_data;
ALTER TABLE user_data DROP CONSTRAINT IF EXISTS user_data_pkey;
ALTER TABLE user_data ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE user_data ALTER COLUMN user_id SET DEFAULT auth.uid();
-- Rows can no longer collide on `key` alone once multiple users exist.
ALTER TABLE user_data ADD CONSTRAINT user_data_user_key_unique UNIQUE (user_id, key);

CREATE POLICY "Users manage their own user_data" ON user_data
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- === applications ===
DROP POLICY IF EXISTS "Allow all access to applications" ON applications;
ALTER TABLE applications DROP CONSTRAINT IF EXISTS unique_company_role;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE applications ALTER COLUMN user_id SET DEFAULT auth.uid();
ALTER TABLE applications ADD CONSTRAINT unique_user_company_role UNIQUE (user_id, company, role);
CREATE INDEX IF NOT EXISTS idx_applications_user_id ON applications(user_id);

CREATE POLICY "Users manage their own applications" ON applications
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- === reports ===
DROP POLICY IF EXISTS "Allow all access to reports" ON reports;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE reports ALTER COLUMN user_id SET DEFAULT auth.uid();
CREATE INDEX IF NOT EXISTS idx_reports_user_id ON reports(user_id);

CREATE POLICY "Users manage their own reports" ON reports
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- ONE-TIME CLAIM (run manually, once, after you sign up your own account)
-- ============================================================================
-- Any applications/reports/CV data created before this migration has a NULL
-- user_id and is invisible to everyone under the new RLS policies until you
-- claim it. After signing up in the app:
--
--   1. Find your user id:
--        SELECT id, email FROM auth.users;
--
--   2. Claim your existing data (replace the UUID):
--        UPDATE user_data   SET user_id = '<your-uuid>' WHERE user_id IS NULL;
--        UPDATE applications SET user_id = '<your-uuid>' WHERE user_id IS NULL;
--        UPDATE reports      SET user_id = '<your-uuid>' WHERE user_id IS NULL;
