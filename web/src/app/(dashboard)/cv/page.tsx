'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { colors } from '@/lib/constants';
import {
  Save,
  Loader2,
  CheckCircle,
  AlertCircle,
  FileText,
  Upload,
  Wand2,
  Download,
  Sparkles,
  ArrowRight,
  X,
} from 'lucide-react';

const CV_SECTIONS = [
  { title: 'Professional Summary', hint: '3-4 sentence overview of your career and value proposition.' },
  { title: 'Work Experience', hint: 'Reverse chronological. Use STAR-format bullet points.' },
  { title: 'Education', hint: 'Degrees, institutions, graduation dates.' },
  { title: 'Skills', hint: 'Technical skills, tools, frameworks, languages.' },
  { title: 'Certifications', hint: 'Professional certifications with dates.' },
  { title: 'Projects', hint: 'Notable projects with outcomes and technologies.' },
];

const PLACEHOLDER_CV = `# Your Name

## Professional Summary

A brief overview of your experience, strengths, and career direction.

## Work Experience

### Job Title — Company Name (Start – End)
- Accomplishment using STAR format
- Key responsibility and impact

## Education

### Degree — Institution (Year)

## Skills

**Languages:** Skill 1, Skill 2, Skill 3
**Tools:** Tool 1, Tool 2, Tool 3

## Certifications

- Certification Name (Year)

## Projects

### Project Name
Brief description, technologies used, and outcome.
`;

function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

type ToastType = 'success' | 'error';

export default function CvPage() {
  const [content, setContent] = useState('');
  const [tailoredContent, setTailoredContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isTailoring, setIsTailoring] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  // Tailor form
  const [showTailor, setShowTailor] = useState(false);
  const [jobDescription, setJobDescription] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [tailorResult, setTailorResult] = useState<{
    keywords: string[];
    keywordsInjected: number | null;
    changes: string[];
    aiProvider: string | null;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mounted, setMounted] = useState(false);

  // Fix hydration mismatch — only enable interactive state after mount
  useEffect(() => { setMounted(true); }, []);

  const showToast = useCallback((message: string, type: ToastType) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => {
    async function loadCv() {
      try {
        const res = await fetch('/api/cv');
        if (res.ok) {
          const data = await res.json();
          setContent(data.content || '');
        }
      } catch {
        // API not available yet
      } finally {
        setIsLoading(false);
      }
    }
    loadCv();
  }, []);

  async function handleSave() {
    setIsSaving(true);
    try {
      const res = await fetch('/api/cv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) throw new Error('Failed to save');
      showToast('CV saved successfully.', 'success');
    } catch {
      showToast('Failed to save CV.', 'error');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/cv/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || 'Failed to parse file', 'error');
        return;
      }

      setContent(data.content);
      const pageInfo = data.pages ? ` from ${data.pages} page(s)` : '';
      showToast(`CV imported: ${data.words} words${pageInfo}. Review and save.`, 'success');
    } catch {
      showToast('Failed to upload CV.', 'error');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function handleTailor() {
    if (!content.trim()) {
      showToast('Add your CV first before tailoring.', 'error');
      return;
    }
    if (!jobDescription.trim()) {
      showToast('Paste a job description to tailor against.', 'error');
      return;
    }

    setIsTailoring(true);
    setTailorResult(null);
    try {
      const res = await fetch('/api/cv/tailor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cv: content,
          jobDescription,
          jobTitle,
          company,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || 'Failed to tailor CV', 'error');
        return;
      }

      setTailoredContent(data.tailoredCv);
      setTailorResult({
        keywords: data.keywords,
        keywordsInjected: data.keywordsInjected,
        changes: data.changes,
        aiProvider: data.aiProvider ?? null,
      });
      showToast(
        data.aiProvider
          ? `CV tailored with ${data.aiProvider}! Review changes below.`
          : 'CV tailored (rule-based — no AI provider configured). Review changes below.',
        'success'
      );
    } catch {
      showToast('Failed to tailor CV.', 'error');
    } finally {
      setIsTailoring(false);
    }
  }

  async function handleDownload() {
    const cvToDownload = tailoredContent || content;
    if (!cvToDownload.trim()) {
      showToast('No CV content to download.', 'error');
      return;
    }

    try {
      const res = await fetch('/api/cv/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: cvToDownload,
          name: company ? `CV-${company}` : 'CV',
        }),
      });

      if (!res.ok) {
        showToast('Failed to generate download.', 'error');
        return;
      }

      const html = await res.text();
      // Open in new tab — user can print to PDF
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
      showToast('CV opened in new tab. Click "Save as PDF" to download.', 'success');
    } catch {
      showToast('Failed to download CV.', 'error');
    }
  }

  async function handleUseTailored() {
    const newContent = tailoredContent;
    setContent(newContent);
    setTailoredContent('');
    setTailorResult(null);

    // "Apply" should mean applied — persist immediately instead of leaving
    // it as an in-memory-only change the user has to remember to save.
    setIsSaving(true);
    try {
      const res = await fetch('/api/cv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newContent }),
      });
      if (!res.ok) throw new Error('Failed to save');
      showToast('Tailored CV applied and saved.', 'success');
    } catch {
      showToast('Applied the tailored version, but failed to save it — click Save to retry.', 'error');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: colors.text }}>
            My CV
          </h1>
          <p className="mt-1 text-sm" style={{ color: colors.overlay1 }}>
            Upload a PDF or DOCX, edit in markdown, tailor for a job, and download as PDF
          </p>
        </div>
        <div className="flex gap-2">
          {/* Upload PDF/DOCX */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx"
            onChange={handleUpload}
            className="hidden"
            aria-label="Upload PDF or DOCX CV"
          />
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            {isUploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            Upload CV
          </Button>

          {/* Download */}
          <Button variant="outline" onClick={handleDownload} disabled={!content.trim()}>
            <Download className="h-4 w-4" />
            Download
          </Button>

          {/* Save */}
          <Button onClick={handleSave} disabled={!mounted || isSaving || isLoading}>
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save
          </Button>
        </div>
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
          {toast.type === 'success' ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {toast.message}
        </div>
      )}

      {/* Tailor Section */}
      <Card style={{ backgroundColor: colors.mantle, borderColor: colors.surface1 }}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2" style={{ color: colors.mauve }}>
              <Wand2 className="h-5 w-5" />
              Tailor CV for a Job
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowTailor(!showTailor)}
              style={{ color: colors.blue }}
            >
              {showTailor ? 'Hide' : 'Expand'}
            </Button>
          </div>
        </CardHeader>
        {showTailor && (
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: colors.subtext0 }}>
                  Job Title
                </label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Customer Support Lead"
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                  style={{ backgroundColor: colors.surface0, color: colors.text, border: `1px solid ${colors.surface1}` }}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: colors.subtext0 }}>
                  Company
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Anthropic"
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none"
                  style={{ backgroundColor: colors.surface0, color: colors.text, border: `1px solid ${colors.surface1}` }}
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium" style={{ color: colors.subtext0 }}>
                Job Description
              </label>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the full job description here..."
                rows={6}
                className="w-full rounded-lg p-3 text-sm outline-none"
                style={{ backgroundColor: colors.surface0, color: colors.text, border: `1px solid ${colors.surface1}` }}
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleTailor}
                disabled={isTailoring || !content.trim() || !jobDescription.trim()}
              >
                {isTailoring ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                {isTailoring ? 'Tailoring...' : 'Tailor My CV'}
              </Button>
              {tailoredContent && (
                <>
                  <Button variant="outline" onClick={handleUseTailored}>
                    <ArrowRight className="h-4 w-4" />
                    Use Tailored Version
                  </Button>
                  <Button variant="outline" onClick={handleDownload}>
                    <Download className="h-4 w-4" />
                    Download Tailored PDF
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => { setTailoredContent(''); setTailorResult(null); }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </>
              )}
            </div>

            {/* Tailor Results */}
            {tailorResult && (
              <div className="space-y-3 rounded-lg p-4" style={{ backgroundColor: `${colors.surface0}60`, border: `1px solid ${colors.surface1}` }}>
                <p className="text-sm font-medium" style={{ color: colors.green }}>
                  <CheckCircle className="mr-1 inline h-4 w-4" />
                  CV tailored with {tailorResult.changes.length} changes
                  {tailorResult.aiProvider ? ` (via ${tailorResult.aiProvider})` : ' (rule-based)'}
                </p>
                <div className="space-y-1">
                  {tailorResult.changes.map((change, i) => (
                    <p key={i} className="text-xs" style={{ color: colors.subtext0 }}>
                      • {change}
                    </p>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tailorResult.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded px-1.5 py-0.5 text-xs"
                      style={{ backgroundColor: `${colors.blue}20`, color: colors.blue }}
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        )}
      </Card>

      {/* Main content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_280px]">
        {/* Editor */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle style={{ color: colors.text }}>
                {tailoredContent ? 'Tailored CV Preview' : 'CV Content'}
              </CardTitle>
              <div className="flex gap-4 text-xs" style={{ color: colors.overlay1 }}>
                <span>{wordCount(tailoredContent || content)} words</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div
                className="flex h-96 items-center justify-center rounded-lg"
                style={{ backgroundColor: colors.surface0 }}
              >
                <Loader2 className="h-6 w-6 animate-spin" style={{ color: colors.overlay1 }} />
              </div>
            ) : tailoredContent ? (
              <textarea
                value={tailoredContent}
                onChange={(e) => setTailoredContent(e.target.value)}
                aria-label="Tailored CV content"
                className="h-[600px] w-full resize-y rounded-lg p-4 font-mono text-sm leading-relaxed outline-none transition-colors focus:ring-2 focus:ring-primary/50"
                style={{
                  backgroundColor: colors.surface0,
                  color: colors.text,
                  border: `2px solid ${colors.mauve}40`,
                }}
              />
            ) : (
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={PLACEHOLDER_CV}
                className="h-[600px] w-full resize-y rounded-lg p-4 font-mono text-sm leading-relaxed outline-none transition-colors focus:ring-2 focus:ring-primary/50"
                style={{
                  backgroundColor: colors.surface0,
                  color: colors.text,
                  border: `1px solid ${colors.surface1}`,
                }}
              />
            )}
          </CardContent>
        </Card>

        {/* Tips Panel */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: colors.lavender }}>
                <FileText className="h-4 w-4" />
                Expected Sections
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {CV_SECTIONS.map((section) => (
                <div key={section.title}>
                  <p className="text-sm font-medium" style={{ color: colors.text }}>
                    {section.title}
                  </p>
                  <p className="text-xs" style={{ color: colors.overlay1 }}>
                    {section.hint}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: colors.yellow }}>
                <Upload className="h-4 w-4" />
                Upload & Tailor
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-xs" style={{ color: colors.subtext0 }}>
                <li><strong style={{ color: colors.text }}>Upload PDF</strong> — imports text from your existing CV</li>
                <li><strong style={{ color: colors.text }}>Tailor</strong> — paste a job description, and your CV gets keywords injected + summary rewritten</li>
                <li><strong style={{ color: colors.text }}>Download</strong> — opens a styled HTML page, click &quot;Save as PDF&quot; in your browser</li>
                <li><strong style={{ color: colors.text }}>Use Tailored</strong> — replaces and saves your main CV with the tailored version immediately</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
