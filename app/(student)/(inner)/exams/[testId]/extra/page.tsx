import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TestExtraView } from "@/components/TestView/TestExtraView";
import { assessmentIds, findAssessment } from "@/lib/assessment";

type Props = PageProps<"/exams/[testId]/extra">;

export const generateStaticParams = () => assessmentIds.map((testId) => ({ testId }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const test = findAssessment((await params).testId);
  return { title: test && `One more attempt: ${test.title}` };
}

export default async function TestExtraPage({ params }: Props) {
  const { testId } = await params;
  if (!findAssessment(testId)) notFound();
  return <TestExtraView testId={testId} />;
}
