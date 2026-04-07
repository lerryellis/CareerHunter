'use client';

import { Application, ApplicationStatus } from '@/types/database';
import { statusColors, archetypeColors, colors, statusOrder, getScoreColor } from '@/lib/constants';
import { Card, CardContent } from '@/components/ui/card';

interface StatusColumnsProps {
  applications: Application[];
}

const activeStatuses: ApplicationStatus[] = statusOrder.filter(
  (s) => s !== 'skip'
);

function statusLabel(status: ApplicationStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function StatusColumns({ applications }: StatusColumnsProps) {
  const columns = activeStatuses
    .map((status) => {
      const apps = applications
        .filter((a) => a.status === status)
        .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
      return { status, apps };
    })
    .filter((col) => col.apps.length > 0);

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {columns.map(({ status, apps }) => {
        const color = statusColors[status];
        return (
          <div
            key={status}
            className="flex min-w-[240px] flex-shrink-0 flex-col"
          >
            {/* Column header */}
            <div className="mb-3">
              <div
                className="mb-2 h-1 rounded-full"
                style={{ backgroundColor: color }}
              />
              <div className="flex items-center justify-between">
                <span
                  className="text-sm font-semibold"
                  style={{ color }}
                >
                  {statusLabel(status)}
                </span>
                <span
                  className="rounded-full px-2 py-0.5 text-xs font-medium tabular-nums"
                  style={{
                    backgroundColor: color + '1A',
                    color,
                  }}
                >
                  {apps.length}
                </span>
              </div>
            </div>

            {/* Cards */}
            <div className="flex flex-col gap-2">
              {apps.map((app) => {
                const scoreColor = app.score !== null ? getScoreColor(app.score) : colors.overlay0;
                const archColor = app.archetype
                  ? archetypeColors[app.archetype]
                  : colors.overlay0;

                return (
                  <Card key={app.id} className="border-surface1 bg-ctp-mantle">
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p
                            className="truncate text-sm font-medium"
                            style={{ color: colors.text }}
                          >
                            {app.company}
                          </p>
                          <p
                            className="truncate text-xs"
                            style={{ color: colors.subtext0 }}
                          >
                            {app.role}
                          </p>
                        </div>
                        {app.score !== null && (
                          <span
                            className="flex-shrink-0 rounded px-1.5 py-0.5 text-xs font-bold tabular-nums"
                            style={{
                              backgroundColor: scoreColor + '1A',
                              color: scoreColor,
                            }}
                          >
                            {app.score.toFixed(1)}
                          </span>
                        )}
                      </div>
                      {app.archetype && (
                        <div className="mt-2">
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                            style={{
                              backgroundColor: archColor + '1A',
                              color: archColor,
                            }}
                          >
                            {app.archetype}
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
