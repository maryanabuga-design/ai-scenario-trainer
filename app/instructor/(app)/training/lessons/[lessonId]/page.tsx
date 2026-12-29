import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonStatsView } from "@/components/InstructorTraining/LessonStatsView";
import { findLesson, lessons } from "@/lib/content";

type Props = PageProps<"/instructor/training/lessons/[lessonId]">;

export const metadata: Metadata = { title: "Lesson" };

export const generateStaticParams = () => lessons.map(({ id }) => ({ lessonId: id }));

export default async function Page({ params }: Props) {
  const { lessonId } = await params;
  if (!findLesson(lessonId)) notFound();
  return <LessonStatsView lessonId={lessonId} />;
}
