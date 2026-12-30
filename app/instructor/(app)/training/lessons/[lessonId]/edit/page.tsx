import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditLessonView } from "@/components/InstructorTraining/EditLessonView";
import { lessonIds } from "@/lib/content";

type Props = PageProps<"/instructor/training/lessons/[lessonId]/edit">;

export const metadata: Metadata = { title: "Edit lesson" };

export const generateStaticParams = () => lessonIds.map((lessonId) => ({ lessonId }));

export default async function Page({ params }: Props) {
  const { lessonId } = await params;
  if (!lessonIds.includes(lessonId)) notFound();
  return <EditLessonView lessonId={lessonId} />;
}
