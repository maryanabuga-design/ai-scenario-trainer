import { ClipboardList } from "lucide-react";
import type { Metadata } from "next";
import { CurrentCourseChip } from "@/components/CurrentCourseChip/CurrentCourseChip";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { PageHeader } from "@/components/PageHeader/PageHeader";

export const metadata: Metadata = { title: "Exams" };

export default function ExamsPage() {
  return (
    <>
      <PageHeader title="Exams" actions={<CurrentCourseChip />} />
      <EmptyState icon={ClipboardList}>Your topic tests and the final exam will be here.</EmptyState>
    </>
  );
}
