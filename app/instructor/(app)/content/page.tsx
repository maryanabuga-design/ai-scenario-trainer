import { BookOpen } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { PageHeader } from "@/components/PageHeader/PageHeader";

export const metadata: Metadata = { title: "Content" };

export default function ContentPage() {
  return (
    <>
      <PageHeader title="Content" description="The lessons, practice and exam questions your students get." />
      <EmptyState icon={BookOpen}>Lessons, scenarios and questions will be here.</EmptyState>
    </>
  );
}
