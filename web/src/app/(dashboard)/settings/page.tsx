'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { colors, archetypeColors, archetypeDescriptions } from '@/lib/constants';
import type { Archetype } from '@/types/database';
import { Save, Loader2, CheckCircle, AlertCircle, User, Target, DollarSign, MapPin, Heart } from 'lucide-react';

const ALL_ARCHETYPES: Archetype[] = [
  'LLMOps',
  'Agentic',
  'Technical PM',
  'Solutions Architect',
  'Forward Deployed',
  'Transformation',
];

const FIT_LEVELS = ['high', 'medium', 'low'] as const;
type FitLevel = (typeof FIT_LEVELS)[number];

const CURRENCIES = ['USD', 'EUR', 'GBP'] as const;
const REMOTE_OPTIONS = ['remote-first', 'hybrid', 'flexible', 'on-site'] as const;
const COMPANY_SIZES = ['startup', '50-500', '500-5000', 'enterprise'] as const;

interface Profile {
  name: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
  primaryRoles: string;
  archetypePrefs: Record<Archetype, FitLevel>;
  targetMin: string;
  targetMax: string;
  currency: string;
  absoluteMin: string;
  remotePreference: string;
  maxOnsiteDays: string;
  openToRelocation: boolean;
  dealBreakers: string;
  preferredCompanySize: string;
}

function emptyProfile(): Profile {
  const archetypePrefs = {} as Record<Archetype, FitLevel>;
  for (const a of ALL_ARCHETYPES) {
    archetypePrefs[a] = 'medium';
  }
  return {
    name: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    github: '',
    website: '',
    primaryRoles: '',
    archetypePrefs,
    targetMin: '',
    targetMax: '',
    currency: 'USD',
    absoluteMin: '',
    remotePreference: 'flexible',
    maxOnsiteDays: '',
    openToRelocation: false,
    dealBreakers: '',
    preferredCompanySize: 'startup',
  };
}

function inputStyles() {
  return {
    backgroundColor: colors.surface0,
    color: colors.text,
    border: `1px solid ${colors.surface1}`,
  };
}

function FormLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-1.5 block text-sm font-medium" style={{ color: colors.subtext1 }}>
      {children}
    </label>
  );
}

function SectionIcon({ icon: Icon, color }: { icon: typeof User; color: string }) {
  return (
    <div
      className="flex h-7 w-7 items-center justify-center rounded-lg"
      style={{ backgroundColor: `${color}1A` }}
    >
      <Icon className="h-3.5 w-3.5" style={{ color }} />
    </div>
  );
}

type ToastType = 'success' | 'error';

export default function SettingsPage() {
  const [profile, setProfile] = useState<Profile>(emptyProfile());
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  const showToast = useCallback((message: string, type: ToastType) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch('/api/profile');
        if (res.ok) {
          const data = await res.json();
          setProfile((prev) => ({ ...prev, ...data }));
        }
      } catch {
        // API not available yet
      } finally {
        setIsLoading(false);
      }
    }
    loadProfile();
  }, []);

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setProfile((prev) => ({ ...prev, [key]: value }));
  }

  function updateArchetypePref(archetype: Archetype, level: FitLevel) {
    setProfile((prev) => ({
      ...prev,
      archetypePrefs: { ...prev.archetypePrefs, [archetype]: level },
    }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });

      if (!res.ok) {
        throw new Error('Failed to save profile');
      }

      showToast('Settings saved successfully.', 'success');
    } catch {
      showToast('Failed to save settings. Please try again.', 'error');
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: colors.overlay1 }} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: colors.text }}>
          Settings
        </h1>
        <p className="mt-1 text-sm" style={{ color: colors.overlay1 }}>
          Configure your profile and job search preferences.
        </p>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className="flex items-center gap-2 rounded-lg px-4 py-3 text-sm"
          style={{
            backgroundColor: toast.type === 'success' ? `${colors.green}15` : `${colors.red}15`,
            color: toast.type === 'success' ? colors.green : colors.red,
            border: `1px solid ${toast.type === 'success' ? colors.green : colors.red}30`,
          }}
        >
          {toast.type === 'success' ? (
            <CheckCircle className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          {toast.message}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* ---- Candidate Info ---- */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2.5" style={{ color: colors.text }}>
              <SectionIcon icon={User} color={colors.blue} />
              Candidate Info
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <FormLabel>Name</FormLabel>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => update('name', e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                  style={inputStyles()}
                />
              </div>
              <div>
                <FormLabel>Email</FormLabel>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => update('email', e.target.value)}
                  placeholder="jane@example.com"
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                  style={inputStyles()}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <FormLabel>Phone</FormLabel>
                <input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => update('phone', e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                  style={inputStyles()}
                />
              </div>
              <div>
                <FormLabel>Location</FormLabel>
                <input
                  type="text"
                  value={profile.location}
                  onChange={(e) => update('location', e.target.value)}
                  placeholder="San Francisco, CA"
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                  style={inputStyles()}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <FormLabel>LinkedIn</FormLabel>
                <input
                  type="text"
                  value={profile.linkedin}
                  onChange={(e) => update('linkedin', e.target.value)}
                  placeholder="linkedin.com/in/..."
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                  style={inputStyles()}
                />
              </div>
              <div>
                <FormLabel>GitHub</FormLabel>
                <input
                  type="text"
                  value={profile.github}
                  onChange={(e) => update('github', e.target.value)}
                  placeholder="github.com/..."
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                  style={inputStyles()}
                />
              </div>
              <div>
                <FormLabel>Website</FormLabel>
                <input
                  type="text"
                  value={profile.website}
                  onChange={(e) => update('website', e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                  style={inputStyles()}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ---- Target Roles ---- */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2.5" style={{ color: colors.text }}>
              <SectionIcon icon={Target} color={colors.mauve} />
              Target Roles
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <FormLabel>Primary Roles (comma-separated)</FormLabel>
              <input
                type="text"
                value={profile.primaryRoles}
                onChange={(e) => update('primaryRoles', e.target.value)}
                placeholder="ML Engineer, Solutions Architect, Technical PM"
                className="w-full rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                style={inputStyles()}
              />
            </div>

            <div>
              <FormLabel>Archetype Preferences</FormLabel>
              <div className="mt-2 space-y-2">
                {ALL_ARCHETYPES.map((archetype) => {
                  const aColor = archetypeColors[archetype];
                  return (
                    <div
                      key={archetype}
                      className="flex items-center justify-between rounded-lg px-3 py-2"
                      style={{
                        backgroundColor: `${aColor}08`,
                        border: `1px solid ${colors.surface1}`,
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: aColor }}
                        />
                        <span className="text-sm font-medium" style={{ color: colors.text }}>
                          {archetype}
                        </span>
                        <span className="text-xs" style={{ color: colors.overlay1 }}>
                          {archetypeDescriptions[archetype]}
                        </span>
                      </div>
                      <div className="flex gap-1">
                        {FIT_LEVELS.map((level) => {
                          const isActive = profile.archetypePrefs[archetype] === level;
                          const levelColor =
                            level === 'high' ? colors.green : level === 'medium' ? colors.yellow : colors.overlay0;
                          return (
                            <button
                              key={level}
                              type="button"
                              onClick={() => updateArchetypePref(archetype, level)}
                              className="rounded-md px-2 py-0.5 text-xs font-medium transition-colors"
                              style={{
                                backgroundColor: isActive ? `${levelColor}25` : 'transparent',
                                color: isActive ? levelColor : colors.overlay0,
                                border: `1px solid ${isActive ? `${levelColor}40` : colors.surface1}`,
                              }}
                            >
                              {level}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ---- Compensation ---- */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2.5" style={{ color: colors.text }}>
              <SectionIcon icon={DollarSign} color={colors.green} />
              Compensation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div>
                <FormLabel>Target Min</FormLabel>
                <input
                  type="number"
                  value={profile.targetMin}
                  onChange={(e) => update('targetMin', e.target.value)}
                  placeholder="120000"
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                  style={inputStyles()}
                />
              </div>
              <div>
                <FormLabel>Target Max</FormLabel>
                <input
                  type="number"
                  value={profile.targetMax}
                  onChange={(e) => update('targetMax', e.target.value)}
                  placeholder="180000"
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                  style={inputStyles()}
                />
              </div>
              <div>
                <FormLabel>Currency</FormLabel>
                <select
                  value={profile.currency}
                  onChange={(e) => update('currency', e.target.value)}
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                  style={inputStyles()}
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <FormLabel>Absolute Min</FormLabel>
                <input
                  type="number"
                  value={profile.absoluteMin}
                  onChange={(e) => update('absoluteMin', e.target.value)}
                  placeholder="100000"
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                  style={inputStyles()}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ---- Location Preferences ---- */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2.5" style={{ color: colors.text }}>
              <SectionIcon icon={MapPin} color={colors.peach} />
              Location Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <FormLabel>Remote Preference</FormLabel>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {REMOTE_OPTIONS.map((option) => {
                  const isActive = profile.remotePreference === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => update('remotePreference', option)}
                      className="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors"
                      style={{
                        backgroundColor: isActive ? colors.blue : `${colors.surface0}80`,
                        color: isActive ? colors.crust : colors.subtext1,
                      }}
                    >
                      {option.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <FormLabel>Max On-site Days (per week)</FormLabel>
                <input
                  type="number"
                  value={profile.maxOnsiteDays}
                  onChange={(e) => update('maxOnsiteDays', e.target.value)}
                  min={0}
                  max={5}
                  placeholder="2"
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                  style={inputStyles()}
                />
              </div>
              <div className="flex items-end">
                <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2">
                  <input
                    type="checkbox"
                    checked={profile.openToRelocation}
                    onChange={(e) => update('openToRelocation', e.target.checked)}
                    className="h-4 w-4 rounded accent-[var(--color-primary)]"
                  />
                  <span className="text-sm" style={{ color: colors.subtext1 }}>
                    Open to relocation
                  </span>
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ---- Lifestyle ---- */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2.5" style={{ color: colors.text }}>
              <SectionIcon icon={Heart} color={colors.pink} />
              Lifestyle
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <FormLabel>Deal Breakers (one per line)</FormLabel>
              <textarea
                value={profile.dealBreakers}
                onChange={(e) => update('dealBreakers', e.target.value)}
                placeholder={"No equity\nOn-call rotation\nTravel > 25%"}
                rows={4}
                className="w-full resize-y rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                style={inputStyles()}
              />
            </div>
            <div>
              <FormLabel>Preferred Company Size</FormLabel>
              <select
                value={profile.preferredCompanySize}
                onChange={(e) => update('preferredCompanySize', e.target.value)}
                className="w-full rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/50"
                style={inputStyles()}
              >
                {COMPANY_SIZES.map((size) => {
                  const labels: Record<string, string> = {
                    startup: 'Startup (< 50)',
                    '50-500': 'Small-Medium (50-500)',
                    '500-5000': 'Mid-size (500-5000)',
                    enterprise: 'Enterprise (5000+)',
                  };
                  return (
                    <option key={size} value={size}>
                      {labels[size]}
                    </option>
                  );
                })}
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Save button */}
        <div className="flex justify-end pb-8">
          <Button type="submit" disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" data-icon="inline-start" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" data-icon="inline-start" />
                Save Settings
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
