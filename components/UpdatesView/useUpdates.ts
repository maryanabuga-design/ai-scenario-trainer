import { useMemo } from "react";
import { useGroupStudents } from "@/components/GroupOverview/useGroupStudents";
import { useInstructor } from "@/components/InstructorGate/InstructorGate";
import { useClosedUpdates } from "@/lib/closed-updates";
import { isNewInstructor } from "@/lib/instructor-auth";
import { useTrainingChanges } from "@/lib/training-changes";
import { groupUpdates, type Update } from "@/lib/updates";

const none: Update[] = [];

/** The news of the group and the content, newest first. */
export function useUpdates() {
  const { id } = useInstructor();
  const { group, now } = useGroupStudents();
  const { drafts } = useTrainingChanges();
  const read = useClosedUpdates();
  const updates = useMemo(() => (read === "loading" ? none : groupUpdates({ group, drafts, now, read, withNews: !isNewInstructor(id) })), [group, drafts, now, read, id]);
  return { updates, group, now };
}
