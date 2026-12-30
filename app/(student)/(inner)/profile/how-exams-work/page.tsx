import type { Metadata } from "next";
import { HowExamsWork } from "@/components/HowItWorks/HowExamsWork";

export const metadata: Metadata = { title: "How exams work" };

export default function ProfileHowExamsWorkPage() {
  return <HowExamsWork back={{ href: "/profile", label: "Close and go to Profile" }} />;
}
