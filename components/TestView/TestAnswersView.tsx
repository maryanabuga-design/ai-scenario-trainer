"use client";

import { AnswerReview } from "@/components/AnswerReview/AnswerReview";
import { ButtonLink } from "@/components/Button/Button";
import { LearnScreen } from "@/components/LearnScreen/LearnScreen";
import { questionsOf } from "@/lib/assessment";
import { finalExam } from "@/lib/content";
import { testResultHref, topicHref } from "@/lib/routes";
import { NoTestResult } from "./TestResultView";
import { useAssessment } from "./useAssessment";

const examTopics = new Map(finalExam.questions.map(({ id, topicId }) => [id, topicId]));

/** Every question of the last finished attempt with its explanation. */
export function TestAnswersView({ testId }: { testId: string }) {
  const { test, record, subtitle } = useAssessment(testId);
  const attempt = record.attempts.filter(({ score, answers }) => score && answers).at(-1);
  if (!attempt?.answers || !attempt.score) return <NoTestResult testId={test.id} name={test.name} />;
  return (
    <LearnScreen
      back={{ href: testResultHref(test.id), label: "Back to the result" }}
      footer={
        <ButtonLink href="/exams" wide>
          Back to exams
        </ButtonLink>
      }
    >
      <h1 className="mt-4.5 text-title-1">Your answers</h1>
      <p className="mt-2 text-body text-text-secondary">
        {subtitle} · {attempt.score.correct} of {attempt.score.total} correct
      </p>
      <AnswerReview
        items={questionsOf(test, attempt).map((question, index) => ({
          question,
          label: `Question ${index + 1}`,
          read: { href: `${topicHref(test.topic?.id ?? examTopics.get(question.id) ?? "")}#lessons`, label: "Read the lessons" },
        }))}
        answers={attempt.answers}
      />
    </LearnScreen>
  );
}
