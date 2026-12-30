"use client";

import { BookOpen, ChevronRight, ClipboardCheck, RotateCcw, Users } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/Button/Button";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { IconTile } from "@/components/IconTile/IconTile";
import { Note } from "@/components/InfoRow/InfoRow";
import { LearnScreen } from "@/components/LearnScreen/LearnScreen";
import { ResultScreen, ScoreCard } from "@/components/ResultScreen/ResultScreen";
import { bestScore, coursesToRevise, FINAL_ID, openExtra, questionsOf } from "@/lib/assessment";
import type { Course, Topic } from "@/lib/content";
import { formatDayTime } from "@/lib/dates";
import { finalExamStatus, topicsPassed, topicTestStatus, type StudentProgress } from "@/lib/progress";
import { certificateHref, testAnswersHref, testExtraHref, testHref, topicHref } from "@/lib/routes";
import { isPass, percent } from "@/lib/scoring";
import { nextTopic } from "@/lib/topic-step";
import { HOURS_BETWEEN_ATTEMPTS, PASS_MARK } from "@/lib/training-rules";
import { SkipWait } from "./SkipWait";
import { useAssessment } from "./useAssessment";

export function TestResultView({ testId }: { testId: string }) {
  const { progress, test, now, record, status, subtitle } = useAssessment(testId);
  const finished = record.attempts.filter(({ score }) => score);
  const attempt = finished.at(-1);
  const extra = openExtra(record, test.id);
  if (status.state !== "noAttempts" && !attempt) return <NoTestResult testId={test.id} name={test.name} />;

  const score = attempt?.score;
  const passed = score !== undefined && isPass(score);
  const noneLeft = !passed && (status.state === "noAttempts" || extra !== undefined);
  const best = bestScore(record);
  const revise = !passed && !test.topic && attempt?.answers ? coursesToRevise(attempt.answers, questionsOf(test, attempt)) : [];
  const review = attempt?.answers && (
    <ButtonLink href={testAnswersHref(test.id)} variant={!passed && !noneLeft ? "primary" : "secondary"} wide>
      Review answers
    </ButtonLink>
  );
  const after = passed && test.topic && test.course ? afterTopicTest(progress, test.course, test.topic, now) : undefined;

  return (
    <ResultScreen
      good={passed}
      title={passed ? (test.topic ? "Topic test passed" : "Training complete") : noneLeft ? "No attempts left" : "Not passed yet"}
      subtitle={subtitle}
      close={{ href: "/exams", label: "Close and go to Exams" }}
      actions={
        passed ? (
          <>
            {test.topic ? (
              <ButtonLink href={after?.href ?? "/exams"} wide>
                {after?.href ? "Go to the final exam" : "Back to exams"}
              </ButtonLink>
            ) : (
              <ButtonLink href={certificateHref} wide>
                View certificate
              </ButtonLink>
            )}
            {review}
          </>
        ) : noneLeft ? (
          <>
            <ButtonLink href={extra ? testExtraHref(test.id) : "/exams"} wide>
              {extra ? "See your extra attempt" : "Back to exams"}
            </ButtonLink>
            {review}
          </>
        ) : (
          <>
            {review}
            <ButtonLink href="/exams" variant={review ? "secondary" : "primary"} wide>
              Back to exams
            </ButtonLink>
            {status.state === "waiting" && <SkipWait test={test} href={testHref(test.id)} />}
          </>
        )
      }
    >
      {noneLeft ? (
        <div className="flex items-center justify-between gap-3 rounded-card-lg border border-border bg-surface px-4 py-3.5 text-left">
          <p className="flex flex-col">
            <span className="text-caption text-text-subtle">Best attempt</span>
            <span className="text-title-2">{best ? `${percent(best)}%` : "No score"}</span>
          </p>
          <p className="flex flex-col text-right text-caption">
            <span className="font-semibold">
              {Math.min(record.attempts.length, test.attempts)} of {test.attempts} attempts used
            </span>
            <span className="text-text-subtle">Pass mark {test.passMark}%</span>
          </p>
        </div>
      ) : (
        score && (
          <ScoreCard
            value={`${percent(score)}%`}
            label={`${score.correct} of ${score.total} correct · pass mark ${score.passMark ?? PASS_MARK}%`}
            score={score}
          />
        )
      )}
      {passed && !test.topic && (
        <p className="text-body text-text-secondary">
          Passed on attempt {record.attempts.length} of {Math.max(test.attempts, record.attempts.length)}. Your certificate is ready.
        </p>
      )}
      {after && <p className="text-body text-text-secondary">{after.summary}</p>}
      <div className="flex flex-col gap-6 text-left">
        {after && <Note {...after.note} />}
        {noneLeft && !extra && (
          <Note
            icon={Users}
            title="Your instructor has been told"
            text="They’ll set what to revise, then give you one more attempt."
          />
        )}
        {status.state === "waiting" && !noneLeft && (
          <Note
            icon={RotateCcw}
            title={`${status.attemptsLeft} ${status.attemptsLeft === 1 ? "attempt" : "attempts"} left`}
            text={`Available from ${formatDayTime(status.opensAt)}, ${HOURS_BETWEEN_ATTEMPTS} hours after this one.`}
          />
        )}
        {revise.length > 0 && (
          <Revise
            title="Courses to revise"
            text="Where you lost the most points. Open one to read its lessons again."
            rows={revise.map(({ course, wrong, total, topic }) => ({
              id: course.id,
              title: course.title,
              text: `${wrong} of ${total} wrong · most in ${topic.title}`,
              href: `${topicHref(topic.id)}#lessons`,
            }))}
          />
        )}
        {!passed && test.topic && (
          <Revise
            title="What to revise"
            text="Go over the lessons before you try again."
            rows={[
              {
                id: test.topic.id,
                title: `${test.topic.title} lessons`,
                text: `${test.topic.lessons.length} lessons`,
                href: `${topicHref(test.topic.id)}#lessons`,
              },
            ]}
          />
        )}
      </div>
    </ResultScreen>
  );
}

export function NoTestResult({ testId, name }: { testId: string; name: string }) {
  return (
    <LearnScreen back={{ href: "/exams", label: "Back to exams" }}>
      <h1 className="mt-4.5 mb-5 text-title-1">No result yet</h1>
      <EmptyState icon={ClipboardCheck} action={<ButtonLink href={testHref(testId)}>See the {name}</ButtonLink>}>
        {`Finish the ${name} to see your result here.`}
      </EmptyState>
    </LearnScreen>
  );
}

function afterTopicTest(progress: StudentProgress, course: Course, topic: Topic, now: number) {
  const inCourse = topicsPassed(progress, course.id);
  const all = topicsPassed(progress);
  const summary = `${inCourse.passed} of ${inCourse.total} topic tests passed.`;
  const next = nextTopic(progress, course, topic);
  if (next) {
    const open = topicTestStatus(progress, next, now).state === "open";
    const last = inCourse.passed === inCourse.total - 1;
    return {
      summary,
      note: open
        ? { icon: ClipboardCheck, title: `Next: ${next.title} test`, text: "It is open now.", href: testHref(next.id) }
        : {
            icon: BookOpen,
            title: `Next: ${next.title} lessons`,
            text: `Read them all to open the ${last ? "last" : "next"} topic test.`,
            href: topicHref(next.id),
          },
    };
  }
  if (all.passed < all.total) {
    return {
      summary,
      note: {
        icon: BookOpen,
        title: `All ${course.title} tests passed`,
        text: `${all.passed} of ${all.total} in all courses. Go on with another course.`,
      },
    };
  }
  const examOpen = finalExamStatus(progress, now).state === "open";
  return {
    summary: `All ${all.total} topic tests passed.`,
    note: { icon: ClipboardCheck, title: "Next: the final exam", text: "One exam for all courses." },
    href: examOpen ? testHref(FINAL_ID) : undefined,
  };
}

function Revise({ title, text, rows }: { title: string; text: string; rows: { id: string; title: string; text: string; href: string }[] }) {
  return (
    <section aria-label={title}>
      <h2 className="text-heading">{title}</h2>
      <p className="mt-1 text-body-sm text-text-secondary">{text}</p>
      <ul className="mt-3 flex flex-col gap-2">
        {rows.map((row) => (
          <li key={row.id}>
            <Link
              href={row.href}
              className="flex min-h-16 items-center gap-3 rounded-card border border-border bg-surface px-3 py-2.5 hover:bg-surface-muted"
            >
              <IconTile icon={BookOpen} size={36} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-body font-medium">{row.title}</span>
                <span className="text-caption text-text-subtle">{row.text}</span>
              </span>
              <ChevronRight aria-hidden size={18} strokeWidth={1.5} className="shrink-0 text-text-subtle" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
