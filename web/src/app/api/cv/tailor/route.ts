import { NextRequest, NextResponse } from 'next/server';
import { callAi } from '@/lib/ai';
import { requireUser } from '@/lib/auth';
import { DEFAULT_CV_TEMPLATE_SKELETON } from '@/lib/cv-template';

export const maxDuration = 30;

export async function POST(request: NextRequest) {
  const { user } = await requireUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { cv, jobDescription, jobTitle, company } = body;

    if (!cv || !jobDescription) {
      return NextResponse.json(
        { error: 'Both cv and jobDescription are required' },
        { status: 400 }
      );
    }

    // Extract keywords from the job description (used for coverage stats
    // regardless of which tailoring path is used below)
    const keywords = extractKeywords(jobDescription);

    const aiResult = await tailorCvWithAi(cv, jobDescription, keywords, jobTitle, company);

    if (aiResult) {
      return NextResponse.json({
        tailoredCv: aiResult.content,
        keywords,
        keywordsInjected: null,
        changes: aiResult.changes,
        aiProvider: aiResult.provider,
      });
    }

    // Fallback: deterministic keyword-injection tailoring (no AI configured
    // or every provider failed)
    const tailored = tailorCv(cv, keywords, jobTitle, company);

    return NextResponse.json({
      tailoredCv: tailored.content,
      keywords: tailored.keywords,
      keywordsInjected: tailored.injectedCount,
      changes: tailored.changes,
      aiProvider: null,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to tailor CV';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function tailorCvWithAi(
  cv: string,
  jobDescription: string,
  keywords: string[],
  jobTitle?: string,
  company?: string
): Promise<{ content: string; changes: string[]; provider: string } | null> {
  const systemPrompt = `You are an ATS (Applicant Tracking System) optimization specialist and career strategist, tailoring a candidate's CV for a specific job. Your jobs are (1) ATS compliance, (2) relevance to this role, and (3) elaborating real experience into fuller detail where it matches the JD — never invent content to achieve any of these.

TRUTHFULNESS (non-negotiable):
- NEVER invent employers, titles, dates, clients, products, team sizes, dollar figures, percentages, tools, or technologies that aren't already stated somewhere in the CV.
- NEVER invent a metric or outcome number that isn't already in the CV, even a "plausible-sounding" one.
- You may rephrase, reorder, re-emphasize, and expand truthful existing content into more detail — never fabricate new facts.

TASK ELABORATION (expand real experience that matches the JD, in detail):
- For each significant responsibility in the JD, look for a role or bullet in the CV that is genuinely the same kind of work (same domain, function, or tools already listed elsewhere in the CV).
- When you find a real match, rewrite that bullet in fuller STAR-style detail (situation/task the role implies, the action taken, the result) — but every added word must come from information already present in the CV or the surrounding context of that role (its title, company, industry, listed tools, stated duration). Adding structure and specificity about *how* a real task was carried out is fine; adding facts that were never stated (a headcount, a dollar amount, a client name, a tool never mentioned) is not.
- If a JD responsibility has no genuine match anywhere in the CV, do NOT write a bullet for it. Instead note it as a gap in "changes" (e.g. "No direct match found for X — consider whether to address this in a cover letter or interview").
- Prefer elaborating what's real over reaching for a weak/generic match.

ATS COMPLIANCE (formatting an ATS parser can actually read):
- Plain markdown only: standard headings (# / ##), simple "- " bullets, no tables, no multi-column layout, no images/icons, no text boxes.
- Dates and job titles on their own line in a consistent, parseable format (e.g. "Job Title — Company (Start – End)").
- Spell out acronyms at least once where the JD uses the long form, and vice versa (e.g. "Search Engine Optimization (SEO)"), so keyword matching hits either way.
- Keywords must appear woven naturally into bullets/summary, not just dumped in a list — ATS relevance scoring and human reviewers both penalize keyword-stuffed lists.
- Every experience bullet should start with a strong action verb and, where the source CV has the underlying data, quantify impact (%, $, time, scale). Don't add numbers that aren't already there.
- NEVER use ATS/recruiter clichés: "results-driven", "detail-oriented", "team player", "hard worker", "go-getter", "synergy", "think outside the box". Rewrite these into concrete, specific phrasing grounded in the CV's actual content.
- No photos, graphics, or special characters/symbols that can break ATS parsers (avoid non-standard bullet glyphs, emoji, etc.).

DEFAULT STRUCTURE (use this section skeleton unless the candidate's existing CV already follows a clearly better structure for their situation):
${DEFAULT_CV_TEMPLATE_SKELETON}

This is a skeleton, not a script — reorganize the candidate's real content into these sections and this order, using their actual wording and facts. Omit any section (Selected Projects, Certifications, Leadership & Additional Information) that doesn't apply to this candidate rather than inventing content to fill it. Use standard literal section titles as shown ("Professional Summary", "Core Competencies", "Professional Experience", "Education", etc.) — don't get clever or rename them.

Respond with ONLY valid JSON, no markdown fences, no commentary: {"tailoredCv": "<full markdown CV>", "changes": ["<short bullet describing one specific change>", ...]}`;

  const userPrompt = `JOB TITLE: ${jobTitle || '(not specified)'}
COMPANY: ${company || '(not specified)'}

JOB DESCRIPTION:
${jobDescription}

RELEVANT KEYWORDS DETECTED: ${keywords.join(', ') || '(none detected)'}

CANDIDATE'S CURRENT CV (markdown):
${cv}`;

  const result = await callAi(systemPrompt, userPrompt);
  if (!result) return null;

  try {
    const cleaned = result.text.trim().replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
    const parsed = JSON.parse(cleaned);
    if (typeof parsed.tailoredCv === 'string' && parsed.tailoredCv.trim()) {
      return {
        content: parsed.tailoredCv,
        changes: Array.isArray(parsed.changes) && parsed.changes.length
          ? parsed.changes
          : [`Tailored by ${result.provider}`],
        provider: result.provider,
      };
    }
  } catch (err) {
    console.error('[tailor] Failed to parse AI response as JSON:', err instanceof Error ? err.message : err);
  }

  return null;
}

function extractKeywords(jd: string): string[] {
  const text = jd.toLowerCase();

  // Common skill/tool patterns to look for
  const techKeywords = [
    'python', 'javascript', 'typescript', 'react', 'node', 'aws', 'azure', 'gcp',
    'docker', 'kubernetes', 'sql', 'nosql', 'mongodb', 'postgresql', 'redis',
    'git', 'ci/cd', 'agile', 'scrum', 'jira', 'confluence', 'slack',
    'machine learning', 'deep learning', 'nlp', 'computer vision', 'ai',
    'data analysis', 'data science', 'data engineering', 'etl', 'pipeline',
    'api', 'rest', 'graphql', 'microservices', 'cloud', 'devops', 'sre',
    'java', 'c++', 'c#', 'go', 'rust', 'ruby', 'php', 'swift', 'kotlin',
    'terraform', 'ansible', 'jenkins', 'github actions', 'circleci',
    'spark', 'hadoop', 'kafka', 'airflow', 'dbt', 'snowflake', 'bigquery',
    'tableau', 'power bi', 'excel', 'salesforce', 'hubspot', 'zendesk',
    'figma', 'sketch', 'adobe', 'photoshop', 'illustrator',
    'seo', 'sem', 'google analytics', 'crm', 'erp', 'saas',
    'customer support', 'customer success', 'account management',
    'project management', 'product management', 'stakeholder management',
    'communication', 'leadership', 'team management', 'cross-functional',
    'problem solving', 'analytical', 'strategic', 'detail-oriented',
  ];

  const found: string[] = [];

  for (const kw of techKeywords) {
    if (text.includes(kw) && !found.includes(kw)) {
      found.push(kw);
    }
  }

  // Also extract capitalized multi-word terms (likely proper nouns / tools)
  const properNouns = jd.match(/\b[A-Z][a-zA-Z]*(?:\s+[A-Z][a-zA-Z]*)*\b/g) || [];
  for (const noun of properNouns) {
    const lower = noun.toLowerCase();
    if (noun.length > 2 && !found.includes(lower) && !['the', 'and', 'for', 'with', 'our', 'you', 'are', 'will', 'about'].includes(lower)) {
      found.push(lower);
    }
  }

  // Limit to top 20 most relevant
  return found.slice(0, 20);
}

interface TailorResult {
  content: string;
  keywords: string[];
  injectedCount: number;
  changes: string[];
}

function tailorCv(cv: string, keywords: string[], jobTitle?: string, company?: string): TailorResult {
  const changes: string[] = [];
  let content = cv;
  let injectedCount = 0;
  const cvLower = cv.toLowerCase();

  // Find which keywords are missing from the CV
  const missingKeywords = keywords.filter((kw) => !cvLower.includes(kw));
  const presentKeywords = keywords.filter((kw) => cvLower.includes(kw));

  // 1. Add a "Tailored for" header if job info provided
  if (jobTitle || company) {
    const tailorLine = `> Tailored for: **${jobTitle || 'Role'}** at **${company || 'Company'}**\n\n`;
    if (!content.startsWith('>')) {
      // Insert after the first heading
      const firstHeadingEnd = content.indexOf('\n');
      if (firstHeadingEnd > 0) {
        content = content.slice(0, firstHeadingEnd + 1) + '\n' + tailorLine + content.slice(firstHeadingEnd + 1);
        changes.push(`Added "Tailored for ${jobTitle} at ${company}" header`);
      }
    }
  }

  // 2. Inject missing keywords into Skills section
  if (missingKeywords.length > 0) {
    const skillsRegex = /(##\s*(?:Skills|Technical Skills|Core Competencies).*?\n)/i;
    const skillsMatch = content.match(skillsRegex);

    if (skillsMatch) {
      const keywordLine = `\n**Relevant Skills:** ${missingKeywords.join(', ')}\n`;
      content = content.replace(skillsRegex, `$1${keywordLine}`);
      injectedCount += missingKeywords.length;
      changes.push(`Added ${missingKeywords.length} keywords to Skills section: ${missingKeywords.slice(0, 5).join(', ')}${missingKeywords.length > 5 ? '...' : ''}`);
    } else {
      // No skills section — add one
      content += `\n\n## Skills\n\n**Relevant Skills:** ${missingKeywords.join(', ')}\n`;
      injectedCount += missingKeywords.length;
      changes.push(`Created Skills section with ${missingKeywords.length} keywords from job description`);
    }
  }

  // 3. Reorder summary to lead with most relevant experience
  if (jobTitle) {
    const summaryRegex = /(##\s*(?:Professional Summary|Summary|Profile|About Me).*?\n+)([\s\S]*?)(?=\n##|\n#[^#]|$)/i;
    const summaryMatch = content.match(summaryRegex);
    if (summaryMatch && summaryMatch[2]) {
      const originalSummary = summaryMatch[2].trim();
      // Add a relevance line at the start of the summary
      if (!originalSummary.toLowerCase().includes(jobTitle.toLowerCase())) {
        const relevanceLine = `Experienced professional with strong alignment to ${jobTitle} roles, bringing expertise in ${presentKeywords.slice(0, 3).join(', ')}.\n\n`;
        content = content.replace(summaryMatch[2], relevanceLine + originalSummary + '\n');
        changes.push(`Enhanced Professional Summary with ${jobTitle} relevance statement`);
      }
    }
  }

  // 4. Highlight matching experience bullets
  const bulletRegex = /^- (.+)$/gm;
  let bulletMatch;
  let highlightedCount = 0;
  while ((bulletMatch = bulletRegex.exec(content)) !== null) {
    const bullet = bulletMatch[1].toLowerCase();
    const matchingKws = keywords.filter((kw) => bullet.includes(kw));
    if (matchingKws.length >= 2 && !bulletMatch[1].startsWith('**')) {
      content = content.replace(bulletMatch[0], `- **${bulletMatch[1]}**`);
      highlightedCount++;
    }
  }
  if (highlightedCount > 0) {
    changes.push(`Highlighted ${highlightedCount} high-relevance bullet points`);
  }

  // 5. Add keyword coverage summary at the end
  const coverage = Math.round((presentKeywords.length / keywords.length) * 100);
  content += `\n\n---\n*Keyword coverage: ${coverage}% (${presentKeywords.length}/${keywords.length} JD keywords found in CV)*\n`;
  changes.push(`Keyword coverage: ${coverage}% — ${presentKeywords.length} of ${keywords.length} keywords matched`);

  return {
    content,
    keywords,
    injectedCount,
    changes,
  };
}
