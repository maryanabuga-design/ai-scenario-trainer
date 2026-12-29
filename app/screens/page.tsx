import type { Metadata } from "next";
import { ArrowRight, BookOpen, Inbox, Signpost } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { BackButton } from "@/components/BackButton/BackButton";
import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { CourseChip } from "@/components/CourseChip/CourseChip";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { IconTile } from "@/components/IconTile/IconTile";
import { OptionResultCard } from "@/components/OptionCard/OptionCard";
import { ProgressBar } from "@/components/ProgressBar/ProgressBar";
import { StatusChip } from "@/components/StatusChip/StatusChip";
import { StepStrip } from "@/components/StepStrip/StepStrip";
import { LiveSamples } from "./LiveSamples";

export const metadata: Metadata = { title: "Design review" };

const type = [
  ["text-display", "Display 32"],
  ["text-title-1", "Title 1, 28"],
  ["text-title-2", "Title 2, 22"],
  ["text-title-3", "Title 3, 20"],
  ["text-heading", "Heading 18"],
  ["text-body-lg", "Body large 16"],
  ["text-body", "Body 15"],
  ["text-body-sm", "Body small 14"],
  ["text-caption", "Caption 13"],
  ["text-micro", "Micro 12"],
];

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-heading">{title}</h2>
      {children}
    </section>
  );
}

const row = "flex flex-wrap items-center gap-3";

export default function ScreensPage() {
  return (
    <main className="mx-auto flex max-w-[720px] flex-col gap-10 px-4 py-10">
      <header className="flex items-center gap-3">
        <BackButton href="/" label="Back to Home" />
        <h1 className="text-title-1">Design review</h1>
      </header>
      <Group title="Type">
        <Card>
          {type.map(([style, name]) => (
            <p key={style} className={style}>
              {name}
            </p>
          ))}
        </Card>
      </Group>
      <Group title="Buttons">
        <div className={row}>
          <Button>Continue</Button>
          <Button variant="secondary">Leave and end attempt</Button>
          <Button variant="outline">Start over</Button>
          <Button disabled>Check answer</Button>
          <Button size="desktop">
            Invite students
            <ArrowRight aria-hidden size={18} strokeWidth={1.5} />
          </Button>
        </div>
      </Group>
      <Group title="Chips">
        <div className={row}>
          <StatusChip level="blocking">No attempts left</StatusChip>
          <StatusChip level="warning">Falling behind</StatusChip>
          <StatusChip level="neutral">Not started</StatusChip>
          <StatusChip level="done">Passed</StatusChip>
          <StatusChip level="on-track">On track</StatusChip>
          <StatusChip level="permission">Needs permission</StatusChip>
        </div>
        <div className={row}>
          <CourseChip course="fire">Fire safety</CourseChip>
          <CourseChip course="electrical">Electrical safety</CourseChip>
          <CourseChip course="height">Working at height</CourseChip>
          <CourseChip course="hazardous">Hazardous substances</CourseChip>
        </div>
      </Group>
      <Group title="Icon tiles and avatars">
        <div className={row}>
          <IconTile icon={Inbox} size={32} />
          <IconTile icon={BookOpen} tone="lesson" />
          <IconTile icon={Signpost} tone="scenario" size={44} />
          <Avatar name="Sofia Marsh" />
          <Avatar name="Tom Reyes" size={28} />
          <Avatar name="Iryna Koval" size={36} tone="dark" />
        </div>
      </Group>
      <Group title="Progress">
        <Card>
          <div className="flex flex-col gap-5">
            <ProgressBar label="Topic tests passed" percent={21} />
            <ProgressBar label="Fire safety progress" percent={50} fill="fire" />
            <ProgressBar label="Average score" percent={72} fill="electrical" passMark={80} />
            <StepStrip label="Quiz progress" done={1} total={5} />
          </div>
        </Card>
      </Group>
      <Group title="Options after Check">
        <div className="flex flex-col gap-2.5">
          <OptionResultCard result="wrong" text="Go outside to check how deep it is" />
          <OptionResultCard result="right" text="Move to an upper floor with your colleagues" />
          <OptionResultCard result="missed" text="Your keys" />
          <OptionResultCard result="other" letter="D" text="Take the lift down to check the car park" />
        </div>
      </Group>
      <LiveSamples />
      <Group title="Empty state">
        <EmptyState icon={Inbox}>You have no messages yet.</EmptyState>
      </Group>
    </main>
  );
}
