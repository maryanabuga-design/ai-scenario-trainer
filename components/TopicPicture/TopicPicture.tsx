import { FlaskConical, HardHat } from "lucide-react";
import Image from "next/image";
import { courseLooks } from "@/components/CourseChip/CourseChip";
import type { CourseId } from "@/lib/content";

/** The design has no illustrations for the topics of Working at height and Hazardous substances. */
const pictures: Record<string, string> = {
  evacuation: "topic-evacuation",
  "calling-for-help": "topic-calling-for-help",
  "first-aid": "topic-first-aid",
  flood: "topic-flood",
  "electrical-hazards": "electrical-frayed-cable",
  "panels-and-cables": "topic-working-near-panels",
  "electric-shock": "topic-if-someone-gets-a-shock",
};

/** Decorative: the topic name is always next to it. Without an illustration: an icon on the course colour. */
export function TopicPicture({ topicId, course, eager = false, small = false, header = false }: { topicId: string; course: CourseId; eager?: boolean; /** 44px, in a list to choose from. */ small?: boolean; /** At the top of the topic, not inside a card. */ header?: boolean }) {
  const picture = pictures[topicId];
  const Icon = course === "height" ? HardHat : FlaskConical;
  return (
    <div
      aria-hidden
      className={`relative flex shrink-0 items-center justify-center overflow-hidden ${small ? "size-11 rounded-control" : header ? "h-37.5 rounded-card-lg" : "h-37.5 rounded-option"} ${courseLooks[course]}`}
    >
      {picture ? (
        <Image
          src={`/images/${picture}.webp`}
          alt=""
          fill
          loading={eager ? "eager" : "lazy"}
          sizes={small ? "88px" : "430px"}
          className="object-cover"
        />
      ) : (
        <Icon size={small ? 20 : 48} strokeWidth={1.25} />
      )}
    </div>
  );
}
