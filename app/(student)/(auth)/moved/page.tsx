import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Note } from "@/components/InfoRow/InfoRow";
import { InviteView } from "@/components/InviteView/InviteView";
import groups from "@/content/groups.json";
import { OpenTrainingButton } from "./OpenTrainingButton";

export const metadata: Metadata = { title: "You’ve moved to a new team" };

export default function MovedPage() {
  return (
    <InviteView title="You’ve moved to a new team" says="added you to" group={groups.movedTo} action={<OpenTrainingButton />}>
      <Note
        icon={Check}
        title="Your certificates stay with you"
        text={`You’ve left ${groups.current.name}. Find past certificates in Profile → Awards.`}
      />
    </InviteView>
  );
}
