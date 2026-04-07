'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { colors } from '@/lib/constants';
import { Save, Loader2, CheckCircle, AlertCircle, FileText } from 'lucide-react';

const CV_SECTIONS = [
  { title: 'Professional Summary', hint: '3-4 sentence overview of your career and value proposition.' },
  { title: 'Work Experience', hint: 'Reverse chronological. Use STAR-format bullet points.' },
  { title: 'Education', hint: 'Degrees, institutions, graduation dates.' },
  { title: 'Skills', hint: 'Technical skills, tools, frameworks, languages.' },
  { title: 'Certifications', hint: 'Professional certifications with dates.' },
  { title: 'Projects', hint: 'Notable projects with outcomes and technologies.' },
];

const PLACEHOLDER_CV = `# Professional Summary

A brief overview of your experience, strengths, and career direction.

# Work Experience

## Job Title - Company Name (Start - End)
- Accomplishment using STAR format
- Key responsibility and impact

# Education

## Degree - Institution (Year)

# Skills

- Category: Skill 1, Skill 2, Skill 3

# Certifications

- Certification Name (Year)

# Projects

## Project Name
Brief description, technologies used, and outcome.
`;

function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

function charCount(text: string): number {
  return text.length;
}

type ToastType = 'success' | 'error';

export default function CvPage() {
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  const showToast = useCallback((message: string, type: ToastType) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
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
        // API not available yet, start with empty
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

      if (!res.ok) {
        throw new Error('Failed to save CV');
      }

      showToast('CV saved successfully.', 'success');
    } catch {
      showToast('Failed to save CV. Please try again.', 'error');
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
            Edit your CV in markdown. This is used for evaluation matching and personalization.
          </p>
        </div>
        <Button onClick={handleSave} disabled={isSaving || isLoading}>
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" data-icon="inline-start" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" data-icon="inline-start" />
              Save CV
            </>
          )}
        </Button>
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

      {/* Main content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_280px]">
        {/* Editor */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle style={{ color: colors.text }}>CV Content</CardTitle>
              <div className="flex gap-4 text-xs" style={{ color: colors.overlay1 }}>
                <span>{wordCount(content)} words</span>
                <span>{charCount(content)} chars</span>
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
              <CardTitle style={{ color: colors.yellow }}>Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-xs" style={{ color: colors.subtext0 }}>
                <li>Use markdown headings (#) to separate sections.</li>
                <li>Keep bullet points concise and outcome-focused.</li>
                <li>Include specific metrics and achievements where possible.</li>
                <li>The evaluation engine matches JD requirements against your CV content.</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
