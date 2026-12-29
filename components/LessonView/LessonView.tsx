"use client";

import { CircleQuestionMark, Clock, Lightbulb, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { Fragment } from "react";
import { IconTile } from "@/components/IconTile/IconTile";
import { LearnScreen } from "@/components/LearnScreen/LearnScreen";
import { PracticeButton } from "@/components/PracticeButton/PracticeButton";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { topics } from "@/lib/content";
import { restartQuiz } from "@/lib/progress-store";
import { quizHref, topicHref } from "@/lib/routes";

/** The lessons that have an illustration in the design. It stands after the first section. */
const pictures: Record<string, { file: string; alt: string }> = {
  "moving-through-smoke": { file: "lesson-moving-through-smoke", alt: "A person crouches below the smoke and moves along the wall to the exit" },
  "before-the-water-rises": { file: "lesson-flood-lobby", alt: "Two people wait in a lobby as water comes in, next to the stairs and a lift" },
  "moving-to-higher-ground": { file: "lesson-flood-lobby", alt: "Two people wait in a lobby as water comes in, next to the stairs and a lift" },
  "safe-distance-from-panels": { file: "electrical-frayed-cable", alt: "" },
};

export function LessonView({ lessonId }: { lessonId: string }) {
  const { id: studentId, progress } = useStudent();
  const topic = topics.find(({ lessons }) => lessons.some(({ id }) => id === lessonId));
  const number = topic?.lessons.findIndex(({ id }) => id === lessonId) ?? -1;
  const lesson = topic?.lessons[number];
  if (!topic || !lesson) return null;
  const quiz = progress.lessons[lesson.id]?.quiz;
  const done = quiz?.firstScore !== undefined;
  const picture = pictures[lesson.id];
  return (
    <LearnScreen
      back={{ href: topicHref(topic.id), label: `Back to ${topic.title}` }}
      aside={`${topic.title} · Lesson ${number + 1} of ${topic.lessons.length}`}
      footer={
        <>
          <p className="text-center text-caption text-text-muted">
            {done
              ? "You finished this lesson. Retake the quiz any time, just for practice. Your progress uses your first try."
              : "The lesson counts as done once you finish the quiz."}
          </p>
          <PracticeButton
            kind="quiz"
            title={lesson.title}
            href={quizHref(lesson.id)}
            questions={lesson.quiz}
            practice={quiz}
            onStartOver={() => restartQuiz(studentId, lesson.id)}
          >
            {done ? "Retake" : "Take"} the quiz · {lesson.quiz.length} questions
          </PracticeButton>
        </>
      }
    >
      <h1 className="mt-4.5 text-title-1">{lesson.title}</h1>
      <p className="mt-2 text-body text-text-secondary">{lesson.summary}</p>
      <div className="mt-3.5 flex flex-wrap gap-2 border-b border-border pb-5.5">
        <Fact icon={Clock}>{`${lesson.minutes} min read`}</Fact>
        <Fact icon={CircleQuestionMark}>{`Ends with a quiz · ${lesson.quiz.length} questions`}</Fact>
      </div>
      <article className="mt-5.5 flex flex-col gap-3.5 text-body-lg text-text-body">
        <p>{lesson.intro}</p>
        {lesson.sections.map(({ heading, text }, index) => (
          <Fragment key={heading}>
            <h2 className="mt-2.5 text-heading text-text">{heading}</h2>
            <p>{text}</p>
            {index === 0 && picture && (
              <div className="relative h-47.5 overflow-hidden rounded-card">
                <Image src={`/images/${picture.file}.webp`} alt={picture.alt} fill sizes="430px" className="object-cover" />
              </div>
            )}
          </Fragment>
        ))}
        <aside
          aria-labelledby="remember"
          className="mt-2.5 flex flex-col gap-3.5 rounded-card-lg border border-segment-off bg-track p-4.5"
        >
          <div className="flex items-center gap-3">
            <IconTile icon={Lightbulb} tone="white" />
            <div className="flex flex-col">
              <h2 id="remember" className="text-heading text-text">
                Remember
              </h2>
              <p className="text-caption text-text-muted">{lesson.remember.length} things to keep in mind</p>
            </div>
          </div>
          <ol className="flex flex-col gap-2.5 text-body">
            {lesson.remember.map((text, index) => (
              <li key={text} className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="flex size-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-text text-micro font-semibold text-text"
                >
                  {index + 1}
                </span>
                {text}
              </li>
            ))}
          </ol>
        </aside>
      </article>
    </LearnScreen>
  );
}

function Fact({ icon: Icon, children }: { icon: LucideIcon; children: string }) {
  return (
    <span className="flex h-8 items-center gap-1.5 rounded-nav bg-surface px-3 text-caption">
      <Icon aria-hidden size={16} strokeWidth={1.5} />
      {children}
    </span>
  );
}
