'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { FunnelChart } from '@/components/pipeline/funnel-chart';
import { StatusColumns } from '@/components/pipeline/status-columns';
import { colors } from '@/lib/constants';
import type { Application } from '@/types/database';

export default function PipelinePage() {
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
    <div className="mx-auto max-w-7xl space-y-10 p-6">
      {/* Page title */}
      <div>
        <h1
          className="text-3xl font-bold tracking-tight"
          style={{ color: colors.text }}
        >
          Pipeline Flow
        </h1>
        <p
          className="mt-1 text-sm"
          style={{ color: colors.subtext0 }}
        >
          Track applications through every stage from evaluation to offer.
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
        <>
          {/* Funnel visualization */}
          <section
            className="rounded-xl border p-6"
            style={{
              backgroundColor: colors.mantle,
              borderColor: colors.surface0,
            }}
          >
            <h2
              className="mb-6 text-lg font-semibold"
              style={{ color: colors.subtext1 }}
            >
              Conversion Funnel
            </h2>
            <FunnelChart applications={applications} />
          </section>

          {/* Kanban columns */}
          <section>
            <h2
              className="mb-4 text-lg font-semibold"
              style={{ color: colors.subtext1 }}
            >
              Board View
            </h2>
            <StatusColumns applications={applications} />
          </section>
        </>
      )}
    </div>
  );
}
