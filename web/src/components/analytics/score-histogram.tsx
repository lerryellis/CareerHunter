'use client';

import { Application } from '@/types/database';
import { colors, getScoreColor } from '@/lib/constants';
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
} from 'recharts';

interface ScoreHistogramProps {
  applications: Application[];
}

const bins = [
  { label: '0-1', min: 0, max: 1 },
  { label: '1-2', min: 1, max: 2 },
  { label: '2-3', min: 2, max: 3 },
  { label: '3-4', min: 3, max: 4 },
  { label: '4-5', min: 4, max: 5 },
];

function binColor(label: string): string {
  switch (label) {
    case '0-1':
      return colors.red;
    case '1-2':
      return colors.peach;
    case '2-3':
      return colors.yellow;
    case '3-4':
      return colors.teal;
    case '4-5':
      return colors.green;
    default:
      return colors.overlay0;
  }
}

export function ScoreHistogram({ applications }: ScoreHistogramProps) {
  const scored = applications.filter((a) => a.score !== null);

  const data = bins.map((bin) => ({
    name: bin.label,
    count: scored.filter(
      (a) => (a.score ?? 0) >= bin.min && (a.score ?? 0) < (bin.max === 5 ? 5.01 : bin.max)
    ).length,
  }));

  if (scored.length === 0) {
    return (
      <Card className="border-surface1 bg-ctp-mantle">
        <CardHeader>
          <CardTitle style={{ color: colors.text }}>Score Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="py-12 text-center text-sm" style={{ color: colors.overlay1 }}>
            No scored applications yet.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-surface1 bg-ctp-mantle">
      <CardHeader>
        <CardTitle style={{ color: colors.text }}>Score Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={colors.surface1} />
            <XAxis
              dataKey="name"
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
              cursor={{ fill: colors.surface0 + '60' }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {data.map((entry) => (
                <Cell key={entry.name} fill={binColor(entry.name)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
