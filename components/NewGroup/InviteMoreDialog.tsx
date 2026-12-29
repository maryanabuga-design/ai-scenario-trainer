"use client";

import { useInstructor } from "@/components/InstructorGate/InstructorGate";
import type { ToastMessage } from "@/components/Toast/Toast";
import groups from "@/content/groups.json";
import { inviteStudents } from "@/lib/group";
import type { GroupStudent } from "@/lib/group-students";
import { AddStudentsDialog } from "./AddStudentsDialog";

/** "Invite students" for a group that is already learning. */
export function InviteMoreDialog({
  open,
  onClose,
  group,
  onSent,
}: {
  open: boolean;
  onClose: () => void;
  group: GroupStudent[];
  onSent: (message: ToastMessage) => void;
}) {
  const { id, name } = useInstructor();
  return (
    <AddStudentsDialog
      open={open}
      onClose={onClose}
      title="Invite students"
      text={`They get an email with a link to join ${groups.current.name}. The link works for 7 days.`}
      instructor={`${name.firstName} ${name.lastName}`}
      group={group.map(({ email }) => email)}
      onSend={(emails) => {
        inviteStudents(id, emails);
        onClose();
        onSent({
          title: `Invites sent to ${emails.length} ${emails.length === 1 ? "student" : "students"}`,
          detail: "They are “Not joined” until they accept.",
        });
      }}
    />
  );
}
