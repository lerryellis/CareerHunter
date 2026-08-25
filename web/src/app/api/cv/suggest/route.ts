import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';

export async function GET() {
  const { user, supabase } = await requireUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Load CV from user_data
    const { data } = await supabase
      .from('user_data')
      .select('value')
      .eq('user_id', user.id)
      .eq('key', 'cv')
      .single();

    const cv = data?.value || '';

    if (!cv.trim()) {
      return NextResponse.json({
        suggestions: [],
        message: 'No CV found. Go to My CV and upload or write your CV first.',
      });
    }

    // Extract role keywords from CV content
    const suggestions = extractRoleSuggestions(cv);

    return NextResponse.json({ suggestions });
  } catch {
    return NextResponse.json({ suggestions: [] });
  }
}

function extractRoleSuggestions(cv: string): string[] {
  const text = cv.toLowerCase();
  const suggestions: string[] = [];

  // Role patterns to detect from CV content
  const rolePatterns: { keywords: string[]; suggestion: string }[] = [
    // Tech
    { keywords: ['software engineer', 'developer', 'programming', 'full stack', 'frontend', 'backend'], suggestion: 'software engineer' },
    { keywords: ['data scientist', 'machine learning', 'deep learning', 'data science', 'neural network'], suggestion: 'data scientist' },
    { keywords: ['data analyst', 'data analysis', 'analytics', 'tableau', 'power bi', 'sql analyst'], suggestion: 'data analyst' },
    { keywords: ['data engineer', 'etl', 'pipeline', 'airflow', 'spark', 'data warehouse'], suggestion: 'data engineer' },
    { keywords: ['devops', 'sre', 'infrastructure', 'kubernetes', 'docker', 'terraform', 'ci/cd'], suggestion: 'devops engineer' },
    { keywords: ['cloud', 'aws', 'azure', 'gcp', 'cloud architect', 'cloud engineer'], suggestion: 'cloud engineer' },
    { keywords: ['cybersecurity', 'security analyst', 'penetration', 'infosec', 'soc'], suggestion: 'cybersecurity analyst' },
    { keywords: ['ai', 'artificial intelligence', 'llm', 'nlp', 'computer vision', 'generative'], suggestion: 'AI engineer' },
    { keywords: ['mobile', 'ios', 'android', 'react native', 'flutter', 'swift', 'kotlin'], suggestion: 'mobile developer' },
    { keywords: ['qa', 'quality assurance', 'test engineer', 'automation testing', 'selenium'], suggestion: 'QA engineer' },

    // Product & Design
    { keywords: ['product manager', 'product management', 'roadmap', 'stakeholder', 'agile'], suggestion: 'product manager' },
    { keywords: ['project manager', 'project management', 'pmp', 'scrum master'], suggestion: 'project manager' },
    { keywords: ['ux', 'ui', 'user experience', 'user interface', 'figma', 'design system'], suggestion: 'UX designer' },
    { keywords: ['graphic design', 'adobe', 'illustrator', 'photoshop', 'branding'], suggestion: 'graphic designer' },

    // Customer Facing
    { keywords: ['customer support', 'customer service', 'help desk', 'zendesk', 'support agent', 'ticket'], suggestion: 'customer support' },
    { keywords: ['customer success', 'csm', 'client success', 'onboarding', 'retention'], suggestion: 'customer success manager' },
    { keywords: ['account manager', 'account management', 'client relationship'], suggestion: 'account manager' },
    { keywords: ['sales', 'business development', 'bdr', 'sdr', 'quota', 'pipeline'], suggestion: 'sales representative' },
    { keywords: ['solutions engineer', 'pre-sales', 'technical sales', 'demo', 'poc'], suggestion: 'solutions engineer' },

    // Marketing & Content
    { keywords: ['marketing', 'digital marketing', 'seo', 'sem', 'campaign', 'growth'], suggestion: 'marketing manager' },
    { keywords: ['content', 'copywriting', 'writer', 'blog', 'content strategy', 'editorial'], suggestion: 'content writer' },
    { keywords: ['social media', 'community manager', 'social strategy'], suggestion: 'social media manager' },

    // Operations & Admin
    { keywords: ['operations', 'ops manager', 'process improvement', 'logistics'], suggestion: 'operations manager' },
    { keywords: ['administrative', 'office manager', 'executive assistant', 'scheduling'], suggestion: 'administrative assistant' },
    { keywords: ['human resources', 'hr', 'recruiting', 'talent acquisition', 'people ops'], suggestion: 'HR specialist' },
    { keywords: ['bookkeeping', 'accounting', 'accounts payable', 'quickbooks', 'financial'], suggestion: 'accountant' },

    // Data & Entry
    { keywords: ['data entry', 'typing', 'spreadsheet', 'transcription'], suggestion: 'data entry specialist' },
    { keywords: ['virtual assistant', 'va', 'remote assistant'], suggestion: 'virtual assistant' },

    // Management
    { keywords: ['engineering manager', 'tech lead', 'team lead', 'head of engineering'], suggestion: 'engineering manager' },
    { keywords: ['cto', 'vp engineering', 'director of engineering', 'chief technology'], suggestion: 'VP of Engineering' },
  ];

  for (const pattern of rolePatterns) {
    const matchCount = pattern.keywords.filter((kw) => text.includes(kw)).length;
    if (matchCount >= 2) {
      suggestions.push(pattern.suggestion);
    }
  }

  // Also extract job titles mentioned in the CV (from headings like "### Senior Developer — Company")
  const titleRegex = /^#{2,3}\s+(.+?)(?:\s*[—–-]\s*.+)?$/gm;
  let match;
  while ((match = titleRegex.exec(cv)) !== null) {
    const title = match[1].trim();
    // Only include if it looks like a job title (not a section header)
    if (
      title.length > 3 &&
      title.length < 60 &&
      !/^(professional|work|education|skills|cert|project|summary|about)/i.test(title)
    ) {
      if (!suggestions.includes(title.toLowerCase())) {
        suggestions.push(title);
      }
    }
  }

  // Deduplicate and limit
  const unique = [...new Set(suggestions)];
  return unique.slice(0, 8);
}
