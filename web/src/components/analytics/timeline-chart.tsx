'use client';

import { Application, ApplicationStatus } from '@/types/database';
import { colors, statusColors } from '@/lib/constants';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface TimelineChartProps {
  applications: Application[];
}

// Statuses to stack in the chart (active pipeline stages)
const chartStatuses: ApplicationStatus[] = [
  'evaluated',
  'applied',
  'responded',
  'interview',
  'offer',
];

function weekKey(dateStr: string): string {
  const d = new Date(dateStr);
  // Get the Monday of the week
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));
  return monday.toISOString().slice(0, 10);
}

function formatWeekLabel(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function TimelineChart({ applications }: TimelineChartProps) {
  if (applications.length === 0) {
    return (
      <Card className="border-surface1 bg-ctp-mantle">
        <CardHeader>
          <CardTitle style={{ color: colors.text }}>Applications Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="py-12 text-center text-sm" style={{ color: colors.overlay1 }}>
            No applications yet.
          </p>
        </CardContent>
      </Card>
    );
  }

  // Group applications by week (using their date)
  const weekMap = new Map<string, Record<string, number>>();

  for (const app of applications) {
    const wk = weekKey(app.date);
    if (!weekMap.has(wk)) {
      const entry: Record<string, number> = {};
      for (const s of chartStatuses) entry[s] = 0;
      weekMap.set(wk, entry);
    }
    const entry = weekMap.get(wk)!;
    if (chartStatuses.includes(app.status)) {
      entry[app.status] = (entry[app.status] || 0) + 1;
    }
  }

  // Sort by week and compute cumulative
  const sortedWeeks = Array.from(weekMap.entries()).sort(
    ([a], [b]) => a.localeCompare(b)
  );

  const cumulative: Record<string, number> = {};
  for (const s of chartStatuses) cumulative[s] = 0;

  const data = sortedWeeks.map(([week, counts]) => {
    for (const s of chartStatuses) {
      cumulative[s] += counts[s] || 0;
    }
    return {
      week: formatWeekLabel(week),
      ...Object.fromEntries(chartStatuses.map((s) => [s, cumulative[s]])),
    };
  });

  return (
    <Card className="border-surface1 bg-ctp-mantle">
      <CardHeader>
        <CardTitle style={{ color: colors.text }}>Applications Over Time</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={colors.surface1} />
            <XAxis
              dataKey="week"
              tick={{ fill: colors.subtext0, fontSize: 12 }}
              axisLine={{ stroke: colors.surface1 }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: colors.subtext0, fontSize: 12 }}
              axisLine={{ stroke: colors.surface1 }}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: colors.surface0,
                border: `1px solid ${colors.surface1}`,
                borderRadius: 8,
                color: colors.text,
                fontSize: 12,
              }}
              labelStyle={{ color: colors.subtext1 }}
            />
            {[...chartStatuses].reverse().map((status) => (
              <Area
                key={status}
                type="monotone"
                dataKey={status}
                stackId="1"
                stroke={statusColors[status]}
                fill={statusColors[status] + '40'}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
