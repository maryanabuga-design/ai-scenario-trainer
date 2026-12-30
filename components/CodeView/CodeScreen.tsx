"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { DemoNote, type AuthScreenProps } from "@/components/AuthScreen/AuthScreen";
import { Button } from "@/components/Button/Button";
import { CodeField } from "@/components/CodeField/CodeField";
import {
  CODE_LENGTH,
  CODE_MINUTES,
  DEMO_CODE,
  RESEND_SECONDS,
  type CodeResult,
  type EmailResult,
  type PendingCode,
} from "@/lib/code-sign-in";

type CodeScreenProps = {
  Frame: ComponentType<AuthScreenProps>;
  /** "loading" until the browser has been read. */
  signedIn: boolean | "loading";
  pending: PendingCode | null;
  homeHref: string;
  signInHref: string;
  /** Shows a second link back to the email. */
  changeEmail?: boolean;
  sendCode: (email: string) => EmailResult;
  checkCode: (code: string) => CodeResult;
};

/** Asks for the code. The student and the instructor side have their own frame around it. */
export function CodeScreen({ signedIn, pending, homeHref, ...form }: CodeScreenProps) {
  const router = useRouter();
  const target = signedIn === "loading" || pending ? null : signedIn ? homeHref : form.signInHref;

  useEffect(() => {
    if (target) router.replace(target);
  }, [target, router]);

  return pending && <CodeForm pending={pending} {...form} />;
}

function triesText(left: number) {
  if (left === 0) return "That code doesn’t match. No tries left: send a new code.";
  return `That code doesn’t match. ${left} ${left === 1 ? "try" : "tries"} left.`;
}

function CodeForm({
  Frame,
  pending: { email, sentAt, triesLeft },
  signInHref,
  changeEmail = false,
  sendCode,
  checkCode,
}: Omit<CodeScreenProps, "signedIn" | "homeHref" | "pending"> & { pending: PendingCode }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<"short" | "wrong" | "expired" | null>(null);
  const [resent, setResent] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const wait = Math.max(0, Math.ceil(RESEND_SECONDS - (now - sentAt) / 1000));
  const locked = triesLeft === 0;
  const message = locked
    ? triesText(0)
    : error &&
      {
        short: `Enter all ${CODE_LENGTH} digits.`,
        wrong: triesText(triesLeft),
        expired: "This code no longer works. Send a new one.",
      }[error];
  const needsNewCode = locked || error === "wrong" || error === "expired";

  function submit() {
    if (needsNewCode) return;
    // on success the page sees the signed-in person and opens their home
    const result = code.length < CODE_LENGTH ? "short" : checkCode(code);
    if (result === "signedIn") return;
    setError(result);
    input.current?.focus();
  }

  function sendAgain() {
    sendCode(email);
    setCode("");
    setError(null);
    setResent(true);
    setNow(Date.now());
    input.current?.focus();
  }

  return (
    <Frame
      back={{ href: signInHref, label: "Back to Sign in" }}
      title="Enter the code"
      text={
        <>
          We sent it to <strong className="font-semibold text-text">{email}</strong>. It works for {CODE_MINUTES} minutes.
        </>
      }
      onSubmit={submit}
      action={
        needsNewCode ? (
          <Button key="again" wide variant="secondary" onClick={sendAgain}>
            Send a new code
          </Button>
        ) : (
          <Button key="continue" type="submit" wide>
            Continue
          </Button>
        )
      }
    >
      <CodeField
        ref={input}
        length={CODE_LENGTH}
        value={code}
        onChange={(value) => {
          setCode(value);
          setError(null);
        }}
        error={message}
      />
      <div className="flex flex-col items-start">
        <p role="status" className="sr-only">
          {resent && "We sent a new code."}
        </p>
        {!needsNewCode &&
          (wait > 0 ? (
            <p className="text-body-sm text-text-muted">
              Didn’t get it? Check spam, or resend in {Math.floor(wait / 60)}:{String(wait % 60).padStart(2, "0")}.
            </p>
          ) : (
            <p className="text-body-sm text-text-muted">
              Didn’t get it? Check spam, or{" "}
              <button type="button" onClick={sendAgain} className="min-h-11 font-medium text-text underline">
                send a new code
              </button>
              .
            </p>
          ))}
        {changeEmail && (
          <Link href={signInHref} className="flex min-h-11 items-center text-body-sm font-medium hover:underline">
            Use a different email
          </Link>
        )}
      </div>
      <DemoNote>Demo: the code is {DEMO_CODE}. No email is sent.</DemoNote>
    </Frame>
  );
}
