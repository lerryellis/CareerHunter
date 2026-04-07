import { Archetype } from '@/types/database';
import { archetypeColors } from '@/lib/constants';

interface ArchetypeBadgeProps {
  archetype: Archetype | null;
}

export function ArchetypeBadge({ archetype }: ArchetypeBadgeProps) {
  if (!archetype) return null;

  const color = archetypeColors[archetype];

  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium leading-tight"
      style={{
        backgroundColor: `${color}18`,
        color: color,
        border: `1px solid ${color}30`,
      }}
    >
      {archetype}
    </span>
  );
}
