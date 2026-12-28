import { LayoutDashboard } from "lucide-react";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { PageHeader } from "@/components/PageHeader/PageHeader";

export default function OverviewPage() {
  return (
    <>
      <PageHeader title="Overview" description="See how your group is doing and who needs your help." />
      <EmptyState icon={LayoutDashboard}>The progress of your group will be here.</EmptyState>
    </>
  );
}
