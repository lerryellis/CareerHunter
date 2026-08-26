import { createClient } from '@/lib/supabase/server';

/**
 * Resolves the currently authenticated user (from the session cookie) for
 * use in API routes. `user` is null if there's no valid session — callers
 * should return a 401 in that case. Data scoping itself is enforced by
 * Postgres RLS policies (auth.uid() = user_id); this is just the
 * request-level guard so routes fail fast with a clean 401 instead of a
 * confusing empty/denied result from Supabase.
 */
export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { user, supabase };
}

function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return adminEmails().includes(email.toLowerCase());
}

/**
 * Like requireUser(), but also confirms the caller's email is on the
 * ADMIN_EMAILS allowlist. `isAdmin` is false for any non-allowlisted user
 * (including anonymous) — callers should return 403 in that case.
 */
export async function requireAdmin() {
  const { user, supabase } = await requireUser();
  const isAdmin = isAdminEmail(user?.email);
  return { user, supabase, isAdmin };
}
