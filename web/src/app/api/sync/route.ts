import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    // Verify sync token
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

    const supabase = await createClient();
    const body = await request.json();

    const { applications = [], reports = [] } = body;

    const summary = {
      applications: { upserted: 0, errors: 0 },
      reports: { upserted: 0, errors: 0 },
    };

    // Upsert applications
    if (applications.length > 0) {
      const { data, error } = await supabase
        .from('applications')
        .upsert(applications, { onConflict: 'number' })
        .select();

      if (error) {
        summary.applications.errors = applications.length;
        console.error('Sync applications error:', error.message);
      } else {
        summary.applications.upserted = data?.length ?? 0;
      }
    }

    // Upsert reports
    if (reports.length > 0) {
      const { data, error } = await supabase
        .from('reports')
        .upsert(reports, { onConflict: 'application_id' })
        .select();

      if (error) {
        summary.reports.errors = reports.length;
        console.error('Sync reports error:', error.message);
      } else {
        summary.reports.upserted = data?.length ?? 0;
      }
    }

    return NextResponse.json({ success: true, summary });
  } catch (err) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
