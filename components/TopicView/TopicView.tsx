"use client";

import { BookOpen, Check, Signpost, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/Button/Button";
import { LearnScreen } from "@/components/LearnScreen/LearnScreen";
import { PracticeButton } from "@/components/PracticeButton/PracticeButton";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { RowChevron, TileRow } from "@/components/TileRow/TileRow";
import { TopicPicture } from "@/components/TopicPicture/TopicPicture";
import { courses, type Course, type Lesson, type Scenario, type Topic } from "@/lib/content";
import { dayAndTimeInText } from "@/lib/dates";
import { demoNow } from "@/lib/demo-date";
import { answeredCount } from "@/lib/practice";
import { topicTestStatus, type Practice, type StudentProgress } from "@/lib/progress";
import { restartQuiz, restartScenario } from "@/lib/progress-store";
import { lessonHref, quizHref, scenarioHref, scenarioPlayHref, testExtraHref, testHref, testRunHref, topicHref } from "@/lib/routes";
import { percent } from "@/lib/scoring";
import { nextTopic, questionsOf, topicPath, topicStep, type TopicStep } from "@/lib/topic-step";
import { TOPIC_TEST } from "@/lib/training-rules";
import { TopicPath } from "./TopicPath";

export function TopicView({ topicId }: { topicId: string }) {
  const { id: studentId, progress } = useStudent();
  const course = courses.find(({ topics }) => topics.some(({ id }) => id === topicId));
  const topic = course?.topics.find(({ id }) => id === topicId);
  if (!course || !topic) return null;
  const step = topicStep(progress, topic, demoNow());
  const passed = step.kind === "passed";
  const lessonsStarted = topic.lessons.some(({ id }) => progress.lessons[id]?.quiz?.firstScore);
  return (
    <LearnScreen back={{ href: "/materials", label: "Back to Materials" }}>
      <div className="mt-4">
        <TopicPicture topicId={topic.id} course={course.id} eager header />
      </div>
      <p className="mt-4 text-caption text-text-subtle">{course.title} · topic</p>
      <h1 className="mt-0.5 text-title-1">{topic.title}</h1>
      <p className="mt-1.5 text-body text-text-secondary">{topic.summary}</p>
      <section aria-labelledby="next" className="mt-5 rounded-card-lg border border-border bg-surface">
        <TopicPath steps={topicPath(progress, topic, step)} />
        <NextStep studentId={studentId} progress={progress} course={course} topic={topic} step={step} />
      </section>
      {passed && <Scenarios topic={topic} progress={progress} />}
      <section aria-labelledby="lessons" className="mt-6.5 flex flex-col">
        <h2 id="lessons" className="scroll-mt-4 text-heading">
          Lessons
        </h2>
        <p className="mt-1 text-body-sm text-text-muted">
          {passed
            ? "Open a lesson to read it again. You can retake its quiz at the end, just for practice."
            : `Each lesson ends with a short quiz. It counts as done once you finish the quiz.${lessonsStarted ? " To retake a quiz, open the lesson again." : ""}`}
        </p>
        <ul className="mt-3 flex flex-col gap-2.5">
          {topic.lessons.map((lesson) => (
            <li key={lesson.id}>
              <LessonRow lesson={lesson} progress={progress} />
            </li>
          ))}
        </ul>
      </section>
    </LearnScreen>
  );
}

type NextStepProps = { studentId: string; progress: StudentProgress; course: Course; topic: Topic; step: TopicStep };

function NextStep({ studentId, progress, course, topic, step }: NextStepProps) {
  const { label = "Next step", title, text, actions } = nextStep({ studentId, progress, course, topic, step });
  return (
    <div className="flex flex-col gap-1.5 border-t border-border p-4">
      <p className="text-micro font-semibold text-text-muted">{label}</p>
      <h2 id="next" className="text-heading">
        {title}
      </h2>
      <p className="mt-1 text-body-sm text-text-secondary">{text}</p>
      <div className="mt-2.5 flex flex-col gap-2">{actions}</div>
    </div>
  );
}

const tries = (count: number) => (count === 1 ? "1 try" : `${count} tries`);

function nextStep(props: NextStepProps): { label?: string; title: string; text: string; actions: ReactNode } {
  const { studentId, progress, course, topic, step } = props;
  const link = (href: string, text: string) => (
    <ButtonLink href={href} wide>
      {text}
    </ButtonLink>
  );
  const play = (scenario: Scenario, text: string) => (
    <PracticeButton
      kind="scenario"
      title={scenario.title}
      href={scenarioPlayHref(scenario.id)}
      startHref={scenarioHref(scenario.id)}
      questions={questionsOf(scenario)}
      practice={progress.scenarios[scenario.id]}
      onStartOver={() => restartScenario(studentId, scenario.id)}
    >
      {text}
    </PracticeButton>
  );

  switch (step.kind) {
    case "lesson": {
      const { lesson, number } = step;
      const first = number === 1;
      return {
        title: first ? "Start with lesson 1" : `Lesson ${number} of ${topic.lessons.length}`,
        text: `${lesson.title} · ${lesson.minutes} min. ${first ? "Each lesson ends with a short quiz." : `Ends with a ${lesson.quiz.length}-question quiz.`}`,
        actions: link(lessonHref(lesson.id), first ? "Start" : "Continue"),
      };
    }
    case "quiz": {
      const { lesson, number } = step;
      return {
        title: `Quiz left in lesson ${number}`,
        text: `You read “${lesson.title}”. Answer ${lesson.quiz.length} questions to finish the lesson.`,
        actions: (
          <PracticeButton
            kind="quiz"
            title={lesson.title}
            href={quizHref(lesson.id)}
            questions={lesson.quiz}
            practice={progress.lessons[lesson.id]?.quiz}
            onStartOver={() => restartQuiz(studentId, lesson.id)}
          >
            Finish the quiz
          </PracticeButton>
        ),
      };
    }
    case "scenario": {
      const { scenario, stoppedAt } = step;
      return stoppedAt
        ? {
            title: "Finish the scenario",
            text: `You stopped at step ${stoppedAt} of ${scenario.stepCount} in “${scenario.title}”.`,
            actions: play(scenario, "Continue"),
          }
        : {
            title: "Time to practise",
            text: `Try what you learned in a real situation: “${scenario.title}”. ${scenario.stepCount} steps, about ${scenario.minutes} min. Your topic test is already open too.`,
            actions: play(scenario, "Start the scenario"),
          };
    }
    case "scenarioAgain":
      return {
        title: "Worth another try",
        text: `You got ${step.score.correct} of ${step.score.total} steps right in the scenario. A second go helps a lot before the test.`,
        actions: (
          <>
            {play(step.scenario, "Try the scenario again")}
            <ButtonLink href={testHref(topic.id)} variant="secondary" wide>
              Go to the test anyway
            </ButtonLink>
          </>
        ),
      };
    case "test":
      return {
        title: "Ready for the test",
        text: `${TOPIC_TEST.questions} questions, ${TOPIC_TEST.minutes} min. You have ${tries(step.attemptsLeft)}${step.attemptsLeft < TOPIC_TEST.attempts ? " left" : ""}. Once you start, the timer can’t be paused.`,
        actions: link(testHref(topic.id), "Start the test"),
      };
    case "testRunning":
      return {
        label: "In progress",
        title: "Your test is running",
        text: "The timer can’t be paused. Go back and finish it.",
        actions: link(testRunHref(topic.id), "Back to the test"),
      };
    case "waiting": {
      return {
        label: "Test not passed yet",
        title: `Next try ${dayAndTimeInText(step.opensAt, demoNow())}`,
        text: `${step.lastScore ? `You got ${percent(step.lastScore)}%, and you need ${TOPIC_TEST.passMark}%.` : "You left the last try before the end."} You have ${tries(step.attemptsLeft)} left. Go over the lessons while you wait.`,
        actions: link("#lessons", "Review the lessons"),
      };
    }
    case "noAttempts":
      return {
        label: "Test not passed",
        title: "Ask your instructor",
        text: "You’ve used all your tries. Only your instructor can give you another one.",
        actions: link("/messages", "Message your instructor"),
      };
    case "revision":
      return {
        label: "One more try from your instructor",
        title: "Do your revision tasks",
        text: `${step.tasksLeft === 1 ? "1 task" : `${step.tasksLeft} tasks`} left. The test opens when all of them are done.`,
        actions: link(testExtraHref(topic.id), "See revision tasks"),
      };
    case "passed": {
      const next = nextTopic(progress, course, topic);
      const testOpen = next && topicTestStatus(progress, next, demoNow()).state === "open";
      return {
        label: "Topic done",
        title: `Passed · ${percent(step.score)}%`,
        text: next
          ? `Nice work. Up next in this course: ${testOpen ? `the ${next.title} topic test` : next.title}.`
          : `Nice work. You passed every topic in ${course.title}.`,
        actions: next
          ? link(topicHref(next.id), testOpen ? `Go to ${next.title}` : "Go to the next topic")
          : link("/exams", "See your path to the certificate"),
      };
    }
  }
}

function LessonRow({ lesson, progress }: { lesson: Lesson; progress: StudentProgress }) {
  const { readAt, quiz } = progress.lessons[lesson.id] ?? {};
  const score = quiz?.firstScore;
  const line = score
    ? `Done · quiz ${score.correct} of ${score.total}`
    : readAt === undefined
      ? `Read + quiz · ${lesson.quiz.length} questions`
      : "Read · quiz not taken yet";
  return (
    <TopicRow href={lessonHref(lesson.id)} icon={BookOpen} title={lesson.title} line={line} done={score !== undefined} chevron={score !== undefined}>
      {lesson.minutes} min
    </TopicRow>
  );
}

/** One lesson or scenario of the topic: the whole card is the link. */
function TopicRow({
  href,
  icon,
  title,
  line,
  done,
  chevron = true,
  label,
  children,
}: {
  href: string;
  icon: LucideIcon;
  title: string;
  line: string;
  done: boolean;
  chevron?: boolean;
  /** For screen readers, instead of the texts of the row. */
  label?: string;
  /** On the right, before the chevron. */
  children?: ReactNode;
}) {
  const Icon = done ? Check : icon;
  return (
    <Link href={href} aria-label={label} className="flex items-start gap-3 rounded-card bg-fill-secondary p-3.5 hover:bg-border-strong">
      <TileRow
        tile={
          <span aria-hidden className={`flex size-11 items-center justify-center rounded-control ${done ? "bg-text text-text-on-dark" : "bg-surface"}`}>
            <Icon size={20} strokeWidth={done ? 2 : 1.5} />
          </span>
        }
        height={44}
        gap="gap-1"
        end={
          <>
            {children && <span className="text-caption whitespace-nowrap text-text-muted">{children}</span>}
            {chevron && <RowChevron tone="text-text-muted" />}
          </>
        }
      >
        <span className="text-body font-semibold">{title}</span>
        <span className="text-caption text-text-muted">{line}</span>
      </TileRow>
    </Link>
  );
}

/** What the row of a scenario says: an unfinished try comes before the score of the first one. */
function scenarioState(scenario: Scenario, practice: Practice | undefined) {
  const score = practice?.firstScore;
  if (practice?.answers) return `In progress · step ${answeredCount(questionsOf(scenario), practice) + 1} of ${scenario.stepCount}`;
  return score ? `Done · ${score.correct} of ${score.total} correct` : `Scenario · ${scenario.stepCount} steps`;
}

/** "Moving through smoke, scenario, in progress, step 3 of 6" */
const scenarioLabel = (title: string, state: string) =>
  `${title}, scenario, ${state.replace("Scenario · ", "").replace(" · ", ", ").toLowerCase()}`;

/** Only for a passed topic: before that, the next step suggests the scenario. */
function Scenarios({ topic, progress }: { topic: Topic; progress: StudentProgress }) {
  return (
    <section aria-labelledby="scenarios" className="mt-6.5 flex flex-col">
      <h2 id="scenarios" className="text-heading">
        Practise again
      </h2>
      <p className="mt-1 text-body-sm text-text-muted">Play a scenario, just for practice.</p>
      <ul className="mt-3 flex flex-col gap-2.5">
        {topic.scenarios.map((scenario) => {
          const practice = progress.scenarios[scenario.id];
          const state = scenarioState(scenario, practice);
          return (
            <li key={scenario.id}>
              <TopicRow
                href={scenarioHref(scenario.id)}
                icon={Signpost}
                title={scenario.title}
                line={state}
                done={practice?.firstScore !== undefined}
                label={scenarioLabel(scenario.title, state)}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
