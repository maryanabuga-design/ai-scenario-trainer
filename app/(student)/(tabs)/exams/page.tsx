import type { Metadata } from "next";
import { ExamsView } from "@/components/ExamsView/ExamsView";

export const metadata: Metadata = { title: "Exams" };

export default function ExamsPage() {
  return <ExamsView />;
}
