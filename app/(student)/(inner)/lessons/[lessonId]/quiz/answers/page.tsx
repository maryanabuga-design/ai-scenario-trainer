import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuizAnswersView } from "@/components/QuizView/QuizView";
import { findLesson, lessons } from "@/lib/content";

type Props = PageProps<"/lessons/[lessonId]/quiz/answers">;

export const generateStaticParams = () => lessons.map(({ id }) => ({ lessonId: id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Your answers: ${findLesson((await params).lessonId)?.title}` };
}

export default async function QuizAnswersPage({ params }: Props) {
  const { lessonId } = await params;
  if (!findLesson(lessonId)) notFound();
  return <QuizAnswersView lessonId={lessonId} />;
}
