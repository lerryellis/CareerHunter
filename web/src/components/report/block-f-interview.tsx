'use client';

import { useState } from 'react';
import { Report } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { colors } from '@/lib/constants';
import { ChevronDown, ChevronRight, MessageCircleQuestion, BookOpen } from 'lucide-react';

interface BlockFInterviewProps {
  report: Report;
}

export function BlockFInterview({ report }: BlockFInterviewProps) {
  const stories = report.star_stories ?? [];
  const questions = report.red_flag_questions ?? [];
  const caseStudy = report.case_study;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold"
            style={{ backgroundColor: colors.red, color: colors.crust }}
          >
            F
          </span>
          <span>Interview Prep</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* STAR Stories */}
        {stories.length > 0 && (
          <div className="space-y-3">
            <h4 className="flex items-center gap-2 text-sm font-semibold" style={{ color: colors.teal }}>
              <BookOpen className="h-4 w-4" />
              STAR Stories
            </h4>
            <div className="space-y-2">
              {stories.map((story, i) => (
                <StarStoryCard key={i} story={story} />
              ))}
            </div>
          </div>
        )}

        {/* Red Flag Questions */}
        {questions.length > 0 && (
          <div className="space-y-3">
            <h4 className="flex items-center gap-2 text-sm font-semibold" style={{ color: colors.maroon }}>
              <MessageCircleQuestion className="h-4 w-4" />
              Red Flag Questions
            </h4>
            <div className="space-y-2">
              {questions.map((q, i) => (
                <div
                  key={i}
                  className="rounded-lg p-3"
                  style={{
                    backgroundColor: `${colors.surface0}60`,
                    border: `1px solid ${colors.surface1}`,
                  }}
                >
                  <p className="text-sm font-medium" style={{ color: colors.text }}>
                    Q: {q.question}
                  </p>
                  <p className="mt-2 text-sm" style={{ color: colors.subtext0 }}>
                    {q.prep}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Case Study */}
        {caseStudy && (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold" style={{ color: colors.flamingo }}>
              Case Study
            </h4>
            <div
              className="rounded-lg p-3 text-sm leading-relaxed"
              style={{
                backgroundColor: `${colors.surface0}60`,
                border: `1px solid ${colors.surface1}`,
                color: colors.subtext1,
              }}
            >
              {caseStudy}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function StarStoryCard({ story }: { story: { title: string; situation: string; task: string; action: string; result: string; reflection: string } }) {
  const [expanded, setExpanded] = useState(false);

  const sections = [
    { key: 'S', label: 'Situation', text: story.situation, color: colors.blue },
    { key: 'T', label: 'Task', text: story.task, color: colors.green },
    { key: 'A', label: 'Action', text: story.action, color: colors.yellow },
    { key: 'R', label: 'Result', text: story.result, color: colors.peach },
    { key: '~', label: 'Reflection', text: story.reflection, color: colors.mauve },
  ];

  return (
    <div
      className="overflow-hidden rounded-lg"
      style={{
        backgroundColor: `${colors.surface0}60`,
        border: `1px solid ${colors.surface1}`,
      }}
    >
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-2 p-3 text-left text-sm font-medium transition-colors hover:opacity-80"
        style={{ color: colors.text }}
      >
        {expanded ? (
          <ChevronDown className="h-4 w-4 shrink-0" style={{ color: colors.overlay1 }} />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0" style={{ color: colors.overlay1 }} />
        )}
        {story.title}
      </button>
      {expanded && (
        <div className="space-y-3 px-3 pb-3">
          {sections.map(({ key, label, text, color }) => (
            <div key={key} className="flex gap-3">
              <span
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] font-bold"
                style={{ backgroundColor: `${color}25`, color }}
              >
                {key}
              </span>
              <div>
                <span className="text-xs font-semibold" style={{ color }}>
                  {label}
                </span>
                <p className="mt-0.5 text-sm" style={{ color: colors.subtext0 }}>
                  {text}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
