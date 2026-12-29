import { BookOpen } from "lucide-react";
import type { Metadata } from "next";
import { CurrentCourseChip } from "@/components/CurrentCourseChip/CurrentCourseChip";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { PageHeader } from "@/components/PageHeader/PageHeader";

export const metadata: Metadata = { title: "Materials" };

export default function MaterialsPage() {
  return (
    <>
      <PageHeader title="Materials" actions={<CurrentCourseChip />} />
      <EmptyState icon={BookOpen}>The topics and lessons of your course will be here.</EmptyState>
    </>
  );
}
