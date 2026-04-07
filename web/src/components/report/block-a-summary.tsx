import { Report } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { colors } from '@/lib/constants';

interface BlockASummaryProps {
  report: Report;
}

const fields: { key: keyof Report; label: string }[] = [
  { key: 'archetype', label: 'Archetype' },
  { key: 'domain', label: 'Domain' },
  { key: 'function', label: 'Function' },
  { key: 'seniority', label: 'Seniority' },
  { key: 'remote', label: 'Remote' },
  { key: 'team_size', label: 'Team Size' },
];

export function BlockASummary({ report }: BlockASummaryProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold"
            style={{ backgroundColor: colors.blue, color: colors.crust }}
          >
            A
          </span>
          <span>Role Summary</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {report.tldr && (
          <p
            className="rounded-lg p-3 text-sm leading-relaxed italic"
            style={{ backgroundColor: `${colors.surface0}80`, color: colors.subtext1 }}
          >
            {report.tldr}
          </p>
        )}
        <div className="overflow-hidden rounded-lg" style={{ border: `1px solid ${colors.surface1}` }}>
          <table className="w-full text-sm">
            <tbody>
              {fields.map(({ key, label }) => {
                const value = report[key];
                if (!value) return null;
                return (
                  <tr
                    key={key}
                    className="border-b last:border-b-0"
                    style={{ borderColor: colors.surface1 }}
                  >
                    <td
                      className="px-3 py-2 font-medium"
                      style={{ color: colors.overlay1, width: '120px' }}
                    >
                      {label}
                    </td>
                    <td className="px-3 py-2" style={{ color: colors.text }}>
                      {String(value)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
