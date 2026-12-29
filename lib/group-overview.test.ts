import { describe, expect, it } from "vitest";
import accounts from "@/content/accounts.json";
import { courses, findCourse, topics } from "./content";
import { demoProgress } from "./demo-progress";
import { groupOverview } from "./group-overview";
import { demoStudent, groupStudents, preparedStudents } from "./group-students";
import { mostUrgentFirst, nextStep, reminderFor, statusOf } from "./student-status";

const now = new Date("2026-12-17T14:00:00").getTime();
const group = groupStudents([...preparedStudents(now), demoStudent(accounts.student, demoProgress)], []);
const electrical = findCourse("electrical");
const student = (id: string) => {
  const found = group.find((item) => item.id === id);
  if (!found) throw new Error(id);
  return found;
};

describe("the prepared group", () => {
  it("has 26 students with their own ids and emails, by name", () => {
    expect(group).toHaveLength(26);
    expect(new Set(group.flatMap(({ id, email }) => [id, email])).size).toBe(52);
    expect(group[0].name).toBe("Anna Bilyk");
  });

  it("has nothing in the future and nothing before the student joined", () => {
    for (const { progress, joinedAt = 0, lastActiveAt = now } of group.filter((item) => item.joinedAt && item.id !== accounts.student.id)) {
      const times = [
        ...Object.values(progress.lessons).map(({ readAt }) => readAt ?? 0),
        ...Object.values(progress.scenarios).map(({ doneAt }) => doneAt ?? 0),
        ...[...Object.values(progress.tests), progress.exam].flatMap(({ attempts }) => attempts.map(({ finishedAt }) => finishedAt ?? 0)),
      ];
      expect(Math.min(...times, now)).toBeGreaterThanOrEqual(joinedAt);
      expect(Math.max(...times, joinedAt)).toBeLessThanOrEqual(lastActiveAt);
      expect(lastActiveAt).toBeLessThanOrEqual(now);
    }
  });

  it("takes the exam only after all topic tests", () => {
    for (const { progress } of group.filter((item) => item.progress.exam.attempts.length > 0)) {
      expect(Object.keys(progress.tests)).toHaveLength(topics.length);
      const lastTest = Math.max(...Object.values(progress.tests).map(({ attempts }) => attempts[0].finishedAt ?? 0));
      expect(progress.exam.attempts[0].startedAt).toBeGreaterThan(lastTest);
    }
  });
});

describe("Overview", () => {
  it("counts the whole training", () => {
    const { statuses, ...numbers } = groupOverview(group, now);
    expect(numbers).toMatchObject({ total: 26, joined: 23, readAll: 14, passedTests: 12, passedExam: 3 });
    expect(mostUrgentFirst(statuses).map(({ student: { name }, problem }) => [name, problem])).toEqual([
      ["Dario Pell", "noAttempts"],
      ["Sofia Marsh", "behind"],
      ["Oleh Kravets", "low"],
      ["Tom Reyes", "inactive"],
      ["Anna Bilyk", "notStarted"],
    ]);
    expect(statuses.filter(({ standing }) => standing === "onTrack" || standing === "certified")).toHaveLength(18);
    expect(numbers.weakest).toMatchObject({ topic: { id: "first-aid" }, lesson: { title: "Recovery position" } });
    expect(numbers.activity[0].text).toBe("Dario Pell used the last final exam attempt");
    expect(numbers.activity.find(({ kind }) => kind === "certificate")?.text).toBe("3 students earned the certificate");
  });

  it("counts one course", () => {
    const { statuses, ...numbers } = groupOverview(group, now, electrical);
    expect(numbers).toMatchObject({ readAll: 18, passedTests: 14, notStarted: 5, weakest: { topic: { id: "electric-shock" } } });
    expect(numbers.topics.map(({ passed, read }) => [passed, read])).toEqual([
      [19, 21],
      [16, 19],
      [14, 18],
    ]);
    expect(mostUrgentFirst(statuses).map(({ student: { firstName }, reason }) => `${firstName}: ${reason}`)).toEqual([
      "Sofia: Hasn’t opened Electrical safety yet. 0 of 3 topic tests.",
      "Tom: Stopped in Working near panels and cables 12 days ago. 1 of 3 topic tests.",
      "Anna: Joined 9 days ago but hasn’t opened a lesson in any course yet.",
    ]);
    expect(numbers.activity.every(({ course }) => course === electrical)).toBe(true);
  });

  it("gives every joined student one place in every course", () => {
    for (const course of courses) {
      const { statuses, total, joined } = groupOverview(group, now, course);
      expect(statuses.filter(({ standing }) => standing === "notJoined")).toHaveLength(total - joined);
    }
  });
});

it("says what is wrong and what comes next", () => {
  expect(statusOf(student("dario-pell"), now).reason).toBe(
    "Final exam: 3 of 3 attempts used, best 72%. Weakest in Hazardous substances.",
  );
  expect(statusOf(student("lena-ortiz"), now).summary).toBe("Certified · final exam 92%");
  expect(statusOf(student("max-berg"), now)).toMatchObject({ standing: "notJoined", summary: "Invited 5 days ago" });
  expect(reminderFor(student("sofia-marsh"), now)).toEqual({
    title: "Your training: 2 weeks left",
    text: "You’ve passed 4 of 14 topic tests. Next step: Calling for help and handover test.",
  });
  expect(reminderFor(student("sofia-marsh"), now, electrical).text).toBe(
    "You’ve passed 0 of 3 topic tests. Next step: Electrical hazards at work, lesson 1.",
  );
  expect(nextStep(student("jonas-weber").progress, now)).toBe("the final exam");
});

it("adds new invites and renews old ones", () => {
  const invites = [
    { email: "new.person@example.com", sentAt: now },
    { email: "max.berg@example.com", sentAt: now },
  ];
  const list = groupStudents(preparedStudents(now), invites);
  expect(list).toHaveLength(26);
  expect(list.find(({ id }) => id === "new.person@example.com")).toMatchObject({ name: "new.person@example.com", invitedAt: now });
  expect(list.find(({ id }) => id === "max-berg")?.invitedAt).toBe(now);
});
