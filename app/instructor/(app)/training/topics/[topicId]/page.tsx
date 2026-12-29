import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TopicStatsView } from "@/components/InstructorTraining/TopicStatsView";
import { findTopic, topics } from "@/lib/content";

type Props = PageProps<"/instructor/training/topics/[topicId]">;

export const metadata: Metadata = { title: "Topic" };

export const generateStaticParams = () => topics.map(({ id }) => ({ topicId: id }));

export default async function Page({ params }: Props) {
  const { topicId } = await params;
  if (!findTopic(topicId)) notFound();
  return <TopicStatsView topicId={topicId} />;
}
