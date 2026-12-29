import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuizResultView } from "@/components/QuizView/QuizView";
import { findLesson, lessons } from "@/lib/content";

type Props = PageProps<"/lessons/[lessonId]/quiz/result">;

export const generateStaticParams = () => lessons.map(({ id }) => ({ lessonId: id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Quiz result: ${findLesson((await params).lessonId)?.title}` };
}

export default async function QuizResultPage({ params }: Props) {
  const { lessonId } = await params;
  if (!findLesson(lessonId)) notFound();
  return <QuizResultView lessonId={lessonId} />;
}
