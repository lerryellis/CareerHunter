'use client';

import { Report } from '@/types/database';
import { scoringDimensions, colors } from '@/lib/constants';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from 'recharts';

interface ScoreRadarProps {
  report: Report;
}

export function ScoreRadar({ report }: ScoreRadarProps) {
  const data = scoringDimensions.map((dim) => ({
    dimension: dim.label,
    value: (report[dim.key as keyof Report] as number | null) ?? 0,
    fullMark: 10,
  }));

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid
            stroke={colors.surface1}
            strokeDasharray="3 3"
          />
          <PolarAngleAxis
            dataKey="dimension"
            tick={{
              fill: colors.overlay1,
              fontSize: 10,
            }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 10]}
            tick={{
              fill: colors.overlay0,
              fontSize: 9,
            }}
            tickCount={6}
            stroke={colors.surface1}
          />
          <Radar
            name="Score"
            dataKey="value"
            stroke={colors.blue}
            fill={colors.blue}
            fillOpacity={0.3}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
