'use client';

import { sampleApplications } from '@/lib/sample-data';
import { FunnelChart } from '@/components/pipeline/funnel-chart';
import { StatusColumns } from '@/components/pipeline/status-columns';
import { colors } from '@/lib/constants';

export default function PipelinePage() {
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
        <FunnelChart applications={sampleApplications} />
      </section>

      {/* Kanban columns */}
      <section>
        <h2
          className="mb-4 text-lg font-semibold"
          style={{ color: colors.subtext1 }}
        >
          Board View
        </h2>
        <StatusColumns applications={sampleApplications} />
      </section>
    </div>
  );
}
