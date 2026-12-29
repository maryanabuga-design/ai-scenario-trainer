import type { Metadata } from "next";
import { HowExamsWork } from "@/components/HowItWorks/HowExamsWork";

export const metadata: Metadata = { title: "How exams work" };

export default function HowExamsWorkPage() {
  return <HowExamsWork back={{ href: "/exams", label: "Close and go to Exams" }} />;
}
