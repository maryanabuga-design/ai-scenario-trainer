import type { Metadata } from "next";
import { TrainingPageView } from "@/components/InstructorTraining/TrainingPageView";

export const metadata: Metadata = { title: "Training" };

export default function TrainingPage() {
  return <TrainingPageView />;
}
