import { Report } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { colors, getScoreColor } from '@/lib/constants';

interface BlockDCompProps {
  report: Report;
}

const rangeItems: { key: keyof Report; label: string; icon: string }[] = [
  { key: 'market_range', label: 'Market Range', icon: 'M' },
  { key: 'company_range', label: 'Company Range', icon: 'C' },
  { key: 'target_range', label: 'Target Range', icon: 'T' },
];

export function BlockDComp({ report }: BlockDCompProps) {
  const compScore = report.comp_score;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-3">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold"
              style={{ backgroundColor: colors.peach, color: colors.crust }}
            >
              D
            </span>
            <span>Compensation</span>
          </CardTitle>
          {compScore !== null && (
            <span
              className="rounded-lg px-3 py-1 text-sm font-bold tabular-nums"
              style={{
                backgroundColor: `${getScoreColor(compScore / 2)}20`,
                color: getScoreColor(compScore / 2),
              }}
            >
              Comp Score: {compScore}/10
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-3">
          {rangeItems.map(({ key, label, icon }) => {
            const value = report[key];
            if (!value) return null;
            return (
              <div
                key={key}
                className="rounded-lg p-3"
                style={{
                  backgroundColor: `${colors.surface0}80`,
                  border: `1px solid ${colors.surface1}`,
                }}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold"
                    style={{ backgroundColor: `${colors.peach}30`, color: colors.peach }}
                  >
                    {icon}
                  </span>
                  <span className="text-xs font-medium" style={{ color: colors.overlay1 }}>
                    {label}
                  </span>
                </div>
                <p className="mt-2 text-sm font-semibold" style={{ color: colors.text }}>
                  {String(value)}
                </p>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
