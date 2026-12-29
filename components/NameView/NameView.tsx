"use client";

import { Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AuthScreen } from "@/components/AuthScreen/AuthScreen";
import { Button } from "@/components/Button/Button";
import { Note } from "@/components/InfoRow/InfoRow";
import { LoadingScreen } from "@/components/LoadingScreen/LoadingScreen";
import { TextField } from "@/components/TextField/TextField";
import accounts from "@/content/accounts.json";
import groups from "@/content/groups.json";
import { acceptInvite } from "@/lib/auth";

const LOADING_MS = 1800;

export function NameView() {
  const router = useRouter();
  const [firstName, setFirstName] = useState(accounts.invitedStudent.firstName);
  const [lastName, setLastName] = useState(accounts.invitedStudent.lastName);
  const [checked, setChecked] = useState(false);
  const [ready, setReady] = useState(false);
  const first = useRef<HTMLInputElement>(null);
  const last = useRef<HTMLInputElement>(null);
  const { name, instructor, training } = groups.current;

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => router.replace("/"), LOADING_MS);
    return () => clearTimeout(timer);
  }, [ready, router]);

  function submit() {
    setChecked(true);
    const names = { firstName: firstName.trim(), lastName: lastName.trim() };
    if (!names.firstName) return first.current?.focus();
    if (!names.lastName) return last.current?.focus();
    acceptInvite(names);
    setReady(true);
  }

  if (ready) return <LoadingScreen />;
  return (
    <AuthScreen
      back={{ href: "/invite", label: "Back to the invite" }}
      before={
        <div className="mt-5">
          <Note icon={Users} title={`You’re joining ${name}`} text={`${training} with ${instructor}`} />
        </div>
      }
      title="Check your name"
      text="It will appear on your certificate, so use your full legal name."
      onSubmit={submit}
      action={
        <Button type="submit" wide>
          Continue
        </Button>
      }
    >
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
    </AuthScreen>
  );
}
