import { NextRequest, NextResponse } from 'next/server';
import mammoth from 'mammoth';
import { requireUser } from '@/lib/auth';

export const maxDuration = 30;

const MAX_SIZE = 10 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const { user } = await requireUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const name = file.name.toLowerCase();
    const isPdf = name.endsWith('.pdf');
    const isDocx = name.endsWith('.docx');

    if (!isPdf && !isDocx) {
      return NextResponse.json(
        { error: 'Only PDF and DOCX files are supported' },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: 'File too large (max 10MB)' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    let text = '';
    let pages: number | undefined;

    if (isPdf) {
      // pdf-parse v2 API. CanvasFactory must be supplied so pdfjs-dist doesn't
      // reach for a browser-only DOMMatrix global, which crashes in Node
      // with "DOMMatrix is not defined".
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { PDFParse } = require('pdf-parse') as typeof import('pdf-parse');
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { CanvasFactory, getPath } = require('pdf-parse/worker') as typeof import('pdf-parse/worker');

      // On Vercel, Next's file tracer doesn't always follow pdf-parse's
      // internal worker resolution, causing "Setting up fake worker
      // failed: Cannot find module .../pdf.worker.mjs" in production.
      // Pointing PDFParse at the resolved worker path explicitly works
      // around it (see outputFileTracingIncludes in next.config.ts, which
      // makes sure the file is actually bundled into the function).
      PDFParse.setWorker(getPath());

      const parser = new PDFParse({ data: buffer, CanvasFactory });
      try {
        const result = await parser.getText();
        text = result.text || '';
        pages = result.pages?.length ?? result.total;
      } finally {
        await parser.destroy();
      }
    } else {
      const result = await mammoth.extractRawText({ buffer });
      text = result.value || '';
    }

    if (!text.trim()) {
      return NextResponse.json(
        {
          error: isPdf
            ? 'Could not extract text from PDF. The file may be image-based.'
            : 'Could not extract text from DOCX file.',
        },
        { status: 422 }
      );
    }

    // Convert raw extracted text to clean markdown
    const markdown = textToMarkdown(text);

    return NextResponse.json({
      content: markdown,
      pages,
      chars: text.length,
      words: text.trim().split(/\s+/).length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to process file';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

function textToMarkdown(text: string): string {
  const lines = text.split('\n').map((l) => l.trimEnd());
  const result: string[] = [];

  // Common CV section headers
  const sectionPatterns = [
    /^(professional\s+summary|summary|profile|about\s+me|objective)/i,
    /^(work\s+experience|experience|employment|work\s+history)/i,
    /^(education|academic|qualifications)/i,
    /^(skills|technical\s+skills|core\s+competencies|competencies)/i,
    /^(certifications?|licenses?|credentials)/i,
    /^(projects|portfolio|notable\s+projects)/i,
    /^(publications?|papers|research)/i,
    /^(awards?|honors?|achievements)/i,
    /^(languages?)/i,
    /^(volunteer|community|extracurricular)/i,
    /^(references)/i,
    /^(interests|hobbies)/i,
  ];

  let prevEmpty = false;

  for (const line of lines) {
    const trimmed = line.trim();

    // Skip empty lines (consolidate multiple)
    if (!trimmed) {
      if (!prevEmpty) result.push('');
      prevEmpty = true;
      continue;
    }
    prevEmpty = false;

    // Check if this is a section header
    const isSection = sectionPatterns.some((p) => p.test(trimmed));
    if (isSection) {
      result.push('');
      result.push(`## ${trimmed}`);
      result.push('');
      continue;
    }

    // Check if line looks like a name/title at the top (first non-empty line, short, all caps or title case)
    if (result.filter((r) => r.trim()).length === 0 && trimmed.length < 60) {
      result.push(`# ${trimmed}`);
      continue;
    }

    // Bullet points
    if (/^[•●◦▪▸►\-\*]\s*/.test(trimmed)) {
      result.push(`- ${trimmed.replace(/^[•●◦▪▸►\-\*]\s*/, '')}`);
      continue;
    }

    // Regular text
    result.push(trimmed);
  }

  return result.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
