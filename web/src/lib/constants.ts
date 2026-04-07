import { ApplicationStatus, Archetype } from '@/types/database';

// Catppuccin Mocha palette (from Go TUI catppuccin.go)
export const colors = {
  base: '#1e1e2e',
  mantle: '#181825',
  crust: '#11111b',
  surface0: '#313244',
  surface1: '#45475a',
  surface2: '#585b70',
  overlay0: '#6c7086',
  overlay1: '#7f849c',
  overlay2: '#9399b2',
  subtext0: '#a6adc8',
  subtext1: '#bac2de',
  text: '#cdd6f4',
  lavender: '#b4befe',
  blue: '#89b4fa',
  sapphire: '#74c7ec',
  sky: '#89dceb',
  teal: '#94e2d5',
  green: '#a6e3a1',
  yellow: '#f9e2af',
  peach: '#fab387',
  maroon: '#eba0ac',
  red: '#f38ba8',
  mauve: '#cba6f7',
  pink: '#f5c2e7',
  flamingo: '#f2cdcd',
  rosewater: '#f5e0dc',
} as const;

// Status colors (matching theme.go StatusColor)
export const statusColors: Record<ApplicationStatus, string> = {
  evaluated: colors.blue,
  applied: colors.sky,
  responded: colors.teal,
  interview: colors.green,
  offer: colors.yellow,
  rejected: colors.red,
  discarded: colors.overlay0,
  skip: colors.mauve,
};

// Status display labels
export const statusLabel: Record<ApplicationStatus, string> = {
  evaluated: 'Evaluated',
  applied: 'Applied',
  responded: 'Responded',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
  discarded: 'Discarded',
  skip: 'Skip',
};

// Status order for funnel
export const statusOrder: ApplicationStatus[] = [
  'evaluated', 'applied', 'responded', 'interview', 'offer', 'rejected', 'discarded', 'skip'
];

// Score color thresholds (matching theme.go ScoreColor)
export function getScoreColor(score: number): string {
  if (score >= 4.5) return colors.green;
  if (score >= 4.0) return colors.teal;
  if (score >= 3.5) return colors.yellow;
  if (score >= 3.0) return colors.peach;
  return colors.red;
}

export function getScoreLabel(score: number): string {
  if (score >= 4.5) return 'Strong match';
  if (score >= 4.0) return 'Good match';
  if (score >= 3.5) return 'Decent match';
  return 'Below threshold';
}

// Archetype colors
export const archetypeColors: Record<Archetype, string> = {
  'LLMOps': colors.blue,
  'Agentic': colors.mauve,
  'Technical PM': colors.green,
  'Solutions Architect': colors.peach,
  'Forward Deployed': colors.sky,
  'Transformation': colors.yellow,
};

// Archetype descriptions (from modes/_shared.md)
export const archetypeDescriptions: Record<Archetype, string> = {
  'LLMOps': 'LLM infrastructure, fine-tuning, inference, model serving',
  'Agentic': 'Agent systems, tool-use, orchestration, autonomous workflows',
  'Technical PM': 'Product roadmap, stakeholder management, cross-functional leadership',
  'Solutions Architect': 'Pre-sales, integration, enterprise POC, customer-facing technical',
  'Forward Deployed': 'On-site deployment, implementation, field engineering',
  'Transformation': 'Change management, modernization, legacy migration',
};

// Scoring dimensions
export const scoringDimensions = [
  { key: 'score_cv_match', label: 'CV Match' },
  { key: 'score_north_star', label: 'North Star' },
  { key: 'score_compensation', label: 'Compensation' },
  { key: 'score_growth', label: 'Growth' },
  { key: 'score_culture', label: 'Culture' },
  { key: 'score_technical', label: 'Technical Fit' },
  { key: 'score_remote', label: 'Remote/Location' },
  { key: 'score_company_stage', label: 'Company Stage' },
  { key: 'score_team_quality', label: 'Team Quality' },
  { key: 'score_red_flags', label: 'Red Flags' },
] as const;

// Filter tabs (matching Go TUI pipeline.go)
export const filterTabs = [
  { key: 'all', label: 'All' },
  { key: 'evaluated', label: 'Evaluated' },
  { key: 'applied', label: 'Applied' },
  { key: 'interview', label: 'Interview' },
  { key: 'top', label: 'Top \u22654' },
  { key: 'skip', label: 'Skip' },
] as const;
