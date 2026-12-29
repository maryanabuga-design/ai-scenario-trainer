import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonView } from "@/components/LessonView/LessonView";
import { findLesson, lessons } from "@/lib/content";

type Props = PageProps<"/lessons/[lessonId]">;

export const generateStaticParams = () => lessons.map(({ id }) => ({ lessonId: id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findLesson((await params).lessonId)?.title };
}

export default async function LessonPage({ params }: Props) {
  const { lessonId } = await params;
  if (!findLesson(lessonId)) notFound();
  return <LessonView lessonId={lessonId} />;
}
