import { getScoreColor } from '@/lib/constants';

interface ScoreBadgeProps {
  score: number | null;
}

export function ScoreBadge({ score }: ScoreBadgeProps) {
  if (score === null) {
    return (
      <span className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium text-[#6c7086]">
        —
      </span>
    );
  }

  const color = getScoreColor(score);

  return (
    <span
      className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold tabular-nums"
      style={{
        backgroundColor: `${color}20`,
        color: color,
      }}
    >
      {score.toFixed(1)}/5
    </span>
  );
}
