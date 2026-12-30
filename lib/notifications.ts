import accounts from "@/content/accounts.json";
import { attemptsFor, bestScore, FINAL_ID } from "@/lib/assessment";
import { courses, topics } from "@/lib/content";
import { deadlineDay, formatDay } from "@/lib/dates";
import type { StudentProgress, TestRecord } from "@/lib/progress";
import type { Reminder } from "@/lib/reminders";
import { certificateHref, testExtraHref, testHref, testResultHref } from "@/lib/routes";
import { isPass, percent } from "@/lib/scoring";
import type { TrainingNews } from "@/lib/training-changes";
import { storedValue } from "@/lib/stored-value";
import { FINAL_EXAM, PASS_MARK, TOPIC_TEST } from "@/lib/training-rules";

export type Notification = {
  id: string;
  kind: "test" | "training" | "extra" | "reminder" | "message";
  title: string;
  text: string;
  at: number;
  href: string;
};

/** "No attempts left" and "One more attempt" of a topic test or the final exam. */
function attemptNews(id: string, title: string, record: TestRecord): Notification[] {
  const { attempts, extra } = record;
  const list: Notification[] = [];
  attempts.slice(attemptsFor(id) - 1).forEach(({ startedAt, finishedAt, score }) => {
    if (finishedAt === undefined || (score && isPass(score))) return;
    const best = bestScore(record);
    list.push({
      id: `used-${id}-${startedAt}`,
      kind: "test",
      title: "No attempts left",
      text: `${title}: ${best ? `best attempt ${percent(best)}%. ` : ""}Your instructor has been told.`,
      at: finishedAt,
      href: testResultHref(id),
    });
  });
  if (extra) {
    list.push({
      id: `extra-${id}-${extra.givenAt}`,
      kind: "extra",
      title: "One more attempt from your instructor",
      text: `${title}: do your revision tasks, then try again${extra.dueAt === undefined ? "" : ` by ${formatDay(extra.dueAt)}`}.`,
      at: extra.givenAt,
      href: testExtraHref(id),
    });
  }
  return list;
}

/** What happened in the training, newest first. Calculated from the progress, so it always agrees with it, plus the reminders and the changes in the training. */
export function notificationsOf(progress: StudentProgress, reminders: Reminder[] = [], news: TrainingNews[] = [], instructor = accounts.instructor.name): Notification[] {
  const list = reminders.map(({ title, text, at, toMany }): Notification => ({
    id: `reminder-${at}`,
    kind: toMany ? "message" : "reminder",
    title,
    text: `${text} From ${instructor}, your instructor.`,
    at,
    href: "/",
  }));
  const { joinedAt } = progress;
  if (joinedAt !== undefined) {
    for (const { title, text, at } of news.filter((item) => item.at >= joinedAt)) {
      list.push({ id: `news-${at}`, kind: "training", title, text, at, href: "/exams/training" });
    }
    list.push({
      id: "started",
      kind: "training",
      title: "Your training has started",
      text: `${courses.length} courses, one final exam. Finish by ${deadlineDay()}.`,
      at: joinedAt,
      href: "/",
    });
  }

  const passTimes = (ids: string[]) =>
    ids.flatMap((id) => {
      const passed = progress.tests[id]?.attempts.find(({ score }) => score && isPass(score));
      return passed?.finishedAt === undefined ? [] : [passed.finishedAt];
    });
  const allTimes = passTimes(topics.map(({ id }) => id));
  const examOpenedAt = allTimes.length === topics.length ? Math.max(...allTimes) : undefined;

  for (const course of courses) {
    const passedAt = passTimes(course.topics.map(({ id }) => id));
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
          href: testHref(topic.id),
        });
      }
      const record = progress.tests[topic.id];
      if (!record) continue;
      list.push(...attemptNews(topic.id, `${topic.title} test`, record));
      for (const [index, { startedAt, finishedAt, score }] of record.attempts.entries()) {
        if (finishedAt === undefined || !score) continue;
        const passed = isPass(score);
        if (!passed && index >= TOPIC_TEST.attempts - 1) continue;
        const done = passedAt.filter((time) => time <= finishedAt).length;
        list.push({
          id: `result-${topic.id}-${startedAt}`,
          kind: "test",
          title: passed ? "Topic test passed" : "Topic test not passed",
          text: `${topic.title}: ${percent(score)}%. ${
            !passed
              ? `You need ${score.passMark ?? PASS_MARK}%.`
              : finishedAt === examOpenedAt
                ? `All ${topics.length} topic tests done. The final exam is open.`
                : `${done} of ${course.topics.length} topic tests done.`
          }`,
          at: finishedAt,
          href: testHref(topic.id),
        });
      }
    }
  }

  list.push(...attemptNews(FINAL_ID, "Final exam", progress.exam));
  for (const [index, { startedAt, finishedAt, score }] of progress.exam.attempts.entries()) {
    if (finishedAt === undefined || !score) continue;
    const passed = isPass(score);
    if (!passed && index >= FINAL_EXAM.attempts - 1) continue;
    list.push({
      id: `result-final-${startedAt}`,
      kind: "test",
      title: passed ? "Final exam passed" : "Final exam not passed",
      text: `${percent(score)}% of ${FINAL_EXAM.questions} questions right. ${passed ? "Your certificate is ready." : `You need ${PASS_MARK}%.`}`,
      at: finishedAt,
      href: passed ? certificateHref : testHref(FINAL_ID),
    });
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
export const clearNotificationsSeenAt = (accountId: string) => seenStore(accountId).clear();
