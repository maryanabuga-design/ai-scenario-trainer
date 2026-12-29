import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonStatsView } from "@/components/InstructorTraining/LessonStatsView";
import { lessonIds } from "@/lib/content";

type Props = PageProps<"/instructor/training/lessons/[lessonId]">;

export const metadata: Metadata = { title: "Lesson" };

export const generateStaticParams = () => lessonIds.map((lessonId) => ({ lessonId }));

export default async function Page({ params }: Props) {
  const { lessonId } = await params;
  if (!lessonIds.includes(lessonId)) notFound();
  return <LessonStatsView lessonId={lessonId} />;
}
