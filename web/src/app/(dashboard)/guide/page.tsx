import {
  LayoutGrid,
  FileSearch,
  TrendingUp,
  DollarSign,
  Palette,
  MessageSquare,
  ArrowRight,
  Upload,
  Brain,
  ClipboardCheck,
  Calculator,
  FileOutput,
  Cpu,
  Bot,
  Briefcase,
  Network,
  Rocket,
  RefreshCw,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  colors,
  archetypeColors,
  archetypeDescriptions,
  statusColors,
  scoringDimensions,
} from '@/lib/constants';
import type { Archetype, ApplicationStatus } from '@/types/database';

/* ------------------------------------------------------------------ */
/*  Section 1 — Pipeline Overview                                      */
/* ------------------------------------------------------------------ */

const pipelineSteps = [
  {
    icon: Upload,
    title: 'Input',
    description: 'Paste or upload a job description. CareerHunter parses it into structured fields.',
    color: colors.blue,
  },
  {
    icon: Brain,
    title: 'Archetype Detection',
    description: 'The JD is classified into one of six role archetypes so the evaluation is context-aware.',
    color: colors.mauve,
  },
  {
    icon: ClipboardCheck,
    title: 'A-F Evaluation',
    description: 'Six specialized blocks analyze different dimensions of fit, from CV match to interview prep.',
    color: colors.green,
  },
  {
    icon: Calculator,
    title: 'Scoring',
    description: 'Ten weighted dimensions produce a 0-5 final score with color-coded thresholds.',
    color: colors.yellow,
  },
  {
    icon: FileOutput,
    title: 'Output',
    description: 'A comprehensive PDF report is generated with actionable insights and preparation notes.',
    color: colors.peach,
  },
];

/* ------------------------------------------------------------------ */
/*  Section 2 — Evaluation Blocks (A-F)                                */
/* ------------------------------------------------------------------ */

const evaluationBlocks = [
  {
    letter: 'A',
    title: 'Role Summary',
    icon: LayoutGrid,
    description:
      'Parses the JD into domain, function, seniority, remote policy, team size, and a one-line TLDR. Provides the structural context every other block depends on.',
    color: colors.blue,
  },
  {
    letter: 'B',
    title: 'CV Match',
    icon: FileSearch,
    description:
      'Maps each JD requirement to your CV, classifying strength as strong, moderate, or weak. Identifies gaps and suggests concrete mitigations.',
    color: colors.teal,
  },
  {
    letter: 'C',
    title: 'Level Strategy',
    icon: TrendingUp,
    description:
      'Analyzes seniority alignment, detects down-level risk, and proposes a positioning strategy to land at the right level.',
    color: colors.green,
  },
  {
    letter: 'D',
    title: 'Compensation',
    icon: DollarSign,
    description:
      'Estimates market range and company-specific range, then recommends a target range based on your profile and the role level.',
    color: colors.yellow,
  },
  {
    letter: 'E',
    title: 'Personalization',
    icon: Palette,
    description:
      'Generates CV tweaks, LinkedIn changes, and tailored STAR stories that align your narrative with the specific role requirements.',
    color: colors.peach,
  },
  {
    letter: 'F',
    title: 'Interview Prep',
    icon: MessageSquare,
    description:
      'Surfaces likely red-flag questions with prep notes and a mini case study to rehearse before the first call.',
    color: colors.red,
  },
];

/* ------------------------------------------------------------------ */
/*  Section 3 — Score interpretation                                    */
/* ------------------------------------------------------------------ */

const scoreInterpretation = [
  { range: '4.5 - 5.0', label: 'Strong Match', color: colors.green, description: 'Excellent alignment across most dimensions.' },
  { range: '4.0 - 4.4', label: 'Good Match', color: colors.teal, description: 'Solid fit with minor gaps to address.' },
  { range: '3.5 - 3.9', label: 'Decent Match', color: colors.yellow, description: 'Worth applying with targeted preparation.' },
  { range: '< 3.5', label: 'Below Threshold', color: colors.red, description: 'Significant gaps; consider carefully.' },
];

/* ------------------------------------------------------------------ */
/*  Section 4 — Archetypes                                              */
/* ------------------------------------------------------------------ */

const archetypeDetails: {
  name: Archetype;
  icon: typeof Cpu;
  signals: string;
}[] = [
  {
    name: 'LLMOps',
    icon: Cpu,
    signals: 'Model serving, fine-tuning, inference optimization, ML pipelines',
  },
  {
    name: 'Agentic',
    icon: Bot,
    signals: 'Tool-use, chain-of-thought, orchestration, autonomous agents',
  },
  {
    name: 'Technical PM',
    icon: Briefcase,
    signals: 'Roadmap ownership, cross-functional leadership, stakeholder alignment',
  },
  {
    name: 'Solutions Architect',
    icon: Network,
    signals: 'Pre-sales, enterprise integration, customer-facing technical POCs',
  },
  {
    name: 'Forward Deployed',
    icon: Rocket,
    signals: 'On-site implementation, field engineering, customer deployment',
  },
  {
    name: 'Transformation',
    icon: RefreshCw,
    signals: 'Legacy migration, change management, modernization programs',
  },
];

/* ------------------------------------------------------------------ */
/*  Section 5 — Application States                                      */
/* ------------------------------------------------------------------ */

const applicationStates: {
  status: ApplicationStatus;
  description: string;
}[] = [
  { status: 'evaluated', description: 'JD analyzed and scored; report generated.' },
  { status: 'applied', description: 'Application submitted to the company.' },
  { status: 'responded', description: 'Received acknowledgement or reply.' },
  { status: 'interview', description: 'Progressed to an interview stage.' },
  { status: 'offer', description: 'Offer received from the company.' },
  { status: 'rejected', description: 'Application was declined at some stage.' },
  { status: 'discarded', description: 'You chose not to pursue this opportunity.' },
  { status: 'skip', description: 'Marked to revisit later or deprioritized.' },
];

function statusLabel(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/* ------------------------------------------------------------------ */
/*  Page Component                                                      */
/* ------------------------------------------------------------------ */

export default function GuidePage() {
  return (
    <div className="mx-auto max-w-5xl space-y-16 p-6 pb-24">
      {/* Page title */}
      <div>
        <h1
          className="text-3xl font-bold tracking-tight"
          style={{ color: colors.text }}
        >
          How CareerHunter Works
        </h1>
        <p className="mt-2 max-w-2xl text-sm" style={{ color: colors.subtext0 }}>
          A comprehensive guide to the evaluation pipeline, scoring methodology,
          role archetypes, and application lifecycle.
        </p>
      </div>

      {/* ---- Section 1: Pipeline Overview ---- */}
      <section className="space-y-6">
        <h2 className="text-xl font-semibold" style={{ color: colors.lavender }}>
          Pipeline Overview
        </h2>

        <div className="flex flex-col items-center gap-2 md:flex-row md:gap-0">
          {pipelineSteps.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="flex flex-col items-center md:flex-row">
                {i > 0 && (
                  <ArrowRight
                    className="my-1 hidden h-5 w-5 flex-shrink-0 md:mx-2 md:my-0 md:block"
                    style={{ color: colors.overlay1 }}
                  />
                )}
                <Card
                  className="w-full min-w-[160px] border-surface1 bg-ctp-mantle md:w-auto"
                >
                  <CardContent className="flex flex-col items-center p-4 text-center">
                    <div
                      className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg"
                      style={{ backgroundColor: step.color + '1A' }}
                    >
                      <Icon className="h-5 w-5" style={{ color: step.color }} />
                    </div>
                    <p
                      className="text-sm font-semibold"
                      style={{ color: colors.text }}
                    >
                      {step.title}
                    </p>
                    <p
                      className="mt-1 text-xs leading-relaxed"
                      style={{ color: colors.subtext0 }}
                    >
                      {step.description}
                    </p>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>
      </section>

      {/* ---- Section 2: Evaluation Blocks (A-F) ---- */}
      <section className="space-y-6">
        <h2 className="text-xl font-semibold" style={{ color: colors.lavender }}>
          Evaluation Blocks (A - F)
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {evaluationBlocks.map((block) => {
            const Icon = block.icon;
            return (
              <Card
                key={block.letter}
                className="border-surface1 bg-ctp-mantle"
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-8 w-8 items-center justify-center rounded-md text-sm font-bold"
                      style={{
                        backgroundColor: block.color + '1A',
                        color: block.color,
                      }}
                    >
                      {block.letter}
                    </div>
                    <CardTitle
                      className="flex items-center gap-2 text-base"
                      style={{ color: colors.text }}
                    >
                      <Icon className="h-4 w-4" style={{ color: block.color }} />
                      {block.title}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: colors.subtext0 }}
                  >
                    {block.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* ---- Section 3: Scoring System ---- */}
      <section className="space-y-6">
        <h2 className="text-xl font-semibold" style={{ color: colors.lavender }}>
          Scoring System
        </h2>

        {/* Dimensions grid */}
        <div>
          <h3
            className="mb-3 text-sm font-medium uppercase tracking-wider"
            style={{ color: colors.subtext1 }}
          >
            10 Scoring Dimensions
          </h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
            {scoringDimensions.map((dim, i) => (
              <div
                key={dim.key}
                className="flex items-center gap-2 rounded-lg border px-3 py-2"
                style={{
                  borderColor: colors.surface1,
                  backgroundColor: colors.mantle,
                }}
              >
                <span
                  className="flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold"
                  style={{
                    backgroundColor: colors.blue + '1A',
                    color: colors.blue,
                  }}
                >
                  {i + 1}
                </span>
                <span
                  className="text-xs font-medium"
                  style={{ color: colors.text }}
                >
                  {dim.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Score color scale */}
        <div>
          <h3
            className="mb-3 text-sm font-medium uppercase tracking-wider"
            style={{ color: colors.subtext1 }}
          >
            Score Interpretation
          </h3>

          {/* Color bar */}
          <div className="mb-4 flex h-3 overflow-hidden rounded-full">
            <div className="flex-1" style={{ backgroundColor: colors.red }} />
            <div className="flex-1" style={{ backgroundColor: colors.peach }} />
            <div className="flex-1" style={{ backgroundColor: colors.yellow }} />
            <div className="flex-1" style={{ backgroundColor: colors.teal }} />
            <div className="flex-1" style={{ backgroundColor: colors.green }} />
          </div>
          <div className="mb-6 flex justify-between text-xs" style={{ color: colors.subtext0 }}>
            <span>0</span>
            <span>1</span>
            <span>2</span>
            <span>3</span>
            <span>4</span>
            <span>5</span>
          </div>

          {/* Interpretation table */}
          <div className="space-y-2">
            {scoreInterpretation.map((row) => (
              <div
                key={row.range}
                className="flex items-center gap-4 rounded-lg border px-4 py-3"
                style={{
                  borderColor: colors.surface1,
                  backgroundColor: colors.mantle,
                }}
              >
                <div
                  className="h-3 w-3 flex-shrink-0 rounded-full"
                  style={{ backgroundColor: row.color }}
                />
                <span
                  className="w-20 flex-shrink-0 text-sm font-bold tabular-nums"
                  style={{ color: row.color }}
                >
                  {row.range}
                </span>
                <span
                  className="w-32 flex-shrink-0 text-sm font-semibold"
                  style={{ color: colors.text }}
                >
                  {row.label}
                </span>
                <span
                  className="text-xs"
                  style={{ color: colors.subtext0 }}
                >
                  {row.description}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---- Section 4: Archetypes ---- */}
      <section className="space-y-6">
        <h2 className="text-xl font-semibold" style={{ color: colors.lavender }}>
          Role Archetypes
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {archetypeDetails.map((arch) => {
            const Icon = arch.icon;
            const archColor = archetypeColors[arch.name];
            return (
              <Card
                key={arch.name}
                className="border-surface1 bg-ctp-mantle"
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-8 w-8 items-center justify-center rounded-lg"
                      style={{ backgroundColor: archColor + '1A' }}
                    >
                      <Icon className="h-4 w-4" style={{ color: archColor }} />
                    </div>
                    <CardTitle
                      className="text-base"
                      style={{ color: archColor }}
                    >
                      {arch.name}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: colors.subtext0 }}
                  >
                    {archetypeDescriptions[arch.name]}
                  </p>
                  <div>
                    <span
                      className="text-[10px] font-medium uppercase tracking-wider"
                      style={{ color: colors.overlay1 }}
                    >
                      Key JD Signals
                    </span>
                    <p
                      className="mt-0.5 text-xs"
                      style={{ color: colors.subtext1 }}
                    >
                      {arch.signals}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* ---- Section 5: Application States ---- */}
      <section className="space-y-6">
        <h2 className="text-xl font-semibold" style={{ color: colors.lavender }}>
          Application States
        </h2>

        {/* Horizontal flow on desktop, vertical on mobile */}
        <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:gap-0">
          {applicationStates.map((state, i) => {
            const stateColor = statusColors[state.status];
            return (
              <div
                key={state.status}
                className="flex items-center"
              >
                {i > 0 && (
                  <ArrowRight
                    className="mx-1 hidden h-4 w-4 flex-shrink-0 md:block"
                    style={{ color: colors.surface2 }}
                  />
                )}
                <div
                  className="flex min-w-[140px] items-start gap-2 rounded-lg border px-3 py-2"
                  style={{
                    borderColor: stateColor + '30',
                    backgroundColor: stateColor + '0D',
                  }}
                >
                  <div
                    className="mt-1 h-2.5 w-2.5 flex-shrink-0 rounded-full"
                    style={{ backgroundColor: stateColor }}
                  />
                  <div>
                    <p
                      className="text-xs font-semibold"
                      style={{ color: stateColor }}
                    >
                      {statusLabel(state.status)}
                    </p>
                    <p
                      className="text-[10px] leading-relaxed"
                      style={{ color: colors.subtext0 }}
                    >
                      {state.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Progression note */}
        <p className="text-xs italic" style={{ color: colors.overlay1 }}>
          Typical progression: Evaluated &rarr; Applied &rarr; Responded &rarr;
          Interview &rarr; Offer. Applications can branch to Rejected or
          Discarded at any stage.
        </p>
      </section>
    </div>
  );
}
