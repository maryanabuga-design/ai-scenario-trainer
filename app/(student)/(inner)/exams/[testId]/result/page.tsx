import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TestResultView } from "@/components/TestView/TestResultView";
import { assessmentIds, findAssessment } from "@/lib/assessment";

type Props = PageProps<"/exams/[testId]/result">;

export const generateStaticParams = () => assessmentIds.map((testId) => ({ testId }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const test = findAssessment((await params).testId);
  return { title: test && `Result: ${test.title}` };
}

export default async function TestResultPage({ params }: Props) {
  const { testId } = await params;
  if (!findAssessment(testId)) notFound();
  return <TestResultView testId={testId} />;
}
