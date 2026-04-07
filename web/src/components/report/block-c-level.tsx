import { Report } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { colors } from '@/lib/constants';

interface BlockCLevelProps {
  report: Report;
}

function getRiskColor(risk: string | null): string {
  if (!risk) return colors.overlay1;
  const lower = risk.toLowerCase();
  if (lower === 'low') return colors.green;
  if (lower === 'medium') return colors.yellow;
  if (lower === 'high') return colors.red;
  return colors.overlay1;
}

export function BlockCLevel({ report }: BlockCLevelProps) {
  const riskColor = getRiskColor(report.downlevel_risk);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold"
            style={{ backgroundColor: colors.mauve, color: colors.crust }}
          >
            C
          </span>
          <span>Level Strategy</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {report.level_strategy && (
          <p className="text-sm leading-relaxed" style={{ color: colors.subtext1 }}>
            {report.level_strategy}
          </p>
        )}
        {report.downlevel_risk && (
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium" style={{ color: colors.overlay1 }}>
              Downlevel Risk:
            </span>
            <span
              className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
              style={{
                backgroundColor: `${riskColor}20`,
                color: riskColor,
                border: `1px solid ${riskColor}40`,
              }}
            >
              {report.downlevel_risk}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
