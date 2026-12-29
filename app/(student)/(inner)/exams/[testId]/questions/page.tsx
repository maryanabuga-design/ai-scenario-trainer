import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TestRunView } from "@/components/TestView/TestRunView";
import { assessmentIds, findAssessment } from "@/lib/assessment";

type Props = PageProps<"/exams/[testId]/questions">;

export const generateStaticParams = () => assessmentIds.map((testId) => ({ testId }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const test = findAssessment((await params).testId);
  return { title: test && `Questions: ${test.title}` };
}

export default async function TestRunPage({ params }: Props) {
  const { testId } = await params;
  if (!findAssessment(testId)) notFound();
  return <TestRunView testId={testId} />;
}
