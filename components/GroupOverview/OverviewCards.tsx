import { Activity as ActivityIcon, ArrowRight, Award, ChartNoAxesColumn, Check, ChevronRight, Route, Users, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { resultsHref, trainingCourseHref } from "@/lib/instructor-routes";
import type { ReactNode } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { ButtonLink } from "@/components/Button/Button";
import { IconTile } from "@/components/IconTile/IconTile";
import { useCourseChoice } from "@/components/InstructorGate/CourseChoice";
import { ProgressBar } from "@/components/ProgressBar/ProgressBar";
import type { Course } from "@/lib/content";
import { deadlineDay, timeAgo } from "@/lib/dates";
import type { Activity, GroupOverview } from "@/lib/group-overview";
import { someNames } from "@/lib/names";

function Card({ icon, title, aside, children }: { icon: LucideIcon; title: string; aside?: ReactNode; children: ReactNode }) {
  const id = `card-${title.toLowerCase().replace(/ /g, "-")}`;
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-6">
      <div className="flex items-start gap-3 has-[a]:py-1">
        <IconTile icon={icon} size={36} />
        <h2 id={id} className="flex-1 py-[calc((2.25rem-1lh)/2)] text-heading">
          {title}
        </h2>
        {aside && <div className="flex h-9 items-center">{aside}</div>}
      </div>
      {children}
    </section>
  );
}

function CardLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="flex min-h-11 items-center gap-1 text-body-sm font-medium whitespace-nowrap hover:underline">
      {children}
      <ArrowRight aria-hidden size={14} strokeWidth={1.75} />
    </Link>
  );
}

const share = (count: number, total: number) => (total ? (count / total) * 100 : 0);

export function JoinedCard({ joined, total }: { joined: number; total: number }) {
  const { setStudentsFilter } = useCourseChoice();
  const waiting = total - joined;
  return (
    <Card icon={Users} title="Joined" aside={<span className="text-body font-semibold">{`${joined} of ${total}`}</span>}>
      <ProgressBar label="Students who joined" percent={share(joined, total)} />
      <p className="text-caption text-text-muted">
        {waiting === 0 ? "Everyone has joined." : waiting === 1 ? "1 student hasn’t joined yet." : `${waiting} students haven’t joined yet.`}
      </p>
      {waiting > 0 && (
        <ButtonLink href="/instructor/students" variant="secondary" size="desktop" wide onClick={() => setStudentsFilter("notJoined")}>
          Resend invites
          <ArrowRight aria-hidden size={16} strokeWidth={1.75} />
        </ButtonLink>
      )}
    </Card>
  );
}

export function ProgressCard({ overview, course }: { overview: GroupOverview; course?: Course }) {
  const { total, readAll, passedTests, passedExam, playedAll } = overview;
  const { setStudentsFilter } = useCourseChoice();
  const rows = [
    { label: "Read all lessons", count: readAll },
    { label: "Passed all topic tests", count: passedTests },
    course ? { label: "Played every scenario", count: playedAll } : { label: "Passed the final exam", count: passedExam },
  ];
  return (
    <Card icon={Route} title={course ? "Course progress" : "Training progress"}>
      <p className="-mt-1 text-caption text-text-muted">{course ? `${course.title} only.` : "Where your group is on the way to the certificate."}</p>
      <ul className="-my-1.5">
        {rows.map(({ label, count }) => (
          <li key={label}>
            <Link href="/instructor/students" onClick={() => setStudentsFilter("all")} className="group flex items-center gap-3 py-2.5">
              <span className="flex flex-1 flex-col gap-1.5">
                <span className="flex justify-between gap-3 text-body-sm">
                  <span className="group-hover:underline">{label}</span>
                  <span className="font-semibold">{`${count} of ${total}`}</span>
                </span>
                <ProgressBar label={label} percent={share(count, total)} />
              </span>
              <ChevronRight aria-hidden size={18} strokeWidth={1.5} className="shrink-0 text-text-subtle" />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function WeakestCard({ weakest, course }: { weakest: NonNullable<GroupOverview["weakest"]>; course?: Course }) {
  const { topic, score, lesson, course: topicCourse } = weakest;
  return (
    <Card icon={ChartNoAxesColumn} title="Weakest topic">
      <div className="flex flex-col items-start gap-1">
        <p className="text-body font-semibold">{`${topic.title} · ${score}% practice score`}</p>
        {!course && (
          <p className="rounded-chip border border-status-neutral-border bg-status-neutral-bg px-2 py-0.5 text-micro text-status-neutral-text">{topicCourse.title}</p>
        )}
        {lesson.mistakes > 0 && (
          <p className="text-caption text-text-muted">{`Most mistakes: ${lesson.title}, ${lesson.mistakes} of ${lesson.tried} students.`}</p>
        )}
      </div>
      <ButtonLink href={resultsHref(topic.id)} variant="secondary" size="desktop" wide>
        See results
      </ButtonLink>
    </Card>
  );
}

const activityLooks = {
  lastAttempt: { icon: X, tone: "blocking" },
  weakScenario: { icon: Check, tone: "warning" },
  goodScenario: { icon: Check, tone: "done" },
  test: { icon: Check, tone: "done" },
  certificate: { icon: Award, tone: "done" },
} as const;

const SHOWN = 4;
const FACES = 2;

export function ActivityCard({ activity, course, now }: { activity: Activity[]; course?: Course; now: number }) {
  return (
    <Card icon={ActivityIcon} title="Recent activity" aside={<CardLink href="/instructor/updates">View all</CardLink>}>
      {activity.length === 0 && <p className="text-body-sm text-text-muted">Nothing yet. Tests and scenarios will be here.</p>}
      <ol className="-my-3">
        {activity.slice(0, SHOWN).map(({ key, kind, text, students, course: where, at }) => {
          const more = students.length - FACES;
          const who = students.length > 1 && someNames(students.map(({ name }) => name), FACES);
          return (
            <li key={key} className="flex items-start gap-3 border-b border-border py-3 last:border-b-0">
              <IconTile icon={activityLooks[kind].icon} tone={activityLooks[kind].tone} size={36} />
              <div className="flex min-w-0 flex-col gap-1">
                <p className="text-body-sm">{text}</p>
                <div className="flex items-center gap-2">
                  {who && (
                    <span aria-hidden className="flex -space-x-2 *:border-2 *:border-surface">
                      {students.slice(0, FACES).map(({ id, name }) => (
                        <Avatar key={id} name={name} size={28} />
                      ))}
                      {more > 0 && <span className="flex size-7 items-center justify-center rounded-full bg-surface-muted text-micro font-semibold">+{more}</span>}
                    </span>
                  )}
                  <p className="text-micro font-normal text-text-subtle">{[!course && (where?.title ?? "All courses"), who, timeAgo(at, now)].filter(Boolean).join(" · ")}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

export function TopicsCard({ overview, course }: { overview: GroupOverview; course: Course }) {
  const { total, topics } = overview;
  return (
    <Card icon={Route} title="Topics in this course" aside={<CardLink href={trainingCourseHref(course.id)}>Open course</CardLink>}>
      <p className="-mt-1 text-caption text-text-muted">{`Students who passed each topic test. Same deadline: ${deadlineDay()}.`}</p>
      <ol className="-my-2">
        {topics.map(({ topic, passed, read }, index) => (
          <li key={topic.id} className="flex items-center gap-4 border-t border-border py-3 first:border-t-0">
            <span aria-hidden className="w-4 text-caption text-text-subtle">
              {index + 1}
            </span>
            <div className="flex flex-1 flex-col gap-1.5">
              <p className="flex justify-between gap-3 text-body-sm font-semibold">
                <span>{topic.title}</span>
                <span>
                  {`${passed} of ${total}`} <span className="font-normal text-text-muted">passed</span>
                </span>
              </p>
              <ProgressBar label={`${topic.title}: test passed`} percent={share(passed, total)} />
              <p className="text-micro font-normal text-text-muted">{`${read} of ${total} read all lessons`}</p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
