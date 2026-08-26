import { requireUser } from "@/lib/auth";
import { statusColors, statusLabel } from "@/lib/constants";
import type { Application, ApplicationStatus } from "@/types/database";
import { MetricsCards } from "@/components/dashboard/metrics-cards";
import type { DashboardMetrics } from "@/components/dashboard/metrics-cards";
import { RecentApplications } from "@/components/dashboard/recent-applications";
import { Card, CardContent } from "@/components/ui/card";

function computeMetrics(apps: Application[]): DashboardMetrics {
  const total = apps.length;
  const scored = apps.filter((a) => a.score !== null);
  const avgScore =
    scored.length > 0
      ? scored.reduce((s, a) => s + (a.score ?? 0), 0) / scored.length
      : 0;
  const topApp = scored.reduce(
    (best, a) => ((a.score ?? 0) > (best.score ?? 0) ? a : best),
    scored[0]
  );
  const actionable = apps.filter((a) =>
    (["evaluated", "applied", "responded"] as ApplicationStatus[]).includes(a.status)
  ).length;
  const pdfs = apps.filter((a) => a.has_pdf).length;
  const applied = apps.filter((a) =>
    (["applied", "responded", "interview", "offer", "rejected"] as ApplicationStatus[]).includes(a.status)
  ).length;
  const interviews = apps.filter((a) =>
    (["interview", "offer"] as ApplicationStatus[]).includes(a.status)
  ).length;
  const interviewRate =
    applied > 0 ? Math.round((interviews / applied) * 100) : 0;

  return {
    totalApplications: total,
    averageScore: Math.round(avgScore * 10) / 10,
    topScore: topApp?.score ?? 0,
    topScoreCompany: topApp?.company ?? "",
    actionable,
    pdfsGenerated: pdfs,
    interviewRate,
  };
}

function getStatusCounts(apps: Application[]): { status: ApplicationStatus; count: number }[] {
  const counts = new Map<ApplicationStatus, number>();
  for (const app of apps) {
    counts.set(app.status, (counts.get(app.status) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([status, count]) => ({ status, count }))
    .sort((a, b) => b.count - a.count);
}

export default async function DashboardPage() {
  const { user, supabase } = await requireUser();

  let applications: Application[] = [];
  if (user) {
    const { data } = await supabase
      .from('applications')
      .select('*')
      .eq('user_id', user.id)
      .order('number', { ascending: false });
    applications = data ?? [];
  }

  const metrics = computeMetrics(applications);
  const statusBreakdown = getStatusCounts(applications);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your job search at a glance
        </p>
      </div>

      {/* Metrics */}
      <MetricsCards metrics={metrics} />

      {/* Bottom Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Status Breakdown */}
        <Card>
          <CardContent className="pt-1">
            <h3 className="mb-4 text-sm font-medium text-foreground">
              Status Breakdown
            </h3>
            {statusBreakdown.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No applications tracked yet.
              </p>
            ) : (
              <div className="space-y-3">
                {statusBreakdown.map(({ status, count }) => (
                  <div key={status} className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: statusColors[status] }}
                      />
                      <span className="text-sm text-foreground">
                        {statusLabel[status]}
                      </span>
                    </div>
                    <span className="text-sm font-medium text-muted-foreground">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Applications */}
        <Card>
          <CardContent className="pt-1">
            <RecentApplications applications={applications} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
