import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TestDetailView } from "@/components/TestView/TestDetailView";
import { assessmentIds, findAssessment } from "@/lib/assessment";

type Props = PageProps<"/exams/[testId]">;

export const generateStaticParams = () => assessmentIds.map((testId) => ({ testId }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const test = findAssessment((await params).testId);
  return { title: test && `${test.title} ${test.topic ? "topic test" : ""}`.trim() };
}

export default async function TestDetailPage({ params }: Props) {
  const { testId } = await params;
  if (!findAssessment(testId)) notFound();
  return <TestDetailView testId={testId} />;
}
