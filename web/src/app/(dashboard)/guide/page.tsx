import {
  FileEdit,
  Radar,
  Plus,
  GitBranch,
  LayoutDashboard,
  BarChart3,
  Settings,
  Wand2,
  Upload,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { colors, statusColors, archetypeColors } from '@/lib/constants';
import type { Archetype, ApplicationStatus } from '@/types/database';

/* ------------------------------------------------------------------ */
/*  4 steps to get going                                               */
/* ------------------------------------------------------------------ */

const steps = [
  {
    number: 1,
    icon: Upload,
    title: 'Add your CV',
    description:
      "Go to My CV and upload a PDF/DOCX, or just type it in. This is the CV the rest of the app uses — for job suggestions and for tailoring to a specific role.",
    color: colors.blue,
  },
  {
    number: 2,
    icon: Radar,
    title: 'Find or add a job',
    description:
      'Use Job Scanner to search job boards (or get suggestions based on your CV), or click "Add Application" anywhere to track a job you found elsewhere.',
    color: colors.mauve,
  },
  {
    number: 3,
    icon: Wand2,
    title: 'Tailor your CV for that job',
    description:
      'On My CV, paste the job description into "Tailor CV for a Job." The AI rewrites your CV to highlight what\'s actually relevant — it only uses real things from your CV, never makes anything up.',
    color: colors.green,
  },
  {
    number: 4,
    icon: GitBranch,
    title: 'Track it as you go',
    description:
      "As you apply, hear back, interview, or get an offer, update the application's status. Pipeline and Analytics show your progress at a glance.",
    color: colors.yellow,
  },
];

/* ------------------------------------------------------------------ */
/*  What each page does                                                */
/* ------------------------------------------------------------------ */

const pages = [
  { icon: LayoutDashboard, title: 'Dashboard', description: 'A quick summary: how many applications you have, your average score, and recent activity.' },
  { icon: Plus, title: 'Applications', description: 'Every job you\'re tracking, in one table. Click any row to see its details.' },
  { icon: Radar, title: 'Job Scanner', description: 'Search real job boards by keyword, or get job title suggestions based on your CV. Save anything interesting straight to Applications.' },
  { icon: FileEdit, title: 'My CV', description: 'Upload, write, or edit your CV — and tailor it for a specific job using AI.' },
  { icon: GitBranch, title: 'Pipeline', description: 'A board view of your applications grouped by status (Applied, Interview, Offer, etc.) — like a to-do board for your job search.' },
  { icon: BarChart3, title: 'Analytics', description: 'Charts showing your scores, application activity over time, and what kinds of roles you\'re going for.' },
  { icon: Settings, title: 'Settings', description: 'Your name, contact info, and other profile details.' },
];

/* ------------------------------------------------------------------ */
/*  Application status meanings                                        */
/* ------------------------------------------------------------------ */

const applicationStates: {
  status: ApplicationStatus;
  description: string;
}[] = [
  { status: 'evaluated', description: 'You\'re considering it — haven\'t applied yet.' },
  { status: 'applied', description: 'You sent in your application.' },
  { status: 'responded', description: 'The company got back to you.' },
  { status: 'interview', description: 'You\'ve got an interview lined up (or had one).' },
  { status: 'offer', description: 'They offered you the job.' },
  { status: 'rejected', description: 'They passed on you.' },
  { status: 'discarded', description: 'You decided not to pursue it.' },
  { status: 'skip', description: 'Not now — maybe revisit later.' },
];

function statusLabel(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/* ------------------------------------------------------------------ */
/*  Archetypes (the "type of role" field on Add Application)           */
/* ------------------------------------------------------------------ */

const archetypes: { name: Archetype; plainDescription: string }[] = [
  { name: 'LLMOps', plainDescription: 'Working on the systems that run AI models — serving, training, keeping them fast and reliable.' },
  { name: 'Agentic', plainDescription: 'Building AI "agents" that can take actions and use tools on their own.' },
  { name: 'Technical PM', plainDescription: 'Planning and coordinating a product, working closely with engineers.' },
  { name: 'Solutions Architect', plainDescription: 'Helping customers or clients get a technical product set up and working.' },
  { name: 'Forward Deployed', plainDescription: 'On-site work, installing or implementing something directly for a customer.' },
  { name: 'Transformation', plainDescription: 'Helping a company modernize or change how it works.' },
];

/* ------------------------------------------------------------------ */
/*  Page                                                                */
/* ------------------------------------------------------------------ */

export default function GuidePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-14 p-6 pb-24">
      {/* Page title */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight" style={{ color: colors.text }}>
          Getting Started
        </h1>
        <p className="mt-2 max-w-xl text-sm" style={{ color: colors.subtext0 }}>
          CareerHunter helps you keep track of jobs you're going for, and uses AI to
          tailor your CV for each one. Here's the short version.
        </p>
      </div>

      {/* ---- 4 steps ---- */}
      <section className="space-y-5">
        <h2 className="text-lg font-semibold" style={{ color: colors.lavender }}>
          4 steps to get going
        </h2>
        <div className="space-y-3">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <Card key={step.number} style={{ backgroundColor: colors.mantle, borderColor: colors.surface1 }}>
                <CardContent className="flex items-start gap-4 py-4">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold"
                    style={{ backgroundColor: `${step.color}1A`, color: step.color }}
                  >
                    {step.number}
                  </div>
                  <div>
                    <p className="flex items-center gap-2 text-sm font-semibold" style={{ color: colors.text }}>
                      <Icon className="h-4 w-4" style={{ color: step.color }} />
                      {step.title}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed" style={{ color: colors.subtext0 }}>
                      {step.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* ---- What each page does ---- */}
      <section className="space-y-5">
        <h2 className="text-lg font-semibold" style={{ color: colors.lavender }}>
          What's on the left sidebar
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {pages.map((page) => {
            const Icon = page.icon;
            return (
              <Card key={page.title} style={{ backgroundColor: colors.mantle, borderColor: colors.surface1 }}>
                <CardContent className="flex items-start gap-3 py-4">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0" style={{ color: colors.blue }} />
                  <div>
                    <p className="text-sm font-semibold" style={{ color: colors.text }}>
                      {page.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed" style={{ color: colors.subtext0 }}>
                      {page.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* ---- Application status meanings ---- */}
      <section className="space-y-5">
        <h2 className="text-lg font-semibold" style={{ color: colors.lavender }}>
          What the status labels mean
        </h2>
        <p className="text-sm" style={{ color: colors.subtext0 }}>
          Click the status pill on any application to change it as things progress.
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {applicationStates.map((state) => {
            const stateColor = statusColors[state.status];
            return (
              <div
                key={state.status}
                className="flex items-start gap-2.5 rounded-lg border px-3 py-2.5"
                style={{ borderColor: `${stateColor}30`, backgroundColor: `${stateColor}0D` }}
              >
                <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: stateColor }} />
                <div>
                  <p className="text-xs font-semibold" style={{ color: stateColor }}>
                    {statusLabel(state.status)}
                  </p>
                  <p className="text-xs leading-relaxed" style={{ color: colors.subtext0 }}>
                    {state.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ---- Archetype (role type) meanings ---- */}
      <section className="space-y-5">
        <h2 className="text-lg font-semibold" style={{ color: colors.lavender }}>
          "Archetype" on the Add Application form
        </h2>
        <p className="text-sm" style={{ color: colors.subtext0 }}>
          Optional — it's just a label for what kind of role it is, so you can filter and see
          patterns later in Analytics. Pick whichever fits best, or leave it blank.
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {archetypes.map(({ name, plainDescription }) => (
            <div
              key={name}
              className="rounded-lg border px-3 py-2.5"
              style={{ borderColor: colors.surface1, backgroundColor: colors.mantle }}
            >
              <p className="text-xs font-semibold" style={{ color: archetypeColors[name] }}>
                {name}
              </p>
              <p className="text-xs leading-relaxed" style={{ color: colors.subtext0 }}>
                {plainDescription}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ---- Quick tip ---- */}
      <section
        className="flex items-start gap-3 rounded-xl p-4"
        style={{ backgroundColor: `${colors.mauve}10`, border: `1px solid ${colors.mauve}30` }}
      >
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0" style={{ color: colors.mauve }} />
        <p className="text-sm" style={{ color: colors.subtext1 }}>
          Not sure where to start? Add your CV first — almost everything else (job
          suggestions, tailoring) works better once it's there.
        </p>
      </section>
    </div>
  );
}
