import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuizView } from "@/components/QuizView/QuizView";
import { findLesson, lessonIds } from "@/lib/content";

type Props = PageProps<"/lessons/[lessonId]/quiz">;

export const generateStaticParams = () => lessonIds.map((lessonId) => ({ lessonId }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Quiz: ${findLesson((await params).lessonId)?.title ?? "New lesson"}` };
}

export default async function QuizPage({ params }: Props) {
  const { lessonId } = await params;
  if (!lessonIds.includes(lessonId)) notFound();
  return <QuizView lessonId={lessonId} />;
}
