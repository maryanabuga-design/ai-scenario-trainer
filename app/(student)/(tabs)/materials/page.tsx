import { BookOpen } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { PageHeader } from "@/components/PageHeader/PageHeader";

export const metadata: Metadata = { title: "Materials" };

export default function MaterialsPage() {
  return (
    <>
      <PageHeader title="Materials" />
      <EmptyState icon={BookOpen}>The topics and lessons of your course will be here.</EmptyState>
    </>
  );
}
