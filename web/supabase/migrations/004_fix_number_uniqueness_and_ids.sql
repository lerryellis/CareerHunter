-- Migration 004: Fix per-user uniqueness gaps left by migration 003
--
-- applications.number was declared globally UNIQUE in migration 001 and
-- migration 003 never touched it — so the first application any second
-- user creates collides with an existing number and fails with a 500.
-- Scope it per user instead, matching how the app actually assigns numbers.

ALTER TABLE applications DROP CONSTRAINT IF EXISTS applications_number_key;
ALTER TABLE applications ADD CONSTRAINT applications_user_number_unique UNIQUE (user_id, number);
