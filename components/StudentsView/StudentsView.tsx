"use client";

import { Check, Mail, MessageCircle, Plus, Search, Users, type LucideIcon } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/Button/Button";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { CourseTabs } from "@/components/GroupOverview/CourseTabs";
import { courseToast } from "@/components/GroupOverview/GroupOverviewView";
import { StudentPanelHost, usePanel } from "@/components/GroupOverview/StudentPanelHost";
import { filterLabels } from "@/components/GroupOverview/StudentsCard";
import { useGroupStudents } from "@/components/GroupOverview/useGroupStudents";
import { IconTile } from "@/components/IconTile/IconTile";
import { useCourseChoice, type StudentsFilter } from "@/components/InstructorGate/CourseChoice";
import { useInstructor } from "@/components/InstructorGate/InstructorGate";
import { MessageStudentsDialog } from "@/components/MessageStudents/MessageStudentsDialog";
import { useSendMessage } from "@/components/MessageStudents/useSendMessage";
import { InviteMoreDialog } from "@/components/NewGroup/InviteMoreDialog";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import groups from "@/content/groups.json";
import type { Course } from "@/lib/content";
import { sendInvitesAgain } from "@/lib/group";
import { mostUrgentFirst, statusOf, type StudentStatus } from "@/lib/student-status";
import { PAGE_SIZE, Pages } from "./Pages";
import { InvitesTable, sentToday, sortStudents, StudentsTable, TableCard, type Sort, type SortKey } from "./StudentsTable";

const allCourses: StudentsFilter[] = ["all", "attention", "onTrack", "notJoined", "certified"];
const oneCourse: StudentsFilter[] = ["all", "attention", "onTrack", "finished", "notStarted", "notJoined"];

const count = (value: number) => `${value} ${value === 1 ? "student" : "students"}`;

const inFilter = (filter: StudentsFilter, statuses: StudentStatus[]) => (filter === "all" ? statuses : statuses.filter(({ standing }) => standing === filter));

function Banner({ icon, tone, title, text, children }: { icon: LucideIcon; tone: "blue" | "grey"; title: string; text: string; children: ReactNode }) {
  return (
    <section
      aria-label={title}
      className={`flex items-start gap-4 rounded-card-lg border p-5 ${tone === "blue" ? "border-status-on-track-border bg-status-on-track-card" : "border-border bg-track"}`}
    >
      <IconTile icon={icon} tone={tone === "blue" ? "on-track" : "white"} size={48} />
      <div className="flex min-h-12 flex-1 flex-col justify-center gap-1">
        <h2 className="text-heading">{title}</h2>
        <p className="text-body-sm text-text-secondary">{text}</p>
      </div>
      <div className="flex min-h-12 shrink-0 items-center">{children}</div>
    </section>
  );
}

const bannerButton = "min-h-11 px-1 text-body font-semibold underline underline-offset-4 disabled:text-text-subtle disabled:no-underline";

/** Everyone in the group, with filters, search, sorting and actions for several students at once. */
export function StudentsView() {
  const { id } = useInstructor();
  const { group, now } = useGroupStudents();
  const { course, setCourse, studentsFilter, setStudentsFilter } = useCourseChoice();
  const panel = usePanel();
  const sendMessage = useSendMessage();
  const { setToast } = panel;
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState<Sort | null>(null);
  const [ticked, setTicked] = useState<string[]>([]);
  // everyone who can get a new invite is ticked until the instructor changes it
  const [unticked, setUnticked] = useState<string[]>([]);
  const [inviting, setInviting] = useState(false);
  const [writing, setWriting] = useState<{ open: boolean; key: number }>({ open: false, key: 0 });

  useEffect(
    () => () => {
      setSearch("");
      setPage(0);
      setTicked([]);
      setUnticked([]);
      setInviting(false);
      setWriting(({ key }) => ({ open: false, key }));
    },
    [],
  );

  const statuses = useMemo(() => group.map((student) => statusOf(student, now, course)), [group, now, course]);
  const filters = course ? oneCourse : allCourses;
  const filter = filters.includes(studentsFilter) ? studentsFilter : "all";
  const notJoined = filter === "notJoined";

  const urgent = mostUrgentFirst(statuses);
  // most urgent first, then the others by name, and who has not joined at the end
  const others = statuses.filter(({ problem }) => !problem);
  const ordered = [...urgent, ...others.filter(({ standing }) => standing !== "notJoined"), ...others.filter(({ standing }) => standing === "notJoined")];
  const words = search.trim().toLowerCase();
  const found = inFilter(filter, ordered).filter(({ student }) => `${student.name} ${student.email}`.toLowerCase().includes(words));
  const list = sort && !notJoined ? sortStudents(found, sort, now, course) : found;
  const shownPage = Math.min(page, Math.max(0, Math.ceil(list.length / PAGE_SIZE) - 1));
  const rows = list.slice(shownPage * PAGE_SIZE, (shownPage + 1) * PAGE_SIZE);

  const waiting = inFilter("notJoined", statuses).map(({ student }) => student);
  const canSend = waiting.filter((student) => !sentToday(student, now));
  const toResend = canSend.filter((student) => !unticked.includes(student.id));
  const chosen = statuses.filter(({ student }) => ticked.includes(student.id));

  function show(next: StudentsFilter) {
    setStudentsFilter(next);
    setPage(0);
    setTicked([]);
    setUnticked([]);
  }

  function choose(next?: Course) {
    if (next?.id === course?.id) return;
    setCourse(next);
    setPage(0);
    setToast(courseToast(next));
  }

  const invite = (
    <Button size="desktop" onClick={() => setInviting(true)}>
      <Plus aria-hidden size={18} strokeWidth={1.75} />
      Invite students
    </Button>
  );
  const inviteDialog = <InviteMoreDialog open={inviting} onClose={() => setInviting(false)} group={group} onSent={setToast} />;
  const host = <StudentPanelHost panel={panel} list={list} statuses={statuses} label={words ? "Search" : filterLabels[filter]} course={course} now={now} />;

  if (group.length === 0) {
    return (
      <>
        <PageHeader title="Students" description="Sort, filter and help the people in your group." actions={invite} />
        <EmptyState icon={Users}>Nobody is in your group yet. Invite your students by email.</EmptyState>
        {inviteDialog}
        {host}
      </>
    );
  }

  return (
    <>
      <PageHeader title="Students" description="Sort, filter and help the people in your group." actions={invite} />
      <CourseTabs course={course} onChoose={choose} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-[280px]">
          <Search aria-hidden size={18} strokeWidth={1.5} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-text-subtle" />
          <input
            type="search"
            aria-label="Search students"
            placeholder="Search students"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
            className="h-11 w-full rounded-control border border-border-input bg-surface pr-3.5 pl-10 text-body placeholder:text-text-subtle focus-visible:-outline-offset-1 focus-visible:outline-[1.5px]"
          />
        </div>
        <div role="group" aria-label="Filter students" className="flex flex-wrap gap-2">
          {filters.map((item) => {
            const active = item === filter;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => show(item)}
                className={`flex h-11 items-center gap-1.5 rounded-control border px-3.5 text-body-sm font-medium ${active ? "border-text bg-text text-text-on-dark" : "border-border bg-surface hover:bg-surface-muted"}`}
              >
                {filterLabels[item]}
                <span className={active ? "text-text-on-dark-muted" : "text-text-subtle"}>{inFilter(item, statuses).length}</span>
              </button>
            );
          })}
        </div>
      </div>

      {notJoined && waiting.length > 0 && (
        <Banner
          icon={Mail}
          tone={canSend.length ? "blue" : "grey"}
          title={canSend.length === 0 || canSend.length === waiting.length ? `${count(waiting.length)} ${waiting.length === 1 ? "hasn’t" : "haven’t"} joined yet` : `${count(canSend.length)} can get a new invite`}
          text={
            canSend.length
              ? "They’ll get the invite email again with a new link. All are ticked below, so untick anyone to leave them out."
              : "New invites sent today. You can send them again tomorrow if they still haven’t joined."
          }
        >
          {canSend.length ? (
            <button
              type="button"
              disabled={toResend.length === 0}
              onClick={() => {
                sendInvitesAgain(
                  id,
                  toResend.map(({ email }) => email),
                );
                setUnticked([]);
                setToast({ title: `Invites sent to ${count(toResend.length)}`, detail: "Each gets a new link that works for 7 days." });
              }}
              className={bannerButton}
            >
              {toResend.length === 1 ? "Resend 1 invite" : `Resend ${toResend.length} invites`}
            </button>
          ) : (
            <p className="flex items-center gap-1.5 text-body font-semibold text-status-done-text">
              <Check aria-hidden size={18} strokeWidth={2} />
              Sent today
            </p>
          )}
        </Banner>
      )}
      {!notJoined && chosen.length > 0 && (
        <Banner
          icon={MessageCircle}
          tone="blue"
          title={`${count(chosen.length)} selected`}
          text="Send a message only to the students you ticked, not the whole group. Untick anyone to leave them out."
        >
          <button type="button" onClick={() => setWriting(({ key }) => ({ open: true, key: key + 1 }))} className={bannerButton}>
            Send message
          </button>
        </Banner>
      )}

      {rows.length === 0 ? (
        <div role="status" className="flex flex-col items-center gap-2 rounded-card-lg border border-border bg-surface px-6 py-14 text-center">
          <IconTile icon={words ? Search : Users} size={48} />
          <h2 className="mt-2 text-title-3">{words ? `No students match “${search.trim()}”` : "No students here"}</h2>
          <p className="max-w-[460px] text-body text-text-muted">
            {words ? "Check the spelling, or try a first or last name. If this person isn’t in the group yet, invite them." : "Nobody in your group fits this filter right now."}
          </p>
          <div className="mt-3 flex gap-2">
            {words ? (
              <Button variant="secondary" size="desktop" onClick={() => setSearch("")}>
                Clear search
              </Button>
            ) : (
              <Button variant="secondary" size="desktop" onClick={() => show("all")}>
                Show all students
              </Button>
            )}
            {words && (
              <Button variant="secondary" size="desktop" onClick={() => setInviting(true)}>
                Invite students
              </Button>
            )}
          </div>
        </div>
      ) : (
        <TableCard
          footer={<Pages page={shownPage} total={list.length} onPage={setPage} note={filter === "attention" && !sort ? "most urgent first" : undefined} />}
        >
          {notJoined ? (
            <InvitesTable
              rows={rows}
              now={now}
              ticked={toResend.map((student) => student.id)}
              onTick={(ids) => setUnticked(canSend.filter((student) => !ids.includes(student.id)).map((student) => student.id))}
              onOpen={panel.setOpenId}
            />
          ) : (
            <StudentsTable
              label={`Students in ${groups.current.name}`}
              rows={rows}
              course={course}
              now={now}
              sort={sort}
              onSort={(key: SortKey) => setSort({ key, down: sort?.key === key ? !sort.down : false })}
              ticked={ticked}
              onTick={setTicked}
              onOpen={panel.setOpenId}
            />
          )}
        </TableCard>
      )}

      <MessageStudentsDialog
        key={writing.key}
        open={writing.open}
        onClose={() => setWriting(({ key }) => ({ open: false, key }))}
        statuses={statuses}
        course={course}
        chosenAtFirst={ticked}
        onSend={(...message) => {
          setWriting(({ key }) => ({ open: false, key }));
          setTicked([]);
          setToast(sendMessage(...message));
        }}
      />
      {inviteDialog}
      {host}
    </>
  );
}
