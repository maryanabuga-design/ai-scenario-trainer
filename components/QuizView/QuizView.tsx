"use client";

import { BookOpen, ClipboardCheck, ClipboardList } from "lucide-react";
import { notFound } from "next/navigation";
import { useEffect } from "react";
import { AnswerReview } from "@/components/AnswerReview/AnswerReview";
import { ButtonLink } from "@/components/Button/Button";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { Note } from "@/components/InfoRow/InfoRow";
import { LearnScreen } from "@/components/LearnScreen/LearnScreen";
import { PracticeRun } from "@/components/PracticeRun/PracticeRun";
import { ResultScreen, ScoreCard } from "@/components/ResultScreen/ResultScreen";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { topicOfLesson } from "@/lib/content";
import { demoNow } from "@/lib/demo-date";
import { answerQuestion, isRetake, latestScore, triedQuestions } from "@/lib/practice";
import { updateProgress } from "@/lib/progress-store";
import { lessonHref, quizAnswersHref, quizResultHref, scenarioHref, scenarioPlayHref, topicHref, testHref } from "@/lib/routes";
import { topicStep } from "@/lib/topic-step";

function useLesson(lessonId: string) {
  const { id: studentId, progress } = useStudent();
  const topic = topicOfLesson(lessonId);
  const index = topic?.lessons.findIndex(({ id }) => id === lessonId) ?? -1;
  // a new lesson of the instructor that is not in this browser, or has no quiz yet
  if (!topic || index < 0) notFound();
  return { studentId, progress, topic, index, lesson: topic.lessons[index], record: progress.lessons[lessonId] };
}

export function QuizView({ lessonId }: { lessonId: string }) {
  const { studentId, lesson, record } = useLesson(lessonId);
  const first = record?.quiz?.firstScore;

  // the student opens the quiz from the end of the lesson: the lesson is read
  useEffect(() => {
    updateProgress(studentId, (current) => {
      const saved = current.lessons[lessonId];
      const time = saved?.readAt === undefined ? { readAt: demoNow() } : { rereadAt: demoNow() };
      return { ...current, lessons: { ...current.lessons, [lessonId]: { ...saved, ...time } } };
    });
  }, [studentId, lessonId]);

  return (
    <PracticeRun
      title={lesson.title}
      unit="Question"
      back={{ href: lessonHref(lessonId), label: "Back to the lesson" }}
      questions={lesson.quiz}
      practice={record?.quiz}
      onAnswer={(questionId, answer) =>
        updateProgress(studentId, (current) => {
          const saved = current.lessons[lessonId];
          const quiz = answerQuestion(saved?.quiz, lesson.quiz, questionId, answer, demoNow());
          return { ...current, lessons: { ...current.lessons, [lessonId]: { ...saved, quiz } } };
        })
      }
      resultHref={quizResultHref(lessonId)}
      note={
        first &&
        `Your first try: ${first.correct} of ${first.total}. This retake is just for practice and won’t change your progress.`
      }
    />
  );
}

/** The result of a quiz that was not taken yet, for example from an old link. */
function NoResult({ lessonId }: { lessonId: string }) {
  return (
    <LearnScreen back={{ href: lessonHref(lessonId), label: "Back to the lesson" }}>
      <h1 className="mt-4.5 mb-5 text-title-1">No result yet</h1>
      <EmptyState icon={ClipboardList} action={<ButtonLink href={lessonHref(lessonId)}>Open the lesson</ButtonLink>}>
        Finish the quiz at the end of the lesson to see your answers here.
      </EmptyState>
    </LearnScreen>
  );
}

export function QuizResultView({ lessonId }: { lessonId: string }) {
  const { progress, topic, index, lesson, record } = useLesson(lessonId);
  const quiz = record?.quiz;
  if (!quiz?.last) return <NoResult lessonId={lessonId} />;
  const score = latestScore(quiz, lesson.quiz)!;
  const retake = isRetake(quiz);
  const step = topicStep(progress, topic, demoNow());
  const lessonsLeft = step.kind === "lesson" || step.kind === "quiz";
  const scenarioNext = !retake && step.kind === "scenario";
  const testNext = !retake && step.kind === "test";
  return (
    <ResultScreen
      good
      title={retake ? "Practice complete" : "Lesson complete"}
      subtitle={`${topic.title} · ${lesson.title}`}
      meta={{ icon: BookOpen, text: `Lesson ${index + 1} of ${topic.lessons.length}` }}
      close={{ href: topicHref(topic.id), label: `Close and go to ${topic.title}` }}
      actions={
        <>
          {scenarioNext && (
            <ButtonLink href={step.stoppedAt ? scenarioPlayHref(step.scenario.id) : scenarioHref(step.scenario.id)} wide>
              {step.stoppedAt ? "Continue the scenario" : "Start the scenario"}
            </ButtonLink>
          )}
          {testNext && (
            <ButtonLink href={testHref(topic.id)} wide>
              Go to the topic test
            </ButtonLink>
          )}
          {!scenarioNext && !testNext && (
            <ButtonLink href={topicHref(topic.id)} wide>
              Back to topic
            </ButtonLink>
          )}
          <ButtonLink href={quizAnswersHref(lessonId)} variant="secondary" wide>
            Review answers
          </ButtonLink>
        </>
      }
    >
      <ScoreCard value={`${score.correct} of ${score.total}`} label="questions correct" score={score} />
      {scenarioNext || testNext ? (
        <div className="text-left">
          <Note
            icon={ClipboardCheck}
            title={`All ${topic.title} lessons done`}
            text={
              scenarioNext
                ? "Time to practise: try what you learned in a scenario. Your topic test comes after it."
                : "Your topic test is open."
            }
          />
        </div>
      ) : (
        <p className="text-body text-text-secondary">
          {retake && quiz.firstScore
            ? `Just for practice. Your progress uses your first try: ${quiz.firstScore.correct} of ${quiz.firstScore.total}.`
            : lessonsLeft
              ? "You’re ready for the next lesson."
              : `All ${topic.title} lessons are done.`}
        </p>
      )}
    </ResultScreen>
  );
}

export function QuizAnswersView({ lessonId }: { lessonId: string }) {
  const { topic, lesson, record } = useLesson(lessonId);
  const last = record?.quiz?.last;
  if (!last) return <NoResult lessonId={lessonId} />;
  const score = latestScore(record.quiz, lesson.quiz)!;
  return (
    <LearnScreen back={{ href: quizResultHref(lessonId), label: "Back to the result" }}>
      <h1 className="mt-4.5 text-title-1">Your answers</h1>
      <p className="mt-2 text-body text-text-secondary">
        {topic.title} · {lesson.title} · {score.correct} of {score.total} correct
      </p>
      <AnswerReview items={triedQuestions(lesson.quiz, last, ({ id }) => id).map((question) => ({ question, read: { href: lessonHref(lessonId), label: "Read in the lesson" } }))} answers={last.answers} />
    </LearnScreen>
  );
}
