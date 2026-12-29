import { firstProgress } from "@/lib/auth";
import { clearNotificationsSeenAt } from "@/lib/notifications";
import { writeProgress } from "@/lib/progress-store";
import { clearReminders } from "@/lib/reminders";

/** Puts the progress in this browser back to the start of the demo. The name and the messages stay. */
export function resetDemoProgress(studentId: string) {
  writeProgress(studentId, firstProgress(studentId));
  clearNotificationsSeenAt(studentId);
  clearReminders(studentId);
}
