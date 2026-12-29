import { Link } from "lucide-react";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/Button/Button";
import { IconTile } from "@/components/IconTile/IconTile";
import { InstructorAuthScreen } from "@/components/InstructorAuth/InstructorAuthScreen";

export const metadata: Metadata = { title: "This link no longer works" };

export default function ExpiredInstructorInvitePage() {
  return (
    <InstructorAuthScreen
      picture="expired"
      before={<IconTile icon={Link} size={64} />}
      title="This link no longer works"
      text="Invite links work once and for 7 days. You can still get in: sign in with your work email and we’ll send you a code."
      action={
        <ButtonLink href="/instructor/sign-in" wide>
          Sign in
        </ButtonLink>
      }
    />
  );
}
