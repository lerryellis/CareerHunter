import Link from "next/link";
import {
  Briefcase,
  Target,
  Sparkles,
  Zap,
  FileCheck2,
  TrendingUp,
  Search,
  Bell,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { statusColors, statusLabel } from "@/lib/constants";
import type { Application, ApplicationStatus } from "@/types/database";

function computeMetrics(apps: Application[]) {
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
  const interviewRate = applied > 0 ? Math.round((interviews / applied) * 100) : 0;

  return {
    total,
    avgScore: Math.round(avgScore * 10) / 10,
    topScore: topApp?.score ?? 0,
    topScoreCompany: topApp?.company ?? "",
    actionable,
    pdfs,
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

function scoreBadgeColor(score: number | null): string {
  if (score === null) return "bg-slate-100 text-slate-500 border-slate-200";
  if (score >= 4.0) return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (score >= 3.5) return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-red-50 text-red-700 border-red-200";
}

const statusBadgeStyle: Record<ApplicationStatus, string> = {
  evaluated: "bg-slate-100 text-slate-700 border-slate-200",
  applied: "bg-blue-50 text-blue-700 border-blue-200",
  responded: "bg-sky-50 text-sky-700 border-sky-200",
  interview: "bg-purple-50 text-purple-700 border-purple-200",
  offer: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  discarded: "bg-slate-100 text-slate-500 border-slate-200",
  skip: "bg-slate-100 text-slate-500 border-slate-200",
};

export default async function DashboardPage() {
  const { user, supabase } = await requireUser();

  let applications: Application[] = [];
  if (user) {
    const { data } = await supabase
      .from("applications")
      .select("*")
      .eq("user_id", user.id)
      .order("number", { ascending: false });
    applications = data ?? [];
  }

  const metrics = computeMetrics(applications);
  const statusBreakdown = getStatusCounts(applications);
  const recent = [...applications]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div className="-m-8 min-h-full bg-slate-50 p-6 text-slate-900">
      {/* Header Bar */}
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">Job Search Overview</h1>
          <p className="text-xs text-slate-500">Track application metrics, pipeline status, and performance insights.</p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search metrics, companies..."
              className="bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all w-60 shadow-xs"
            />
          </div>
          <button className="p-2 bg-white border border-slate-200 rounded-lg text-slate-500 hover:text-slate-700 transition-colors shadow-xs relative">
            <Bell className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5 mb-6">
        <MetricTile
          title="Total Applications"
          value={String(metrics.total)}
          subtext={`${metrics.actionable} awaiting action`}
          icon={<Briefcase className="w-4 h-4 text-slate-600" />}
        />
        <MetricTile
          title="Average Score"
          value={metrics.total > 0 ? `${metrics.avgScore.toFixed(1)} / 5` : "—"}
          subtext={
            metrics.avgScore >= 4
              ? "Strong average fit"
              : metrics.avgScore >= 3.5
                ? "Decent average fit"
                : metrics.total > 0
                  ? "Consider broadening targets"
                  : "No scores yet"
          }
          icon={<Target className="w-4 h-4 text-blue-600" />}
        />
        <MetricTile
          title="Top Match Score"
          value={metrics.total > 0 ? metrics.topScore.toFixed(1) : "—"}
          subtext={metrics.topScoreCompany || "No applications yet"}
          icon={<Sparkles className="w-4 h-4 text-indigo-600" />}
        />
        <MetricTile
          title="Action Required"
          value={String(metrics.actionable)}
          subtext="Evaluated, applied, or awaiting reply"
          icon={<Zap className="w-4 h-4 text-amber-600" />}
          highlight={metrics.actionable > 0}
        />
        <MetricTile
          title="PDFs Generated"
          value={String(metrics.pdfs)}
          subtext="Tailored CVs marked ready"
          icon={<FileCheck2 className="w-4 h-4 text-slate-600" />}
        />
        <MetricTile
          title="Interview Rate"
          value={`${metrics.interviewRate}%`}
          subtext="Of applications submitted"
          icon={<TrendingUp className="w-4 h-4 text-emerald-600" />}
        />
      </div>

      {/* Core Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline Stage Breakdown */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">Status Breakdown</h2>
                <p className="text-xs font-medium text-slate-800">{metrics.total} total tracked applications</p>
              </div>
            </div>

            {statusBreakdown.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">No applications tracked yet.</p>
            ) : (
              <>
                {/* Segmented progress bar */}
                <div className="w-full h-2 bg-slate-100 rounded-full flex overflow-hidden mb-5">
                  {statusBreakdown.map(({ status, count }) => (
                    <div
                      key={status}
                      className="h-full"
                      style={{
                        width: `${(count / metrics.total) * 100}%`,
                        backgroundColor: statusColors[status],
                      }}
                      title={`${statusLabel[status]} (${count})`}
                    />
                  ))}
                </div>

                <div className="space-y-3">
                  {statusBreakdown.map(({ status, count }) => (
                    <div key={status} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: statusColors[status] }}
                        />
                        <span className="font-medium text-slate-700">{statusLabel[status]}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900">{count}</span>
                        <span className="text-[10px] text-slate-400 font-medium w-10 text-right">
                          {Math.round((count / metrics.total) * 100)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <Link
            href="/pipeline"
            className="mt-5 w-full py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
          >
            <span>View Pipeline Board</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">Recent Activity</h2>
              <p className="text-xs font-medium text-slate-800">Latest tracked applications</p>
            </div>
            <Link
              href="/applications"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-0.5"
            >
              <span>View Full List</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recent.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">
              No applications yet —{" "}
              <Link href="/applications/new" className="text-blue-600 hover:underline">
                add one
              </Link>{" "}
              or find some via{" "}
              <Link href="/scanner" className="text-blue-600 hover:underline">
                Job Scanner
              </Link>
              .
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50/50">
                    <th className="py-2 px-2.5 rounded-l">Date</th>
                    <th className="py-2 px-2.5">Company</th>
                    <th className="py-2 px-2.5">Role</th>
                    <th className="py-2 px-2.5 text-center">Score</th>
                    <th className="py-2 px-2.5 text-right rounded-r">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {recent.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-2.5 text-slate-400 font-medium whitespace-nowrap">
                        {new Date(app.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </td>
                      <td className="py-2.5 px-2.5 font-bold text-slate-900">{app.company}</td>
                      <td className="py-2.5 px-2.5 text-slate-600 max-w-[200px] truncate">{app.role}</td>
                      <td className="py-2.5 px-2.5 text-center">
                        <span
                          className={`inline-block px-1.5 py-0.5 font-bold text-[11px] rounded border ${scoreBadgeColor(app.score)}`}
                        >
                          {app.score !== null ? app.score.toFixed(1) : "—"}
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 text-right">
                        <span
                          className={`px-2 py-0.5 text-[10px] font-semibold rounded-md border whitespace-nowrap ${statusBadgeStyle[app.status]}`}
                        >
                          {statusLabel[app.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MetricTile({
  title,
  value,
  subtext,
  icon,
  highlight = false,
}: {
  title: string;
  value: string;
  subtext: string;
  icon: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div
      className={`bg-white border rounded-xl p-3 shadow-xs flex flex-col justify-between ${
        highlight ? "border-amber-200 bg-amber-50/20" : "border-slate-200"
      }`}
    >
      <div className="flex justify-between items-start mb-1.5">
        <span className="text-[11px] font-medium text-slate-500 leading-tight">{title}</span>
        <div className="p-1 bg-slate-50 rounded border border-slate-100 shrink-0">{icon}</div>
      </div>
      <div>
        <div className="text-xl font-bold text-slate-900 tracking-tight">{value}</div>
        <p className="text-[10px] text-slate-400 font-medium mt-0.5 truncate">{subtext}</p>
      </div>
    </div>
  );
}
