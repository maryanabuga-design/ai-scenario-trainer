"use client";

import { Award, CircleQuestionMark, Lock, RotateCcw, Target } from "lucide-react";
import { ButtonLink } from "@/components/Button/Button";
import { DarkHeader } from "@/components/DarkHeader/DarkHeader";
import { Note, Point } from "@/components/InfoRow/InfoRow";
import { useStudent } from "@/components/StudentGate/StudentGate";
import accounts from "@/content/accounts.json";
import { trainingMinutes, TRAINING_TITLE } from "@/lib/assessment";
import { courses, topics } from "@/lib/content";
import { deadlineTime, formatDuration } from "@/lib/dates";
import { demoNow } from "@/lib/demo-date";
import { certificate, topicsPassed } from "@/lib/progress";
import { certificateHref } from "@/lib/routes";
import { isCourseStarted } from "@/lib/tasks";
import { CERTIFICATE_MONTHS, FINAL_EXAM, HOURS_BETWEEN_ATTEMPTS, PASS_MARK, TOPIC_TEST } from "@/lib/training-rules";

/** What the training consists of and how to pass it. */
export function TrainingView() {
  const { progress } = useStudent();
  const earned = certificate(progress, demoNow()) !== null;
  return (
    <>
      <DarkHeader
        back={{ href: "/exams", label: "Back to exams" }}
        date={`Finish by ${deadlineTime()}`}
        title={TRAINING_TITLE}
        text={`Assigned by your instructor · ${accounts.instructor.group}`}
      />
      <main className="flex flex-1 flex-col px-4 pt-6 pb-8">
        <h2 className="text-heading">What’s in it</h2>
        <p className="mt-1 text-body-sm text-text-secondary">
          {courses.length} courses, {topics.length} topics, about {formatDuration(trainingMinutes())} with tests. Take the courses in any
          order.
        </p>
        <ul className="mt-3 divide-y divide-border rounded-card-lg border border-border bg-surface px-4">
          {courses.map((course) => {
            const { passed, total } = topicsPassed(progress, course.id);
            const started = isCourseStarted(progress, course);
            return (
              <li key={course.id} className="flex items-center justify-between gap-3 py-3">
                <span className="flex min-w-0 flex-col">
                  <span className="text-body font-medium">{course.title}</span>
                  <span className="text-caption text-text-subtle">
                    {total} topics{started && ` · ${passed} of ${total} topic tests passed`}
                  </span>
                </span>
                <span className={`text-caption whitespace-nowrap ${started ? "font-medium" : "text-text-subtle"}`}>
                  {passed === total ? "Done" : started ? "In progress" : "Not started"}
                </span>
              </li>
            );
          })}
        </ul>
        <h2 className="mt-7 text-heading">How you pass</h2>
        <ul className="mt-3 flex flex-col gap-4">
          <Point
            icon={CircleQuestionMark}
            title="A topic test after each topic"
            text={`${TOPIC_TEST.questions} questions · ${TOPIC_TEST.minutes} min · ${TOPIC_TEST.passMark}%. Opens after the topic’s lessons.`}
          />
          <Point
            icon={Target}
            title="One final exam"
            text={`${FINAL_EXAM.questions} questions · ${FINAL_EXAM.minutes} min · ${PASS_MARK}%. Opens after all topic tests.`}
          />
          <Point
            icon={RotateCcw}
            title={TOPIC_TEST.attempts === FINAL_EXAM.attempts ? `${TOPIC_TEST.attempts} attempts for each` : `${TOPIC_TEST.attempts} attempts for a test, ${FINAL_EXAM.attempts} for the exam`}
            text={`${HOURS_BETWEEN_ATTEMPTS} hours apart. After the last one, your instructor decides.`}
          />
        </ul>
        <h2 className="mt-7 mb-3 text-heading">What you earn</h2>
        <Note
          icon={earned ? Award : Lock}
          title="Training certificate"
          text={
            earned
              ? `You earned it. One certificate for all ${courses.length} courses, valid ${CERTIFICATE_MONTHS} months.`
              : `One certificate for all ${courses.length} courses, valid ${CERTIFICATE_MONTHS} months. Pass all exams to get it.`
          }
        />
        {earned && (
          <div className="mt-3 flex flex-col">
            <ButtonLink href={certificateHref} wide>
              View certificate
            </ButtonLink>
          </div>
        )}
      </main>
    </>
  );
}
