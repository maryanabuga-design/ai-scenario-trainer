"use client";

import { useEffect, useMemo, useState } from "react";
import { useInstructor } from "@/components/InstructorGate/InstructorGate";
import accounts from "@/content/accounts.json";
import { useStudentName } from "@/lib/auth";
import { demoNow } from "@/lib/demo-date";
import { demoProgress } from "@/lib/demo-progress";
import { useExtraAttempts } from "@/lib/extra-attempts";
import { useGroup } from "@/lib/group";
import { demoStudent, groupStudents, preparedStudents, withExtras, type GroupStudent } from "@/lib/group-students";
import { isNewInstructor } from "@/lib/instructor-auth";
import { hasProgress, useProgress } from "@/lib/progress-store";
import { useTrainingChanges } from "@/lib/training-changes";

const demoId = accounts.student.id;
const nobody: GroupStudent[] = [];

/** The students of the group. The demo student has the progress of the student app in this browser. */
export function useGroupStudents() {
  const { id } = useInstructor();
  const [now, setNow] = useState(demoNow);
  const { invites } = useGroup(id);
  const extras = useExtraAttempts();
  const name = useStudentName(demoId);
  const saved = useProgress(demoId);
  const progress = saved === "loading" || !hasProgress(demoId) ? demoProgress : saved;
  const isNew = isNewInstructor(id);
  const changes = useTrainingChanges();

  // the page stays in memory after leaving it: come back to it with the right time
  useEffect(() => {
    const timer = setTimeout(() => setNow(demoNow()));
    return () => clearTimeout(timer);
  }, []);

  const prepared = useMemo(() => (isNew ? nobody : withExtras(preparedStudents(now), extras)), [isNew, now, extras]);
  const group = useMemo(
    () => groupStudents(isNew ? nobody : [...prepared, demoStudent(name === "loading" ? accounts.student : name, progress)], invites),
    // after a change in the training every number is counted again
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isNew, prepared, name, progress, invites, changes],
  );
  return { group, now };
}
