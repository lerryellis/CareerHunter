import { ApplicationStatus } from '@/types/database';
import { statusColors } from '@/lib/constants';

interface StatusBadgeProps {
  status: ApplicationStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const color = statusColors[status];
  const label = status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <span
      className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
      style={{
        backgroundColor: `${color}20`,
        color: color,
        border: `1px solid ${color}40`,
      }}
    >
      {label}
    </span>
  );
}
