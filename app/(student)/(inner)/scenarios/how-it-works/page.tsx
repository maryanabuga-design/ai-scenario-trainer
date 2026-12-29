import type { Metadata } from "next";
import { HowScenariosWork } from "@/components/HowItWorks/HowScenariosWork";

export const metadata: Metadata = { title: "How scenarios work" };

export default function HowScenariosWorkPage() {
  return <HowScenariosWork back={{ href: "/scenarios", label: "Close and go to Scenarios" }} />;
}
