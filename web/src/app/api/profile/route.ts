import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// This route requires a `user_data` table in Supabase:
//
// CREATE TABLE IF NOT EXISTS user_data (
//   key TEXT PRIMARY KEY,
//   value TEXT,
//   updated_at TIMESTAMPTZ DEFAULT NOW()
// );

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
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('user_data')
      .select('value')
      .eq('key', 'profile')
      .single();

    if (error) {
      // Table doesn't exist or no row found -- return defaults
      if (error.code === 'PGRST116' || error.code === '42P01') {
        return NextResponse.json(DEFAULT_PROFILE);
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    try {
      const profile = JSON.parse(data?.value ?? '{}');
      return NextResponse.json({ ...DEFAULT_PROFILE, ...profile });
    } catch {
      return NextResponse.json(DEFAULT_PROFILE);
    }
  } catch (err) {
    return NextResponse.json(DEFAULT_PROFILE);
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const body = await request.json();

    const { error } = await supabase.from('user_data').upsert(
      {
        key: 'profile',
        value: JSON.stringify(body),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'key' }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
