import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudentProfileView } from "@/components/StudentProfile/StudentProfileView";
import { profileIds } from "@/lib/profile-ids";

type Props = PageProps<"/instructor/students/[studentId]">;

export const metadata: Metadata = { title: "Student profile" };

export const generateStaticParams = () => profileIds.map((studentId) => ({ studentId }));

export default async function StudentProfilePage({ params }: Props) {
  const { studentId } = await params;
  if (!profileIds.includes(studentId)) notFound();
  return <StudentProfileView studentId={studentId} />;
}
