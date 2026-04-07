'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { colors } from '@/lib/constants';
import {
  Search,
  ExternalLink,
  Plus,
  Loader2,
  Globe,
  Briefcase,
  MapPin,
  Building,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import Link from 'next/link';

interface JobResult {
  title: string;
  url: string;
  company?: string;
  location?: string;
}

interface ScanResult {
  jobs: JobResult[];
  total: number;
  source: string;
}

// Pre-built search URLs for popular job boards
const quickSearches = [
  {
    name: 'Indeed',
    buildUrl: (q: string) => `https://www.indeed.com/jobs?q=${encodeURIComponent(q)}`,
    icon: '🔍',
  },
  {
    name: 'LinkedIn',
    buildUrl: (q: string) => `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(q)}`,
    icon: '💼',
  },
  {
    name: 'Glassdoor',
    buildUrl: (q: string) => `https://www.glassdoor.com/Job/jobs.htm?sc.keyword=${encodeURIComponent(q)}`,
    icon: '🏢',
  },
  {
    name: 'RemoteOK',
    buildUrl: (q: string) => `https://remoteok.com/remote-${q.replace(/\s+/g, '-').toLowerCase()}-jobs`,
    icon: '🌍',
  },
  {
    name: 'We Work Remotely',
    buildUrl: (q: string) => `https://weworkremotely.com/remote-jobs/search?term=${encodeURIComponent(q)}`,
    icon: '🏠',
  },
  {
    name: 'Wellfound',
    buildUrl: (q: string) => `https://wellfound.com/jobs?q=${encodeURIComponent(q)}`,
    icon: '🚀',
  },
];

export default function ScannerPage() {
  const [url, setUrl] = useState('');
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<ScanResult | null>(null);
  const [error, setError] = useState('');
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());

  async function handleScan(scanUrl?: string) {
    const targetUrl = scanUrl || url;
    if (!targetUrl || !keyword) {
      setError('Please enter both a URL and a keyword.');
      return;
    }

    setLoading(true);
    setError('');
    setResults(null);

    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl, keyword }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to scan');
        return;
      }

      setResults(data);

      if (data.total === 0) {
        setError(`No jobs matching "${keyword}" found on this page. Try a different URL or keyword.`);
      }
    } catch (err) {
      setError('Failed to scan. The site may block automated requests.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveJob(job: JobResult) {
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company: job.company || new URL(job.url).hostname.replace('www.', ''),
          role: job.title,
          url: job.url,
          status: 'evaluated',
          notes: `Found via scanner from ${results?.source}`,
        }),
      });

      if (res.ok) {
        setSavedJobs(prev => new Set(prev).add(job.url));
      }
    } catch {
      // silently fail
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold" style={{ color: colors.text }}>
          Job Scanner
        </h1>
        <p className="text-sm" style={{ color: colors.overlay1 }}>
          Point to any job board, filter by role, and save matches to your tracker
        </p>
      </div>

      {/* Search Form */}
      <Card style={{ backgroundColor: colors.mantle, borderColor: colors.surface1 }}>
        <CardContent className="pt-6">
          <div className="space-y-4">
            {/* Keyword Input */}
            <div>
              <label className="mb-1.5 block text-sm font-medium" style={{ color: colors.subtext1 }}>
                Role / Keyword
              </label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: colors.overlay0 }} />
                <input
                  type="text"
                  placeholder='e.g. "customer support", "data engineer", "product manager"'
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleScan()}
                  className="w-full rounded-lg py-2.5 pl-10 pr-3 text-sm outline-none transition-colors focus:ring-2"
                  style={{
                    backgroundColor: colors.surface0,
                    color: colors.text,
                    border: `1px solid ${colors.surface1}`,
                  }}
                />
              </div>
            </div>

            {/* URL Input */}
            <div>
              <label className="mb-1.5 block text-sm font-medium" style={{ color: colors.subtext1 }}>
                Job Board URL
              </label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: colors.overlay0 }} />
                <input
                  type="url"
                  placeholder="https://company.com/careers or any job board URL"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleScan()}
                  className="w-full rounded-lg py-2.5 pl-10 pr-3 text-sm outline-none transition-colors focus:ring-2"
                  style={{
                    backgroundColor: colors.surface0,
                    color: colors.text,
                    border: `1px solid ${colors.surface1}`,
                  }}
                />
              </div>
            </div>

            {/* Scan Button */}
            <button
              onClick={() => handleScan()}
              disabled={loading || !keyword}
              className="flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-colors disabled:opacity-50"
              style={{ backgroundColor: colors.blue, color: colors.crust }}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              {loading ? 'Scanning...' : 'Scan for Jobs'}
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Quick Search Buttons */}
      {keyword && (
        <div>
          <p className="mb-2 text-sm font-medium" style={{ color: colors.subtext0 }}>
            Quick scan popular boards for &quot;{keyword}&quot;:
          </p>
          <div className="flex flex-wrap gap-2">
            {quickSearches.map((qs) => (
              <button
                key={qs.name}
                onClick={() => {
                  const builtUrl = qs.buildUrl(keyword);
                  setUrl(builtUrl);
                  handleScan(builtUrl);
                }}
                disabled={loading}
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition-colors hover:opacity-80 disabled:opacity-50"
                style={{ backgroundColor: `${colors.surface0}`, color: colors.text, border: `1px solid ${colors.surface1}` }}
              >
                <span>{qs.icon}</span>
                {qs.name}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs" style={{ color: colors.overlay0 }}>
            Or open directly:
            {' '}
            {quickSearches.map((qs, i) => (
              <span key={qs.name}>
                <a
                  href={qs.buildUrl(keyword)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:opacity-80"
                  style={{ color: colors.blue }}
                >
                  {qs.name}
                </a>
                {i < quickSearches.length - 1 ? ' · ' : ''}
              </span>
            ))}
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div
          className="flex items-start gap-2 rounded-lg p-3 text-sm"
          style={{ backgroundColor: `${colors.red}15`, color: colors.red, border: `1px solid ${colors.red}30` }}
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Results */}
      {results && results.total > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold" style={{ color: colors.text }}>
              <Sparkles className="mr-1.5 inline h-5 w-5" style={{ color: colors.yellow }} />
              {results.total} job{results.total !== 1 ? 's' : ''} found
              <span className="ml-2 text-sm font-normal" style={{ color: colors.overlay0 }}>
                from {results.source}
              </span>
            </h2>
          </div>

          <div className="space-y-2">
            {results.jobs.map((job, i) => (
              <Card
                key={i}
                style={{ backgroundColor: colors.mantle, borderColor: colors.surface1 }}
              >
                <CardContent className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0 flex-1">
                    <a
                      href={job.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium hover:underline"
                      style={{ color: colors.blue }}
                    >
                      {job.title}
                      <ExternalLink className="ml-1 inline h-3 w-3" />
                    </a>
                    <div className="mt-0.5 flex items-center gap-3 text-xs" style={{ color: colors.overlay1 }}>
                      {job.company && (
                        <span className="flex items-center gap-1">
                          <Building className="h-3 w-3" />
                          {job.company}
                        </span>
                      )}
                      {job.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {job.location}
                        </span>
                      )}
                      <span className="truncate" style={{ color: colors.overlay0 }}>
                        {new URL(job.url).hostname}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={job.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
                      style={{ backgroundColor: colors.surface0, color: colors.text, border: `1px solid ${colors.surface1}` }}
                    >
                      View
                    </a>

                    {savedJobs.has(job.url) ? (
                      <span
                        className="rounded-lg px-3 py-1.5 text-xs font-medium"
                        style={{ backgroundColor: `${colors.green}20`, color: colors.green }}
                      >
                        Saved
                      </span>
                    ) : (
                      <button
                        onClick={() => handleSaveJob(job)}
                        className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors hover:opacity-80"
                        style={{ backgroundColor: colors.blue, color: colors.crust }}
                      >
                        <Plus className="h-3 w-3" />
                        Track
                      </button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Tips */}
      {!results && !loading && (
        <Card style={{ backgroundColor: `${colors.surface0}40`, borderColor: colors.surface1 }}>
          <CardHeader>
            <CardTitle className="text-sm" style={{ color: colors.subtext1 }}>Tips</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs" style={{ color: colors.overlay1 }}>
            <p>1. Enter a role keyword like &quot;customer support&quot; or &quot;frontend engineer&quot;</p>
            <p>2. Use the quick scan buttons to search popular job boards instantly</p>
            <p>3. Or paste any company careers page URL directly (e.g. https://company.com/careers)</p>
            <p>4. Click &quot;Track&quot; to save a job to your applications tracker</p>
            <p>5. Some sites block automated scanning — use the direct links to open them in your browser</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
