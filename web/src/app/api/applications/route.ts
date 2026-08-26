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

    // number is assigned via a read-then-write (no per-user sequence), so a
    // double-submit or two concurrent tabs can race and both compute the
    // same nextNumber. Retry a few times on a unique-violation instead of
    // failing the whole request with an opaque 500.
    const MAX_ATTEMPTS = 3;
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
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

      if (!error) {
        return NextResponse.json(data, { status: 201 });
      }

      // 23505 = unique_violation. Could be the (user_id, number) race, or a
      // genuine duplicate (user_id, company, role) — only retry the former.
      const isNumberCollision = error.code === '23505' && error.message.includes('number');
      if (!isNumberCollision || attempt === MAX_ATTEMPTS - 1) {
        if (error.code === '23505') {
          return NextResponse.json(
            { error: 'You already have an application tracked for this company and role.' },
            { status: 409 }
          );
        }
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      // loop and retry with a freshly-read max number
    }

    return NextResponse.json({ error: 'Failed to create application' }, { status: 500 });
  } catch {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
