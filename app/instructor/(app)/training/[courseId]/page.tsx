import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseView } from "@/components/InstructorTraining/CourseView";
import { courses, findCourse } from "@/lib/content";

type Props = PageProps<"/instructor/training/[courseId]">;

export const metadata: Metadata = { title: "Course" };

export const generateStaticParams = () => courses.map(({ id }) => ({ courseId: id }));

export default async function Page({ params }: Props) {
  const { courseId } = await params;
  if (!findCourse(courseId)) notFound();
  return <CourseView courseId={courseId} />;
}
