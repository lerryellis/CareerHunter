import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { Application } from "@/types/database";
import { statusColors, statusLabel } from "@/lib/constants";

interface RecentApplicationsProps {
  applications: Application[];
}

function scoreColor(score: number | null): string {
  if (score === null) return "text-muted-foreground";
  if (score >= 4.0) return "text-ctp-green";
  if (score >= 3.5) return "text-ctp-yellow";
  return "text-ctp-red";
}

export function RecentApplications({ applications }: RecentApplicationsProps) {
  const recent = [...applications]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div>
      <h3 className="mb-3 text-sm font-medium text-foreground">
        Recent Applications
      </h3>
      <Table>
        <TableHeader>
          <TableRow className="border-border hover:bg-transparent">
            <TableHead className="text-xs text-muted-foreground">
              Date
            </TableHead>
            <TableHead className="text-xs text-muted-foreground">
              Company
            </TableHead>
            <TableHead className="text-xs text-muted-foreground">
              Role
            </TableHead>
            <TableHead className="text-xs text-muted-foreground text-right">
              Score
            </TableHead>
            <TableHead className="text-xs text-muted-foreground text-right">
              Status
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {recent.map((app) => (
            <TableRow key={app.id} className="border-border">
              <TableCell className="text-xs text-muted-foreground">
                {new Date(app.date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </TableCell>
              <TableCell className="text-sm font-medium text-foreground">
                {app.company}
              </TableCell>
              <TableCell className="max-w-[140px] truncate text-xs text-muted-foreground">
                {app.role}
              </TableCell>
              <TableCell
                className={cn(
                  "text-right text-sm font-mono font-medium",
                  scoreColor(app.score)
                )}
              >
                {app.score !== null ? app.score.toFixed(1) : "--"}
              </TableCell>
              <TableCell className="text-right">
                <span
                  className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
                  style={{
                    backgroundColor: statusColors[app.status] + "1a",
                    color: statusColors[app.status],
                  }}
                >
                  {statusLabel[app.status]}
                </span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
