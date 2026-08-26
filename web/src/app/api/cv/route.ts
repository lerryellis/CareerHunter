import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';

// Requires the `user_data` table (see supabase/migrations) scoped per user
// via a (user_id, key) unique constraint + RLS.

export async function GET() {
  const { user, supabase } = await requireUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { data, error } = await supabase
      .from('user_data')
      .select('value, updated_at')
      .eq('user_id', user.id)
      .eq('key', 'cv')
      .single();

    if (error) {
      // No row found yet for this user -- return empty content
      if (error.code === 'PGRST116' || error.code === '42P01') {
        return NextResponse.json({ content: '', updatedAt: null });
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ content: data?.value ?? '', updatedAt: data?.updated_at ?? null });
  } catch {
    return NextResponse.json({ content: '' });
  }
}

export async function POST(request: NextRequest) {
  const { user, supabase } = await requireUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { content } = body;

    if (typeof content !== 'string') {
      return NextResponse.json(
        { error: 'content must be a string' },
        { status: 400 }
      );
    }

    const { error } = await supabase.from('user_data').upsert(
      {
        user_id: user.id,
        key: 'cv',
        value: content,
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
