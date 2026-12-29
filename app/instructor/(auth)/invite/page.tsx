import { Route, Users } from "lucide-react";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/Button/Button";
import { InfoRow } from "@/components/InfoRow/InfoRow";
import { InstructorAuthScreen } from "@/components/InstructorAuth/InstructorAuthScreen";
import accounts from "@/content/accounts.json";
import groups from "@/content/groups.json";

export const metadata: Metadata = { title: "You’re invited" };

export default function InstructorInvitePage() {
  const { invitedBy, organisation } = accounts.invitedInstructor;
  const { name, training, size, deadline } = groups.current;
  return (
    <InstructorAuthScreen
      picture="invite"
      title="You’re invited as an instructor"
      text={
        <>
          <strong className="font-semibold text-text">{invitedBy}</strong> invited you to {organisation}.
        </>
      }
      action={
        <ButtonLink href="/instructor/invite/details" wide>
          Accept invite
        </ButtonLink>
      }
    >
      <div className="flex flex-col divide-y divide-border rounded-card-lg border border-border px-5 py-1 *:py-3.5">
        <InfoRow icon={Users} title={name} text="No students yet" />
        <InfoRow icon={Route} title={training} text={`${size} · finish by ${deadline}`} />
      </div>
    </InstructorAuthScreen>
  );
}
