import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScenarioPlayView } from "@/components/ScenarioView/ScenarioView";
import { findScenario, scenarios } from "@/lib/content";

type Props = PageProps<"/scenarios/[scenarioId]/play">;

export const generateStaticParams = () => scenarios.map(({ id }) => ({ scenarioId: id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Scenario: ${findScenario((await params).scenarioId)?.title}` };
}

export default async function ScenarioPlayPage({ params }: Props) {
  const { scenarioId } = await params;
  if (!findScenario(scenarioId)) notFound();
  return <ScenarioPlayView scenarioId={scenarioId} />;
}
