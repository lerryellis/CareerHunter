'use client';

import { useState, useRef, useEffect } from 'react';
import { ApplicationStatus } from '@/types/database';
import { statusColors, statusOrder, statusLabel } from '@/lib/constants';
import { colors } from '@/lib/constants';
import { Loader2 } from 'lucide-react';

interface StatusSelectProps {
  applicationId: number;
  currentStatus: ApplicationStatus;
  onUpdate: (newStatus: ApplicationStatus) => void;
  onError?: (message: string) => void;
}

export function StatusSelect({ applicationId, currentStatus, onUpdate, onError }: StatusSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function handleSelect(status: ApplicationStatus) {
    if (status === currentStatus) {
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`/api/applications/${applicationId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to update status');
      }

      onUpdate(status);
    } catch (err) {
      console.error('Status update failed:', err);
      onError?.(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setIsLoading(false);
      setIsOpen(false);
    }
  }

  const color = statusColors[currentStatus];

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
        disabled={isLoading}
        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-opacity hover:opacity-80"
        style={{
          backgroundColor: `${color}20`,
          color: color,
          border: `1px solid ${color}40`,
        }}
      >
        {isLoading ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: color }}
          />
        )}
        {statusLabel[currentStatus]}
      </button>

      {isOpen && (
        <div
          className="absolute left-0 top-full z-50 mt-1 min-w-[160px] rounded-lg py-1 shadow-lg"
          style={{
            backgroundColor: colors.surface0,
            border: `1px solid ${colors.surface1}`,
          }}
        >
          {statusOrder.map((status) => {
            const sColor = statusColors[status];
            const isActive = status === currentStatus;
            return (
              <button
                key={status}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelect(status);
                }}
                className="flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-xs transition-colors"
                style={{
                  color: isActive ? sColor : colors.subtext1,
                  backgroundColor: isActive ? `${sColor}15` : 'transparent',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    (e.currentTarget as HTMLButtonElement).style.backgroundColor = `${colors.surface1}`;
                  }
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = isActive ? `${sColor}15` : 'transparent';
                }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: sColor }}
                />
                <span className="font-medium">{statusLabel[status]}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
