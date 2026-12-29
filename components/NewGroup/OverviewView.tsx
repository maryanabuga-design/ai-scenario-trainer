"use client";

import { LayoutDashboard } from "lucide-react";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { useInstructor } from "@/components/InstructorGate/InstructorGate";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { isNewInstructor } from "@/lib/instructor-auth";
import { NewGroupView } from "./NewGroupView";

export function OverviewView() {
  const { id } = useInstructor();
  if (isNewInstructor(id)) return <NewGroupView />;
  return (
    <>
      <PageHeader title="Overview" description="See how your group is doing and who needs your help." />
      <EmptyState icon={LayoutDashboard}>The progress of your group will be here.</EmptyState>
    </>
  );
}
