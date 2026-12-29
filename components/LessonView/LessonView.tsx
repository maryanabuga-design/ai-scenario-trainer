"use client";

import { notFound } from "next/navigation";
import { LearnScreen } from "@/components/LearnScreen/LearnScreen";
import { PracticeButton } from "@/components/PracticeButton/PracticeButton";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { topicOfLesson } from "@/lib/content";
import { restartQuiz } from "@/lib/progress-store";
import { quizHref, topicHref } from "@/lib/routes";
import { LessonText } from "./LessonText";

export function LessonView({ lessonId }: { lessonId: string }) {
  const { id: studentId, progress } = useStudent();
  const topic = topicOfLesson(lessonId);
  const number = topic?.lessons.findIndex(({ id }) => id === lessonId) ?? -1;
  const lesson = topic?.lessons[number];
  if (!topic || !lesson) notFound();
  const quiz = progress.lessons[lesson.id]?.quiz;
  const done = quiz?.firstScore !== undefined;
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
      <LessonText lesson={lesson} />
    </LearnScreen>
  );
}
