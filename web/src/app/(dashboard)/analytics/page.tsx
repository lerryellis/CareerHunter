'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { colors } from '@/lib/constants';
import { ScoreHistogram } from '@/components/analytics/score-histogram';
import { ArchetypeDonut } from '@/components/analytics/archetype-donut';
import { TimelineChart } from '@/components/analytics/timeline-chart';
import { ScoreByArchetype } from '@/components/analytics/score-by-archetype';
import type { Application } from '@/types/database';

export default function AnalyticsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/applications');
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Failed to load applications.');
          return;
        }
        setApplications(data);
      } catch {
        setError('Failed to load applications.');
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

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

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin" style={{ color: colors.overlay1 }} />
        </div>
      ) : error ? (
        <p className="text-sm" style={{ color: colors.red }}>
          {error}
        </p>
      ) : (
        /* 2x2 chart grid */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ScoreHistogram applications={applications} />
          <ArchetypeDonut applications={applications} />
          <TimelineChart applications={applications} />
          <ScoreByArchetype applications={applications} />
        </div>
      )}
    </div>
  );
}
