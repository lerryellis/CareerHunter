import { Report } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { colors, getScoreColor } from '@/lib/constants';

interface BlockBMatchProps {
  report: Report;
}

export function BlockBMatch({ report }: BlockBMatchProps) {
  const matches = report.cv_matches ?? [];
  const gaps = report.cv_gaps ?? [];
  const gapScore = report.gap_score;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-3">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold"
              style={{ backgroundColor: colors.green, color: colors.crust }}
            >
              B
            </span>
            <span>CV Match</span>
          </CardTitle>
          {gapScore !== null && (
            <span
              className="rounded-lg px-3 py-1 text-sm font-bold tabular-nums"
              style={{
                backgroundColor: `${getScoreColor(gapScore / 2)}20`,
                color: getScoreColor(gapScore / 2),
              }}
            >
              Gap Score: {gapScore}/10
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {matches.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-semibold" style={{ color: colors.green }}>
              Matches
            </h4>
            <div className="space-y-2">
              {matches.map((match, i) => (
                <div
                  key={i}
                  className="rounded-lg p-3"
                  style={{
                    borderLeft: `3px solid ${colors.green}`,
                    backgroundColor: `${colors.surface0}60`,
                  }}
                >
                  <p className="text-sm font-medium" style={{ color: colors.text }}>
                    {match.requirement}
                  </p>
                  <p className="mt-1 text-xs" style={{ color: colors.subtext0 }}>
                    {match.cv_line}
                  </p>
                  <span
                    className="mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium capitalize"
                    style={{
                      backgroundColor:
                        match.strength === 'strong'
                          ? `${colors.green}20`
                          : match.strength === 'moderate'
                            ? `${colors.yellow}20`
                            : `${colors.peach}20`,
                      color:
                        match.strength === 'strong'
                          ? colors.green
                          : match.strength === 'moderate'
                            ? colors.yellow
                            : colors.peach,
                    }}
                  >
                    {match.strength}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {gaps.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-semibold" style={{ color: colors.yellow }}>
              Gaps
            </h4>
            <div className="space-y-2">
              {gaps.map((gap, i) => (
                <div
                  key={i}
                  className="rounded-lg p-3"
                  style={{
                    borderLeft: `3px solid ${colors.yellow}`,
                    backgroundColor: `${colors.surface0}60`,
                  }}
                >
                  <p className="text-sm font-medium" style={{ color: colors.text }}>
                    {gap.gap}
                  </p>
                  <p className="mt-1 text-xs" style={{ color: colors.subtext0 }}>
                    {gap.mitigation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
