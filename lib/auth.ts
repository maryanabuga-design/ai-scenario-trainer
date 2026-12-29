import accounts from "@/content/accounts.json";
import { cleanPending, startCode, tryCode, type PendingCode } from "@/lib/code-sign-in";
import { demoNow } from "@/lib/demo-date";
import { demoProgress } from "@/lib/demo-progress";
import { markLaunched } from "@/lib/launch";
import { nameStore, type PersonName } from "@/lib/names";
import { emptyProgress, type StudentProgress } from "@/lib/progress";
import { hasProgress, writeProgress } from "@/lib/progress-store";
import { isRecord, storedValue } from "@/lib/stored-value";

export const DEMO_EMAIL = accounts.student.email;

const students = [accounts.student, accounts.invitedStudent];

export type Student = (typeof students)[number];

export type Auth = { studentId: string | null; pending: PendingCode | null };

const signedOut: Auth = { studentId: null, pending: null };

export function cleanAuth(saved: unknown): Auth {
  if (!isRecord(saved)) return signedOut;
  return {
    studentId: students.find(({ id }) => id === saved.studentId)?.id ?? null,
    pending: cleanPending(saved.pending, DEMO_EMAIL),
  };
}

const store = storedValue<Auth>("auth", cleanAuth);

export const useAuth = () => store.useValue();

export function findStudent(id: string) {
  return students.find((student) => student.id === id);
}

export function sendCode(typed: string) {
  const { result, pending } = startCode(typed, DEMO_EMAIL);
  if (pending) store.write({ ...signedOut, pending });
  return result;
}

export function checkCode(code: string) {
  const { result, pending } = tryCode(store.read().pending, code);
  if (result === "signedIn") signIn(accounts.student.id);
  if (result === "wrong") store.write({ ...signedOut, pending });
  return result;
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
export function acceptInvite(name: PersonName) {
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

const names = (id: string) => nameStore(id, findStudent(id) ?? accounts.student);

/** The name on the certificates. */
export const useStudentName = (id: string) => names(id).useValue();
export const writeName = (id: string, name: PersonName) => names(id).write(name);
