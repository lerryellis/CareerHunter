'use client';

import { Application, ApplicationStatus } from '@/types/database';
import { statusColors, colors } from '@/lib/constants';
import { ChevronRight } from 'lucide-react';

interface FunnelChartProps {
  applications: Application[];
}

const funnelStages: ApplicationStatus[] = [
  'evaluated',
  'applied',
  'responded',
  'interview',
  'offer',
];

const dropoutStages: { key: ApplicationStatus; label: string }[] = [
  { key: 'rejected', label: 'Rejected' },
  { key: 'discarded', label: 'Discarded' },
];

function stageName(status: ApplicationStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function FunnelChart({ applications }: FunnelChartProps) {
  const counts: Record<string, number> = {};
  for (const stage of [...funnelStages, ...dropoutStages.map((d) => d.key)]) {
    counts[stage] = applications.filter((a) => a.status === stage).length;
  }

  // For conversion rates, we look at cumulative forward movement.
  // "Passed" a stage means they are at that stage or later in the funnel.
  const cumulativeCounts = funnelStages.map((stage, i) => {
    // Count apps that are at this stage or any later funnel stage
    return applications.filter((a) => {
      const idx = funnelStages.indexOf(a.status);
      return idx >= i;
    }).length;
  });

  return (
    <div className="space-y-6">
      {/* Main funnel flow */}
      <div className="flex flex-col items-center gap-3 md:flex-row md:gap-0">
        {funnelStages.map((stage, i) => {
          const count = cumulativeCounts[i];
          const color = statusColors[stage];
          const conversionRate =
            i > 0 && cumulativeCounts[i - 1] > 0
              ? Math.round((cumulativeCounts[i] / cumulativeCounts[i - 1]) * 100)
              : null;

          return (
            <div key={stage} className="flex flex-col items-center md:flex-row">
              {/* Conversion arrow (before each stage except first) */}
              {i > 0 && (
                <div className="flex flex-col items-center px-1 py-2 md:py-0">
                  <ChevronRight
                    className="hidden h-5 w-5 md:block"
                    style={{ color: colors.overlay1 }}
                  />
                  <span
                    className="text-xs font-medium tabular-nums"
                    style={{ color: colors.overlay2 }}
                  >
                    {conversionRate}%
                  </span>
                </div>
              )}

              {/* Stage box */}
              <div
                className="flex min-w-[120px] flex-col items-center rounded-lg border px-5 py-4 transition-colors"
                style={{
                  backgroundColor: color + '1A', // 10% opacity
                  borderColor: color + '40', // 25% opacity
                }}
              >
                <span
                  className="text-2xl font-bold tabular-nums"
                  style={{ color }}
                >
                  {count}
                </span>
                <span
                  className="text-xs font-medium uppercase tracking-wider"
                  style={{ color: colors.subtext0 }}
                >
                  {stageName(stage)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dropout indicators */}
      <div className="flex justify-center gap-8">
        {dropoutStages.map(({ key, label }) => {
          const count = counts[key];
          const color = statusColors[key];
          return (
            <div key={key} className="flex items-center gap-2">
              <div
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span
                className="text-sm"
                style={{ color: colors.subtext0 }}
              >
                {label}:
              </span>
              <span
                className="text-sm font-semibold tabular-nums"
                style={{ color }}
              >
                {count}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
