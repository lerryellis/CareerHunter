export interface Application {
  id: number;
  number: number;
  date: string;
  company: string;
  role: string;
  score: number | null;
  status: ApplicationStatus;
  has_pdf: boolean;
  notes: string | null;
  url: string | null;
  archetype: Archetype | null;
  created_at: string;
  updated_at: string;
}

export interface Report {
  id: number;
  application_id: number;
  archetype: string | null;
  domain: string | null;
  function: string | null;
  seniority: string | null;
  remote: string | null;
  team_size: string | null;
  tldr: string | null;
  cv_matches: CvMatch[] | null;
  cv_gaps: CvGap[] | null;
  gap_score: number | null;
  level_strategy: string | null;
  downlevel_risk: string | null;
  market_range: string | null;
  company_range: string | null;
  target_range: string | null;
  comp_score: number | null;
  cv_changes: string[] | null;
  linkedin_changes: string[] | null;
  star_stories: StarStory[] | null;
  red_flag_questions: RedFlagQuestion[] | null;
  case_study: string | null;
  score_cv_match: number | null;
  score_north_star: number | null;
  score_compensation: number | null;
  score_growth: number | null;
  score_culture: number | null;
  score_technical: number | null;
  score_remote: number | null;
  score_company_stage: number | null;
  score_team_quality: number | null;
  score_red_flags: number | null;
  final_score: number | null;
  raw_markdown: string | null;
  created_at: string;
}

export interface CvMatch {
  requirement: string;
  cv_line: string;
  strength: 'strong' | 'moderate' | 'weak';
}

export interface CvGap {
  gap: string;
  mitigation: string;
}

export interface StarStory {
  title: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  reflection: string;
}

export interface RedFlagQuestion {
  question: string;
  prep: string;
}

export type ApplicationStatus = 'evaluated' | 'applied' | 'responded' | 'interview' | 'offer' | 'rejected' | 'discarded' | 'skip';

export type Archetype = 'LLMOps' | 'Agentic' | 'Technical PM' | 'Solutions Architect' | 'Forward Deployed' | 'Transformation';

export interface Metrics {
  total: number;
  byStatus: Record<ApplicationStatus, number>;
  avgScore: number;
  topScore: number;
  topScoreApp: { company: string; role: string } | null;
  withPdf: number;
  actionable: number;
  interviewRate: number;
}
