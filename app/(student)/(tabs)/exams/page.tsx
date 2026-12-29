import { ClipboardList } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { TabHeader } from "@/components/TabHeader/TabHeader";

export const metadata: Metadata = { title: "Exams" };

export default function ExamsPage() {
  return (
    <>
      <TabHeader title="Exams" />
      <EmptyState icon={ClipboardList}>Your topic tests and the final exam will be here.</EmptyState>
    </>
  );
}
