"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { InfoLink } from "@/components/HowItWorks/HowItWorks";
import { ProgressBar } from "@/components/ProgressBar/ProgressBar";
import { ScenarioPicture } from "@/components/ScenarioPicture/ScenarioPicture";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { TabHeader } from "@/components/TabHeader/TabHeader";
import { courses, findCourse, type CourseId, type Scenario } from "@/lib/content";
import { answeredCount } from "@/lib/practice";
import type { Practice } from "@/lib/progress";
import { scenarioHref } from "@/lib/routes";
import { questionsOf } from "@/lib/topic-step";

export function ScenariosView() {
  const { progress } = useStudent();
  const course = findCourse(progress.courseId) ?? courses[0];
  const all = course.topics.flatMap(({ scenarios }) => scenarios);
  const done = all.filter(({ id }) => progress.scenarios[id]?.firstScore).length;
  return (
    <div className="flex flex-col">
      <TabHeader
        title="Scenarios"
        description={`${done} of ${all.length} scenarios done`}
        action={<InfoLink href="/scenarios/how-it-works" label="How scenarios work" />}
      />
      {course.topics.map((topic) => (
        <section key={topic.id} aria-labelledby={topic.id} className="mt-6 flex flex-col gap-3">
          <h2 id={topic.id} className="text-heading">
            {topic.title}
          </h2>
          {topic.scenarios.map((scenario) => (
            <ScenarioCard key={scenario.id} scenario={scenario} course={course.id} practice={progress.scenarios[scenario.id]} />
          ))}
        </section>
      ))}
    </div>
  );
}

function ScenarioCard({ scenario, course, practice }: { scenario: Scenario; course: CourseId; practice?: Practice }) {
  const { id, title, stepCount } = scenario;
  const answered = answeredCount(questionsOf(scenario), practice);
  const score = practice?.firstScore;
  const [percent, line] =
    answered > 0
      ? [((answered + 1) / stepCount) * 100, `Step ${answered + 1} of ${stepCount}`]
      : score
        ? [100, `Done · ${score.correct} of ${score.total} correct`]
        : [0, `Not started · ${stepCount} steps`];
  return (
    <Link
      href={scenarioHref(id)}
      className="flex items-center gap-3.5 rounded-card-lg border border-border bg-surface p-3 hover:bg-surface-muted"
    >
      <ScenarioPicture scenarioId={id} course={course} size="list" />
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="truncate text-body-lg leading-snug font-semibold">{title}</span>
        <ProgressBar label={`${title} progress`} percent={percent} fill={course} />
        <span className="text-caption text-text-subtle">{line}</span>
      </span>
      <ChevronRight aria-hidden size={18} strokeWidth={1.5} className="shrink-0 text-text-subtle" />
    </Link>
  );
}
