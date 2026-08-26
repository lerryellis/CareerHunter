'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Application, ApplicationStatus } from '@/types/database';
import { filterTabs, statusColors, getScoreColor, archetypeColors, colors } from '@/lib/constants';
import { StatusSelect } from '@/components/applications/status-select';
import { ScoreBadge } from '@/components/applications/score-badge';
import { ArchetypeBadge } from '@/components/applications/archetype-badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Search, ArrowUpDown, ArrowUp, ArrowDown, Check, Plus, Loader2 } from 'lucide-react';

type SortKey = 'number' | 'date' | 'company' | 'role' | 'score' | 'status' | 'archetype' | 'has_pdf' | 'notes';
type SortDir = 'asc' | 'desc';

function getFilteredApplications(apps: Application[], filter: string, search: string): Application[] {
  let filtered = apps;

  // Apply tab filter
  switch (filter) {
    case 'evaluated':
      filtered = filtered.filter((a) => a.status === 'evaluated');
      break;
    case 'applied':
      filtered = filtered.filter((a) => a.status === 'applied');
      break;
    case 'interview':
      filtered = filtered.filter((a) => a.status === 'interview');
      break;
    case 'top':
      filtered = filtered.filter((a) => a.score !== null && a.score >= 4);
      break;
    case 'skip':
      filtered = filtered.filter((a) => a.status === 'skip' || a.status === 'discarded');
      break;
    default:
      break;
  }

  // Apply search
  if (search.trim()) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (a) =>
        a.company.toLowerCase().includes(q) ||
        a.role.toLowerCase().includes(q)
    );
  }

  return filtered;
}

function getTabCount(apps: Application[], filter: string): number {
  return getFilteredApplications(apps, filter, '').length;
}

function sortApplications(apps: Application[], key: SortKey, dir: SortDir): Application[] {
  return [...apps].sort((a, b) => {
    let aVal: string | number | boolean | null;
    let bVal: string | number | boolean | null;

    switch (key) {
      case 'number':
        aVal = a.number;
        bVal = b.number;
        break;
      case 'date':
        aVal = a.date;
        bVal = b.date;
        break;
      case 'company':
        aVal = a.company.toLowerCase();
        bVal = b.company.toLowerCase();
        break;
      case 'role':
        aVal = a.role.toLowerCase();
        bVal = b.role.toLowerCase();
        break;
      case 'score':
        aVal = a.score ?? -1;
        bVal = b.score ?? -1;
        break;
      case 'status':
        aVal = a.status;
        bVal = b.status;
        break;
      case 'archetype':
        aVal = a.archetype ?? '';
        bVal = b.archetype ?? '';
        break;
      case 'has_pdf':
        aVal = a.has_pdf ? 1 : 0;
        bVal = b.has_pdf ? 1 : 0;
        break;
      case 'notes':
        aVal = a.notes ?? '';
        bVal = b.notes ?? '';
        break;
      default:
        return 0;
    }

    if (aVal < bVal) return dir === 'asc' ? -1 : 1;
    if (aVal > bVal) return dir === 'asc' ? 1 : -1;
    return 0;
  });
}

const columns: { key: SortKey; label: string; className?: string }[] = [
  { key: 'number', label: '#', className: 'w-12' },
  { key: 'date', label: 'Date', className: 'w-28' },
  { key: 'company', label: 'Company' },
  { key: 'role', label: 'Role' },
  { key: 'score', label: 'Score', className: 'w-24' },
  { key: 'status', label: 'Status', className: 'w-28' },
  { key: 'archetype', label: 'Archetype', className: 'w-36' },
  { key: 'has_pdf', label: 'PDF', className: 'w-16' },
  { key: 'notes', label: 'Notes', className: 'w-20' },
];

export default function ApplicationsPage() {
  const router = useRouter();
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('number');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  useEffect(() => {
    async function loadApplications() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const res = await fetch('/api/applications');
        const data = await res.json();
        if (!res.ok) {
          setLoadError(data.error || 'Failed to load applications.');
          return;
        }
        setApplications(data);
      } catch {
        setLoadError('Failed to load applications.');
      } finally {
        setIsLoading(false);
      }
    }
    loadApplications();
  }, []);

  function handleStatusUpdate(appId: number, newStatus: ApplicationStatus) {
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: newStatus } : a))
    );
  }

  const filtered = useMemo(
    () => getFilteredApplications(applications, activeTab, search),
    [applications, activeTab, search]
  );

  const sorted = useMemo(
    () => sortApplications(filtered, sortKey, sortDir),
    [filtered, sortKey, sortDir]
  );

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  }

  function SortIcon({ columnKey }: { columnKey: SortKey }) {
    if (sortKey !== columnKey) {
      return <ArrowUpDown className="ml-1 inline h-3 w-3 opacity-30" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="ml-1 inline h-3 w-3" style={{ color: colors.blue }} />
    ) : (
      <ArrowDown className="ml-1 inline h-3 w-3" style={{ color: colors.blue }} />
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: colors.text }}>
            Applications
          </h1>
          <p className="text-sm" style={{ color: colors.overlay1 }}>
            Track and manage your job applications
          </p>
        </div>
        <Link
          href="/applications/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Application
        </Link>
      </div>

      {actionError && (
        <div
          className="rounded-lg p-3 text-sm"
          style={{ backgroundColor: `${colors.red}15`, color: colors.red }}
        >
          {actionError}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {filterTabs.map((tab) => {
          const count = getTabCount(applications, tab.key);
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors"
              style={{
                backgroundColor: isActive ? colors.blue : `${colors.surface0}80`,
                color: isActive ? colors.crust : colors.subtext1,
              }}
            >
              {tab.label}{' '}
              <span
                className="ml-1 text-xs opacity-80"
                style={{ color: isActive ? colors.crust : colors.overlay0 }}
              >
                ({count})
              </span>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
          style={{ color: colors.overlay0 }}
        />
        <input
          type="text"
          placeholder="Search company or role..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg py-2 pl-10 pr-3 text-sm outline-none transition-colors placeholder:text-[#6c7086] focus:ring-2"
          style={{
            backgroundColor: colors.surface0,
            color: colors.text,
            borderColor: colors.surface1,
            border: `1px solid ${colors.surface1}`,
          }}
        />
      </div>

      {/* Table */}
      <div
        className="overflow-hidden rounded-xl"
        style={{
          backgroundColor: `${colors.surface0}40`,
          border: `1px solid ${colors.surface1}`,
        }}
      >
        <Table>
          <TableHeader>
            <TableRow
              className="border-b hover:bg-transparent"
              style={{ borderColor: colors.surface1 }}
            >
              {columns.map((col) => (
                <TableHead
                  key={col.key}
                  className={`cursor-pointer select-none ${col.className ?? ''}`}
                  onClick={() => handleSort(col.key)}
                  style={{ color: colors.overlay1 }}
                >
                  {col.label}
                  <SortIcon columnKey={col.key} />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="py-12 text-center">
                  <Loader2 className="mx-auto h-5 w-5 animate-spin" style={{ color: colors.overlay1 }} />
                </TableCell>
              </TableRow>
            ) : loadError ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="py-12 text-center text-sm"
                  style={{ color: colors.red }}
                >
                  {loadError}
                </TableCell>
              </TableRow>
            ) : sorted.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="py-12 text-center text-sm"
                  style={{ color: colors.overlay0 }}
                >
                  No applications found.
                </TableCell>
              </TableRow>
            ) : (
              sorted.map((app) => (
                <TableRow
                  key={app.id}
                  className="cursor-pointer border-b transition-colors"
                  style={{ borderColor: `${colors.surface1}60` }}
                  onClick={() => router.push(`/applications/${app.id}`)}
                >
                  <TableCell
                    className="font-mono text-xs tabular-nums"
                    style={{ color: colors.overlay1 }}
                  >
                    {app.number}
                  </TableCell>
                  <TableCell
                    className="text-xs tabular-nums"
                    style={{ color: colors.subtext0 }}
                  >
                    {app.date}
                  </TableCell>
                  <TableCell className="font-medium" style={{ color: colors.text }}>
                    {app.company}
                  </TableCell>
                  <TableCell style={{ color: colors.subtext1 }}>
                    {app.role}
                  </TableCell>
                  <TableCell>
                    <ScoreBadge score={app.score} />
                  </TableCell>
                  <TableCell>
                    <StatusSelect
                      applicationId={app.id}
                      currentStatus={app.status}
                      onUpdate={(newStatus) => handleStatusUpdate(app.id, newStatus)}
                      onError={setActionError}
                    />
                  </TableCell>
                  <TableCell>
                    <ArchetypeBadge archetype={app.archetype} />
                  </TableCell>
                  <TableCell>
                    {app.has_pdf && (
                      <Check className="h-4 w-4" style={{ color: colors.green }} />
                    )}
                  </TableCell>
                  <TableCell>
                    {app.notes && (
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: colors.yellow }}
                        title={app.notes}
                      />
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
