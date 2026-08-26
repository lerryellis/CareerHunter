import { ApplicationStatus, Archetype } from '@/types/database';

// Light "professional/functional" palette (slate + blue). Key names are
// kept identical to the previous Catppuccin Mocha dark palette so every
// call site (style={{ color: colors.text }}, etc.) keeps working
// unchanged — only the values moved from dark-appropriate to
// light-appropriate. Roughly: base/mantle/surface* go from dark
// backgrounds to light ones; text/subtext/overlay go from light
// (readable-on-dark) to dark (readable-on-light); accent hues shift from
// pastel (Catppuccin, tuned for dark backgrounds) to saturated Tailwind
// ~600-tier shades (legible as text/icons on white and on their own
// `${color}20` tinted badge backgrounds).
export const colors = {
  base: '#f8fafc', // slate-50 — page background
  mantle: '#ffffff', // white — card/surface background
  crust: '#ffffff', // white — contrasting text on saturated accent buttons
  surface0: '#f1f5f9', // slate-100 — input/component background
  surface1: '#e2e8f0', // slate-200 — borders/dividers
  surface2: '#cbd5e1', // slate-300 — stronger borders/hover states
  overlay0: '#94a3b8', // slate-400 — dim icons/placeholder text
  overlay1: '#64748b', // slate-500 — secondary/muted text
  overlay2: '#475569', // slate-600
  subtext0: '#475569', // slate-600 — secondary body text
  subtext1: '#334155', // slate-700
  text: '#0f172a', // slate-900 — primary text
  lavender: '#6366f1', // indigo-500
  blue: '#2563eb', // blue-600
  sapphire: '#0284c7', // sky-600
  sky: '#0ea5e9', // sky-500
  teal: '#0d9488', // teal-600
  green: '#16a34a', // green-600
  yellow: '#ca8a04', // yellow-600
  peach: '#ea580c', // orange-600
  maroon: '#b91c1c', // red-700
  red: '#dc2626', // red-600
  mauve: '#9333ea', // purple-600
  pink: '#db2777', // pink-600
  flamingo: '#e11d48', // rose-600
  rosewater: '#f43f5e', // rose-500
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
