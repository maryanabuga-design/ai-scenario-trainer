import { isRecord } from "@/lib/stored-value";

/** Sign-in is simulated on both sides: no email is sent, and the code is shown on the screen. */
export const DEMO_CODE = "482913";
export const CODE_LENGTH = 6;
export const CODE_TRIES = 3;
export const CODE_MINUTES = 10;
export const RESEND_SECONDS = 60;

/** `sentAt` is real time, not the demo date. */
export type PendingCode = { email: string; sentAt: number; triesLeft: number };

export type EmailResult = "sent" | "invalid" | "notFound";
export type CodeResult = "signedIn" | "wrong" | "expired";

export const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

/** Damaged data, or a code for another email, is no code. */
export function cleanPending(saved: unknown, email: string): PendingCode | null {
  const valid =
    isRecord(saved) && saved.email === email && typeof saved.sentAt === "number" && typeof saved.triesLeft === "number";
  return valid ? (saved as PendingCode) : null;
}

/** A new code for the one account of the demo. */
export function startCode(typed: string, known: string): { result: EmailResult; pending: PendingCode | null } {
  const email = typed.trim().toLowerCase();
  if (!isEmail(email)) return { result: "invalid", pending: null };
  if (email !== known) return { result: "notFound", pending: null };
  return { result: "sent", pending: { email, sentAt: Date.now(), triesLeft: CODE_TRIES } };
}

/** A wrong code uses one try. After the last one, or after 10 minutes, only a new code works. */
export function tryCode(pending: PendingCode | null, code: string): { result: CodeResult; pending: PendingCode | null } {
  if (!pending || Date.now() - pending.sentAt > CODE_MINUTES * 60_000) return { result: "expired", pending };
  if (pending.triesLeft > 0 && code === DEMO_CODE) return { result: "signedIn", pending: null };
  return { result: "wrong", pending: { ...pending, triesLeft: Math.max(0, pending.triesLeft - 1) } };
}
