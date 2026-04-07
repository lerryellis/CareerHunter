import { Report } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { colors } from '@/lib/constants';

interface BlockEPersonalProps {
  report: Report;
}

export function BlockEPersonal({ report }: BlockEPersonalProps) {
  const cvChanges = report.cv_changes ?? [];
  const linkedinChanges = report.linkedin_changes ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold"
            style={{ backgroundColor: colors.pink, color: colors.crust }}
          >
            E
          </span>
          <span>Personalization</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 md:grid-cols-2">
          {/* CV Changes */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold" style={{ color: colors.lavender }}>
              CV Changes
            </h4>
            {cvChanges.length > 0 ? (
              <ol className="space-y-2">
                {cvChanges.map((change, i) => (
                  <li
                    key={i}
                    className="flex gap-3 rounded-lg p-2.5 text-sm"
                    style={{ backgroundColor: `${colors.surface0}60` }}
                  >
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                      style={{ backgroundColor: `${colors.lavender}25`, color: colors.lavender }}
                    >
                      {i + 1}
                    </span>
                    <span style={{ color: colors.subtext1 }}>{change}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm" style={{ color: colors.overlay0 }}>No CV changes suggested.</p>
            )}
          </div>

          {/* LinkedIn Changes */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold" style={{ color: colors.sapphire }}>
              LinkedIn Changes
            </h4>
            {linkedinChanges.length > 0 ? (
              <ol className="space-y-2">
                {linkedinChanges.map((change, i) => (
                  <li
                    key={i}
                    className="flex gap-3 rounded-lg p-2.5 text-sm"
                    style={{ backgroundColor: `${colors.surface0}60` }}
                  >
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                      style={{ backgroundColor: `${colors.sapphire}25`, color: colors.sapphire }}
                    >
                      {i + 1}
                    </span>
                    <span style={{ color: colors.subtext1 }}>{change}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm" style={{ color: colors.overlay0 }}>No LinkedIn changes suggested.</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
