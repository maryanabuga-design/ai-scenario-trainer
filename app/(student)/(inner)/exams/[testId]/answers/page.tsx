import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TestAnswersView } from "@/components/TestView/TestAnswersView";
import { assessmentIds, findAssessment } from "@/lib/assessment";

type Props = PageProps<"/exams/[testId]/answers">;

export const generateStaticParams = () => assessmentIds.map((testId) => ({ testId }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const test = findAssessment((await params).testId);
  return { title: test && `Your answers: ${test.title}` };
}

export default async function TestAnswersPage({ params }: Props) {
  const { testId } = await params;
  if (!findAssessment(testId)) notFound();
  return <TestAnswersView testId={testId} />;
}
