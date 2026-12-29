import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScenarioResultView } from "@/components/ScenarioView/ScenarioView";
import { findScenario, scenarios } from "@/lib/content";

type Props = PageProps<"/scenarios/[scenarioId]/result">;

export const generateStaticParams = () => scenarios.map(({ id }) => ({ scenarioId: id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Scenario result: ${findScenario((await params).scenarioId)?.title}` };
}

export default async function ScenarioResultPage({ params }: Props) {
  const { scenarioId } = await params;
  if (!findScenario(scenarioId)) notFound();
  return <ScenarioResultView scenarioId={scenarioId} />;
}
