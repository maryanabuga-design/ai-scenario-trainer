import prepared from "@/content/updates.json";
import { bestScore, FINAL_ID } from "@/lib/assessment";
import { courses, findTopic } from "@/lib/content";
import { placeName, placeTitle, problemOf, topicOfPlace, type Draft, type Problem } from "@/lib/content-drafts";
import { courseOfTopic } from "@/lib/content-library";
import { daysAgo, daysBetween } from "@/lib/dates";
import { alreadyHappened } from "@/lib/demo-date";
import { recentActivity } from "@/lib/group-overview";
import type { GroupStudent } from "@/lib/group-students";
import { contentPageHref } from "@/lib/instructor-routes";
import { someNames } from "@/lib/names";
import { percent } from "@/lib/scoring";
import { canGiveExtra, mostUrgentFirst, statusOf, usedAttempts } from "@/lib/student-status";

/** An invite waits this many days before it is an update. */
const INVITE_WAITS_DAYS = 2;

export type UpdateKind = "check" | "attempts" | "invites" | "certificates" | "news";

export type Update = {
  /** What it is about, one key for each question or student: the update is new while one of them was not read. */
  keys: string[];
  kind: UpdateKind;
  area: "content" | "students";
  /** The instructor has to do something. */
  action?: boolean;
  /** The small line above the title. */
  label: string;
  title: string;
  text: string;
  detail?: string;
  at: number;
  studentId?: string;
  /** The first question in Content. */
  href?: string;
  unread: boolean;
};

type Found = Omit<Update, "unread">;

export type QuestionToFix = { draft: Draft; problem: Problem };

/** The questions from a file in which our check found something. */
export const questionsToFix = (drafts: Draft[]): QuestionToFix[] =>
  drafts.flatMap((draft) => {
    const problem = problemOf(draft);
    return problem ? [{ draft, problem }] : [];
  });

export const needFix = (count: number) => (count === 1 ? "1 quiz question needs a fix" : `${count} quiz questions need a fix`);

/** The quiz all of these questions belong to, or in how many places they are. */
export function whereToFix(list: QuestionToFix[]) {
  const places = new Set(list.map(({ draft }) => placeName(draft.place)));
  return places.size === 1 ? [...places][0] : `${places.size} quizzes`;
}

/** Opens the question in Content, in the course it belongs to. */
export function fixQuestionHref({ draft: { id, place } }: QuestionToFix) {
  const course = place.kind === "exam" ? FINAL_ID : courseOfTopic(courses, topicOfPlace(place)?.id)?.id;
  return contentPageHref({ ...(course && { course }), show: "fix", draft: id });
}

const inSentence = ({ draft: { row, about, place }, problem }: QuestionToFix) =>
  `question ${row} ${problem.kind === "noAnswer" ? "has no correct answer" : `is about ${findTopic(about ?? "")?.title}, not ${placeTitle(place)}`}`;

function questionCheck(drafts: Draft[], now: number): Found[] {
  const list = questionsToFix(drafts);
  if (list.length === 0) return [];
  const [first, second] = list.map(inSentence);
  const more = list.length - 2;
  return [
    {
      keys: list.map(({ draft }) => draft.id),
      kind: "check",
      area: "content",
      action: true,
      label: "Question check",
      title: needFix(list.length),
      text: whereToFix(list),
      href: fixQuestionHref(list[0]),
      detail: `Q${first.slice(1)}${second ? `, and ${second}` : ""}.${more > 0 ? ` ${more} more ${more === 1 ? "needs" : "need"} a fix too.` : ""}`,
      at: Math.max(...list.map(({ draft: { checkedAt } }) => checkedAt ?? alreadyHappened(prepared.questionCheckAt, now))),
    },
  ];
}

/** Students without attempts who can get one more, most urgent first. */
export function usedAllAttempts(group: GroupStudent[], now: number) {
  return mostUrgentFirst(group.map((student) => statusOf(student, now))).flatMap(({ student }) => {
    const used = usedAttempts(student.progress, now);
    if (!used || !canGiveExtra(used)) return [];
    const { id, record } = used;
    return [{ key: `${student.id}-${id}-${record.attempts.length}`, student, title: used.title.replace(/^Final/, "final"), record }];
  });
}

const noAttempts = (group: GroupStudent[], now: number): Found[] =>
  usedAllAttempts(group, now).map(({ key, student, title, record: { attempts, ...record } }) => {
    const best = bestScore({ attempts, ...record });
    return {
      keys: [key],
      kind: "attempts",
      area: "students",
      action: true,
      label: "Students",
      title: `${student.name} has no attempts left on the ${title}`,
      text: `${best ? `Best ${percent(best)}% · ` : ""}${attempts.length} of ${attempts.length} attempts used`,
      at: attempts[attempts.length - 1].finishedAt ?? now,
      studentId: student.id,
    };
  });

function invites(group: GroupStudent[], now: number): Found[] {
  const waiting = group.filter(({ joinedAt, invitedAt = now }) => joinedAt === undefined && daysBetween(invitedAt, now) >= INVITE_WAITS_DAYS);
  if (waiting.length === 0) return [];
  const times = waiting.map(({ invitedAt = now }) => invitedAt);
  const [first, last] = [Math.min(...times), Math.max(...times)];
  const same = daysBetween(first, last) === 0;
  return [
    {
      keys: waiting.map(({ id, invitedAt = now }) => `invite-${id}-${new Date(invitedAt).toDateString()}`),
      kind: "invites",
      area: "students",
      label: "Students",
      title: waiting.length === 1 ? "1 invite not accepted yet" : `${waiting.length} invites not accepted yet`,
      text: `${someNames(waiting.map(({ name }) => name), 3)} · ${same ? "sent" : "the first one sent"} ${daysAgo(first, now)}`,
      // looked at every morning
      at: alreadyHappened(new Date(new Date(now).setHours(9, 0, 0, 0)).toISOString(), now),
    },
  ];
}

const certificates = (group: GroupStudent[]): Found[] =>
  recentActivity(group)
    .filter(({ kind }) => kind === "certificate")
    .map(({ text, students, at }) => ({
      keys: students.map(({ id }) => `certificate-${id}`),
      kind: "certificates",
      area: "students",
      label: "Students",
      title: text,
      text: students.length > 1 ? someNames(students.map(({ name }) => name)) : "Passed the final exam",
      at,
    }));

/** From the makers of the app. */
const news = (): Found[] =>
  prepared.news.map(({ id, title, text, at }) => ({ keys: [id], kind: "news", area: "content", label: "Scenario Trainer", title, text, at: new Date(at).getTime() }));

/** Everything the instructor should know, newest first. Calculated from the group and the content, so it is gone when it is done. */
export function groupUpdates({ group, drafts, now, read, withNews }: { group: GroupStudent[]; drafts: Draft[]; now: number; read: string[]; withNews: boolean }): Update[] {
  const readBefore = new Date(prepared.readBefore).getTime();
  return [...questionCheck(drafts, now), ...noAttempts(group, now), ...invites(group, now), ...certificates(group), ...(withNews ? news() : [])]
    .map((update) => ({ ...update, unread: update.at > readBefore && update.keys.some((key) => !read.includes(key)) }))
    .sort((a, b) => b.at - a.at);
}
