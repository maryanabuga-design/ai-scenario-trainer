import { courses, topics, type Course, type Topic } from "@/lib/content";
import type { GroupStudent } from "@/lib/group-students";
import { finalExamStatus, isTopicPassed, type StudentProgress } from "@/lib/progress";
import { practiceScore, readiness } from "@/lib/readiness";
import { isPass, percent } from "@/lib/scoring";
import { hasStarted, isRead, passedIn, statusOf } from "@/lib/student-status";
import { FINAL_EXAM, SCENARIO_RETRY_BELOW, TOPIC_TEST } from "@/lib/training-rules";

const mean = (values: number[]) => (values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null);

/** The numbers of Overview, for all courses or for one. */
export function groupOverview(students: GroupStudent[], now: number, course?: Course) {
  const scope = course?.topics ?? topics;
  const statuses = students.map((student) => statusOf(student, now, course));
  const count = (test: (progress: StudentProgress) => boolean) => students.filter(({ progress }) => test(progress)).length;
  return {
    statuses,
    total: students.length,
    joined: students.filter(({ joinedAt }) => joinedAt !== undefined).length,
    readiness: mean(students.flatMap(({ progress }) => readiness(progress, now, scope).score ?? [])),
    notStarted: count((progress) => !hasStarted(progress, course)),
    readAll: count((progress) => scope.every((topic) => isRead(progress, topic))),
    passedTests: count((progress) => passedIn(progress, course) === scope.length),
    passedExam: count((progress) => finalExamStatus(progress, now).state === "passed"),
    playedAll: count((progress) => scope.every(({ scenarios }) => scenarios.every(({ id }) => progress.scenarios[id]?.firstScore))),
    topics: scope.map((topic) => ({
      topic,
      passed: count((progress) => isTopicPassed(progress, topic)),
      read: count((progress) => isRead(progress, topic)),
    })),
    weakest: weakestTopicOf(students, scope),
    activity: recentActivity(students, course),
  };
}

export type GroupOverview = ReturnType<typeof groupOverview>;

/** The topic with the lowest practice score in the group, and the lesson most students made mistakes in. */
function weakestTopicOf(students: GroupStudent[], scope: Topic[]) {
  const scored = scope.flatMap((topic) => {
    const score = mean(students.flatMap(({ progress }) => practiceScore(progress, [topic]) ?? []));
    return score === null ? [] : [{ topic, score }];
  });
  const weakest = scored.sort((a, b) => a.score - b.score)[0];
  if (!weakest) return null;
  const { topic, score } = weakest;
  const [lesson] = topic.lessons
    .map(({ id, title }) => {
      const tries = students.flatMap(({ progress }) => progress.lessons[id]?.quiz?.firstScore ?? []);
      return { title, tried: tries.length, mistakes: tries.filter(({ correct, total }) => correct < total).length, lost: mean(tries.map((item) => 100 - percent(item))) ?? 0 };
    })
    .sort((a, b) => b.lost - a.lost);
  const course = courses.find(({ topics: list }) => list.includes(topic)) as Course;
  return { topic, course, score, lesson };
}

export type Activity = {
  key: string;
  kind: "lastAttempt" | "certificate" | "test" | "goodScenario" | "weakScenario";
  /** For one student; the certificates of a day are one entry. */
  text: string;
  students: GroupStudent[];
  course?: Course;
  at: number;
};

/** What the students did, newest first. Lessons are left out: there are too many. */
export function recentActivity(students: GroupStudent[], only?: Course): Activity[] {
  const list: Activity[] = [];
  for (const student of students) {
    const { id, name, progress } = student;
    for (const course of only ? [only] : courses) {
      for (const topic of course.topics) {
        progress.tests[topic.id]?.attempts.forEach(({ finishedAt, score }, index, { length }) => {
          if (finishedAt === undefined) return;
          const entry = { key: `${id}-${topic.id}-${index}`, students: [student], course, at: finishedAt };
          if (score && isPass(score)) list.push({ ...entry, kind: "test", text: `${name} passed ${topic.title} · ${percent(score)}%` });
          else if (index === length - 1 && length >= TOPIC_TEST.attempts) list.push({ ...entry, kind: "lastAttempt", text: `${name} used the last ${topic.title} test attempt` });
        });
        for (const scenario of topic.scenarios) {
          const { firstScore, doneAt } = progress.scenarios[scenario.id] ?? {};
          if (!firstScore || doneAt === undefined) continue;
          const score = percent(firstScore);
          list.push({
            key: `${id}-${scenario.id}`,
            kind: score < SCENARIO_RETRY_BELOW ? "weakScenario" : "goodScenario",
            text: `${name} tried the ${topic.title} scenario · ${score}%`,
            students: [student],
            course,
            at: doneAt,
          });
        }
      }
    }
    if (only) continue;
    progress.exam.attempts.forEach(({ finishedAt, score }, index, { length }) => {
      if (finishedAt === undefined) return;
      const day = new Date(finishedAt).toDateString();
      if (score && isPass(score)) {
        const same = list.find(({ key }) => key === `certificate-${day}`);
        if (same) {
          same.students.push(student);
          same.text = `${same.students.length} students earned the certificate`;
          same.at = Math.max(same.at, finishedAt);
        } else {
          list.push({ key: `certificate-${day}`, kind: "certificate", text: `${name} earned the certificate`, students: [student], at: finishedAt });
        }
      } else if (index === length - 1 && length >= FINAL_EXAM.attempts) {
        list.push({ key: `${id}-exam`, kind: "lastAttempt", text: `${name} used the last final exam attempt`, students: [student], at: finishedAt });
      }
    });
  }
  return list.sort((a, b) => b.at - a.at);
}
