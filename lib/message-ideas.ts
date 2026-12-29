import { topics, type Course } from "@/lib/content";
import { deadlineDay, timeLeft } from "@/lib/dates";
import type { GroupStudent } from "@/lib/group-students";
import { currentCourse, nextStep, passedIn } from "@/lib/student-status";

/** First messages to a student, made from the progress. */
export function messageIdeas({ firstName, progress }: GroupStudent, now: number, course?: Course) {
  return {
    "Check in on progress": `Hi ${firstName}, how is ${(course ?? currentCourse(progress)).title} going? You have ${timeLeft(now).toLowerCase()} – tell me if you need help.`,
    "Remind about the deadline": `Hi ${firstName}! The training closes on ${deadlineDay()}. You’ve passed ${passedIn(progress)} of ${topics.length} topic tests so far. Next step: ${nextStep(progress, now, course)}. If something is hard, write to me and we’ll sort it out.`,
    "Offer help": `Hi ${firstName}, is anything in the training unclear? Write to me and we’ll go through it together.`,
  };
}
