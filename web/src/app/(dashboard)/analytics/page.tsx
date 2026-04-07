'use client';

import { sampleApplications } from '@/lib/sample-data';
import { colors } from '@/lib/constants';
import { ScoreHistogram } from '@/components/analytics/score-histogram';
import { ArchetypeDonut } from '@/components/analytics/archetype-donut';
import { TimelineChart } from '@/components/analytics/timeline-chart';
import { ScoreByArchetype } from '@/components/analytics/score-by-archetype';

export default function AnalyticsPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 p-6">
      {/* Page title */}
      <div>
        <h1
          className="text-3xl font-bold tracking-tight"
          style={{ color: colors.text }}
        >
          Analytics
        </h1>
        <p
          className="mt-1 text-sm"
          style={{ color: colors.subtext0 }}
        >
          Visualize scoring patterns, archetype distribution, and application trends.
        </p>
      </div>

      {/* 2x2 chart grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ScoreHistogram applications={sampleApplications} />
        <ArchetypeDonut applications={sampleApplications} />
        <TimelineChart applications={sampleApplications} />
        <ScoreByArchetype applications={sampleApplications} />
      </div>
    </div>
  );
}
