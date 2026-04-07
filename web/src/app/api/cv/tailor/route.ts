import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 30;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { cv, jobDescription, jobTitle, company } = body;

    if (!cv || !jobDescription) {
      return NextResponse.json(
        { error: 'Both cv and jobDescription are required' },
        { status: 400 }
      );
    }

    // Extract keywords from the job description
    const keywords = extractKeywords(jobDescription);

    // Tailor the CV
    const tailored = tailorCv(cv, keywords, jobTitle, company);

    return NextResponse.json({
      tailoredCv: tailored.content,
      keywords: tailored.keywords,
      keywordsInjected: tailored.injectedCount,
      changes: tailored.changes,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to tailor CV';
    return NextResponse.json({ error: message }, { status: 500 });
  }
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
