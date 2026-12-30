import { FlaskConical, HardHat } from "lucide-react";
import Image from "next/image";
import { courseLooks } from "@/components/CourseChip/CourseChip";
import type { CourseId } from "@/lib/content";

/** The design has no illustrations for Working at height and Hazardous substances. */
const pictures: Record<string, string> = {
  "evacuating-a-crowded-hall": "scenario-hall-exit-guide",
  "smoke-in-the-corridor": "scenario-list-smoke-corridor",
  "headcount-at-the-assembly-point": "scenario-list-assembly-point",
  "making-the-emergency-call": "scenario-list-calling-for-help",
  "a-colleague-collapses": "scenario-list-first-aid",
  "water-rising-outside-the-office": "scenario-list-flood-stairs",
  "a-frayed-cable": "electrical-frayed-cable",
  "an-open-panel-in-the-corridor": "topic-working-near-panels",
  "someone-gets-a-shock-in-the-workshop": "topic-if-someone-gets-a-shock",
};

/** Only this scenario has a picture for every step; the others keep their own picture. */
const stepPictures: Record<string, string[]> = {
  "evacuating-a-crowded-hall": [
    "scenario-alarm-in-hall",
    "scenario-people-to-main-doors",
    "scenario-smoke-in-corridor",
    "scenario-closed-door",
    "scenario-slow-visitor",
    "scenario-assembly-point",
  ],
};

const briefingPictures: Record<string, string> = { "evacuating-a-crowded-hall": "scenario-briefing-hall" };

/** `width` is how wide the whole picture is drawn: the square in the list shows its middle. */
const sizes = {
  list: { box: "size-16 rounded-option", icon: 28, width: "128px" },
  briefing: { box: "h-50 rounded-card-lg", icon: 56, width: "430px" },
  step: { box: "h-55 rounded-card-lg", icon: 56, width: "430px" },
  /** Next to a step in the editor. */
  thumb: { box: "h-20 rounded-control", icon: 28, width: "160px" },
};

/** Decorative: the text next to it tells the situation. */
export function ScenarioPicture({
  scenarioId,
  course,
  size,
  stepId,
}: {
  scenarioId: string;
  course: CourseId;
  size: keyof typeof sizes;
  /** The id of its question: the instructor can move the steps. */
  stepId?: string;
}) {
  const picture =
    (stepId !== undefined && stepPictures[scenarioId]?.[Number(stepId.split("-s").at(-1)) - 1]) ||
    (size === "briefing" && briefingPictures[scenarioId]) ||
    pictures[scenarioId];
  const { box, icon, width } = sizes[size];
  const Icon = course === "height" ? HardHat : FlaskConical;
  return (
    <span
      aria-hidden
      className={`relative flex shrink-0 items-center justify-center overflow-hidden ${box} ${courseLooks[course]}`}
    >
      {picture ? (
        <Image
          key={picture}
          src={`/images/${picture}.webp`}
          alt=""
          fill
          loading={size === "list" ? "lazy" : "eager"}
          sizes={width}
          className="object-cover"
        />
      ) : (
        <Icon size={icon} strokeWidth={1.25} />
      )}
    </span>
  );
}
