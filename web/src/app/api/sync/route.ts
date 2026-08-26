import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient, listAllUsers } from '@/lib/supabase/admin';

// This is a server-to-server endpoint (the CLI batch/merge-tracker tools
// described in the repo's CLAUDE.md), authenticated via a shared
// SYNC_TOKEN rather than a user session. Since there's no session cookie,
// there's no auth.uid() — the per-user RLS policies added in migration 003
// would reject every write from a cookie-based client. We use the
// service-role client instead (which bypasses RLS) and explicitly resolve
// + stamp the target user_id ourselves, gated entirely behind the token
// check above.
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const syncToken = process.env.SYNC_TOKEN;

    if (!syncToken) {
      return NextResponse.json(
        { error: 'SYNC_TOKEN environment variable is not configured' },
        { status: 500 }
      );
    }

    const token = authHeader?.replace('Bearer ', '');

    if (token !== syncToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const syncUserEmail = process.env.SYNC_USER_EMAIL;
    if (!syncUserEmail) {
      return NextResponse.json(
        { error: 'SYNC_USER_EMAIL environment variable is not configured — sync needs to know which account owns the synced data.' },
        { status: 500 }
      );
    }

    const admin = createAdminClient();
    const users = await listAllUsers(admin);
    const targetUser = users.find((u) => u.email?.toLowerCase() === syncUserEmail.toLowerCase());

    if (!targetUser) {
      return NextResponse.json(
        { error: `No account found for SYNC_USER_EMAIL (${syncUserEmail}). Sign up with this email first.` },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { applications = [], reports = [] } = body;

    const summary = {
      applications: { upserted: 0, errors: 0 },
      reports: { upserted: 0, errors: 0 },
    };

    if (applications.length > 0) {
      const stamped = applications.map((a: Record<string, unknown>) => ({ ...a, user_id: targetUser.id }));
      const { data, error } = await admin
        .from('applications')
        .upsert(stamped, { onConflict: 'user_id,number' })
        .select();

      if (error) {
        summary.applications.errors = applications.length;
        console.error('Sync applications error:', error.message);
      } else {
        summary.applications.upserted = data?.length ?? 0;
      }
    }

    if (reports.length > 0) {
      const stamped = reports.map((r: Record<string, unknown>) => ({ ...r, user_id: targetUser.id }));
      const { data, error } = await admin
        .from('reports')
        .upsert(stamped, { onConflict: 'application_id' })
        .select();

      if (error) {
        summary.reports.errors = reports.length;
        console.error('Sync reports error:', error.message);
      } else {
        summary.reports.upserted = data?.length ?? 0;
      }
    }

    return NextResponse.json({ success: true, summary });
  } catch {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
