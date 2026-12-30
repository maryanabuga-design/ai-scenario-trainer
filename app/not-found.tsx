import type { Metadata } from "next";
import { SearchX } from "lucide-react";
import { AuthScreen } from "@/components/AuthScreen/AuthScreen";
import { ButtonLink } from "@/components/Button/Button";
import { IconTile } from "@/components/IconTile/IconTile";

export const metadata: Metadata = { title: "Page not found" };

/** For an address that does not exist, on both sides of the app. */
export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-phone flex-col">
      <AuthScreen
        before={
          <div className="mt-12">
            <IconTile icon={SearchX} size={64} />
          </div>
        }
        title="We can’t find this page"
        text="The link may be old or have a typo. Open the app and go on from there."
        action={
          <>
            <ButtonLink href="/" wide>
              Open the student app
            </ButtonLink>
            <ButtonLink href="/instructor" variant="secondary" wide>
              Open the instructor app
            </ButtonLink>
          </>
        }
      />
    </div>
  );
}
