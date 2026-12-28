import { ChartNoAxesColumn } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { PageHeader } from "@/components/PageHeader/PageHeader";

export const metadata: Metadata = { title: "Progress" };

export default function ProgressPage() {
  return (
    <>
      <PageHeader title="Progress" />
      <EmptyState icon={ChartNoAxesColumn}>Your progress and scores will be here.</EmptyState>
    </>
  );
}
