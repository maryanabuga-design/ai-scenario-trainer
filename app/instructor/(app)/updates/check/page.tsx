import type { Metadata } from "next";
import { QuestionCheckView } from "@/components/UpdatesView/QuestionCheckView";

export const metadata: Metadata = { title: "Question check" };

export default function QuestionCheckPage() {
  return <QuestionCheckView />;
}
