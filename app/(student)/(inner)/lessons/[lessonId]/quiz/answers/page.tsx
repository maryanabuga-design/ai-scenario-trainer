import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuizAnswersView } from "@/components/QuizView/QuizView";
import { findLesson, lessonIds } from "@/lib/content";

type Props = PageProps<"/lessons/[lessonId]/quiz/answers">;

export const generateStaticParams = () => lessonIds.map((lessonId) => ({ lessonId }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Your answers: ${findLesson((await params).lessonId)?.title ?? "New lesson"}` };
}

export default async function QuizAnswersPage({ params }: Props) {
  const { lessonId } = await params;
  if (!lessonIds.includes(lessonId)) notFound();
  return <QuizAnswersView lessonId={lessonId} />;
}
