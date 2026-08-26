import { createClient as createSupabaseClient, type User } from '@supabase/supabase-js';

/**
 * Service-role Supabase client — bypasses RLS entirely. Server-side only:
 * NEVER import this from a Client Component or anything that ends up in
 * the browser bundle. Only used by /api/admin/* routes, and only after
 * requireAdmin() has confirmed the caller is an authorized admin.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY is not configured — admin features are disabled.'
    );
  }

  return createSupabaseClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

/**
 * admin.auth.admin.listUsers() defaults to page 1 / 50 users and silently
 * truncates past that — this walks every page so callers (the admin panel,
 * the sync route's email lookup) see the full user list regardless of
 * how many accounts exist.
 */
export async function listAllUsers(admin: ReturnType<typeof createAdminClient>): Promise<User[]> {
  const perPage = 200;
  const all: User[] = [];
  for (let page = 1; ; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) throw new Error(error.message);
    all.push(...data.users);
    if (data.users.length < perPage) break;
  }
  return all;
}
