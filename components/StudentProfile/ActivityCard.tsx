import { Activity, BookOpen, CircleCheck, CircleX, KeyRound, Signpost } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/Button/Button";
import { IconTile } from "@/components/IconTile/IconTile";
import { dayName } from "@/lib/dates";
import type { GroupStudent } from "@/lib/group-students";
import { studentActivity } from "@/lib/student-activity";
import { ProfileCard } from "./parts";

const FIRST = 8;

const looks = {
  passed: { icon: CircleCheck, tone: "done" },
  failed: { icon: CircleX, tone: "blocking" },
  scenario: { icon: Signpost, tone: "scenario" },
  lesson: { icon: BookOpen, tone: "lesson" },
  extra: { icon: KeyRound, tone: "done" },
} as const;

export function ActivityCard({ student, now }: { student: GroupStudent; now: number }) {
  const [all, setAll] = useState(false);
  const events = studentActivity(student.progress);
  return (
    <ProfileCard icon={Activity} title="Activity" text={`What ${student.firstName} did in the app, newest first.`}>
      {events.length === 0 && <p className="text-body-sm text-text-secondary">Nothing yet.</p>}
      {events.length > 0 && (
        <ul
          aria-label="Activity"
          // the keyboard scrolls the list too
          tabIndex={0}
          className="max-h-[480px] overflow-y-auto pr-3 scrollbar-visible"
        >
          {(all ? events : events.slice(0, FIRST)).map(({ key, kind, text, at }) => (
            <li key={key} className="flex items-start gap-3 border-t border-border py-2.5 first:border-t-0">
              <IconTile icon={looks[kind].icon} tone={looks[kind].tone} size={32} />
              <span className="flex min-w-0 flex-col gap-px">
                <span className="text-body-sm">{text}</span>
                <span className="text-micro font-normal text-text-subtle">{dayName(at, now)}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      {events.length > FIRST && (
        <Button variant="secondary" size="desktop" wide aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? "Show less" : `Show all ${events.length}`}
        </Button>
      )}
    </ProfileCard>
  );
}
