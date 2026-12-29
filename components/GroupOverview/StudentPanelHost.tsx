"use client";

import { useCallback, useEffect, useState } from "react";
import { GiveAttemptDialog } from "@/components/GiveAttempt/GiveAttemptDialog";
import { useInstructor } from "@/components/InstructorGate/InstructorGate";
import { SidePanel } from "@/components/SidePanel/SidePanel";
import { Toast, type ToastMessage } from "@/components/Toast/Toast";
import type { Course } from "@/lib/content";
import { sendInvitesAgain } from "@/lib/group";
import { canGiveExtra, usedAttempts, type StudentStatus } from "@/lib/student-status";
import { StudentPanel } from "./StudentPanel";

/** The open student, "Give one more attempt" and the message at the bottom of a page. */
export function usePanel() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [givingId, setGivingId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const hideToast = useCallback(() => setToast(null), []);

  // Next.js keeps the page after leaving it: come back to it with nothing open
  useEffect(
    () => () => {
      setOpenId(null);
      setGivingId(null);
      setToast(null);
    },
    [],
  );
  return { openId, setOpenId, givingId, setGivingId, toast, setToast, hideToast };
}

export function StudentPanelHost({
  panel: { openId, setOpenId, givingId, setGivingId, toast, setToast, hideToast },
  list,
  statuses,
  label,
  course,
  now,
}: {
  panel: ReturnType<typeof usePanel>;
  /** Previous and next go through it. */
  list: StudentStatus[];
  statuses: StudentStatus[];
  /** What the list is called: "Needs attention". */
  label: string;
  course?: Course;
  now: number;
}) {
  const { id } = useInstructor();
  const find = (studentId: string | null) => statuses.find(({ student }) => student.id === studentId);
  const index = list.findIndex(({ student }) => student.id === openId);
  // opened from an update, or the student left the list after a change
  const opened = find(openId);
  const giving = find(givingId)?.student;
  const used = giving && usedAttempts(giving.progress, now, course);
  const showPanel = opened !== undefined && !giving;
  const message = <Toast side="instructor" message={toast} onClose={hideToast} />;

  return (
    <>
      <SidePanel open={showPanel} onClose={() => setOpenId(null)} labelledBy="student-panel">
        {opened && (
          <StudentPanel
            key={opened.student.id}
            titleId="student-panel"
            status={opened}
            course={course}
            now={now}
            position={index < 0 ? "Student" : `${label} · ${index + 1} of ${list.length}`}
            onMove={index < 0 || list.length < 2 ? undefined : (step) => setOpenId(list[(index + step + list.length) % list.length].student.id)}
            onClose={() => setOpenId(null)}
            onReview={() => setGivingId(opened.student.id)}
            onResend={() => {
              sendInvitesAgain(id, [opened.student.email]);
              setToast({ title: "Invite sent to 1 student", detail: "It has a new link that works for 7 days." });
            }}
            onReminded={() => setToast({ title: `Reminder sent to ${opened.student.name}`, detail: "It arrives in the app and by email." })}
          />
        )}
        {/* the page behind a dialog cannot be used, so its message is inside */}
        {message}
      </SidePanel>
      {giving && used && canGiveExtra(used.record) && (
        <GiveAttemptDialog
          student={giving}
          testId={used.id}
          now={now}
          onClose={() => setGivingId(null)}
          onGiven={(given) => {
            setGivingId(null);
            setOpenId(giving.id);
            setToast(given);
          }}
        />
      )}
      {!showPanel && message}
    </>
  );
}
