"use client";

import { ArrowRight, Award, BookOpen, ChevronRight, ClipboardList, Signpost, Target, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { ProgressBar } from "@/components/ProgressBar/ProgressBar";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { TabHeader } from "@/components/TabHeader/TabHeader";
import { RowChevron, TileRow } from "@/components/TileRow/TileRow";
import { entryHref, findAssessment, FINAL_ID, statusOf } from "@/lib/assessment";
import { courses, findCourse, type CourseId } from "@/lib/content";
import { deadlineDay } from "@/lib/dates";
import { demoNow } from "@/lib/demo-date";
import { topicsPassed, type StudentProgress } from "@/lib/progress";
import { practiceNext, readiness, topicScore, weakestFirst, weakestTopic, type PracticeItem, type TopicScore } from "@/lib/readiness";
import { certificateHref, lessonHref, scenarioHref, topicHref } from "@/lib/routes";
import { isCourseStarted } from "@/lib/tasks";
import { PASS_MARK } from "@/lib/training-rules";

const TOPICS_SHOWN = 3;

const stateLabels = { notStarted: "Not started", practise: "Practise", onTrack: "On track", passed: "Passed" };

export function ProgressView() {
  const { progress } = useStudent();
  const now = demoNow();
  const course = findCourse(progress.courseId) ?? courses[0];
  const started = isCourseStarted(progress, course);
  const { passed, total } = topicsPassed(progress, course.id);
  const scores = course.topics.map((topic) => topicScore(progress, topic, now));
  const items = practiceNext(progress, course);

  return (
    <div className="flex flex-col">
      <TabHeader
        title="Progress"
        description={`${started ? `${passed} of ${total} topics done` : "Nothing started yet"} · all courses due ${deadlineDay()}`}
      />
      <ReadinessCard progress={progress} now={now} />
      <section aria-labelledby="topics" className="mt-7">
        <div className="flex items-center justify-between gap-3">
          <h2 id="topics" className="text-heading">
            By topic in {course.title}
          </h2>
          <Link
            href="/materials"
            aria-label={`View all topics in ${course.title}`}
            className="flex min-h-11 shrink-0 items-center gap-1 text-body-sm font-medium hover:underline"
          >
            View all
            <ArrowRight aria-hidden size={16} strokeWidth={1.75} />
          </Link>
        </div>
        <p className="mt-1 mb-3 text-body-sm text-text-muted">
          {started ? "Weakest first. The line marks the pass mark." : "Your practice score per topic. The line marks the pass mark."}
        </p>
        <ul className="flex flex-col gap-2">
          {(started ? weakestFirst(scores) : scores).slice(0, TOPICS_SHOWN).map((score) => (
            <li key={score.topic.id}>
              <TopicCard score={score} course={course.id} />
            </li>
          ))}
        </ul>
      </section>
      {items.length > 0 && (
        <section aria-labelledby="practise" className="mt-7">
          <h2 id="practise" className="text-heading">
            What to practise next
          </h2>
          <p className="mt-1 mb-3 text-body-sm text-text-muted">Lessons and scenarios where you lost the most points.</p>
          <ul className="flex flex-col gap-2">
            {items.map((item) => (
              <li key={item.id}>
                <NextLink
                  href={item.kind === "lesson" ? lessonHref(item.id) : scenarioHref(item.id)}
                  icon={item.kind === "lesson" ? BookOpen : Signpost}
                  title={item.title}
                  text={`${item.topic.title} · ${resultOf(item)}`}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function resultOf({ kind, score }: PracticeItem) {
  if (!score) return "scenario not done yet";
  const result = `${score.correct} of ${score.total}`;
  return kind === "lesson" ? `quiz ${result} on first try` : `scenario ${result}`;
}

function NextLink({ href, icon: Icon, title, text }: { href: string; icon: LucideIcon; title: string; text: string }) {
  return (
    <Link href={href} className="flex items-start gap-3 rounded-option bg-fill-secondary px-3.5 py-3 hover:bg-border-strong">
      <TileRow
        tile={
          <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-control bg-surface">
            <Icon size={20} strokeWidth={1.5} />
          </span>
        }
        height={42}
        end={<RowChevron tone="" />}
      >
        <span className="text-body font-semibold">{title}</span>
        <span className="text-caption text-text-muted">{text}</span>
      </TileRow>
    </Link>
  );
}

/** For the final exam, so it is the same in every course and black. */
function ReadinessCard({ progress, now }: { progress: StudentProgress; now: number }) {
  const { score, change } = readiness(progress, now);
  return (
    <section aria-labelledby="readiness" className="mt-5 flex flex-col gap-3.5 rounded-card-lg border border-border bg-surface p-4.5">
      <div className="flex items-center justify-between gap-2">
        <h2 id="readiness" className="text-body font-semibold text-text-secondary">
          Final exam readiness
        </h2>
        <span className="rounded-chip border border-border-strong bg-surface-muted px-2 py-0.5 text-micro text-text-secondary">All courses</span>
      </div>
      {score === null ? (
        <p className="text-title-1">No score yet</p>
      ) : (
        <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
          <p className="flex items-baseline gap-3">
            <span className="text-score">{score}%</span>
            <span className="text-body text-text-muted">practice score</span>
          </p>
          {change !== 0 && (
            <p className="ml-auto rounded-nav bg-surface-muted px-2 py-1 text-caption font-medium">
              {change > 0 ? "+" : "−"}
              {Math.abs(change)}% this week
            </p>
          )}
        </div>
      )}
      <div className="flex flex-col gap-2">
        <ProgressBar label={`Practice score, pass mark ${PASS_MARK}%`} percent={score ?? 0} passMark={PASS_MARK} thick />
        <div aria-hidden className="relative h-4 text-micro text-text-muted">
          0%
          <span className="absolute -translate-x-1/2 font-semibold whitespace-nowrap text-text" style={{ left: `${PASS_MARK}%` }}>
            Pass mark {PASS_MARK}%
          </span>
        </div>
      </div>
      <p className="text-caption text-text-muted">
        {score === null
          ? "Your score appears after your first quiz. It shows how close you are to passing the final exam."
          : `Your average quiz and scenario score in all ${courses.length} courses from the last 30 days.`}
      </p>
      <NextLink {...nextStep(progress, score, now)} />
    </section>
  );
}

function nextStep(progress: StudentProgress, score: number | null, now: number) {
  const weakest = weakestTopic(progress, now);
  if (!weakest) {
    const exam = findAssessment(FINAL_ID)!;
    return statusOf(progress, exam, now).state === "passed"
      ? { href: certificateHref, icon: Award, title: "Final exam passed", text: "Your certificate is ready." }
      : { href: entryHref(progress, exam, now), icon: ClipboardList, title: "Next: the final exam", text: "All topic tests are passed." };
  }
  const { topic, state } = weakest;
  const [lesson] = topic.lessons;
  if (score === null && state === "notStarted") {
    return { href: lessonHref(lesson.id), icon: BookOpen, title: "Start your first lesson", text: `${topic.title} · ${lesson.title}` };
  }
  const difference = (score ?? 0) - PASS_MARK;
  const place = difference === 0 ? "at" : `${Math.abs(difference)}% ${difference < 0 ? "below" : "above"}`;
  const where = score === null ? "" : `You’re ${place} the pass mark. `;
  return state === "notStarted"
    ? { href: topicHref(topic.id), icon: BookOpen, title: `Next: start ${topic.title}`, text: `${where}This topic is not started yet.` }
    : { href: topicHref(topic.id), icon: Target, title: `Next: practise ${topic.title}`, text: `${where}${topic.title} is your weakest topic.` };
}

function TopicCard({ score: { topic, state, percent }, course }: { score: TopicScore; course: CourseId }) {
  return (
    <Link href={topicHref(topic.id)} className="flex items-center gap-3 rounded-card border border-border bg-surface p-3.5 hover:bg-surface-muted">
      <span className="flex min-w-0 flex-1 flex-col gap-3">
        <span className="flex items-center justify-between gap-2">
          <span className="truncate text-body font-semibold">{topic.title}</span>
          <span
            className={`shrink-0 rounded-chip border border-border-strong bg-surface-muted px-2 py-0.5 text-micro ${state === "notStarted" ? "text-text-muted" : ""}`}
          >
            {stateLabels[state]}
          </span>
        </span>
        <span className="flex items-center gap-2.5">
          <ProgressBar
            label={`${topic.title} ${state === "passed" ? "test" : "practice"} score, pass mark ${PASS_MARK}%`}
            percent={percent}
            fill={course}
            passMark={PASS_MARK}
          />
          <span className="min-w-9 text-right text-caption font-semibold">
            {percent}%
          </span>
        </span>
      </span>
      <ChevronRight aria-hidden size={18} strokeWidth={1.5} className="shrink-0 text-text-subtle" />
    </Link>
  );
}
