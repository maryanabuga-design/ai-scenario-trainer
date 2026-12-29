"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AuthScreen, DemoNote } from "@/components/AuthScreen/AuthScreen";
import { Button } from "@/components/Button/Button";
import { TextField } from "@/components/TextField/TextField";
import { DEMO_EMAIL, sendCode, useAuth } from "@/lib/auth";

const errors = {
  invalid: "Enter a full email address, for example name@example.com.",
  notFound: "We couldn’t find this email. Check it for typos. If it’s right, ask your instructor or admin to add you.",
};

export function SignInView() {
  const router = useRouter();
  const auth = useAuth();
  const signedIn = auth !== "loading" && auth.studentId !== null;
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (signedIn) router.replace("/");
  }, [signedIn, router]);

  function submit() {
    const result = sendCode(email);
    if (result === "sent") {
      router.push("/sign-in/code");
      return;
    }
    setError(errors[result]);
    input.current?.focus();
  }

  return (
    <AuthScreen
      title="Sign in"
      text="Enter your work email. We’ll send you a code to sign in."
      onSubmit={submit}
      action={
        <Button type="submit" wide>
          Send code
        </Button>
      }
    >
      <TextField
        ref={input}
        label="Email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setError(null);
        }}
        error={error}
      />
      <DemoNote>Demo: use {DEMO_EMAIL}. No email is sent.</DemoNote>
    </AuthScreen>
  );
}
