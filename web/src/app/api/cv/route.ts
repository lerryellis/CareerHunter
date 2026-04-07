import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// This route requires a `user_data` table in Supabase:
//
// CREATE TABLE IF NOT EXISTS user_data (
//   key TEXT PRIMARY KEY,
//   value TEXT,
//   updated_at TIMESTAMPTZ DEFAULT NOW()
// );

export async function GET() {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('user_data')
      .select('value')
      .eq('key', 'cv')
      .single();

    if (error) {
      // Table doesn't exist or no row found -- return empty content
      if (error.code === 'PGRST116' || error.code === '42P01') {
        return NextResponse.json({ content: '' });
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ content: data?.value ?? '' });
  } catch (err) {
    return NextResponse.json({ content: '' });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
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
        key: 'cv',
        value: content,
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
