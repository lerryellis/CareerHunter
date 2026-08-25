import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';

// Requires the `user_data` table (see supabase/migrations) scoped per user
// via a (user_id, key) unique constraint + RLS.

const DEFAULT_PROFILE = {
  name: '',
  email: '',
  phone: '',
  location: '',
  linkedin: '',
  github: '',
  website: '',
  summary: '',
};

export async function GET() {
  const { user, supabase } = await requireUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { data, error } = await supabase
      .from('user_data')
      .select('value')
      .eq('user_id', user.id)
      .eq('key', 'profile')
      .single();

    if (error) {
      // No row found yet for this user -- return defaults, pre-filled with
      // whatever we know from their auth account.
      if (error.code === 'PGRST116' || error.code === '42P01') {
        return NextResponse.json({
          ...DEFAULT_PROFILE,
          name: (user.user_metadata?.full_name as string | undefined) ?? '',
          email: user.email ?? '',
        });
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    try {
      const profile = JSON.parse(data?.value ?? '{}');
      return NextResponse.json({ ...DEFAULT_PROFILE, ...profile });
    } catch {
      return NextResponse.json(DEFAULT_PROFILE);
    }
  } catch {
    return NextResponse.json(DEFAULT_PROFILE);
  }
}

export async function POST(request: NextRequest) {
  const { user, supabase } = await requireUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();

    const { error } = await supabase.from('user_data').upsert(
      {
        user_id: user.id,
        key: 'profile',
        value: JSON.stringify(body),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,key' }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
