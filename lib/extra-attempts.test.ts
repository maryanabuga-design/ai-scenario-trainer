import { describe, expect, it } from "vitest";
import { answersOf } from "@/lib/attempt-answers";
import { FINAL_ID, findAssessment, recordOf } from "@/lib/assessment";
import { courses } from "@/lib/content";
import { demoNow } from "@/lib/demo-date";
import { applyExtras } from "@/lib/extra-attempts";
import { preparedStudents, withExtras } from "@/lib/group-students";
import type { ExtraAttempt } from "@/lib/progress";
import { suggestedTasks, taskTitle, topicResults } from "@/lib/revision-tasks";
import { scoreAnswers } from "@/lib/scoring";
import { studentActivity } from "@/lib/student-activity";
import { canGiveExtra, extraOf, statusOf, usedAttempts } from "@/lib/student-status";

const now = demoNow();
const students = preparedStudents(now);
const dario = students.find(({ id }) => id === "dario-pell")!;
const exam = findAssessment(FINAL_ID)!;
const extra: ExtraAttempt = { tasks: [{ kind: "lessons", id: "first-aid" }], givenAt: now, dueAt: now + 21 * 24 * 60 * 60 * 1000, reason: "Needs time" };

describe("answers of the prepared attempts", () => {
  it("give the saved score, for every student and test", () => {
    for (const { id, progress } of students) {
      for (const testId of [...Object.keys(progress.tests), FINAL_ID]) {
        const test = findAssessment(testId)!;
        for (const attempt of recordOf(progress, testId).attempts) {
          const answers = answersOf(id, progress, test, attempt);
          if (attempt.score) expect(scoreAnswers(test.questions, answers!)).toEqual(attempt.score);
          else expect(answers).toBeNull();
        }
      }
    }
  });

  it("are the same each time", () => {
    const [attempt] = dario.progress.exam.attempts;
    expect(answersOf(dario.id, dario.progress, exam, attempt)).toEqual(answersOf(dario.id, dario.progress, exam, attempt));
  });
});

describe("one more attempt", () => {
  it("is possible once, when all attempts are used", () => {
    expect(canGiveExtra(usedAttempts(dario.progress, now)!)).toBe(true);
    expect(canGiveExtra({ id: FINAL_ID, record: { ...dario.progress.exam, extra } })).toBe(false);
    expect(canGiveExtra({ id: FINAL_ID, record: { attempts: dario.progress.exam.attempts.slice(1) } })).toBe(false);
  });

  it("takes the student out of Needs attention, and cancelling brings the student back", () => {
    expect(statusOf(dario, now).problem).toBe("noAttempts");
    const [allowed] = withExtras([dario], { [dario.id]: { [FINAL_ID]: extra } });
    const status = statusOf(allowed, now);
    expect(status.standing).toBe("onTrack");
    expect(status.extra?.id).toBe(FINAL_ID);
    expect(statusOf(withExtras([dario], {})[0], now).problem).toBe("noAttempts");
  });

  it("does not change the attempts or the other students", () => {
    expect(applyExtras(dario.progress, { [FINAL_ID]: extra }).exam.attempts).toEqual(dario.progress.exam.attempts);
    expect(withExtras(students, { [dario.id]: { [FINAL_ID]: extra } }).filter((student, index) => student !== students[index])).toHaveLength(1);
  });

  it("is over when it is used", () => {
    const { attempts } = dario.progress.exam;
    const used = { ...dario.progress, exam: { attempts: [...attempts, attempts[0]], extra } };
    expect(extraOf(used)).toBeUndefined();
    expect(canGiveExtra({ id: FINAL_ID, record: used.exam })).toBe(false);
  });

  it("is in the activity of the student, first", () => {
    const [first] = studentActivity(applyExtras(dario.progress, { [FINAL_ID]: extra }));
    expect(first.kind).toBe("extra");
  });
});

describe("suggested revision tasks", () => {
  it("start with the weakest topic of the last attempt", () => {
    const results = topicResults(dario.id, dario.progress, exam);
    expect(results).toHaveLength(14);
    // the same weakest course as on Overview, and never a whole topic wrong
    expect(statusOf(dario, now).reason).toContain(courses.find(({ topics }) => topics.includes(results[0].topic))!.title);
    expect(results[0].score.correct).toBeGreaterThan(0);
    const tasks = suggestedTasks(dario.id, dario.progress, exam);
    expect(tasks[0]).toMatchObject({ kind: "lessons", id: results[0].topic.id });
    expect(new Set(tasks.map(taskTitle)).size).toBe(tasks.length);
    for (const task of tasks) expect(taskTitle(task)).not.toContain("undefined");
  });

  it("have the topic itself for a topic test", () => {
    const test = findAssessment("evacuation")!;
    expect(suggestedTasks(dario.id, dario.progress, test)[0]).toMatchObject({ kind: "lessons", id: "evacuation" });
  });
});
