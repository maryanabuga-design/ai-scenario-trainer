import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuizResultView } from "@/components/QuizView/QuizView";
import { findLesson, lessonIds } from "@/lib/content";

type Props = PageProps<"/lessons/[lessonId]/quiz/result">;

export const generateStaticParams = () => lessonIds.map((lessonId) => ({ lessonId }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Quiz result: ${findLesson((await params).lessonId)?.title ?? "New lesson"}` };
}

export default async function QuizResultPage({ params }: Props) {
  const { lessonId } = await params;
  if (!lessonIds.includes(lessonId)) notFound();
  return <QuizResultView lessonId={lessonId} />;
}
