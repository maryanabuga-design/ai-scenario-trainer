import { ArrowRight, ChevronRight, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { useCourseChoice, type StudentsFilter as Filter } from "@/components/InstructorGate/CourseChoice";
import { StatusChip } from "@/components/StatusChip/StatusChip";
import type { Course } from "@/lib/content";
import { nameFromEmail } from "@/lib/group";
import { mostUrgentFirst, type StudentStatus } from "@/lib/student-status";
import { listLook, standingLook } from "./looks";


export const filterLabels: Record<Filter, string> = {
  all: "All",
  attention: "Needs attention",
  onTrack: "On track",
  finished: "Finished",
  certified: "Certified",
  notStarted: "Not started",
  notJoined: "Not joined",
};

const allCourses: Filter[] = ["all", "attention", "onTrack", "notJoined"];
const oneCourse: Filter[] = ["all", "attention", "finished", "notStarted"];

/** The students of a filter, in the order of the list. "Not started" in a course is everyone who has not opened it. */
export function studentsIn(filter: Filter, statuses: StudentStatus[], notStarted: (status: StudentStatus) => boolean) {
  switch (filter) {
    case "all":
      return statuses;
    case "attention":
      return mostUrgentFirst(statuses);
    case "onTrack":
      return statuses.filter(({ standing }) => standing === "onTrack" || standing === "certified");
    case "notStarted":
      return statuses.filter(notStarted);
    default:
      return statuses.filter(({ standing }) => standing === filter);
  }
}

export function StudentsCard({
  course,
  filter,
  onFilter,
  studentsOf,
  onOpen,
}: {
  course?: Course;
  filter: Filter;
  onFilter: (filter: Filter) => void;
  studentsOf: (filter: Filter) => StudentStatus[];
  onOpen: (studentId: string) => void;
}) {
  const { setStudentsFilter } = useCourseChoice();
  const [search, setSearch] = useState("");
  const words = search.trim().toLowerCase();
  const list = studentsOf(filter);
  const searchable = filter === "all";
  const shown = searchable && words ? list.filter(({ student }) => `${student.name} ${student.email}`.toLowerCase().includes(words)) : list;

  return (
    <section aria-labelledby="students" className="rounded-card-lg border border-border bg-surface px-6 py-5">
      <div className="flex items-center justify-between gap-3">
        <h2 id="students" className="text-heading">
          Students
        </h2>
        <Link href="/instructor/students" onClick={() => setStudentsFilter(filter)} className="-my-2.5 flex min-h-11 items-center gap-1 text-body-sm font-medium hover:underline">
          Open Students
          <ArrowRight aria-hidden size={14} strokeWidth={1.75} />
        </Link>
      </div>
      <div role="group" aria-label="Filter students" className="mt-3.5 flex flex-wrap gap-1.5">
        {(course ? oneCourse : allCourses).map((item) => {
          const chosen = item === filter;
          return (
            // 36px high in the design; the touch area is 44px
            <button
              key={item}
              type="button"
              aria-pressed={chosen}
              onClick={() => onFilter(item)}
              className={`relative flex h-9 items-center gap-1.5 rounded-nav px-3 text-body-sm after:absolute after:-inset-y-1 after:inset-x-0 ${chosen ? "bg-text font-semibold text-text-on-dark" : "bg-surface-muted font-medium hover:bg-fill-secondary"}`}
            >
              {filterLabels[item]}
              <span className={`text-micro font-semibold ${chosen ? "text-text-on-dark-muted" : "text-text-subtle"}`}>{studentsOf(item).length}</span>
            </button>
          );
        })}
      </div>
      {filter === "attention" && list.length > 0 && (
        <p className="mt-3 text-caption text-text-muted">
          {course ? `Only problems in ${course.title}. Most urgent first.` : "Most urgent first. Open a student to see what to do."}
        </p>
      )}
      {searchable && (
        <div className="relative mt-3">
          <Search aria-hidden size={18} strokeWidth={1.5} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-text-subtle" />
          <input
            type="search"
            aria-label="Search students"
            placeholder="Search by name or email"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-11 w-full rounded-control border border-border-input bg-surface pr-3.5 pl-10 text-body placeholder:text-text-subtle focus-visible:-outline-offset-1 focus-visible:outline-[1.5px]"
          />
        </div>
      )}
      {shown.length === 0 && (
        <p role="status" className="py-8 text-center text-body text-text-secondary">
          {words && searchable ? "No student with this name or email." : filter === "attention" ? "Nobody needs your help right now." : "No students here yet."}
        </p>
      )}
      {/* the focus ring of a row needs some room at the edge of the scrolling list */}
      <ul aria-label={filterLabels[filter]} className="-mx-2 mt-1 max-h-[520px] overflow-y-auto px-2">
        {shown.map((status) => {
          const { student, reason, summary } = status;
          const { level, label, icon } = filter === "attention" ? listLook(status) : standingLook(status);
          return (
            <li key={student.id} className="border-t border-border first:border-t-0">
              <button
                type="button"
                onClick={() => onOpen(student.id)}
                className="group flex min-h-16 w-full items-center gap-3.5 py-3 text-left focus-visible:-outline-offset-2"
              >
                <Avatar name={nameFromEmail(student.name)} />
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-body font-semibold group-hover:underline">{student.name}</span>
                    <StatusChip level={level} icon={icon}>
                      {label}
                    </StatusChip>
                  </span>
                  <span className="text-caption text-text-muted">{(filter === "attention" && reason) || summary}</span>
                </span>
                <ChevronRight aria-hidden size={18} strokeWidth={1.5} className="shrink-0 text-text-subtle" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
