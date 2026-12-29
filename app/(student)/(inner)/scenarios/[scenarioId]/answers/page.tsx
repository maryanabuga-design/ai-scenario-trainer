import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScenarioAnswersView } from "@/components/ScenarioView/ScenarioView";
import { findScenario, scenarios } from "@/lib/content";

type Props = PageProps<"/scenarios/[scenarioId]/answers">;

export const generateStaticParams = () => scenarios.map(({ id }) => ({ scenarioId: id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Your answers: ${findScenario((await params).scenarioId)?.title}` };
}

export default async function ScenarioAnswersPage({ params }: Props) {
  const { scenarioId } = await params;
  if (!findScenario(scenarioId)) notFound();
  return <ScenarioAnswersView scenarioId={scenarioId} />;
}
