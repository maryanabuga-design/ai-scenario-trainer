import accounts from "@/content/accounts.json";
import { cleanPending, startCode, tryCode, type PendingCode } from "@/lib/code-sign-in";
import { startGroup } from "@/lib/group";
import { nameStore, type PersonName } from "@/lib/names";
import { isRecord, storedValue } from "@/lib/stored-value";

const { instructor, invitedInstructor } = accounts;
const ids = [instructor.id, invitedInstructor.id];

export const INSTRUCTOR_EMAIL = instructor.email;

export type InstructorAuth = { instructorId: string | null; pending: PendingCode | null };

const signedOut: InstructorAuth = { instructorId: null, pending: null };

export function cleanInstructorAuth(saved: unknown): InstructorAuth {
  if (!isRecord(saved)) return signedOut;
  return {
    instructorId: ids.find((id) => id === saved.instructorId) ?? null,
    pending: cleanPending(saved.pending, INSTRUCTOR_EMAIL),
  };
}

const store = storedValue<InstructorAuth>("instructor-auth", cleanInstructorAuth);

export const useInstructorAuth = () => store.useValue();

export function sendInstructorCode(typed: string) {
  const { result, pending } = startCode(typed, INSTRUCTOR_EMAIL);
  if (pending) store.write({ ...signedOut, pending });
  return result;
}

/** Signing in opens the instructor whose group is already learning. */
export function checkInstructorCode(code: string) {
  const { result, pending } = tryCode(store.read().pending, code);
  if (result === "signedIn") store.write({ instructorId: instructor.id, pending: null });
  if (result === "wrong") store.write({ ...signedOut, pending });
  return result;
}

/** The invite always starts with a group without students. */
export function acceptInstructorInvite(name: PersonName) {
  const { id } = invitedInstructor;
  names(id).write(name);
  startGroup(id);
  store.write({ instructorId: id, pending: null });
}

export function logOutInstructor() {
  store.clear();
}

/** True for the instructor who came from the invite: the group starts empty. */
export const isNewInstructor = (id: string) => id === invitedInstructor.id;

const [firstName, lastName] = instructor.name.split(" ");
export const instructorName: PersonName = { firstName, lastName };

const names = (id: string) => nameStore(id, instructorName);

export const useInstructorName = (id: string) => names(id).useValue();
export const writeInstructorName = (id: string, name: PersonName) => names(id).write(name);
