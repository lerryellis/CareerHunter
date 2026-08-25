import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';

export const maxDuration = 30;

export async function POST(request: NextRequest) {
  const { user } = await requireUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { content, name } = body;

    if (!content) {
      return NextResponse.json({ error: 'content is required' }, { status: 400 });
    }

    // Convert markdown CV to styled HTML
    const html = markdownToHtml(content, name || 'CV');

    // Return HTML that the client can print-to-PDF or we render as downloadable HTML
    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Disposition': `attachment; filename="${(name || 'cv').replace(/\s+/g, '-').toLowerCase()}-tailored.html"`,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate PDF';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

function markdownToHtml(markdown: string, title: string): string {
  let html = markdown;

  // Convert markdown to HTML
  // Headers
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');

  // Bold
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  // Italic
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');

  // Blockquotes
  html = html.replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>');

  // Bullet lists
  html = html.replace(/^- (.+)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>\n?)+/g, (match) => `<ul>${match}</ul>`);

  // Horizontal rules
  html = html.replace(/^---$/gm, '<hr>');

  // Paragraphs (lines that aren't already wrapped)
  html = html.replace(/^(?!<[hlubo]|<hr|<li)(.+)$/gm, '<p>$1</p>');

  // Clean up empty paragraphs
  html = html.replace(/<p>\s*<\/p>/g, '');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 10.5pt;
      line-height: 1.5;
      color: #1a1a1a;
      background: #fff;
      padding: 0.6in;
      max-width: 8.5in;
      margin: 0 auto;
    }

    h1 {
      font-size: 22pt;
      font-weight: 700;
      color: #1a6b6a;
      margin-bottom: 4pt;
      border-bottom: 2px solid #1a6b6a;
      padding-bottom: 6pt;
    }

    h2 {
      font-size: 12pt;
      font-weight: 600;
      color: #1a6b6a;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      border-bottom: 1px solid #d0d0d0;
      padding-bottom: 2pt;
      margin-top: 16pt;
      margin-bottom: 8pt;
    }

    h3 {
      font-size: 10.5pt;
      font-weight: 600;
      color: #333;
      margin-top: 10pt;
      margin-bottom: 2pt;
    }

    p {
      margin-bottom: 4pt;
      font-size: 10pt;
    }

    ul {
      margin-left: 16pt;
      margin-bottom: 8pt;
    }

    li {
      font-size: 10pt;
      margin-bottom: 2pt;
      line-height: 1.4;
    }

    strong { font-weight: 600; }

    blockquote {
      font-size: 9pt;
      color: #666;
      border-left: 3px solid #1a6b6a;
      padding-left: 8pt;
      margin: 8pt 0;
      font-style: italic;
    }

    hr {
      border: none;
      border-top: 1px solid #e0e0e0;
      margin: 12pt 0;
    }

    em { font-size: 8.5pt; color: #888; }

    @media print {
      @page { size: letter; margin: 0.6in; }
      body { padding: 0; }
      h2, h3, li { break-inside: avoid; }
    }

    .print-btn {
      position: fixed;
      top: 16px;
      right: 16px;
      background: #1a6b6a;
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 8px;
      font-size: 14px;
      cursor: pointer;
      font-weight: 600;
      z-index: 100;
    }
    .print-btn:hover { background: #15585a; }
    @media print { .print-btn { display: none; } }
  </style>
</head>
<body>
  <button class="print-btn" onclick="window.print()">Save as PDF</button>
  ${html}
</body>
</html>`;
}
