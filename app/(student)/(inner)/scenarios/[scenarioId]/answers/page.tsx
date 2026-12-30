import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScenarioAnswersView } from "@/components/ScenarioView/ScenarioView";
import { findScenario, scenarioIds } from "@/lib/content";

type Props = PageProps<"/scenarios/[scenarioId]/answers">;

export const generateStaticParams = () => scenarioIds.map((scenarioId) => ({ scenarioId }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Your answers: ${findScenario((await params).scenarioId)?.title ?? "New scenario"}` };
}

export default async function ScenarioAnswersPage({ params }: Props) {
  const { scenarioId } = await params;
  if (!scenarioIds.includes(scenarioId)) notFound();
  return <ScenarioAnswersView scenarioId={scenarioId} />;
}
