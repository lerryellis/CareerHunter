import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .order('number', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const body = await request.json();

    const { company, role, url, notes, status, score, archetype } = body;

    if (!company || !role) {
      return NextResponse.json(
        { error: 'company and role are required' },
        { status: 400 }
      );
    }

    // Get the current max number to auto-assign the next one
    const { data: maxRow, error: maxError } = await supabase
      .from('applications')
      .select('number')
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
  } catch (err) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
