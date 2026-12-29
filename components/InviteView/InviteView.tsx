import { Award, Users } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { AuthScreen } from "@/components/AuthScreen/AuthScreen";
import { InfoRow } from "@/components/InfoRow/InfoRow";

type Group = { name: string; instructor: string; training: string; size: string; deadline: string };

/** Joining a group: the first invite, and a move to a new team. */
export function InviteView({
  title,
  says,
  group,
  children,
  action,
}: {
  title: string;
  /** Between the instructor and the group: "invited you to join". */
  says: string;
  group: Group;
  children?: ReactNode;
  action: ReactNode;
}) {
  const strong = "font-semibold text-text";
  return (
    <AuthScreen
      before={
        <div className="relative mt-7 mb-1 h-50 shrink-0 overflow-hidden rounded-sheet">
          <Image src="/images/invite-safety-gear.webp" alt="" fill priority sizes="430px" className="object-cover" />
        </div>
      }
      title={title}
      text={
        <>
          <strong className={strong}>{group.instructor}</strong> {says} <strong className={strong}>{group.name}</strong>.
        </>
      }
      action={action}
    >
      <div className="flex flex-col gap-4.5 rounded-card-lg border border-border bg-surface p-4.5">
        <InfoRow icon={Award} title={group.training} text={`${group.size} · finish by ${group.deadline}`} />
        <InfoRow icon={Users} title={group.name} text={`Instructor: ${group.instructor}`} />
      </div>
      {children}
    </AuthScreen>
  );
}
