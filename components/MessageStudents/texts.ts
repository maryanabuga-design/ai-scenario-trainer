import { topics } from "@/lib/content";
import { deadlineDay } from "@/lib/dates";
import groups from "@/content/groups.json";

export type Audience = "all" | "notJoined" | "attention" | "chosen";

/** What the message says until the instructor changes it. */
export const firstTexts = (): Record<Audience, { subject: string; message: string }> => ({
  all: {
    subject: `Deadline ${deadlineDay()}: finish your topic tests`,
    message: `Hi all! The deadline for the training is ${deadlineDay()}. Pass all ${topics.length} topic tests first: the final exam opens for you as soon as you do. If something is unclear, reply to this email.`,
  },
  notJoined: {
    subject: "Your training is waiting for you",
    message: `Hi! Your invite to ${groups.current.name} is in your email. Open the link on your phone to join and start your first lesson. The deadline is ${deadlineDay()}. If the link doesn’t work, reply to this email.`,
  },
  attention: helpText(),
  chosen: helpText(),
});

function helpText() {
  return {
    subject: "Let’s plan your next steps",
    message: `Hi! The deadline is ${deadlineDay()} and I’d like to help you get there. Let’s find 15 minutes this week to plan your next steps. Reply to this email with a time that suits you.`,
  };
}
