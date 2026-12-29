import { useInstructor } from "@/components/InstructorGate/InstructorGate";
import type { ToastMessage } from "@/components/Toast/Toast";
import { saveGroupMessage } from "@/lib/group-messages";
import type { GroupStudent } from "@/lib/group-students";
import { messageStudents } from "@/lib/reminders";

/** Sends one message to several students and says what happened. Who has not joined gets it by email only. */
export function useSendMessage() {
  const { id } = useInstructor();
  return (to: GroupStudent[], subject: string, text: string, wholeGroup: boolean): ToastMessage => {
    const inApp = to.filter(({ joinedAt }) => joinedAt !== undefined).map((student) => student.id);
    messageStudents(inApp, subject, text);
    saveGroupMessage(id, { title: subject, text, to: to.length, ...(!wholeGroup && { names: to.map(({ name }) => name) }) });
    return {
      title: `Message sent to ${to.length} ${to.length === 1 ? "student" : "students"}`,
      detail: inApp.length ? "It arrives in the app and by email." : "It arrives by email.",
    };
  };
}
