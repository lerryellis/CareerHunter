import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 30;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      return NextResponse.json({ error: 'Only PDF files are supported' }, { status: 400 });
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large (max 10MB)' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Dynamic import to avoid build issues
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pdfParse = require('pdf-parse') as (buf: Buffer) => Promise<{ text: string; numpages: number }>;
    const data = await pdfParse(buffer);

    const text = data.text || '';

    if (!text.trim()) {
      return NextResponse.json(
        { error: 'Could not extract text from PDF. The file may be image-based.' },
        { status: 422 }
      );
    }

    // Convert raw extracted text to clean markdown
    const markdown = textToMarkdown(text);

    return NextResponse.json({
      content: markdown,
      pages: data.numpages,
      chars: text.length,
      words: text.trim().split(/\s+/).length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to process PDF';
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
