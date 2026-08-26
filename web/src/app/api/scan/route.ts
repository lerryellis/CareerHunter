import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { assertPublicHttpUrl } from '@/lib/url-safety';

export const maxDuration = 30;

interface JobResult {
  title: string;
  url: string;
  company?: string;
  location?: string;
}

function extractJobs(html: string, baseUrl: string, keyword: string): JobResult[] {
  const jobs: JobResult[] = [];
  const keywordLower = keyword.toLowerCase();

  // Extract all links with surrounding text
  // Pattern: find <a> tags that contain job-related content
  const linkRegex = /<a\s[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;

  while ((match = linkRegex.exec(html)) !== null) {
    const href = match[1];
    const innerHtml = match[2];
    const text = innerHtml.replace(/<[^>]+>/g, '').trim();

    if (!text || text.length < 5 || text.length > 200) continue;

    // Skip nav/footer links
    if (/^(home|about|contact|privacy|terms|login|sign|blog|faq|help|cookie)/i.test(text)) continue;
    if (/\.(css|js|png|jpg|svg|ico)$/i.test(href)) continue;

    // Check if the link text matches the keyword
    if (text.toLowerCase().includes(keywordLower)) {
      let fullUrl = href;
      try {
        fullUrl = new URL(href, baseUrl).href;
      } catch {
        continue;
      }

      // Deduplicate by URL
      if (jobs.some(j => j.url === fullUrl)) continue;

      jobs.push({
        title: text.substring(0, 150),
        url: fullUrl,
      });
    }
  }

  // Also try to find job-like patterns in structured data (JSON-LD)
  const jsonLdRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let jsonMatch;

  while ((jsonMatch = jsonLdRegex.exec(html)) !== null) {
    try {
      const data = JSON.parse(jsonMatch[1]);
      const items = Array.isArray(data) ? data : [data];
      for (const item of items) {
        if (item['@type'] === 'JobPosting') {
          const title = item.title || item.name || '';
          if (title.toLowerCase().includes(keywordLower)) {
            jobs.push({
              title,
              url: item.url || baseUrl,
              company: item.hiringOrganization?.name,
              location: item.jobLocation?.address?.addressLocality,
            });
          }
        }
      }
    } catch {
      // skip invalid JSON-LD
    }
  }

  return jobs;
}

export async function POST(request: NextRequest) {
  const { user } = await requireUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { url, keyword } = body;

    if (!url || !keyword) {
      return NextResponse.json(
        { error: 'Both url and keyword are required' },
        { status: 400 }
      );
    }

    try {
      await assertPublicHttpUrl(url);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Invalid URL';
      return NextResponse.json({ error: message }, { status: 400 });
    }

    // Fetch the page
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to fetch URL: ${response.status} ${response.statusText}` },
        { status: 502 }
      );
    }

    const html = await response.text();
    const jobs = extractJobs(html, url, keyword);

    return NextResponse.json({
      jobs,
      total: jobs.length,
      source: new URL(url).hostname,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
