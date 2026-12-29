import type { Metadata } from "next";
import { TrainingView } from "@/components/TrainingView/TrainingView";

export const metadata: Metadata = { title: "Training details" };

export default function TrainingPage() {
  return <TrainingView />;
}
