import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';

// Cheap check the sidebar/UI can use to decide whether to show admin-only
// affordances. The actual enforcement happens per-route in /api/admin/*.
export async function GET() {
  const { user, isAdmin } = await requireAdmin();
  return NextResponse.json({ isAdmin: !!user && isAdmin });
}
