import { Signpost } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { TabHeader } from "@/components/TabHeader/TabHeader";

export const metadata: Metadata = { title: "Scenarios" };

export default function ScenariosPage() {
  return (
    <>
      <TabHeader title="Scenarios" />
      <EmptyState icon={Signpost}>The practice scenarios of your course will be here.</EmptyState>
    </>
  );
}
