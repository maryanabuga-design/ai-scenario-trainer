"use client";

import { BookOpen, Calendar, ChevronLeft, ChevronRight, ClipboardCheck, Signpost } from "lucide-react";
import Link from "next/link";
import { IconTile } from "@/components/IconTile/IconTile";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { findCourse } from "@/lib/content";
import { deadlineDay, timeLeft } from "@/lib/dates";
import { demoNow } from "@/lib/demo-date";
import { courseTasks, type Task } from "@/lib/tasks";

const icons = { test: ClipboardCheck, scenario: Signpost, lessons: BookOpen, topic: BookOpen };

export function TasksView() {
  const { progress } = useStudent();
  const course = findCourse(progress.courseId);
  const now = demoNow();
  const tasks = course ? courseTasks(progress, course, now) : [];
  return (
    <>
      <header className="-ml-2.5 flex items-center gap-2">
        <Link href="/" aria-label="Back to Home" className="flex size-11 items-center justify-center rounded-control">
          <ChevronLeft aria-hidden size={22} strokeWidth={1.5} />
        </Link>
        <h1 className="text-title-2">Your tasks</h1>
      </header>
      <p className="-mt-2 text-body-sm text-text-muted">
        {course?.title} · most urgent first. Tap one to start or carry on.
      </p>
      <div className="-mt-2 flex items-center gap-2.5 rounded-option border border-border bg-surface px-3 py-2.5">
        <Calendar aria-hidden size={20} strokeWidth={1.5} className="shrink-0" />
        <p className="flex-1 text-body-sm font-medium">All due {deadlineDay()}</p>
        <p className="rounded-tile bg-text px-2 py-1 text-micro font-semibold text-text-on-dark">{timeLeft(now)}</p>
      </div>
      {tasks.length === 0 && (
        <p className="text-body text-text-secondary">Nothing is open in this course right now. Choose another course on Home.</p>
      )}
      <TaskList id="in-progress" title="In progress" tasks={tasks.filter((task) => task.inProgress)} />
      <TaskList id="ready" title="Ready for you" tasks={tasks.filter((task) => !task.inProgress)} />
    </>
  );
}

function TaskList({ id, title, tasks }: { id: string; title: string; tasks: Task[] }) {
  if (tasks.length === 0) return null;
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <h2 id={id} className="text-caption font-semibold text-text-muted">
        {title}
      </h2>
      <ul className="divide-y divide-border overflow-hidden rounded-card-lg border border-border bg-surface">
        {tasks.map((task) => (
          <li key={task.id}>
            <Link
              href={task.href}
              className="flex min-h-19.5 items-center gap-3 px-4 py-3 hover:bg-surface-muted focus-visible:-outline-offset-2"
            >
              <IconTile icon={icons[task.kind]} size={48} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-body font-semibold">{task.title}</span>
                <span className="text-caption text-text-subtle">{task.action}</span>
              </span>
              <ChevronRight aria-hidden size={18} strokeWidth={1.5} className="shrink-0 text-text-subtle" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
