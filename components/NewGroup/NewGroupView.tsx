"use client";

import { Check } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/Button/Button";
import { DesktopDialog } from "@/components/Dialog/DesktopDialog";
import { useInstructor } from "@/components/InstructorGate/InstructorGate";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { Toast, type ToastMessage } from "@/components/Toast/Toast";
import groups from "@/content/groups.json";
import { changeInvite, closeWelcome, inviteStudents, removeInvite, sendInvitesAgain, useGroup } from "@/lib/group";
import { AddStudentsDialog } from "./AddStudentsDialog";
import { ChangeEmailDialog } from "./ChangeEmailDialog";
import { GroupCard } from "./GroupCard";
import { StartCard } from "./StartCard";
import { WelcomeDialog } from "./WelcomeDialog";

const groupName = groups.current.name;

type Step = { name: "add" } | { name: "sent"; count: number } | { name: "change" | "remove"; email: string };

/** Overview of a group nobody has joined yet: add the first students and look after their invites. */
export function NewGroupView() {
  const { id, name } = useInstructor();
  const { welcomed, invites } = useGroup(id);
  const [step, setStep] = useState<Step | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const hideToast = useCallback(() => setToast(null), []);
  const close = () => setStep(null);
  const add = () => setStep({ name: "add" });
  const emails = invites.map(({ email }) => email);

  // the page stays in memory after leaving it: come back to it without an open dialog
  useEffect(() => close, []);

  return (
    <>
      <PageHeader title="Overview" description="Your group’s progress will appear here once students join." />
      <StartCard invited={invites.length} onAdd={add} />
      <GroupCard
        invites={invites}
        onAdd={add}
        onChange={(email) => setStep({ name: "change", email })}
        onSendAgain={(email) => {
          sendInvitesAgain(id, [email]);
          setToast({ title: "Invite sent again", detail: `${email} gets a new link that works for 7 days.` });
        }}
        onRemove={(email) => setStep({ name: "remove", email })}
      />

      <WelcomeDialog open={!welcomed} onClose={() => closeWelcome(id)} firstName={name.firstName} group={groupName} />
      <AddStudentsDialog
        open={step?.name === "add"}
        onClose={close}
        title="Add students"
        text={`Each student gets an email with a personal link to join ${groupName}.`}
        instructor={`${name.firstName} ${name.lastName}`}
        group={emails}
        onSend={(added) => {
          inviteStudents(id, added);
          setStep({ name: "sent", count: added.length });
        }}
      />
      {step?.name === "sent" && (
        <DesktopDialog
          open
          onClose={close}
          icon={Check}
          title={`Invites sent to ${step.count} ${step.count === 1 ? "student" : "students"}`}
          text="They’re in your group now as “Invited”. When someone opens the link and joins, you’ll see it here. If they don’t, you can send the invite again from this list."
          actions={<Button onClick={close}>Done</Button>}
        />
      )}
      {step?.name === "change" && (
        <ChangeEmailDialog
          key={step.email}
          email={step.email}
          others={emails.filter((email) => email !== step.email)}
          onClose={close}
          onSave={(newEmail) => {
            changeInvite(id, step.email, newEmail);
            setToast({ title: "Email changed", detail: `We sent a new invite to ${newEmail}.` });
            close();
          }}
        />
      )}
      {step?.name === "remove" && (
        <DesktopDialog
          open
          onClose={close}
          title="Remove from group?"
          text={
            <>
              <strong className="font-semibold text-text">{step.email}</strong> can no longer join {groupName} with the link we sent. You
              can invite them again later.
            </>
          }
          actions={
            <>
              <Button variant="secondary" onClick={close}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  removeInvite(id, step.email);
                  setToast({ title: "Removed from group", detail: step.email });
                  close();
                }}
              >
                Remove
              </Button>
            </>
          }
        />
      )}
      <Toast side="instructor" message={toast} onClose={hideToast} />
    </>
  );
}
