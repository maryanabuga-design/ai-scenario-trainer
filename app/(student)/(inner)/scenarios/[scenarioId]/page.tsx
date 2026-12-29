import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScenarioBriefingView } from "@/components/ScenarioView/ScenarioView";
import { findScenario, scenarios } from "@/lib/content";

type Props = PageProps<"/scenarios/[scenarioId]">;

export const generateStaticParams = () => scenarios.map(({ id }) => ({ scenarioId: id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findScenario((await params).scenarioId)?.title };
}

export default async function ScenarioBriefingPage({ params }: Props) {
  const { scenarioId } = await params;
  if (!findScenario(scenarioId)) notFound();
  return <ScenarioBriefingView scenarioId={scenarioId} />;
}
