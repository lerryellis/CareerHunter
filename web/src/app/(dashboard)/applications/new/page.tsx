'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { colors, statusOrder, statusLabel, archetypeColors } from '@/lib/constants';
import type { ApplicationStatus, Archetype } from '@/types/database';
import { ArrowLeft, Loader2, Plus } from 'lucide-react';

const archetypes: Archetype[] = [
  'LLMOps',
  'Agentic',
  'Technical PM',
  'Solutions Architect',
  'Forward Deployed',
  'Transformation',
];

function FormLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="mb-1.5 block text-sm font-medium" style={{ color: colors.subtext1 }}>
      {children}
      {required && <span style={{ color: colors.red }}> *</span>}
    </label>
  );
}

function inputStyles() {
  return {
    backgroundColor: colors.surface0,
    color: colors.text,
    border: `1px solid ${colors.surface1}`,
  };
}

export default function NewApplicationPage() {
  const router = useRouter();

  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [url, setUrl] = useState('');
  const [score, setScore] = useState('');
  const [status, setStatus] = useState<ApplicationStatus>('evaluated');
  const [archetype, setArchetype] = useState<Archetype | ''>('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!company.trim() || !role.trim()) {
      setError('Company and Role are required.');
      return;
    }

    setIsSubmitting(true);
    try {
      const body: Record<string, unknown> = {
        company: company.trim(),
        role: role.trim(),
        status,
      };

      if (url.trim()) body.url = url.trim();
      if (score !== '') body.score = parseFloat(score);
      if (archetype) body.archetype = archetype;
      if (notes.trim()) body.notes = notes.trim();

      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Request failed (${res.status})`);
      }

      router.push('/applications');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Back link */}
      <Link
        href="/applications"
        className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors hover:opacity-80"
        style={{ color: colors.blue }}
      >
        <ArrowLeft className="h-4 w-4" />
        Applications
      </Link>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: colors.text }}>
          Add Application
        </h1>
        <p className="mt-1 text-sm" style={{ color: colors.overlay1 }}>
          Manually add a new application to your pipeline.
        </p>
      </div>

      {/* Form Card */}
      <Card>
        <CardHeader>
          <CardTitle style={{ color: colors.text }}>Application Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Error */}
            {error && (
              <div
                className="rounded-lg px-4 py-3 text-sm"
                style={{
                  backgroundColor: `${colors.red}15`,
                  color: colors.red,
                  border: `1px solid ${colors.red}30`,
                }}
              >
                {error}
              </div>
            )}

            {/* Job URL */}
            <div>
              <FormLabel>Job URL</FormLabel>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg px-3 py-2 text-sm outline-none transition-colors focus:ring-2 focus:ring-primary/50"
                style={inputStyles()}
              />
            </div>

            {/* Company & Role row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <FormLabel required>Company</FormLabel>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Acme Corp"
                  required
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none transition-colors focus:ring-2 focus:ring-primary/50"
                  style={inputStyles()}
                />
              </div>
              <div>
                <FormLabel required>Role</FormLabel>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Senior Software Engineer"
                  required
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none transition-colors focus:ring-2 focus:ring-primary/50"
                  style={inputStyles()}
                />
              </div>
            </div>

            {/* Score & Status row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <FormLabel>Score (0 - 5)</FormLabel>
                <input
                  type="number"
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                  min={0}
                  max={5}
                  step={0.1}
                  placeholder="e.g. 4.2"
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none transition-colors focus:ring-2 focus:ring-primary/50"
                  style={inputStyles()}
                />
              </div>
              <div>
                <FormLabel>Status</FormLabel>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none transition-colors focus:ring-2 focus:ring-primary/50"
                  style={inputStyles()}
                >
                  {statusOrder.map((s) => (
                    <option key={s} value={s}>
                      {statusLabel[s]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Archetype */}
            <div>
              <FormLabel>Archetype</FormLabel>
              <select
                value={archetype}
                onChange={(e) => setArchetype(e.target.value as Archetype | '')}
                className="w-full rounded-lg px-3 py-2 text-sm outline-none transition-colors focus:ring-2 focus:ring-primary/50"
                style={inputStyles()}
              >
                <option value="">None</option>
                {archetypes.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            {/* Notes */}
            <div>
              <FormLabel>Notes</FormLabel>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any additional notes about this application..."
                rows={3}
                className="w-full resize-y rounded-lg px-3 py-2 text-sm outline-none transition-colors focus:ring-2 focus:ring-primary/50"
                style={inputStyles()}
              />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" data-icon="inline-start" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" data-icon="inline-start" />
                    Add Application
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/applications')}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
