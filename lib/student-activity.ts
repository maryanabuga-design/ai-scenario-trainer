import { assessmentIds, FINAL_ID, findAssessment, recordOf } from "@/lib/assessment";
import { topics } from "@/lib/content";
import { formatDay } from "@/lib/dates";
import type { StudentProgress } from "@/lib/progress";
import { isPass, percent } from "@/lib/scoring";

export type StudentEvent = { key: string; kind: "passed" | "failed" | "scenario" | "lesson" | "extra"; text: string; at: number };

/** What one student did in the app, newest first. */
export function studentActivity(progress: StudentProgress): StudentEvent[] {
  const list: StudentEvent[] = [];
  for (const topic of topics) {
    const read = topic.lessons.flatMap((lesson, index) => {
      const at = progress.lessons[lesson.id]?.readAt;
      return at === undefined ? [] : [{ key: `lesson-${lesson.id}`, kind: "lesson" as const, text: `Read ${topic.title} · Lesson ${index + 1}`, at }];
    });
    // a finished topic is one line, not one per lesson
    if (read.length === topic.lessons.length) {
      list.push({ key: `lessons-${topic.id}`, kind: "lesson", text: `Finished the ${topic.title} lessons`, at: Math.max(...read.map(({ at }) => at)) });
    } else list.push(...read);
    for (const { id } of topic.scenarios) {
      const { firstScore, doneAt } = progress.scenarios[id] ?? {};
      if (firstScore && doneAt !== undefined) {
        list.push({ key: `scenario-${id}`, kind: "scenario", text: `Tried the ${topic.title} scenario · ${percent(firstScore)}%`, at: doneAt });
      }
    }
  }
  for (const testId of assessmentIds) {
    const { attempts, extra } = recordOf(progress, testId);
    const title = testId === FINAL_ID ? "Final exam" : `${findAssessment(testId)?.title} test`;
    attempts.forEach(({ finishedAt, score }, index) => {
      if (finishedAt === undefined) return;
      const passed = score !== undefined && isPass(score);
      const result = score ? `${percent(score)}%${passed ? ", passed" : ""}` : "left before the end";
      list.push({ key: `${testId}-${index}`, kind: passed ? "passed" : "failed", text: `${title}, attempt ${index + 1} · ${result}`, at: finishedAt });
    });
    if (extra) {
      const due = extra.dueAt === undefined ? "" : ` · due ${formatDay(extra.dueAt)}`;
      list.push({ key: `${testId}-extra`, kind: "extra", text: `Got one more attempt from you · ${title}${due}`, at: extra.givenAt });
    }
  }
  return list.sort((a, b) => b.at - a.at);
}
