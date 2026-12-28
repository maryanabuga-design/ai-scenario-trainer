import { ChartNoAxesColumn } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { PageHeader } from "@/components/PageHeader/PageHeader";

export const metadata: Metadata = { title: "Results" };

export default function ResultsPage() {
  return (
    <>
      <PageHeader title="Results" description="How your group does on topic tests and the final exam." />
      <EmptyState icon={ChartNoAxesColumn}>Topic test and final exam results will be here.</EmptyState>
    </>
  );
}
