import accounts from "@/content/accounts.json";
import { instructorName, useInstructorName } from "@/lib/instructor-auth";
import { cleanPhoto } from "@/lib/profile";
import { isRecord, storedValue } from "@/lib/stored-value";

/** What the instructor can get by email. */
export const emailTopics = ["help", "groups", "weekly"] as const;
export type EmailTopic = (typeof emailTopics)[number];

export type InstructorProfile = { phone: string; photo: string | null; emails: Record<EmailTopic, boolean> };

const firstEmails: InstructorProfile["emails"] = { help: true, groups: true, weekly: false };

/** `phone`: the prepared one, until the instructor changes it. */
export function cleanInstructorProfile(saved: unknown, phone = ""): InstructorProfile {
  const profile = isRecord(saved) ? saved : {};
  const emails = isRecord(profile.emails) ? profile.emails : {};
  const setting = (topic: EmailTopic) => {
    const value = emails[topic];
    return [topic, typeof value === "boolean" ? value : firstEmails[topic]];
  };
  return {
    phone: typeof profile.phone === "string" ? profile.phone : phone,
    photo: cleanPhoto(profile.photo),
    emails: Object.fromEntries(emailTopics.map(setting)) as InstructorProfile["emails"],
  };
}

const { instructor } = accounts;
const stores = new Map<string, ReturnType<typeof storedValue<InstructorProfile>>>();
const firstPhone = (instructorId: string) => (instructorId === instructor.id ? instructor.phone : "");

function storeOf(instructorId: string) {
  let store = stores.get(instructorId);
  if (!store) {
    store = storedValue<InstructorProfile>(`profile.${instructorId}`, (saved) => cleanInstructorProfile(saved, firstPhone(instructorId)));
    stores.set(instructorId, store);
  }
  return store;
}

export function useInstructorProfile(instructorId: string): InstructorProfile {
  const saved = storeOf(instructorId).useValue();
  return saved === "loading" ? cleanInstructorProfile(null, firstPhone(instructorId)) : saved;
}

export function updateInstructorProfile(instructorId: string, change: Partial<InstructorProfile>) {
  const store = storeOf(instructorId);
  store.write({ ...store.read(), ...change });
}

/** The instructor as the students see them: with the name and the photo from "Profile and settings". */
export function useMyInstructor() {
  const saved = useInstructorName(instructor.id);
  const { photo } = useInstructorProfile(instructor.id);
  const { firstName, lastName } = saved === "loading" ? instructorName : saved;
  return { firstName, name: `${firstName} ${lastName}`, photo };
}
