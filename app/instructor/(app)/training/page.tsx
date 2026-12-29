import { Route } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { PageHeader } from "@/components/PageHeader/PageHeader";

export const metadata: Metadata = { title: "Training" };

export default function TrainingPage() {
  return (
    <>
      <PageHeader title="Training" description="Everything your group learns: 4 courses, one final exam and one certificate." />
      <EmptyState icon={Route}>The four courses and the rules will be here.</EmptyState>
    </>
  );
}
