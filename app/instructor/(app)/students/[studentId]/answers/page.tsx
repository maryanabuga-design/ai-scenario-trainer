import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StudentAnswersView } from "@/components/StudentProfile/StudentAnswersView";
import { profileIds } from "@/lib/profile-ids";

type Props = PageProps<"/instructor/students/[studentId]/answers">;

export const metadata: Metadata = { title: "Test answers" };

export const generateStaticParams = () => profileIds.map((studentId) => ({ studentId }));

export default async function StudentAnswersPage({ params }: Props) {
  const { studentId } = await params;
  if (!profileIds.includes(studentId)) notFound();
  // the test and the attempt are in the address after "?", known only in the browser
  return (
    <Suspense>
      <StudentAnswersView studentId={studentId} />
    </Suspense>
  );
}
