import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScenarioResultView } from "@/components/ScenarioView/ScenarioView";
import { findScenario, scenarioIds } from "@/lib/content";

type Props = PageProps<"/scenarios/[scenarioId]/result">;

export const generateStaticParams = () => scenarioIds.map((scenarioId) => ({ scenarioId }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Scenario result: ${findScenario((await params).scenarioId)?.title ?? "New scenario"}` };
}

export default async function ScenarioResultPage({ params }: Props) {
  const { scenarioId } = await params;
  if (!scenarioIds.includes(scenarioId)) notFound();
  return <ScenarioResultView scenarioId={scenarioId} />;
}
