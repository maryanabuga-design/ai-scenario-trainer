import type { LessonEdit } from "@/lib/content";

/** How many words of a lesson a student reads and thinks over in a minute, as in the prepared lessons. */
const WORDS_A_MINUTE = 65;

export function minutesToRead({ intro, sections }: Pick<LessonEdit, "intro" | "sections">) {
  const words = [intro, ...sections.flatMap(({ heading, text }) => [heading, text])].join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_A_MINUTE));
}
