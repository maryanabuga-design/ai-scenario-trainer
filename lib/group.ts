import otherGroups from "@/content/other-group-emails.json";
import { isEmail } from "@/lib/code-sign-in";
import { demoNow } from "@/lib/demo-date";
import { isRecord, storedValue } from "@/lib/stored-value";

/** A student who got an invite and has not joined yet. */
export type Invite = { email: string; sentAt: number };

/** The group of a new instructor. `welcomed`: the welcome message was closed. */
export type Group = { welcomed: boolean; invites: Invite[] };

const emptyGroup: Group = { welcomed: false, invites: [] };

export function cleanGroup(saved: unknown): Group {
  if (!isRecord(saved)) return emptyGroup;
  const isInvite = (value: unknown): value is Invite =>
    isRecord(value) && typeof value.email === "string" && typeof value.sentAt === "number";
  return { welcomed: saved.welcomed === true, invites: Array.isArray(saved.invites) ? saved.invites.filter(isInvite) : [] };
}

const stores = new Map<string, ReturnType<typeof storedValue<Group>>>();

function storeOf(instructorId: string) {
  let store = stores.get(instructorId);
  if (!store) {
    store = storedValue<Group>(`group.${instructorId}`, cleanGroup);
    stores.set(instructorId, store);
  }
  return store;
}

/** Only for screens inside InstructorGate, where the browser has been read. */
export function useGroup(instructorId: string): Group {
  const saved = storeOf(instructorId).useValue();
  return saved === "loading" ? emptyGroup : saved;
}

export const startGroup = (instructorId: string) => storeOf(instructorId).write(emptyGroup);

function update(instructorId: string, change: (group: Group) => Partial<Group>) {
  const store = storeOf(instructorId);
  const group = store.read();
  store.write({ ...group, ...change(group) });
}

export const closeWelcome = (instructorId: string) => update(instructorId, () => ({ welcomed: true }));

export const inviteStudents = (instructorId: string, emails: string[]) =>
  update(instructorId, ({ invites }) => ({ invites: [...invites, ...emails.map((email) => ({ email, sentAt: demoNow() }))] }));

/** Also for students who were invited before the demo starts: their new invite is kept here. */
export const sendInvitesAgain = (instructorId: string, emails: string[]) =>
  update(instructorId, ({ invites }) => {
    const sentAt = demoNow();
    const known = invites.map((invite) => (emails.includes(invite.email) ? { ...invite, sentAt } : invite));
    const others = emails.filter((email) => !invites.some((invite) => invite.email === email));
    return { invites: [...known, ...others.map((email) => ({ email, sentAt }))] };
  });

/** The new address gets its own invite, in the same place of the list. */
export const changeInvite = (instructorId: string, email: string, newEmail: string) =>
  update(instructorId, ({ invites }) => ({
    invites: invites.map((invite) => (invite.email === email ? { email: newEmail, sentAt: demoNow() } : invite)),
  }));

export const removeInvite = (instructorId: string, email: string) =>
  update(instructorId, ({ invites }) => ({ invites: invites.filter((invite) => invite.email !== email) }));

export type EmailProblem = { email: string; reason: "invalid" | "inGroup" | "otherGroup" };

const problemTexts: Record<EmailProblem["reason"], string> = {
  invalid: "doesn’t look like an email.",
  inGroup: "is already in your group.",
  otherGroup: "is in another group: only your admin can move them.",
};

export const problemText = ({ email, reason }: EmailProblem) => `${email} ${problemTexts[reason]}`;

function problemOf(email: string, group: string[]): EmailProblem["reason"] | null {
  if (!isEmail(email)) return "invalid";
  if (group.includes(email)) return "inGroup";
  return otherGroups.includes(email) ? "otherGroup" : null;
}

/** Commas, semicolons, spaces and new lines all work. Repeated emails count once. */
export function splitEmails(text: string) {
  const parts = text.split(/[\s,;]+/).map((part) => part.replace(/^[<("']+|[>)"'.]+$/g, "").toLowerCase());
  return [...new Set(parts.filter(Boolean))];
}

/** Sorts typed or pasted text into emails that can be invited and the ones to fix. `group`: who is already in it. */
export function readEmails(text: string, group: string[]) {
  const emails: string[] = [];
  const problems: EmailProblem[] = [];
  for (const email of splitEmails(text)) {
    const reason = problemOf(email, group);
    if (reason) problems.push({ email, reason });
    else emails.push(email);
  }
  return { emails, problems };
}

/** "ivan.petrenko@example.com" becomes "ivan petrenko", for the initials. */
export const nameFromEmail = (email: string) => email.split("@")[0].replace(/[._+-]+/g, " ").trim() || email;
