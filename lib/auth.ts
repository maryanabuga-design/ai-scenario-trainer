import accounts from "@/content/accounts.json";
import { demoNow } from "@/lib/demo-date";
import { demoProgress } from "@/lib/demo-progress";
import { markLaunched } from "@/lib/launch";
import { emptyProgress, type StudentProgress } from "@/lib/progress";
import { hasProgress, writeProgress } from "@/lib/progress-store";
import { isRecord, storedValue } from "@/lib/stored-value";

/** Sign-in is simulated: no email is sent, and the code is shown on the screen. */
export const DEMO_CODE = "482913";
export const DEMO_EMAIL = accounts.student.email;
export const CODE_LENGTH = 6;
export const CODE_TRIES = 3;
export const CODE_MINUTES = 10;
export const RESEND_SECONDS = 60;

const students = [accounts.student, accounts.invitedStudent];

export type Student = (typeof students)[number];

/** `sentAt` is real time, not the demo date. */
export type PendingCode = { email: string; sentAt: number; triesLeft: number };

export type Auth = { studentId: string | null; pending: PendingCode | null };

const signedOut: Auth = { studentId: null, pending: null };

export function cleanAuth(saved: unknown): Auth {
  if (!isRecord(saved)) return signedOut;
  const { studentId, pending } = saved;
  const valid =
    isRecord(pending) &&
    pending.email === DEMO_EMAIL &&
    typeof pending.sentAt === "number" &&
    typeof pending.triesLeft === "number";
  return {
    studentId: students.find(({ id }) => id === studentId)?.id ?? null,
    pending: valid ? (pending as PendingCode) : null,
  };
}

const store = storedValue<Auth>("auth", cleanAuth);

export const useAuth = () => store.useValue();

export function findStudent(id: string) {
  return students.find((student) => student.id === id);
}

export type EmailResult = "sent" | "invalid" | "notFound";

export function sendCode(typed: string): EmailResult {
  const email = typed.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "invalid";
  if (email !== DEMO_EMAIL) return "notFound";
  store.write({ ...signedOut, pending: { email, sentAt: Date.now(), triesLeft: CODE_TRIES } });
  return "sent";
}

export type CodeResult = "signedIn" | "wrong" | "expired";

/** A wrong code uses one try. After the last one, or after 10 minutes, only a new code works. */
export function checkCode(code: string): CodeResult {
  const { pending } = store.read();
  if (!pending || Date.now() - pending.sentAt > CODE_MINUTES * 60_000) return "expired";
  if (pending.triesLeft > 0 && code === DEMO_CODE) {
    signIn(accounts.student.id);
    return "signedIn";
  }
  store.write({ ...signedOut, pending: { ...pending, triesLeft: Math.max(0, pending.triesLeft - 1) } });
  return "wrong";
}

/** What a student has done when the demo starts. */
export const firstProgress = (studentId: string): StudentProgress =>
  studentId === accounts.student.id ? demoProgress : { ...emptyProgress, joinedAt: demoNow() };

function signIn(studentId: string) {
  if (!hasProgress(studentId)) writeProgress(studentId, firstProgress(studentId));
  markLaunched();
  store.write({ studentId, pending: null });
}

/** The invite link always starts the training from the beginning. */
export function acceptInvite(name: StudentName) {
  const { id } = accounts.invitedStudent;
  writeProgress(id, firstProgress(id));
  writeName(id, name);
  signIn(id);
}

/** The moved student keeps the demo progress: the new team has no training of its own in the demo. */
export function openMovedTraining() {
  signIn(accounts.student.id);
}

export function logOut() {
  store.clear();
}

export type StudentName = { firstName: string; lastName: string };

const nameStores = new Map<string, ReturnType<typeof storedValue<StudentName>>>();

function nameStore(id: string) {
  let names = nameStores.get(id);
  if (!names) {
    const { firstName, lastName } = findStudent(id) ?? accounts.student;
    names = storedValue<StudentName>(`name.${id}`, (saved) =>
      isRecord(saved) && typeof saved.firstName === "string" && typeof saved.lastName === "string"
        ? { firstName: saved.firstName, lastName: saved.lastName }
        : { firstName, lastName },
    );
    nameStores.set(id, names);
  }
  return names;
}

/** The name on the certificates. */
export const useStudentName = (id: string) => nameStore(id).useValue();
export const writeName = (id: string, name: StudentName) => nameStore(id).write(name);
