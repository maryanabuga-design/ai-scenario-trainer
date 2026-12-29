import { ChartNoAxesColumn } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { TabHeader } from "@/components/TabHeader/TabHeader";

export const metadata: Metadata = { title: "Progress" };

export default function ProgressPage() {
  return (
    <>
      <TabHeader title="Progress" />
      <EmptyState icon={ChartNoAxesColumn}>Your progress and scores will be here.</EmptyState>
    </>
  );
}
