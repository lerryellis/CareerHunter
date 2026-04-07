import { Application, Report } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { colors, getScoreColor, getScoreLabel } from '@/lib/constants';
import { StatusBadge } from '@/components/applications/status-badge';
import { ArchetypeBadge } from '@/components/applications/archetype-badge';
import { BlockASummary } from '@/components/report/block-a-summary';
import { BlockBMatch } from '@/components/report/block-b-match';
import { BlockCLevel } from '@/components/report/block-c-level';
import { BlockDComp } from '@/components/report/block-d-comp';
import { BlockEPersonal } from '@/components/report/block-e-personal';
import { BlockFInterview } from '@/components/report/block-f-interview';
import { ScoreRadar } from '@/components/report/score-radar';
import { ScoreBreakdown } from '@/components/report/score-breakdown';
import { Calendar, ExternalLink, StickyNote } from 'lucide-react';

interface ReportViewerProps {
  report: Report;
  application: Application;
}

export function ReportViewer({ report, application }: ReportViewerProps) {
  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      {/* Left Sidebar */}
      <aside className="w-full shrink-0 space-y-4 lg:w-[300px]">
        {/* Application Info Card */}
        <Card>
          <CardContent className="space-y-4 pt-2">
            {/* Company & Role */}
            <div>
              <h2 className="text-xl font-bold" style={{ color: colors.text }}>
                {application.company}
              </h2>
              <p className="text-sm" style={{ color: colors.subtext0 }}>
                {application.role}
              </p>
            </div>

            {/* Score Gauge */}
            {application.score !== null && (
              <div className="flex flex-col items-center rounded-lg py-4" style={{ backgroundColor: `${colors.surface0}60` }}>
                <span
                  className="text-4xl font-bold tabular-nums"
                  style={{ color: getScoreColor(application.score) }}
                >
                  {application.score.toFixed(1)}
                </span>
                <span className="text-xs" style={{ color: colors.overlay1 }}>
                  {getScoreLabel(application.score)}
                </span>
              </div>
            )}

            {/* Status & Archetype */}
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={application.status} />
              <ArchetypeBadge archetype={application.archetype} />
            </div>

            {/* Date */}
            <div className="flex items-center gap-2 text-sm" style={{ color: colors.overlay1 }}>
              <Calendar className="h-3.5 w-3.5" />
              <span>{application.date}</span>
            </div>

            {/* URL */}
            {application.url && (
              <a
                href={application.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm transition-opacity hover:opacity-80"
                style={{ color: colors.blue }}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="truncate">View Posting</span>
              </a>
            )}

            {/* Notes */}
            {application.notes && (
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-medium" style={{ color: colors.overlay1 }}>
                  <StickyNote className="h-3 w-3" />
                  Notes
                </div>
                <p
                  className="rounded-md p-2 text-xs leading-relaxed"
                  style={{
                    backgroundColor: `${colors.surface0}60`,
                    color: colors.subtext0,
                  }}
                >
                  {application.notes}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Score Radar */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Score Radar</CardTitle>
          </CardHeader>
          <CardContent>
            <ScoreRadar report={report} />
          </CardContent>
        </Card>

        {/* Score Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Score Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ScoreBreakdown report={report} />
          </CardContent>
        </Card>
      </aside>

      {/* Main Content: Block Cards */}
      <main className="min-w-0 flex-1 space-y-4">
        <BlockASummary report={report} />
        <BlockBMatch report={report} />
        <BlockCLevel report={report} />
        <BlockDComp report={report} />
        <BlockEPersonal report={report} />
        <BlockFInterview report={report} />
      </main>
    </div>
  );
}
