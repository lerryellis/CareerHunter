import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';

export async function GET() {
  const { user, supabase } = await requireUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .eq('user_id', user.id)
      .order('number', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const { user, supabase } = await requireUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();

    const { company, role, url, notes, status, score, archetype } = body;

    if (!company || !role) {
      return NextResponse.json(
        { error: 'company and role are required' },
        { status: 400 }
      );
    }

    // Get this user's current max number to auto-assign the next one
    const { data: maxRow, error: maxError } = await supabase
      .from('applications')
      .select('number')
      .eq('user_id', user.id)
      .order('number', { ascending: false })
      .limit(1)
      .single();

    if (maxError && maxError.code !== 'PGRST116') {
      // PGRST116 = no rows found, which is fine for the first application
      return NextResponse.json({ error: maxError.message }, { status: 500 });
    }

    const nextNumber = maxRow ? maxRow.number + 1 : 1;

    const { data, error } = await supabase
      .from('applications')
      .insert({
        user_id: user.id,
        number: nextNumber,
        company,
        role,
        url: url ?? null,
        notes: notes ?? null,
        status: status ?? 'evaluated',
        score: score ?? null,
        archetype: archetype ?? null,
        date: new Date().toISOString().split('T')[0],
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
