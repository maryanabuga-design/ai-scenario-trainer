import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TopicView } from "@/components/TopicView/TopicView";
import { findTopic, topics } from "@/lib/content";

type Props = PageProps<"/topics/[topicId]">;

export const generateStaticParams = () => topics.map(({ id }) => ({ topicId: id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findTopic((await params).topicId)?.title };
}

export default async function TopicPage({ params }: Props) {
  const { topicId } = await params;
  if (!findTopic(topicId)) notFound();
  return <TopicView topicId={topicId} />;
}
