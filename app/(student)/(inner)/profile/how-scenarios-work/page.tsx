import type { Metadata } from "next";
import { HowScenariosWork } from "@/components/HowItWorks/HowScenariosWork";

export const metadata: Metadata = { title: "How scenarios work" };

export default function ProfileHowScenariosWorkPage() {
  return <HowScenariosWork back={{ href: "/profile", label: "Close and go to Profile" }} />;
}
