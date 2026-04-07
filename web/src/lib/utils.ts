import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { Application, ApplicationStatus, Metrics } from "@/types/database"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function computeMetrics(apps: Application[]): Metrics {
  const allStatuses: ApplicationStatus[] = [
    'evaluated', 'applied', 'responded', 'interview', 'offer', 'rejected', 'discarded', 'skip',
  ];

  const byStatus = Object.fromEntries(
    allStatuses.map((s) => [s, 0])
  ) as Record<ApplicationStatus, number>;

  let scoreSum = 0;
  let scoreCount = 0;
  let topScore = 0;
  let topScoreApp: { company: string; role: string } | null = null;
  let withPdf = 0;

  for (const app of apps) {
    byStatus[app.status]++;

    if (app.score !== null) {
      scoreSum += app.score;
      scoreCount++;
      if (app.score > topScore) {
        topScore = app.score;
        topScoreApp = { company: app.company, role: app.role };
      }
    }

    if (app.has_pdf) {
      withPdf++;
    }
  }

  const avgScore = scoreCount > 0 ? Math.round((scoreSum / scoreCount) * 100) / 100 : 0;

  // Actionable: evaluated or applied (not yet progressed or terminal)
  const actionable = byStatus.evaluated + byStatus.applied;

  // Interview rate: (responded + interview + offer) / (applied + responded + interview + offer + rejected)
  const advancedCount = byStatus.responded + byStatus.interview + byStatus.offer;
  const totalApplied = byStatus.applied + byStatus.responded + byStatus.interview + byStatus.offer + byStatus.rejected;
  const interviewRate = totalApplied > 0 ? Math.round((advancedCount / totalApplied) * 100) / 100 : 0;

  return {
    total: apps.length,
    byStatus,
    avgScore,
    topScore,
    topScoreApp,
    withPdf,
    actionable,
    interviewRate,
  };
}
