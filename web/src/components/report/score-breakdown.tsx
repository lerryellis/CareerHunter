'use client';

import { Report } from '@/types/database';
import { scoringDimensions, colors, getScoreColor } from '@/lib/constants';

interface ScoreBreakdownProps {
  report: Report;
}

export function ScoreBreakdown({ report }: ScoreBreakdownProps) {
  const finalScore = report.final_score;

  return (
    <div className="space-y-4">
      {/* Final Score */}
      {finalScore !== null && (
        <div className="flex items-center justify-between rounded-lg p-3" style={{ backgroundColor: `${colors.surface0}80` }}>
          <span className="text-sm font-semibold" style={{ color: colors.text }}>
            Final Score
          </span>
          <span
            className="text-2xl font-bold tabular-nums"
            style={{ color: getScoreColor(finalScore) }}
          >
            {finalScore.toFixed(1)}
          </span>
        </div>
      )}

      {/* Dimension Bars */}
      <div className="space-y-2.5">
        {scoringDimensions.map((dim) => {
          const value = (report[dim.key as keyof Report] as number | null) ?? 0;
          const color = getScoreColor(value / 2); // Convert 10-scale to 5-scale for color

          return (
            <div key={dim.key} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: colors.overlay1 }}>
                  {dim.label}
                </span>
                <span
                  className="text-xs font-semibold tabular-nums"
                  style={{ color }}
                >
                  {value}/10
                </span>
              </div>
              <div
                className="h-2 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: colors.surface0 }}
              >
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${(value / 10) * 100}%`,
                    backgroundColor: color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
