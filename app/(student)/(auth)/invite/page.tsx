import type { Metadata } from "next";
import { ButtonLink } from "@/components/Button/Button";
import { InviteView } from "@/components/InviteView/InviteView";
import groups from "@/content/groups.json";

export const metadata: Metadata = { title: "You’re invited" };

export default function InvitePage() {
  return (
    <InviteView
      title="You’re invited"
      says="invited you to join"
      group={groups.current}
      action={
        <ButtonLink href="/invite/name" wide>
          Accept invite
        </ButtonLink>
      }
    />
  );
}
