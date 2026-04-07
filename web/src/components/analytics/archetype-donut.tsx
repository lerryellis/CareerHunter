'use client';

import { Application, Archetype } from '@/types/database';
import { colors, archetypeColors } from '@/lib/constants';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

interface ArchetypeDonutProps {
  applications: Application[];
}

const UNCLASSIFIED_COLOR = colors.overlay0;

export function ArchetypeDonut({ applications }: ArchetypeDonutProps) {
  if (applications.length === 0) {
    return (
      <Card className="border-surface1 bg-ctp-mantle">
        <CardHeader>
          <CardTitle style={{ color: colors.text }}>Archetype Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="py-12 text-center text-sm" style={{ color: colors.overlay1 }}>
            No applications yet.
          </p>
        </CardContent>
      </Card>
    );
  }

  // Group by archetype
  const grouped = new Map<string, number>();
  for (const app of applications) {
    const key = app.archetype ?? 'Unclassified';
    grouped.set(key, (grouped.get(key) ?? 0) + 1);
  }

  const data = Array.from(grouped.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const total = applications.length;

  function getColor(name: string): string {
    if (name === 'Unclassified') return UNCLASSIFIED_COLOR;
    return archetypeColors[name as Archetype] ?? colors.overlay1;
  }

  return (
    <Card className="border-surface1 bg-ctp-mantle">
      <CardHeader>
        <CardTitle style={{ color: colors.text }}>Archetype Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={2}
                strokeWidth={0}
              >
                {data.map((entry) => (
                  <Cell key={entry.name} fill={getColor(entry.name)} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: colors.surface0,
                  border: `1px solid ${colors.surface1}`,
                  borderRadius: 8,
                  color: colors.text,
                  fontSize: 12,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          {/* Center label */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <span
                className="block text-2xl font-bold tabular-nums"
                style={{ color: colors.text }}
              >
                {total}
              </span>
              <span
                className="block text-xs"
                style={{ color: colors.subtext0 }}
              >
                Total
              </span>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1">
          {data.map((entry) => (
            <div key={entry.name} className="flex items-center gap-1.5">
              <div
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: getColor(entry.name) }}
              />
              <span className="text-xs" style={{ color: colors.subtext0 }}>
                {entry.name}
              </span>
              <span
                className="text-xs font-semibold tabular-nums"
                style={{ color: colors.subtext1 }}
              >
                {entry.value}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
