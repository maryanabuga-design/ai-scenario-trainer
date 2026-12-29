import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AwardView } from "@/components/AwardsView/AwardView";
import { awardIds } from "@/lib/awards";

export const metadata: Metadata = { title: "Certificate" };

export const generateStaticParams = () => awardIds.map((awardId) => ({ awardId }));

export default async function AwardPage({ params }: PageProps<"/profile/awards/[awardId]">) {
  const { awardId } = await params;
  if (!awardIds.includes(awardId)) notFound();
  return <AwardView awardId={awardId} />;
}
