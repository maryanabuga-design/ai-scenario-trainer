import type { Metadata } from "next";
import { Link } from "lucide-react";
import { AuthScreen } from "@/components/AuthScreen/AuthScreen";
import { ButtonLink } from "@/components/Button/Button";
import { IconTile } from "@/components/IconTile/IconTile";

export const metadata: Metadata = { title: "This link no longer works" };

export default function ExpiredInvitePage() {
  return (
    <AuthScreen
      before={
        <div className="mt-12">
          <IconTile icon={Link} size={64} />
        </div>
      }
      title="This link no longer works"
      text="Invite links work once and for 7 days. You can still get in: sign in with your email and we’ll send you a code."
      action={
        <ButtonLink href="/sign-in" wide>
          Sign in
        </ButtonLink>
      }
    />
  );
}
