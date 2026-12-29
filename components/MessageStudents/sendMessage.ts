import type { ToastMessage } from "@/components/Toast/Toast";
import type { GroupStudent } from "@/lib/group-students";
import { messageStudents } from "@/lib/reminders";

/** Sends one message to several students and says what happened. Who has not joined gets it by email only. */
export function sendMessage(to: GroupStudent[], subject: string, text: string): ToastMessage {
  const inApp = to.filter(({ joinedAt }) => joinedAt !== undefined).map(({ id }) => id);
  messageStudents(inApp, subject, text);
  return {
    title: `Message sent to ${to.length} ${to.length === 1 ? "student" : "students"}`,
    detail: inApp.length ? "It arrives in the app and by email." : "It arrives by email.",
  };
}
