import { Bell } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { PageHeader } from "@/components/PageHeader/PageHeader";

export const metadata: Metadata = { title: "Updates" };

export default function UpdatesPage() {
  return (
    <>
      <PageHeader title="Updates" />
      <EmptyState icon={Bell}>News about your group will be here.</EmptyState>
    </>
  );
}
