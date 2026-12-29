"use client";

import { useState } from "react";
import { Button } from "@/components/Button/Button";
import { DesktopDialog } from "@/components/Dialog/DesktopDialog";
import { TextField } from "@/components/TextField/TextField";
import { problemText, readEmails, splitEmails } from "@/lib/group";

/** Give it the email as `key`, so it starts with that email. */
export function ChangeEmailDialog({
  email,
  others,
  onClose,
  onSave,
}: {
  email: string;
  /** The other emails of the group. */
  others: string[];
  onClose: () => void;
  onSave: (newEmail: string) => void;
}) {
  const [text, setText] = useState(email);
  const [error, setError] = useState<string | null>(null);

  function save() {
    const typed = splitEmails(text);
    const { emails, problems } = readEmails(text, others);
    if (typed.length !== 1) setError(typed.length ? "Enter one email." : "Enter an email.");
    else if (problems[0]) setError(problemText(problems[0]));
    else if (emails[0] === email) onClose();
    else onSave(emails[0]);
  }

  return (
    <DesktopDialog
      open
      onClose={onClose}
      title="Change email"
      text="We’ll send a new invite to the new email. The old link stops working."
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="change-email">
            Save and send
          </Button>
        </>
      }
    >
      <form
        id="change-email"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <TextField
          label="Work email"
          type="email"
          autoComplete="off"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setError(null);
          }}
          error={error}
        />
      </form>
    </DesktopDialog>
  );
}
