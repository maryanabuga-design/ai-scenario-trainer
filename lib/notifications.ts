import accounts from "@/content/accounts.json";
import { courses } from "@/lib/content";
import { deadlineDay } from "@/lib/dates";
import type { StudentProgress } from "@/lib/progress";
import { isPass, percent } from "@/lib/scoring";
import { storedValue } from "@/lib/stored-value";
import { PASS_MARK, TOPIC_TEST } from "@/lib/training-rules";

export type Notification = {
  id: string;
  kind: "test" | "training";
  title: string;
  text: string;
  at: number;
  href: string;
};

/** What happened in the training, newest first. Calculated from the progress, so it always agrees with it. */
export function notificationsOf(progress: StudentProgress): Notification[] {
  const list: Notification[] = [];
  if (progress.joinedAt !== undefined) {
    list.push({
      id: "started",
      kind: "training",
      title: "Your training has started",
      text: `${courses.length} courses, one final exam. Finish by ${deadlineDay}.`,
      at: progress.joinedAt,
      href: "/",
    });
  }

  for (const course of courses) {
    const passedAt = course.topics.flatMap(({ id }) => {
      const passed = progress.tests[id]?.attempts.find(({ score }) => score && isPass(score));
      return passed?.finishedAt === undefined ? [] : [passed.finishedAt];
    });
    for (const topic of course.topics) {
      const readAt = topic.lessons.map(({ id }) => progress.lessons[id]?.readAt ?? Infinity);
      const opened = Math.max(...readAt);
      if (opened !== Infinity) {
        list.push({
          id: `open-${topic.id}`,
          kind: "test",
          title: `${topic.title} test is open`,
          text: `All lessons read. ${TOPIC_TEST.questions} questions, ${TOPIC_TEST.minutes} min.`,
          at: opened,
          href: "/exams",
        });
      }
      for (const { startedAt, finishedAt, score } of progress.tests[topic.id]?.attempts ?? []) {
        if (finishedAt === undefined || !score) continue;
        const passed = isPass(score);
        const done = passedAt.filter((time) => time <= finishedAt).length;
        list.push({
          id: `result-${topic.id}-${startedAt}`,
          kind: "test",
          title: passed ? "Topic test passed" : "Topic test not passed",
          text: `${topic.title}: ${percent(score)}%. ${passed ? `${done} of ${course.topics.length} topic tests done.` : `You need ${PASS_MARK}%.`}`,
          at: finishedAt,
          href: "/exams",
        });
      }
    }
  }
  return list.sort((a, b) => b.at - a.at);
}

const seenStores = new Map<string, ReturnType<typeof storedValue<number>>>();

function seenStore(accountId: string) {
  let store = seenStores.get(accountId);
  if (!store) {
    const { student } = accounts;
    const atFirst = accountId === student.id ? new Date(student.notificationsSeenAt).getTime() : 0;
    store = storedValue<number>(`notifications-seen.${accountId}`, (saved) => (typeof saved === "number" ? saved : atFirst));
    seenStores.set(accountId, store);
  }
  return store;
}

/** When the student last opened the notifications: later ones are new. */
export const useNotificationsSeenAt = (accountId: string) => seenStore(accountId).useValue();
export const readNotificationsSeenAt = (accountId: string) => seenStore(accountId).read();
export const writeNotificationsSeenAt = (accountId: string, time: number) => seenStore(accountId).write(time);
