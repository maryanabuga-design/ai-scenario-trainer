"use client";

import { BookOpen, Check, ClipboardCheck, Clock, Flag, RotateCcw, Signpost, User, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AnswerReview } from "@/components/AnswerReview/AnswerReview";
import { ButtonLink } from "@/components/Button/Button";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { IconTile } from "@/components/IconTile/IconTile";
import { Note } from "@/components/InfoRow/InfoRow";
import { LearnScreen } from "@/components/LearnScreen/LearnScreen";
import { PracticeButton } from "@/components/PracticeButton/PracticeButton";
import { PracticeRun } from "@/components/PracticeRun/PracticeRun";
import { ResultScreen, ScoreCard } from "@/components/ResultScreen/ResultScreen";
import { ScenarioPicture } from "@/components/ScenarioPicture/ScenarioPicture";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { RowChevron, TileRow } from "@/components/TileRow/TileRow";
import { allTopics, findLesson, findScenario, topicOfScenario, type Course, type Scenario, type Topic } from "@/lib/content";
import { demoNow } from "@/lib/demo-date";
import { answerQuestion, isRetake, latestScore, triedQuestions } from "@/lib/practice";
import { topicTestStatus, type StudentProgress } from "@/lib/progress";
import { restartScenario, updateProgress } from "@/lib/progress-store";
import { lessonHref, scenarioAnswersHref, scenarioHref, scenarioPlayHref, scenarioResultHref, testHref, topicHref } from "@/lib/routes";
import type { Score } from "@/lib/scoring";
import { isLow, nextTopic, questionsOf } from "@/lib/topic-step";
import { TOPIC_TEST } from "@/lib/training-rules";

function useScenario(scenarioId: string) {
  const { id: studentId, progress } = useStudent();
  const topic = topicOfScenario(scenarioId);
  const scenario = findScenario(scenarioId);
  const course = allTopics.find(({ topics }) => topics.some((item) => item === topic))?.course;
  if (!course || !topic || !scenario) notFound();
  return { studentId, progress, course, topic, scenario, practice: progress.scenarios[scenarioId] };
}

export function ScenarioBriefingView({ scenarioId }: { scenarioId: string }) {
  const { studentId, progress, course, topic, scenario, practice } = useScenario(scenarioId);
  return (
    <LearnScreen
      back={{ href: "/scenarios", label: "Back to Scenarios" }}
      title={topic.title}
      footer={
        <PracticeButton
          kind="scenario"
          title={scenario.title}
          href={scenarioPlayHref(scenarioId)}
          askAtOnce
          questions={questionsOf(scenario)}
          practice={practice}
          onStartOver={() => restartScenario(studentId, scenarioId)}
        >
          {practice?.answers ? "Continue scenario" : practice?.firstScore ? "Play this scenario again" : "Start scenario"}
        </PracticeButton>
      }
    >
      <div className="mt-4 flex flex-col">
        <ScenarioPicture scenarioId={scenarioId} course={course.id} size="briefing" />
      </div>
      <h1 className="mt-5 text-title-1">{scenario.title}</h1>
      <p className="mt-2 text-body text-text-secondary">{scenario.briefing}</p>
      <ul className="mt-5 flex flex-col gap-3.5 rounded-card-lg border border-border bg-surface p-4">
        <Fact icon={User} name="Your role" value={scenario.role} />
        <Fact icon={Flag} name="Your goal" value={scenario.goal} />
        <Fact icon={Clock} name="Length" value={`${scenario.stepCount} ${scenario.stepCount === 1 ? "step" : "steps"} · about ${scenario.minutes} min`} />
      </ul>
      <h2 className="mt-5 text-caption text-text-subtle">Based on these lessons</h2>
      <ul className="mt-2 flex flex-col gap-2">
        {scenario.lessonIds.map((id) => {
          const read = progress.lessons[id]?.readAt !== undefined;
          return (
            <li key={id}>
              <Link
                href={lessonHref(id)}
                className="flex min-h-16 items-start gap-3 rounded-card border border-border bg-surface px-3 py-2.75 hover:bg-surface-muted"
              >
                <TileRow
                  tile={
                    <span
                      aria-hidden
                      className={`flex size-9 shrink-0 items-center justify-center rounded-nav ${read ? "bg-text text-text-on-dark" : "bg-surface-muted"}`}
                    >
                      {read ? <Check size={18} strokeWidth={2} /> : <BookOpen size={18} strokeWidth={1.5} />}
                    </span>
                  }
                  height={40}
                  end={<RowChevron />}
                >
                  <span className="text-body font-medium">{findLesson(id)?.title}</span>
                  <span className="text-micro font-normal text-text-subtle">{read ? "Read" : "Not read yet"} · open lesson</span>
                </TileRow>
              </Link>
            </li>
          );
        })}
      </ul>
    </LearnScreen>
  );
}

function Fact({ icon, name, value }: { icon: LucideIcon; name: string; value: string }) {
  return (
    <li className="flex items-start gap-3">
      <IconTile icon={icon} size={36} />
      <div className="flex flex-col gap-px">
        <p className="text-micro font-normal text-text-subtle">{name}</p>
        <p className="text-body">{value}</p>
      </div>
    </li>
  );
}

export function ScenarioPlayView({ scenarioId }: { scenarioId: string }) {
  const { studentId, course, scenario, practice } = useScenario(scenarioId);
  const questions = questionsOf(scenario);
  return (
    <PracticeRun
      title={scenario.title}
      unit="Step"
      back={{ href: scenarioHref(scenarioId), label: "Back to the briefing" }}
      questions={questions}
      practice={practice}
      onAnswer={(questionId, answer) =>
        updateProgress(studentId, (current) => ({
          ...current,
          scenarios: {
            ...current.scenarios,
            [scenarioId]: answerQuestion(current.scenarios[scenarioId], questions, questionId, answer, demoNow()),
          },
        }))
      }
      resultHref={scenarioResultHref(scenarioId)}
      intro={(index) => (
        <div className="mt-4 flex flex-col gap-4">
          <ScenarioPicture scenarioId={scenarioId} course={course.id} size="step" stepId={questions[index].id} />
          <p id="situation" className="text-body-lg text-text-body empty:hidden">
            {scenario.steps[index].situation}
          </p>
        </div>
      )}
    />
  );
}

/** The result of a scenario that was not finished yet, for example from an old link. */
function NoResult({ scenarioId }: { scenarioId: string }) {
  return (
    <LearnScreen back={{ href: "/scenarios", label: "Back to Scenarios" }}>
      <h1 className="mt-4.5 mb-5 text-title-1">No result yet</h1>
      <EmptyState icon={Signpost} action={<ButtonLink href={scenarioHref(scenarioId)}>Open the scenario</ButtonLink>}>
        Finish the scenario to see your answers here.
      </EmptyState>
    </LearnScreen>
  );
}

function verdict({ correct, total }: Score, low: boolean) {
  const wrong = total - correct;
  if (low) {
    return "Worth another try. Go through the steps you missed, then run the scenario again: a second go helps a lot before the test.";
  }
  if (wrong === 0) return "You handled every step well.";
  return `You handled most of it well. ${wrong === 1 ? "One step is" : `${wrong} steps are`} worth a second look.`;
}

type After = {
  note?: { icon: LucideIcon; title: string; text: string };
  action: { href: string; label: string };
};

/** Where to go after a scenario that went well. */
function nextAfter(progress: StudentProgress, course: Course, topic: Topic): After {
  const now = demoNow();
  const status = topicTestStatus(progress, topic, now);
  const test = `${TOPIC_TEST.questions} questions, ${TOPIC_TEST.minutes} min`;
  if (status.state === "open") {
    return {
      note: {
        icon: ClipboardCheck,
        title: `Next: the ${topic.title} test`,
        text: `${test}, ${status.attemptsLeft === 1 ? "1 try" : `${status.attemptsLeft} tries`}.`,
      },
      action: { href: testHref(topic.id), label: "Go to the test" },
    };
  }
  const next = status.state === "passed" ? nextTopic(progress, course, topic) : undefined;
  if (next) {
    const nextStatus = topicTestStatus(progress, next, now);
    return nextStatus.state === "open"
      ? {
          note: {
            icon: ClipboardCheck,
            title: `Next in ${course.title}: the ${next.title} test`,
            text: `You passed ${topic.title} already. ${next.title} is the next test to pass: ${test}.`,
          },
          action: { href: testHref(next.id), label: "Go to the test" },
        }
      : {
          note: {
            icon: BookOpen,
            title: `Next in ${course.title}: ${next.title}`,
            text: `You passed ${topic.title} already.`,
          },
          action: { href: topicHref(next.id), label: "Go to the next topic" },
        };
  }
  return { action: { href: topicHref(topic.id), label: "Back to topic" } };
}

export function ScenarioResultView({ scenarioId }: { scenarioId: string }) {
  const { progress, course, topic, scenario, practice } = useScenario(scenarioId);
  if (!practice?.last) return <NoResult scenarioId={scenarioId} />;
  const score = latestScore(practice, questionsOf(scenario))!;
  const low = isLow(score);
  const next: After = isRetake(practice)
    ? {
        note: {
          icon: RotateCcw,
          title: "Practice only",
          text: "Just for practice. Your progress uses your first try, so this result won’t change it.",
        },
        action: { href: topicHref(topic.id), label: "Back to topic" },
      }
    : nextAfter(progress, course, topic);
  const answersHref = scenarioAnswersHref(scenarioId);
  return (
    <ResultScreen
      good={!low}
      title={low ? "Not quite there yet" : "Scenario complete"}
      subtitle={`${topic.title} · ${scenario.title}`}
      close={{ href: "/scenarios", label: "Close and go to Scenarios" }}
      actions={
        low ? (
          <>
            <ButtonLink href={answersHref} wide>
              Review answers
            </ButtonLink>
            <ButtonLink href={scenarioPlayHref(scenarioId)} variant="secondary" wide>
              Try again
            </ButtonLink>
          </>
        ) : (
          <>
            <ButtonLink href={next.action.href} wide>
              {next.action.label}
            </ButtonLink>
            <ButtonLink href={answersHref} variant="secondary" wide>
              Review answers
            </ButtonLink>
          </>
        )
      }
    >
      <ScoreCard value={`${score.correct} of ${score.total}`} label="steps correct" score={score} />
      <p className="text-body text-text-secondary">{verdict(score, low)}</p>
      {!low && next.note && (
        <div className="text-left">
          <Note {...next.note} />
        </div>
      )}
    </ResultScreen>
  );
}

/** "What do you do?" says nothing without the situation; other questions do. */
function stepTitle({ situation, question }: Scenario["steps"][number]) {
  if (!situation) return question.text;
  return question.text === "What do you do?" ? situation : `${situation} ${question.text}`;
}

export function ScenarioAnswersView({ scenarioId }: { scenarioId: string }) {
  const { progress, course, topic, scenario, practice } = useScenario(scenarioId);
  const last = practice?.last;
  if (!last) return <NoResult scenarioId={scenarioId} />;
  const score = latestScore(practice, questionsOf(scenario))!;
  const next = course.topics
    .flatMap(({ scenarios }) => scenarios)
    .find(({ id }) => id !== scenarioId && !progress.scenarios[id]?.firstScore);
  const read =
    scenario.lessonIds.length === 1
      ? { href: lessonHref(scenario.lessonIds[0]), label: "Read in the lesson" }
      : { href: `${topicHref(topic.id)}#lessons`, label: "Read the lessons" };
  return (
    <LearnScreen
      back={{ href: scenarioResultHref(scenarioId), label: "Back to the result" }}
      footer={
        <ButtonLink href={next ? scenarioHref(next.id) : "/scenarios"} wide>
          {next ? "Next scenario" : "Back to Scenarios"}
        </ButtonLink>
      }
    >
      <h1 className="mt-4.5 text-title-1">Your answers</h1>
      <p className="mt-2 text-body text-text-secondary">
        {topic.title} · {scenario.title} · {score.correct} of {score.total} correct
      </p>
      <AnswerReview
        items={triedQuestions(scenario.steps, last, ({ question }) => question.id).map((step, index) => ({
          question: step.question,
          label: `Step ${index + 1}`,
          title: stepTitle(step),
          read,
        }))}
        answers={last.answers}
      />
    </LearnScreen>
  );
}
