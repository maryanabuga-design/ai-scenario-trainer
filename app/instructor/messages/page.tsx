import { MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { PageHeader } from "@/components/PageHeader/PageHeader";

export const metadata: Metadata = { title: "Messages" };

export default function MessagesPage() {
  return (
    <>
      <PageHeader title="Messages" />
      <EmptyState icon={MessageCircle}>Your conversations with students will be here.</EmptyState>
    </>
  );
}
