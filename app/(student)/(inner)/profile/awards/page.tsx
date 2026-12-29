import type { Metadata } from "next";
import { AwardsView } from "@/components/AwardsView/AwardsView";

export const metadata: Metadata = { title: "Awards" };

export default function AwardsPage() {
  return <AwardsView />;
}
