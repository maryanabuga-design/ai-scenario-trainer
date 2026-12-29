import { Signpost } from "lucide-react";
import type { Metadata } from "next";
import { CurrentCourseChip } from "@/components/CurrentCourseChip/CurrentCourseChip";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { PageHeader } from "@/components/PageHeader/PageHeader";

export const metadata: Metadata = { title: "Scenarios" };

export default function ScenariosPage() {
  return (
    <>
      <PageHeader title="Scenarios" actions={<CurrentCourseChip />} />
      <EmptyState icon={Signpost}>The practice scenarios of your course will be here.</EmptyState>
    </>
  );
}
