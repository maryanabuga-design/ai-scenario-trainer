import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuizView } from "@/components/QuizView/QuizView";
import { findLesson, lessons } from "@/lib/content";

type Props = PageProps<"/lessons/[lessonId]/quiz">;

export const generateStaticParams = () => lessons.map(({ id }) => ({ lessonId: id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Quiz: ${findLesson((await params).lessonId)?.title}` };
}

export default async function QuizPage({ params }: Props) {
  const { lessonId } = await params;
  if (!findLesson(lessonId)) notFound();
  return <QuizView lessonId={lessonId} />;
}
