import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonView } from "@/components/LessonView/LessonView";
import { findLesson, lessonIds } from "@/lib/content";

type Props = PageProps<"/lessons/[lessonId]">;

export const generateStaticParams = () => lessonIds.map((lessonId) => ({ lessonId }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findLesson((await params).lessonId)?.title ?? "New lesson" };
}

export default async function LessonPage({ params }: Props) {
  const { lessonId } = await params;
  if (!lessonIds.includes(lessonId)) notFound();
  return <LessonView lessonId={lessonId} />;
}
