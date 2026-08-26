import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { ReportViewer } from '@/components/report/report-viewer';
import { colors } from '@/lib/constants';
import { ArrowLeft } from 'lucide-react';
import type { Application, Report } from '@/types/database';

interface ApplicationDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ApplicationDetailPage({ params }: ApplicationDetailPageProps) {
  const { id } = await params;
  const appId = Number(id);

  if (!/^\d+$/.test(id) || !Number.isSafeInteger(appId)) {
    notFound();
  }

  const { user, supabase } = await requireUser();
  if (!user) {
    // Proxy already guards dashboard routes, but fail closed if this ever
    // renders without a session.
    notFound();
  }

  const { data: application, error: applicationError } = await supabase
    .from('applications')
    .select('*')
    .eq('id', appId)
    .eq('user_id', user.id)
    .single<Application>();

  if (applicationError || !application) {
    notFound();
  }

  const { data: report } = await supabase
    .from('reports')
    .select('*')
    .eq('application_id', appId)
    .eq('user_id', user.id)
    .single<Report>();

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link
        href="/applications"
        className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors hover:opacity-80"
        style={{ color: colors.blue }}
      >
        <ArrowLeft className="h-4 w-4" />
        Applications
      </Link>

      {/* Report or No Report */}
      {report ? (
        <ReportViewer report={report} application={application} />
      ) : (
        <div className="space-y-4">
          {/* Application Info without Report */}
          <div
            className="rounded-xl p-6"
            style={{
              backgroundColor: `${colors.surface0}60`,
              border: `1px solid ${colors.surface1}`,
            }}
          >
            <h2 className="text-xl font-bold" style={{ color: colors.text }}>
              {application.company}
            </h2>
            <p className="text-sm" style={{ color: colors.subtext0 }}>
              {application.role}
            </p>
            <div className="mt-6 flex items-center justify-center py-12">
              <p className="text-sm" style={{ color: colors.overlay0 }}>
                No report generated yet for this application.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
