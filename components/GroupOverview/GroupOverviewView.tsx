"use client";

import { ArrowLeftRight, MessageCircle, Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/Button/Button";
import { useCourseChoice, type StudentsFilter as Filter } from "@/components/InstructorGate/CourseChoice";
import { MessageStudentsDialog } from "@/components/MessageStudents/MessageStudentsDialog";
import { sendMessage } from "@/components/MessageStudents/sendMessage";
import { InviteMoreDialog } from "@/components/NewGroup/InviteMoreDialog";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { bestScore } from "@/lib/assessment";
import { closeUpdate, useClosedUpdates } from "@/lib/closed-updates";
import type { Course } from "@/lib/content";
import { groupOverview } from "@/lib/group-overview";
import type { GroupStudent } from "@/lib/group-students";
import { percent } from "@/lib/scoring";
import { canGiveExtra, hasStarted, mostUrgentFirst, statusOf, usedAttempts } from "@/lib/student-status";
import { PASS_MARK } from "@/lib/training-rules";
import { CourseTabs } from "./CourseTabs";
import { ActivityCard, JoinedCard, ProgressCard, TopicsCard, WeakestCard } from "./OverviewCards";
import { StudentPanelHost, usePanel } from "./StudentPanelHost";
import { filterLabels, StudentsCard, studentsIn } from "./StudentsCard";
import { SummaryCards } from "./SummaryCards";
import { UpdateCard } from "./UpdateCard";
import { useGroupStudents } from "./useGroupStudents";

/** What the toast says after changing the course on a page. */
export const courseToast = (course?: Course) => ({
  title: course ? `Now showing ${course.title}` : "Now showing all courses",
  detail: course ? "All numbers and students on this page are for this course only." : "All numbers and students on this page are for the whole training.",
  picture: <ArrowLeftRight aria-hidden size={20} strokeWidth={1.75} className="shrink-0" />,
});

/** Overview of a group that is already learning. */
export function GroupOverviewView() {
  const { group, now } = useGroupStudents();
  const { course, setCourse } = useCourseChoice();
  const [filter, setFilter] = useState<Filter>("attention");
  const [inviting, setInviting] = useState(false);
  const [writing, setWriting] = useState(false);
  const panel = usePanel();
  const { setToast } = panel;
  const closed = useClosedUpdates();

  // the page stays in memory after leaving it, and the course can change on another page
  useEffect(
    () => () => {
      setInviting(false);
      setWriting(false);
      setFilter("attention");
    },
    [],
  );

  const overview = useMemo(() => groupOverview(group, now, course), [group, now, course]);
  const { statuses, joined, total, weakest, activity } = overview;
  const studentsOf = (item: Filter) => studentsIn(item, statuses, ({ student }) => !hasStarted(student.progress, course));
  const news = closed === "loading" ? undefined : findUpdate(group, now, closed);

  function choose(chosen?: Course) {
    if (chosen?.id === course?.id) return;
    setCourse(chosen);
    setFilter("attention");
    setToast(courseToast(chosen));
  }

  function showNews(open: (studentId: string) => void) {
    if (!news) return;
    closeUpdate(news.id);
    setCourse(undefined);
    setFilter("attention");
    open(news.studentId);
  }

  return (
    <>
      <PageHeader
        title="Overview"
        description={course ? `How your group is doing in ${course.title}.` : "See how your group is doing and who needs your help."}
        actions={
          <>
            <Button variant="secondary" size="desktop" onClick={() => setWriting(true)}>
              <MessageCircle aria-hidden size={18} strokeWidth={1.75} />
              Message students
            </Button>
            <Button size="desktop" onClick={() => setInviting(true)}>
              <Plus aria-hidden size={18} strokeWidth={1.75} />
              Invite students
            </Button>
          </>
        }
      />
      <CourseTabs course={course} onChoose={choose} />
      <SummaryCards overview={overview} course={course} now={now} />
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start gap-6">
        <div className="flex flex-col gap-6">
          <StudentsCard course={course} filter={filter} onFilter={setFilter} studentsOf={studentsOf} onOpen={panel.setOpenId} />
          {course && <TopicsCard overview={overview} course={course} />}
        </div>
        <div className="flex flex-col gap-6">
          <JoinedCard joined={joined} total={total} />
          <ProgressCard overview={overview} course={course} />
          {weakest && <WeakestCard weakest={weakest} course={course} />}
          <ActivityCard activity={activity} course={course} now={now} />
        </div>
      </div>

      <UpdateCard
        update={news ?? null}
        onClose={() => news && closeUpdate(news.id)}
        onGive={() => showNews(panel.setGivingId)}
        onOpen={() => showNews(panel.setOpenId)}
      />
      <MessageStudentsDialog
        open={writing}
        onClose={() => setWriting(false)}
        statuses={statuses}
        course={course}
        onSend={(...message) => {
          setWriting(false);
          setToast(sendMessage(...message));
        }}
      />
      <InviteMoreDialog
        open={inviting}
        onClose={() => setInviting(false)}
        group={group}
        onSent={(message) =>
          setToast({
            ...message,
            action: {
              label: "View",
              onSelect: () => {
                setCourse(undefined);
                setFilter("notJoined");
              },
            },
          })
        }
      />
      <StudentPanelHost panel={panel} list={studentsOf(filter)} statuses={statuses} label={filterLabels[filter]} course={course} now={now} />
    </>
  );
}

/** The most urgent student without attempts, once: the update does not come back after it was closed. */
function findUpdate(group: GroupStudent[], now: number, closed: string[]) {
  for (const { student, problem } of mostUrgentFirst(group.map((item) => statusOf(item, now)))) {
    const used = problem === "noAttempts" && usedAttempts(student.progress, now);
    if (!used || !canGiveExtra(used)) continue;
    const updateId = `${student.id}-${used.id}-${used.record.attempts.length}`;
    if (closed.includes(updateId)) continue;
    const best = bestScore(used.record);
    return {
      id: updateId,
      studentId: student.id,
      title: `${student.name} used all attempts on the ${used.title.replace(/^Final/, "final")}`,
      text: `${best ? `Best score ${percent(best)}% · ` : ""}Pass mark ${PASS_MARK}%`,
    };
  }
}
