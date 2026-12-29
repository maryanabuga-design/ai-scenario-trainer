import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditLessonView } from "@/components/InstructorTraining/EditLessonView";
import { findLesson, lessons } from "@/lib/content";

type Props = PageProps<"/instructor/training/lessons/[lessonId]/edit">;

export const metadata: Metadata = { title: "Edit lesson" };

export const generateStaticParams = () => lessons.map(({ id }) => ({ lessonId: id }));

export default async function Page({ params }: Props) {
  const { lessonId } = await params;
  if (!findLesson(lessonId)) notFound();
  return <EditLessonView lessonId={lessonId} />;
}
