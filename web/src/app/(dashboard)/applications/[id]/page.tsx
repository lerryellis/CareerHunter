import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sampleApplications, sampleReports } from '@/lib/sample-data';
import { ReportViewer } from '@/components/report/report-viewer';
import { colors } from '@/lib/constants';
import { ArrowLeft } from 'lucide-react';

interface ApplicationDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ApplicationDetailPage({ params }: ApplicationDetailPageProps) {
  const { id } = await params;
  const appId = parseInt(id, 10);
  const application = sampleApplications.find((a) => a.id === appId);

  if (!application) {
    notFound();
  }

  const report = sampleReports[appId];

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
