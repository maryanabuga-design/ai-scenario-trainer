import { House } from "lucide-react";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { PageHeader } from "@/components/PageHeader/PageHeader";

export default function HomePage() {
  return (
    <>
      <PageHeader title="What will you practise today?" />
      <EmptyState icon={House}>Your course and your next task will be here.</EmptyState>
    </>
  );
}
