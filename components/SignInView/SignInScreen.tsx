"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { DemoNote, type AuthScreenProps } from "@/components/AuthScreen/AuthScreen";
import { Button } from "@/components/Button/Button";
import { TextField } from "@/components/TextField/TextField";
import type { EmailResult } from "@/lib/code-sign-in";

/** Asks for the email. The student and the instructor side have their own frame around it. */
export function SignInScreen({
  Frame,
  signedIn,
  home,
  label,
  whoAdds,
  demoEmail,
  sendCode,
}: {
  Frame: ComponentType<AuthScreenProps>;
  signedIn: boolean;
  /** Where a signed-in person goes. The code page is below the page of this screen. */
  home: { href: string; codeHref: string };
  label: string;
  /** Who can add a person whose email is not known. */
  whoAdds: string;
  demoEmail: string;
  sendCode: (email: string) => EmailResult;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (signedIn) router.replace(home.href);
  }, [signedIn, home.href, router]);

  function submit() {
    const result = sendCode(email);
    if (result === "sent") {
      router.push(home.codeHref);
      return;
    }
    setError(
      result === "invalid"
        ? "Enter a full email address, for example name@example.com."
        : `We couldn’t find this email. Check it for typos. If it’s right, ask ${whoAdds} to add you.`,
    );
    input.current?.focus();
  }

  return (
    <Frame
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
        label={label}
        type="email"
        autoComplete="email"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setError(null);
        }}
        error={error}
      />
      <DemoNote>Demo: use {demoEmail}. No email is sent.</DemoNote>
    </Frame>
  );
}
