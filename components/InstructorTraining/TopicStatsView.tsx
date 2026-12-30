"use client";

import { ArrowRight, CircleAlert, CircleQuestionMark, ClipboardList, Mail } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { Button } from "@/components/Button/Button";
import { StudentPanelHost, usePanel } from "@/components/GroupOverview/StudentPanelHost";
import { useGroupStudents } from "@/components/GroupOverview/useGroupStudents";
import { useCourseChoice } from "@/components/InstructorGate/CourseChoice";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { ProgressBar } from "@/components/ProgressBar/ProgressBar";
import { cardLook, ProfileCard } from "@/components/StudentProfile/parts";
import { RowChevron, RowTop } from "@/components/TileRow/TileRow";
import { findTopic } from "@/lib/content";
import { contentPageHref, resultsHref, studentsHref, trainingCourseHref, trainingLessonHref } from "@/lib/instructor-routes";
import { sendReminder } from "@/lib/reminders";
import { reminderFor, statusOf } from "@/lib/student-status";
import { PASS_MARK } from "@/lib/training-rules";
import { courseOf, topicStats } from "@/lib/training-stats";
import { Breadcrumb, counted, NumberCard, NumberTile, percentText, RowFact, StudentRow } from "./parts";

const smallLink = "-mb-2 flex min-h-11 items-center gap-1.5 self-start text-body-sm font-medium hover:underline";

export function TopicStatsView({ topicId }: { topicId: string }) {
  const { group, now } = useGroupStudents();
  const { setCourse, setStudentsFilter } = useCourseChoice();
  const panel = usePanel();
  const topic = findTopic(topicId);
  const statuses = useMemo(() => group.map((student) => statusOf(student, now)), [group, now]);
  const stats = useMemo(() => topic && topicStats(group, topic, now), [group, topic, now]);
  if (!topic || !stats) return null;

  const { total, read, score, lessons, scenarios, test, hardest, help } = stats;
  const course = courseOf(topic.id);
  const place = course.topics.indexOf(topic);
  const list = help.map(({ student }) => statuses.find((status) => status.student === student)).filter((status) => status !== undefined);
  // without attempts there is no next step to remind about
  const canRemind = help.filter(({ student }) => statuses.find((status) => status.student === student)?.problem !== "noAttempts");
  const split = [
    { label: "Passed", value: test.passed, look: "bg-bar-passed" },
    { label: "Open, not passed yet", value: test.open, look: "bg-bar-open" },
    { label: "Not open yet", value: test.locked, look: "bg-bar-locked" },
    { label: "No attempts left", value: test.noAttempts, look: "bg-bar-no-attempts" },
  ];

  return (
    <>
      <Breadcrumb path={[{ href: trainingCourseHref(course.id), label: course.title }]} current={topic.title} />
      <PageHeader
        title={topic.title}
        description={
          place < 0
            ? "This topic was taken out of the training. Students don’t see it."
            : `Topic ${place + 1} of ${course.topics.length} · how your group is doing in this topic and who needs help.`
        }
      />
      <ul aria-label="The topic in numbers" className="grid grid-cols-3 gap-4">
        <NumberCard label="Read all lessons" value={`${read} of ${total}`} text="Students" />
        <NumberCard label="Topic test passed" value={`${test.passed} of ${total}`} text="Students" />
        <NumberCard label="Average practice score" value={percentText(score)} text={`Pass mark ${PASS_MARK}%`}>
          <ProgressBar label="Average practice score" percent={score ?? 0} passMark={PASS_MARK} />
        </NumberCard>
      </ul>
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start gap-5">
        <div className="flex flex-col gap-5">
          <section aria-labelledby="lessons" className={cardLook}>
            <h2 id="lessons" className="text-heading">
              Lessons
            </h2>
            <ol className="mt-2 -mb-4">
              {lessons.map(({ lesson, read: readers, score: quiz }, index) => (
                <li key={lesson.id} className="border-t border-border first:border-t-0">
                  <Link href={trainingLessonHref(lesson.id)} className="group flex min-h-16 items-start gap-3.5 py-3">
                    <RowTop height={40}>
                      <NumberTile>{index + 1}</NumberTile>
                    </RowTop>
                    <span className="flex-1 py-[calc((2.5rem-1lh)/2)] text-body font-medium group-hover:underline">{lesson.title}</span>
                    <RowTop height={40}>
                      <span className="flex items-center gap-3.5">
                        <RowFact label="Read" value={`${readers} of ${total}`} />
                        <RowFact label="Quiz, first try" value={percentText(quiz)} />
                        <RowChevron />
                      </span>
                    </RowTop>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="scenarios" className={cardLook}>
            <h2 id="scenarios" className="text-heading">
              Scenarios
            </h2>
            <ol className="mt-2 -mb-4">
              {scenarios.map(({ scenario, done, score: result }, index) => (
                <li key={scenario.id} className="border-t border-border first:border-t-0">
                  <Link href={contentPageHref({ scenario: scenario.id })} className="group flex min-h-16 items-start gap-3.5 py-3">
                    <RowTop height={40}>
                      <NumberTile>{index + 1}</NumberTile>
                    </RowTop>
                    <span className="flex-1 py-[calc((2.5rem-1lh)/2)] text-body font-medium group-hover:underline">{scenario.title}</span>
                    <RowTop height={40}>
                      <span className="flex items-center gap-3.5">
                        <RowFact label="Completed" value={`${done} of ${total}`} />
                        <RowFact label="Average score" value={percentText(result)} />
                        <RowChevron />
                      </span>
                    </RowTop>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        </div>
        <div className="flex flex-col gap-5">
          <ProfileCard icon={ClipboardList} title="Topic test" text={`Where your ${counted(total, "student")} ${total === 1 ? "is" : "are"}`}>
            <div aria-hidden className="flex h-2 gap-1">
              {split.map(({ label, value, look }) => value > 0 && <span key={label} className={`rounded-chip ${look}`} style={{ flexGrow: value }} />)}
            </div>
            <dl>
              {split.map(({ label, value, look }) => (
                <div key={label} className="flex min-h-9 items-center gap-2.5 border-t border-border text-body-sm first:border-t-0">
                  <dt className="flex flex-1 items-center gap-2.5">
                    <span aria-hidden className={`size-3 rounded-chip ${look}`} />
                    {label}
                  </dt>
                  <dd>
                    <strong className="font-semibold">{value}</strong> <span className="text-text-muted">{value === 1 ? "student" : "students"}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <Link
              href={studentsHref}
              onClick={() => {
                setCourse(course);
                setStudentsFilter("all");
              }}
              className={smallLink}
            >
              See who’s where
              <ArrowRight aria-hidden size={16} strokeWidth={1.75} />
            </Link>
          </ProfileCard>
          <ProfileCard icon={CircleQuestionMark} title="Hardest questions">
            {hardest.length === 0 ? (
              <p className="text-body-sm text-text-secondary">No wrong answers yet.</p>
            ) : (
              <ol>
                {hardest.map(({ id, text, percent }) => (
                  <li key={id} className="flex flex-col gap-1.5 border-t border-border py-3 first:border-t-0 first:pt-0">
                    <p className="text-body-sm">{text}</p>
                    <div className="flex items-center gap-3">
                      <ProgressBar label={`Wrong answers: ${text}`} percent={percent} />
                      <span className="shrink-0 text-caption font-semibold">{percent}% wrong</span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
            <Link href={resultsHref(topic.id)} className={smallLink}>
              See full results
              <ArrowRight aria-hidden size={16} strokeWidth={1.75} />
            </Link>
          </ProfileCard>
          <ProfileCard
            icon={CircleAlert}
            title="Who needs help here"
            text={help.length === 0 ? "Nobody is stuck in this topic." : `${counted(help.length, "student is", "students are")} stuck in this topic.`}
          >
            {help.length > 0 && (
              <ul>
                {help.map(({ student, why }) => (
                  <StudentRow key={student.id} student={student} text={why} onOpen={() => panel.setOpenId(student.id)} />
                ))}
              </ul>
            )}
            {canRemind.length > 0 && (
              <Button
                variant="secondary"
                size="desktop"
                wide
                onClick={() => {
                  canRemind.forEach(({ student }) => sendReminder(student.id, reminderFor(student, now, course)));
                  panel.setToast({ title: `Reminder sent to ${counted(canRemind.length, "student")}`, detail: "It arrives in the app and by email." });
                }}
              >
                <Mail aria-hidden size={16} strokeWidth={1.75} />
                {canRemind.length === 1 ? `Send reminder to ${canRemind[0].student.firstName}` : canRemind.length === help.length ? `Send reminder to all ${help.length}` : `Send reminder to ${canRemind.length}`}
              </Button>
            )}
          </ProfileCard>
        </div>
      </div>
      <StudentPanelHost panel={panel} list={list} statuses={statuses} label={topic.title} now={now} />
    </>
  );
}
