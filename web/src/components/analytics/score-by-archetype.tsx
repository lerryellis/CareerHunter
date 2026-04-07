'use client';

import { Application, Archetype } from '@/types/database';
import { colors, archetypeColors } from '@/lib/constants';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ErrorBar,
} from 'recharts';

interface ScoreByArchetypeProps {
  applications: Application[];
}

export function ScoreByArchetype({ applications }: ScoreByArchetypeProps) {
  const scored = applications.filter((a) => a.score !== null && a.archetype !== null);

  if (scored.length === 0) {
    return (
      <Card className="border-surface1 bg-ctp-mantle">
        <CardHeader>
          <CardTitle style={{ color: colors.text }}>Average Score by Archetype</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="py-12 text-center text-sm" style={{ color: colors.overlay1 }}>
            No scored applications with archetypes yet.
          </p>
        </CardContent>
      </Card>
    );
  }

  // Group by archetype
  const grouped = new Map<string, number[]>();
  for (const app of scored) {
    const key = app.archetype!;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(app.score!);
  }

  const data = Array.from(grouped.entries())
    .map(([name, scores]) => {
      const avg = scores.reduce((s, v) => s + v, 0) / scores.length;
      const min = Math.min(...scores);
      const max = Math.max(...scores);
      return {
        name,
        avg: Math.round(avg * 100) / 100,
        errorLow: Math.round((avg - min) * 100) / 100,
        errorHigh: Math.round((max - avg) * 100) / 100,
        color: archetypeColors[name as Archetype] ?? colors.overlay1,
      };
    })
    .sort((a, b) => b.avg - a.avg);

  return (
    <Card className="border-surface1 bg-ctp-mantle">
      <CardHeader>
        <CardTitle style={{ color: colors.text }}>Average Score by Archetype</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={colors.surface1} />
            <XAxis
              dataKey="name"
              tick={{ fill: colors.subtext0, fontSize: 11 }}
              axisLine={{ stroke: colors.surface1 }}
              tickLine={false}
              interval={0}
              angle={-20}
              textAnchor="end"
              height={50}
            />
            <YAxis
              domain={[0, 5]}
              ticks={[0, 1, 2, 3, 4, 5]}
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
              formatter={(value) => [Number(value).toFixed(2), 'Avg Score']}
            />
            <Bar dataKey="avg" radius={[4, 4, 0, 0]}>
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
              <ErrorBar
                dataKey="errorHigh"
                direction="y"
                width={4}
                stroke={colors.overlay2}
                strokeWidth={1.5}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
