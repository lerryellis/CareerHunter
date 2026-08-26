'use client';

import { useState, useEffect, useRef } from 'react';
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
  Upload,
  FileText,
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

interface JobBoard {
  name: string;
  buildUrl: (q: string) => string;
  category: string;
}

// Comprehensive job board directory — 60+ boards across all categories
const jobBoards: JobBoard[] = [
  // --- Major / General ---
  { name: 'Indeed', buildUrl: (q) => `https://www.indeed.com/jobs?q=${encodeURIComponent(q)}`, category: 'Major' },
  { name: 'LinkedIn', buildUrl: (q) => `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(q)}`, category: 'Major' },
  { name: 'Glassdoor', buildUrl: (q) => `https://www.glassdoor.com/Job/jobs.htm?sc.keyword=${encodeURIComponent(q)}`, category: 'Major' },
  { name: 'ZipRecruiter', buildUrl: (q) => `https://www.ziprecruiter.com/jobs-search?search=${encodeURIComponent(q)}`, category: 'Major' },
  { name: 'Monster', buildUrl: (q) => `https://www.monster.com/jobs/search?q=${encodeURIComponent(q)}`, category: 'Major' },
  { name: 'CareerBuilder', buildUrl: (q) => `https://www.careerbuilder.com/jobs?keywords=${encodeURIComponent(q)}`, category: 'Major' },
  { name: 'SimplyHired', buildUrl: (q) => `https://www.simplyhired.com/search?q=${encodeURIComponent(q)}`, category: 'Major' },
  { name: 'Snagajob', buildUrl: (q) => `https://www.snagajob.com/jobs?q=${encodeURIComponent(q)}`, category: 'Major' },
  { name: 'Google Jobs', buildUrl: (q) => `https://www.google.com/search?q=${encodeURIComponent(q + ' jobs')}&ibp=htl;jobs`, category: 'Major' },

  // --- Remote Work ---
  { name: 'RemoteOK', buildUrl: (q) => `https://remoteok.com/remote-${q.replace(/\s+/g, '-').toLowerCase()}-jobs`, category: 'Remote' },
  { name: 'We Work Remotely', buildUrl: (q) => `https://weworkremotely.com/remote-jobs/search?term=${encodeURIComponent(q)}`, category: 'Remote' },
  { name: 'FlexJobs', buildUrl: (q) => `https://www.flexjobs.com/search?search=${encodeURIComponent(q)}`, category: 'Remote' },
  { name: 'Remote.co', buildUrl: (q) => `https://remote.co/remote-jobs/search/?search_keywords=${encodeURIComponent(q)}`, category: 'Remote' },
  { name: 'Remotive', buildUrl: (q) => `https://remotive.com/remote-jobs?query=${encodeURIComponent(q)}`, category: 'Remote' },
  { name: 'DailyRemote', buildUrl: (q) => `https://dailyremote.com/remote-jobs?search=${encodeURIComponent(q)}`, category: 'Remote' },
  { name: 'Jobspresso', buildUrl: (q) => `https://jobspresso.co/?s=${encodeURIComponent(q)}`, category: 'Remote' },
  { name: 'NoDesk', buildUrl: (q) => `https://nodesk.co/remote-jobs/?search=${encodeURIComponent(q)}`, category: 'Remote' },
  { name: 'Dynamite Jobs', buildUrl: (q) => `https://dynamitejobs.com/remote-jobs?search=${encodeURIComponent(q)}`, category: 'Remote' },
  { name: 'Just Remote', buildUrl: (q) => `https://justremote.co/remote-jobs?search=${encodeURIComponent(q)}`, category: 'Remote' },
  { name: 'Virtual Vocations', buildUrl: (q) => `https://www.virtualvocations.com/jobs?keyword=${encodeURIComponent(q)}`, category: 'Remote' },
  { name: 'Himalayas', buildUrl: (q) => `https://himalayas.app/jobs?q=${encodeURIComponent(q)}`, category: 'Remote' },
  { name: 'PowerToFly', buildUrl: (q) => `https://powertofly.com/jobs/?search=${encodeURIComponent(q)}`, category: 'Remote' },
  { name: 'Working Nomads', buildUrl: (q) => `https://www.workingnomads.com/jobs?query=${encodeURIComponent(q)}`, category: 'Remote' },
  { name: 'Remote Leaf', buildUrl: (q) => `https://remoteleaf.com/jobs?q=${encodeURIComponent(q)}`, category: 'Remote' },

  // --- Tech & Engineering ---
  { name: 'Wellfound', buildUrl: (q) => `https://wellfound.com/jobs?q=${encodeURIComponent(q)}`, category: 'Tech' },
  { name: 'Dice', buildUrl: (q) => `https://www.dice.com/jobs?q=${encodeURIComponent(q)}`, category: 'Tech' },
  { name: 'Stack Overflow Jobs', buildUrl: (q) => `https://stackoverflow.com/jobs?q=${encodeURIComponent(q)}`, category: 'Tech' },
  { name: 'GitHub Jobs', buildUrl: (q) => `https://github.com/search?q=${encodeURIComponent(q)}&type=issues&label=job`, category: 'Tech' },
  { name: 'Hacker News Jobs', buildUrl: (q) => `https://hn.algolia.com/?dateRange=pastMonth&page=0&prefix=true&query=${encodeURIComponent(q)}&sort=byDate&tags=job`, category: 'Tech' },
  { name: 'Otta', buildUrl: (q) => `https://otta.com/jobs?search=${encodeURIComponent(q)}`, category: 'Tech' },
  { name: 'Cord', buildUrl: (q) => `https://cord.co/jobs?search=${encodeURIComponent(q)}`, category: 'Tech' },
  { name: 'CrawlJobs', buildUrl: (q) => `https://crawljobs.com/jobs?q=${encodeURIComponent(q)}`, category: 'Tech' },
  { name: 'Geek Ladder', buildUrl: (q) => `https://geekadder.com/search?q=${encodeURIComponent(q)}`, category: 'Tech' },
  { name: 'The SaaS Jobs', buildUrl: (q) => `https://thesaasjobs.com/?s=${encodeURIComponent(q)}`, category: 'Tech' },
  { name: 'AI Jobs', buildUrl: (q) => `https://aijobs.net/?q=${encodeURIComponent(q)}`, category: 'Tech' },

  // --- Freelance ---
  { name: 'Upwork', buildUrl: (q) => `https://www.upwork.com/nx/search/jobs/?q=${encodeURIComponent(q)}`, category: 'Freelance' },
  { name: 'Freelancer', buildUrl: (q) => `https://www.freelancer.com/jobs/${q.replace(/\s+/g, '-').toLowerCase()}/`, category: 'Freelance' },
  { name: 'Toptal', buildUrl: (q) => `https://www.toptal.com/freelance-jobs?q=${encodeURIComponent(q)}`, category: 'Freelance' },
  { name: 'Fiverr', buildUrl: (q) => `https://www.fiverr.com/search/gigs?query=${encodeURIComponent(q)}`, category: 'Freelance' },
  { name: 'PeoplePerHour', buildUrl: (q) => `https://www.peopleperhour.com/freelance-jobs?keyword=${encodeURIComponent(q)}`, category: 'Freelance' },
  { name: 'Truelancer', buildUrl: (q) => `https://www.truelancer.com/freelance-jobs?q=${encodeURIComponent(q)}`, category: 'Freelance' },
  { name: 'Guru', buildUrl: (q) => `https://www.guru.com/d/jobs/q/${encodeURIComponent(q)}/`, category: 'Freelance' },

  // --- Creative & Design ---
  { name: 'Dribbble', buildUrl: (q) => `https://dribbble.com/jobs?keyword=${encodeURIComponent(q)}`, category: 'Creative' },
  { name: 'Behance', buildUrl: (q) => `https://www.behance.net/joblist?search=${encodeURIComponent(q)}`, category: 'Creative' },
  { name: 'Mediabistro', buildUrl: (q) => `https://www.mediabistro.com/jobs/search?q=${encodeURIComponent(q)}`, category: 'Creative' },
  { name: 'Krop', buildUrl: (q) => `https://www.krop.com/creative-jobs/?search=${encodeURIComponent(q)}`, category: 'Creative' },

  // --- Non-Tech / Entry-Level ---
  { name: 'Idealist', buildUrl: (q) => `https://www.idealist.org/en/jobs?q=${encodeURIComponent(q)}`, category: 'Non-Tech' },
  { name: 'DiversityJobs', buildUrl: (q) => `https://www.diversityjobs.com/jobs?q=${encodeURIComponent(q)}`, category: 'Non-Tech' },
  { name: 'College Recruiter', buildUrl: (q) => `https://www.collegerecruiter.com/search?q=${encodeURIComponent(q)}`, category: 'Non-Tech' },
  { name: 'USAJobs (Gov)', buildUrl: (q) => `https://www.usajobs.gov/Search/Results?k=${encodeURIComponent(q)}`, category: 'Non-Tech' },
  { name: 'Handshake', buildUrl: (q) => `https://app.joinhandshake.com/stu/postings?search_term=${encodeURIComponent(q)}`, category: 'Non-Tech' },
  { name: 'Poached Jobs', buildUrl: (q) => `https://poachedjobs.com/jobs?search=${encodeURIComponent(q)}`, category: 'Non-Tech' },

  // --- International ---
  { name: 'Xpat Jobs', buildUrl: (q) => `https://xpatjobs.com/jobs?q=${encodeURIComponent(q)}`, category: 'International' },
  { name: 'Global Jobs', buildUrl: (q) => `https://www.globaljobs.org/search?q=${encodeURIComponent(q)}`, category: 'International' },
  { name: 'EuroJobs', buildUrl: (q) => `https://eurojobs.com/search?q=${encodeURIComponent(q)}`, category: 'International' },
  { name: 'Naukri (India)', buildUrl: (q) => `https://www.naukri.com/${q.replace(/\s+/g, '-').toLowerCase()}-jobs`, category: 'International' },
  { name: 'SEEK (APAC)', buildUrl: (q) => `https://www.seek.com.au/${q.replace(/\s+/g, '-').toLowerCase()}-jobs`, category: 'International' },
  { name: 'Pnet (Africa)', buildUrl: (q) => `https://www.pnet.co.za/jobs?Keywords=${encodeURIComponent(q)}`, category: 'International' },
  { name: 'Bayt (Middle East)', buildUrl: (q) => `https://www.bayt.com/en/jobs/?keyword=${encodeURIComponent(q)}`, category: 'International' },
  { name: 'JobStreet (Asia)', buildUrl: (q) => `https://www.jobstreet.com/jobs?q=${encodeURIComponent(q)}`, category: 'International' },
  { name: 'Reed (UK)', buildUrl: (q) => `https://www.reed.co.uk/jobs/${q.replace(/\s+/g, '-').toLowerCase()}`, category: 'International' },
  { name: 'Totaljobs (UK)', buildUrl: (q) => `https://www.totaljobs.com/jobs/${q.replace(/\s+/g, '-').toLowerCase()}`, category: 'International' },
  { name: 'EURES (EU)', buildUrl: (q) => `https://eures.europa.eu/eures-services/eures-job-search_en?keyword=${encodeURIComponent(q)}`, category: 'International' },
];

const categories = [
  { key: 'Major', label: 'Major Job Boards', icon: '🔍' },
  { key: 'Remote', label: 'Remote Work', icon: '🏠' },
  { key: 'Tech', label: 'Tech & Startups', icon: '💻' },
  { key: 'Freelance', label: 'Freelance', icon: '✍️' },
  { key: 'Creative', label: 'Creative & Design', icon: '🎨' },
  { key: 'Non-Tech', label: 'Non-Tech & Entry-Level', icon: '🏢' },
  { key: 'International', label: 'International', icon: '🌍' },
];

export default function ScannerPage() {
  const [url, setUrl] = useState('');
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<ScanResult | null>(null);
  const [error, setError] = useState('');
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());
  const [cvSuggestions, setCvSuggestions] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Which CV (if any) is on file for this account, so we can remind the
  // user what's about to be used before running a CV-dependent task, and
  // offer an inline upload when there isn't one yet.
  const [cvStatus, setCvStatus] = useState<{ hasCv: boolean; updatedAt: string | null } | null>(null);
  const [isUploadingCv, setIsUploadingCv] = useState(false);
  const cvFileInputRef = useRef<HTMLInputElement>(null);

  // Fix hydration mismatch — only enable interactive state after mount
  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    async function loadCvStatus() {
      try {
        const res = await fetch('/api/cv');
        if (!res.ok) return;
        const data = await res.json();
        setCvStatus({ hasCv: !!data.content?.trim(), updatedAt: data.updatedAt ?? null });
      } catch {
        // leave cvStatus null — treated as "unknown", not "missing"
      }
    }
    loadCvStatus();
  }, []);

  async function handleCvFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingCv(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);

      const parseRes = await fetch('/api/cv/upload', { method: 'POST', body: formData });
      const parsed = await parseRes.json();
      if (!parseRes.ok) {
        setError(parsed.error || 'Failed to parse CV file.');
        return;
      }

      const saveRes = await fetch('/api/cv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: parsed.content }),
      });
      if (!saveRes.ok) {
        setError('Parsed your CV but failed to save it — try again.');
        return;
      }

      setCvStatus({ hasCv: true, updatedAt: new Date().toISOString() });
      // Go straight into what the user was trying to do.
      await handleSuggestFromCv();
    } catch {
      setError('Failed to upload CV.');
    } finally {
      setIsUploadingCv(false);
      if (cvFileInputRef.current) cvFileInputRef.current.value = '';
    }
  }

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
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Failed to save this job — try again.');
      }
    } catch {
      setError('Failed to save this job — try again.');
    }
  }

  async function handleSuggestFromCv() {
    // No CV on file yet — don't just tell the user to go elsewhere, let
    // them upload it right here.
    if (cvStatus && !cvStatus.hasCv) {
      cvFileInputRef.current?.click();
      return;
    }

    setLoadingSuggestions(true);
    setCvSuggestions([]);
    try {
      const res = await fetch('/api/cv/suggest');
      const data = await res.json();
      if (data.suggestions && data.suggestions.length > 0) {
        setCvSuggestions(data.suggestions);
      } else {
        setError(data.message || 'No suggestions found. Add more detail to your CV.');
      }
    } catch {
      setError('Failed to analyze CV.');
    } finally {
      setLoadingSuggestions(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: colors.text }}>
            Job Scanner
          </h1>
          <p className="text-sm" style={{ color: colors.overlay1 }}>
            Point to any job board, filter by role, and save matches to your tracker
          </p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <input
            ref={cvFileInputRef}
            type="file"
            accept=".pdf,.docx"
            onChange={handleCvFileSelected}
            className="hidden"
            aria-label="Upload CV"
          />
          <button
            onClick={handleSuggestFromCv}
            disabled={loadingSuggestions || isUploadingCv}
            className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors hover:opacity-80 disabled:opacity-50"
            style={{ backgroundColor: colors.mauve, color: colors.crust }}
          >
            {loadingSuggestions || isUploadingCv ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : cvStatus?.hasCv ? (
              <Sparkles className="h-4 w-4" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {isUploadingCv
              ? 'Uploading CV…'
              : cvStatus?.hasCv
                ? 'Suggest Jobs from My CV'
                : 'Upload CV to Suggest Jobs'}
          </button>

          {/* Remind the user which CV is about to be used before they rely
              on it, and let them swap it out right here if it's not the
              one they want. */}
          {cvStatus?.hasCv && (
            <p className="flex items-center gap-1 text-xs" style={{ color: colors.overlay1 }}>
              <FileText className="h-3 w-3" />
              Using your CV saved{' '}
              {cvStatus.updatedAt
                ? `on ${new Date(cvStatus.updatedAt).toLocaleDateString()}`
                : 'previously'}
              {' · '}
              <button
                onClick={() => cvFileInputRef.current?.click()}
                className="underline hover:opacity-80"
                disabled={isUploadingCv}
              >
                not this one?
              </button>
            </p>
          )}
        </div>
      </div>

      {/* CV Suggestions */}
      {cvSuggestions.length > 0 && (
        <div
          className="rounded-lg p-4"
          style={{ backgroundColor: `${colors.mauve}10`, border: `1px solid ${colors.mauve}30` }}
        >
          <p className="mb-2 text-sm font-medium" style={{ color: colors.mauve }}>
            <Sparkles className="mr-1 inline h-4 w-4" />
            Based on your CV, try searching for:
          </p>
          <div className="flex flex-wrap gap-2">
            {cvSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => {
                  setKeyword(suggestion);
                  setCvSuggestions([]);
                }}
                className="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors hover:opacity-80"
                style={{ backgroundColor: colors.mauve, color: colors.crust }}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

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
              disabled={!mounted || loading || !keyword}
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

      {/* Job Board Directory */}
      {keyword && (
        <div className="space-y-4">
          <p className="text-sm font-medium" style={{ color: colors.subtext0 }}>
            Search {jobBoards.length}+ job boards for &quot;{keyword}&quot;:
          </p>
          {categories.map((cat) => {
            const boards = jobBoards.filter((b) => b.category === cat.key);
            return (
              <div key={cat.key}>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: colors.overlay1 }}>
                  <span>{cat.icon}</span> {cat.label}
                  <span style={{ color: colors.overlay0 }}>({boards.length})</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {boards.map((board) => (
                    <a
                      key={board.name}
                      href={board.buildUrl(keyword)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg px-2.5 py-1 text-xs font-medium transition-colors hover:opacity-80"
                      style={{
                        backgroundColor: colors.surface0,
                        color: colors.text,
                        border: `1px solid ${colors.surface1}`,
                      }}
                    >
                      {board.name}
                      <ExternalLink className="ml-1 inline h-2.5 w-2.5 opacity-50" />
                    </a>
                  ))}
                </div>
              </div>
            );
          })}
          <p className="text-xs" style={{ color: colors.overlay0 }}>
            Click any board to open it with your search. Use &quot;Scan for Jobs&quot; above to scrape a specific page.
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
            <p>1. Enter a role keyword like &quot;customer support&quot;, &quot;data entry&quot;, or &quot;product manager&quot;</p>
            <p>2. 60+ job boards appear organized by category — click any to open with your search</p>
            <p>3. Covers: Major boards, Remote, Tech, Freelance, Creative, Non-Tech, and International (India, Africa, UK, EU, Asia, Middle East)</p>
            <p>4. Or paste any careers page URL and click &quot;Scan&quot; to extract matching jobs</p>
            <p>5. Click &quot;Track&quot; to save a job to your applications tracker</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
