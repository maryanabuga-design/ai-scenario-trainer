"use client";

import { ArrowLeftRight, MessageCircle, Plus } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/Button/Button";
import { useInstructor } from "@/components/InstructorGate/InstructorGate";
import { MessageStudentsDialog } from "@/components/MessageStudents/MessageStudentsDialog";
import { AddStudentsDialog } from "@/components/NewGroup/AddStudentsDialog";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { SidePanel } from "@/components/SidePanel/SidePanel";
import { Toast, type ToastMessage } from "@/components/Toast/Toast";
import accounts from "@/content/accounts.json";
import groups from "@/content/groups.json";
import { bestScore } from "@/lib/assessment";
import { useStudentName } from "@/lib/auth";
import { closeUpdate, useClosedUpdates } from "@/lib/closed-updates";
import type { Course } from "@/lib/content";
import { demoNow } from "@/lib/demo-date";
import { demoProgress } from "@/lib/demo-progress";
import { inviteStudents, sendInvitesAgain, useGroup } from "@/lib/group";
import { groupOverview } from "@/lib/group-overview";
import { demoStudent, groupStudents, preparedStudents } from "@/lib/group-students";
import { hasProgress, useProgress } from "@/lib/progress-store";
import { messageStudents } from "@/lib/reminders";
import { percent } from "@/lib/scoring";
import { hasStarted, mostUrgentFirst, statusOf, usedAttempts } from "@/lib/student-status";
import { PASS_MARK } from "@/lib/training-rules";
import { CourseTabs } from "./CourseTabs";
import { ActivityCard, JoinedCard, ProgressCard, TopicsCard, WeakestCard } from "./OverviewCards";
import { StudentPanel } from "./StudentPanel";
import { filterLabels, StudentsCard, studentsIn, type Filter } from "./StudentsCard";
import { SummaryCards } from "./SummaryCards";
import { UpdateCard } from "./UpdateCard";

const groupName = groups.current.name;
const demoId = accounts.student.id;
const students = (count: number) => `${count} ${count === 1 ? "student" : "students"}`;

/** The students of the group. The demo student has the progress of the student app in this browser. */
function useStudents(instructorId: string, now: number) {
  const { invites } = useGroup(instructorId);
  const name = useStudentName(demoId);
  const saved = useProgress(demoId);
  const progress = saved === "loading" || !hasProgress(demoId) ? demoProgress : saved;
  const prepared = useMemo(() => preparedStudents(now), [now]);
  return useMemo(
    () => groupStudents([...prepared, demoStudent(name === "loading" ? accounts.student : name, progress)], invites),
    [prepared, name, progress, invites],
  );
}

/** Overview of a group that is already learning. */
export function GroupOverviewView() {
  const { id, name } = useInstructor();
  const [now, setNow] = useState(demoNow);
  const group = useStudents(id, now);
  const [course, setCourse] = useState<Course>();
  const [filter, setFilter] = useState<Filter>("attention");
  const [openId, setOpenId] = useState<string | null>(null);
  const [inviting, setInviting] = useState(false);
  const [writing, setWriting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const hideToast = useCallback(() => setToast(null), []);
  const closed = useClosedUpdates();

  // the page stays in memory after leaving it: come back to it with the right time and nothing open
  useEffect(() => {
    const timer = setTimeout(() => setNow(demoNow()));
    return () => {
      clearTimeout(timer);
      setOpenId(null);
      setInviting(false);
      setWriting(false);
      setToast(null);
    };
  }, []);

  const overview = useMemo(() => groupOverview(group, now, course), [group, now, course]);
  const { statuses, joined, total, weakest, activity } = overview;
  const studentsOf = (item: Filter) => studentsIn(item, statuses, ({ student }) => !hasStarted(student.progress, course));

  const list = studentsOf(filter);
  const index = list.findIndex(({ student }) => student.id === openId);
  // opened from an update, or the student left the list after a change
  const opened = list[index] ?? statuses.find(({ student }) => student.id === openId);

  const news = closed === "loading" ? undefined : findUpdate(group, now, closed);

  function choose(chosen?: Course) {
    if (chosen?.id === course?.id) return;
    setCourse(chosen);
    setFilter("attention");
    setToast({
      title: chosen ? `Now showing ${chosen.title}` : "Now showing all courses",
      detail: chosen ? "All numbers and students on this page are for this course only." : "All numbers and students on this page are for the whole training.",
      picture: <ArrowLeftRight aria-hidden size={20} strokeWidth={1.75} className="shrink-0" />,
    });
  }

  function resend(emails: string[]) {
    sendInvitesAgain(id, emails);
    setToast({ title: `Invites sent to ${students(emails.length)}`, detail: "Each gets a new link that works for 7 days." });
  }

  const message = <Toast side="instructor" message={toast} onClose={hideToast} />;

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
          <StudentsCard course={course} filter={filter} onFilter={setFilter} studentsOf={studentsOf} onOpen={setOpenId} />
          {course && <TopicsCard overview={overview} />}
        </div>
        <div className="flex flex-col gap-6">
          <JoinedCard
            joined={joined}
            total={total}
            onResend={() => resend(statuses.filter(({ standing }) => standing === "notJoined").map(({ student }) => student.email))}
          />
          <ProgressCard overview={overview} course={course} />
          {weakest && <WeakestCard weakest={weakest} course={course} />}
          <ActivityCard activity={activity} course={course} now={now} />
        </div>
      </div>

      <UpdateCard
        update={news ?? null}
        onClose={() => news && closeUpdate(news.id)}
        onOpen={() => {
          if (!news) return;
          closeUpdate(news.id);
          setCourse(undefined);
          setFilter("attention");
          setOpenId(news.studentId);
        }}
      />
      <MessageStudentsDialog
        open={writing}
        onClose={() => setWriting(false)}
        statuses={statuses}
        course={course}
        onSend={(to, subject, text) => {
          const inApp = to.filter(({ joinedAt }) => joinedAt !== undefined);
          messageStudents(
            inApp.map((student) => student.id),
            subject,
            text,
          );
          setWriting(false);
          setToast({
            title: `Message sent to ${students(to.length)}`,
            detail: inApp.length ? "It arrives in the app and by email." : "It arrives by email.",
          });
        }}
      />
      <AddStudentsDialog
        open={inviting}
        onClose={() => setInviting(false)}
        title="Invite students"
        text={`They get an email with a link to join ${groupName}. The link works for 7 days.`}
        instructor={`${name.firstName} ${name.lastName}`}
        group={group.map(({ email }) => email)}
        onSend={(emails) => {
          inviteStudents(id, emails);
          setInviting(false);
          setToast({
            title: `Invites sent to ${students(emails.length)}`,
            detail: "They are “Not joined” until they accept.",
            action: {
              label: "View",
              onSelect: () => {
                setCourse(undefined);
                setFilter("notJoined");
              },
            },
          });
        }}
      />
      <SidePanel open={opened !== undefined} onClose={() => setOpenId(null)} labelledBy="student-panel">
        {opened && (
          <StudentPanel
            key={opened.student.id}
            titleId="student-panel"
            status={opened}
            course={course}
            now={now}
            position={index < 0 ? "Student" : `${filterLabels[filter]} · ${index + 1} of ${list.length}`}
            onMove={index < 0 || list.length < 2 ? undefined : (step) => setOpenId(list[(index + step + list.length) % list.length].student.id)}
            onClose={() => setOpenId(null)}
            onResend={() => resend([opened.student.email])}
            onReminded={() => setToast({ title: `Reminder sent to ${opened.student.name}`, detail: "It arrives in the app and by email." })}
          />
        )}
        {/* the page behind a dialog cannot be used, so its message is inside */}
        {message}
      </SidePanel>
      {!opened && message}
    </>
  );
}

/** The most urgent student without attempts, once: the update does not come back after it was closed. */
function findUpdate(group: ReturnType<typeof groupStudents>, now: number, closed: string[]) {
  for (const { student, problem } of mostUrgentFirst(group.map((item) => statusOf(item, now)))) {
    const used = problem === "noAttempts" && usedAttempts(student.progress, now);
    if (!used) continue;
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
