import {
  FileText,
  Target,
  Trophy,
  Zap,
  FileDown,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface DashboardMetrics {
  totalApplications: number;
  averageScore: number;
  topScore: number;
  topScoreCompany: string;
  actionable: number;
  pdfsGenerated: number;
  interviewRate: number;
}

interface MetricsCardsProps {
  metrics: DashboardMetrics;
}

function scoreColor(score: number): string {
  if (score >= 4.0) return "text-ctp-green";
  if (score >= 3.5) return "text-ctp-yellow";
  return "text-ctp-red";
}

const cards = [
  {
    key: "totalApplications" as const,
    label: "Total Applications",
    icon: FileText,
    accent: false,
    format: (m: DashboardMetrics) => String(m.totalApplications),
  },
  {
    key: "averageScore" as const,
    label: "Average Score",
    icon: Target,
    accent: false,
    format: (m: DashboardMetrics) => m.averageScore.toFixed(1),
    colorFn: (m: DashboardMetrics) => scoreColor(m.averageScore),
  },
  {
    key: "topScore" as const,
    label: "Top Score",
    icon: Trophy,
    accent: true,
    format: (m: DashboardMetrics) => m.topScore.toFixed(1),
    subtitle: (m: DashboardMetrics) => m.topScoreCompany,
    colorFn: (m: DashboardMetrics) => scoreColor(m.topScore),
  },
  {
    key: "actionable" as const,
    label: "Actionable",
    icon: Zap,
    accent: true,
    format: (m: DashboardMetrics) => String(m.actionable),
  },
  {
    key: "pdfsGenerated" as const,
    label: "PDFs Generated",
    icon: FileDown,
    accent: false,
    format: (m: DashboardMetrics) => String(m.pdfsGenerated),
  },
  {
    key: "interviewRate" as const,
    label: "Interview Rate",
    icon: TrendingUp,
    accent: false,
    format: (m: DashboardMetrics) => `${m.interviewRate}%`,
  },
];

export function MetricsCards({ metrics }: MetricsCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;
        const valueColor = card.colorFn
          ? card.colorFn(metrics)
          : "text-foreground";
        const subtitle = card.subtitle ? card.subtitle(metrics) : null;

        return (
          <Card
            key={card.key}
            className={cn(
              "relative overflow-hidden",
              card.accent && "ring-1 ring-accent/30"
            )}
          >
            <CardContent className="flex flex-col gap-1 pt-1">
              <div className="flex items-center justify-between">
                <Icon className="h-4 w-4 text-muted-foreground" />
                {card.accent && (
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                )}
              </div>
              <p
                className={cn(
                  "text-2xl font-bold tracking-tight",
                  valueColor
                )}
              >
                {card.format(metrics)}
              </p>
              <p className="text-xs text-muted-foreground">{card.label}</p>
              {subtitle && (
                <p className="text-xs text-muted-foreground/70">{subtitle}</p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
