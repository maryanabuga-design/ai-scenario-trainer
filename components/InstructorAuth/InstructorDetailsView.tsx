"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/Button/Button";
import { TextField } from "@/components/TextField/TextField";
import { acceptInstructorInvite, instructorName } from "@/lib/instructor-auth";
import { InstructorAuthScreen } from "./InstructorAuthScreen";

export function InstructorDetailsView() {
  const router = useRouter();
  const [firstName, setFirstName] = useState(instructorName.firstName);
  const [lastName, setLastName] = useState(instructorName.lastName);
  const [checked, setChecked] = useState(false);
  const first = useRef<HTMLInputElement>(null);
  const last = useRef<HTMLInputElement>(null);

  function submit() {
    setChecked(true);
    const names = { firstName: firstName.trim(), lastName: lastName.trim() };
    if (!names.firstName) return first.current?.focus();
    if (!names.lastName) return last.current?.focus();
    acceptInstructorInvite(names);
    router.replace("/instructor");
  }

  return (
    <InstructorAuthScreen
      picture="details"
      back={{ href: "/instructor/invite", label: "Back to the invite" }}
      title="Check your details"
      text="Your students will see your name."
      onSubmit={submit}
      action={
        <Button type="submit" wide>
          Continue
        </Button>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <TextField
          ref={first}
          label="First name"
          autoComplete="given-name"
          value={firstName}
          onChange={(event) => setFirstName(event.target.value)}
          error={checked && !firstName.trim() ? "Enter your first name." : null}
        />
        <TextField
          ref={last}
          label="Last name"
          autoComplete="family-name"
          value={lastName}
          onChange={(event) => setLastName(event.target.value)}
          error={checked && !lastName.trim() ? "Enter your last name." : null}
        />
      </div>
    </InstructorAuthScreen>
  );
}
