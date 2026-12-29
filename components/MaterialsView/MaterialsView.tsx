"use client";

import { ChevronRight, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { ProgressBar } from "@/components/ProgressBar/ProgressBar";
import { useStudent } from "@/components/StudentGate/StudentGate";
import { TabHeader } from "@/components/TabHeader/TabHeader";
import { TopicPicture } from "@/components/TopicPicture/TopicPicture";
import { courses, findCourse, type Course, type Topic } from "@/lib/content";
import { formatDay } from "@/lib/dates";
import { demoNow } from "@/lib/demo-date";
import { lessonsDone, topicTestStatus, type StudentProgress } from "@/lib/progress";
import { lessonHref, topicHref } from "@/lib/routes";
import { percent } from "@/lib/scoring";
import { topicFilter, type TopicFilter } from "@/lib/topic-step";

const filters: { id: TopicFilter | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "inProgress", label: "In progress" },
  { id: "notStarted", label: "Not started" },
  { id: "done", label: "Done" },
];

const minutesOf = (topic: Topic) => topic.lessons.reduce((sum, { minutes }) => sum + minutes, 0);

export function MaterialsView() {
  const { progress } = useStudent();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<TopicFilter | "all">("all");
  const course = findCourse(progress.courseId) ?? courses[0];
  const words = search.trim().toLowerCase();
  const shown = course.topics.filter((topic) => filter === "all" || topicFilter(progress, topic) === filter);
  const lessons = course.topics.reduce((sum, topic) => sum + topic.lessons.length, 0);
  const minutes = course.topics.reduce((sum, topic) => sum + minutesOf(topic), 0);

  return (
    <div className="flex flex-col">
      <TabHeader title="Materials" />
      <p className="mt-2.5 text-body-sm text-text-body">{course.summary}</p>
      <p className="mt-1.5 text-caption text-text-subtle">
        {course.topics.length} topics · {lessons} lessons · {minutes} min
      </p>
      <div className="relative mt-4">
        <Search aria-hidden size={20} strokeWidth={1.5} className="absolute top-3.5 left-3.5 text-text-subtle" />
        <input
          type="search"
          aria-label="Search topics and lessons in all courses"
          placeholder="Search all courses"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-12 w-full rounded-control border border-border-input bg-surface pr-4 pl-11 text-body-lg placeholder:text-text-subtle focus-visible:outline-[1.5px] focus-visible:-outline-offset-1"
        />
      </div>
      {words ? (
        <SearchResults words={words} search={search.trim()} />
      ) : (
        <>
          <div role="group" aria-label="Filter topics" className="mt-3 flex flex-wrap gap-2">
            {filters.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={filter === id}
                onClick={() => setFilter(id)}
                className={`h-11 rounded-nav border px-3.5 text-body-sm ${filter === id ? "border-text bg-text font-medium text-text-on-dark" : "border-border bg-surface hover:bg-surface-muted"}`}
              >
                {label}
              </button>
            ))}
          </div>
          {shown.length > 0 ? (
            <ul className="mt-4 flex flex-col gap-3">
              {shown.map((topic, index) => (
                <li key={topic.id}>
                  <TopicCard topic={topic} course={course} progress={progress} eager={index < 2} />
                </li>
              ))}
            </ul>
          ) : (
            <p role="status" className="mt-6 text-body text-text-secondary">
              No topics here yet. Choose All to see every topic.
            </p>
          )}
        </>
      )}
    </div>
  );
}

function statusLine(progress: StudentProgress, topic: Topic) {
  const status = topicTestStatus(progress, topic, demoNow());
  if (status.state === "passed") return `Passed · ${percent(status.score)}%`;
  const done = lessonsDone(progress, topic);
  const total = topic.lessons.length;
  if (done < total) {
    return topicFilter(progress, topic) === "notStarted" ? "Not started" : `In progress · ${done} of ${total} lessons`;
  }
  switch (status.state) {
    case "waiting":
      return `Lessons done · next try ${formatDay(status.opensAt)}`;
    case "noAttempts":
      return "Lessons done · no tries left";
    case "revision":
      return "Lessons done · revision tasks to do";
    default:
      return "Lessons done · topic test open";
  }
}

function TopicCard({ topic, course, progress, eager }: { topic: Topic; course: Course; progress: StudentProgress; eager: boolean }) {
  const total = topic.lessons.length;
  const done = percent({ correct: lessonsDone(progress, topic), total });
  return (
    <Link
      href={topicHref(topic.id)}
      className="flex flex-col gap-3.5 rounded-card-lg border border-border bg-surface px-3 pt-3 pb-4 hover:bg-surface-muted"
    >
      <TopicPicture topicId={topic.id} course={course.id} eager={eager} />
      <span className="flex flex-col gap-2.5 px-1">
        <span className="flex flex-col gap-1">
          <h2 className="truncate text-heading">{topic.title}</h2>
          <span className="text-caption text-text-subtle">
            {minutesOf(topic)} min · {total} lessons
          </span>
        </span>
        <span className="flex items-center gap-2.5">
          <ProgressBar label={`${topic.title} lessons done`} percent={done} fill={course.id} />
          <span aria-hidden className="min-w-9 text-right text-caption font-semibold">
            {done}%
          </span>
        </span>
        <span className="text-caption text-text-subtle">{statusLine(progress, topic)}</span>
      </span>
    </Link>
  );
}

function SearchResults({ words, search }: { words: string; search: string }) {
  const matches = (text: string) => text.toLowerCase().includes(words);
  const found = courses.flatMap((course) =>
    course.topics.flatMap((topic) => [
      ...(matches(topic.title) ? [{ id: topic.id, title: topic.title, place: `Topic · ${course.title}`, href: topicHref(topic.id) }] : []),
      ...topic.lessons
        .filter(({ title }) => matches(title))
        .map(({ id, title }) => ({ id, title, place: `Lesson · ${topic.title} · ${course.title}`, href: lessonHref(id) })),
    ]),
  );
  return (
    <section aria-label="Search results" className="mt-4 flex flex-col gap-3">
      <p role="status" className="text-caption text-text-subtle">
        {found.length === 1 ? "1 result" : `${found.length} results`} in all courses
      </p>
      {found.length === 0 ? (
        <EmptyState icon={Search}>{`Nothing found for “${search}”. Try another word.`}</EmptyState>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-card-lg border border-border bg-surface">
          {found.map(({ id, title, place, href }) => (
            <li key={id}>
              <Link
                href={href}
                className="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-surface-muted focus-visible:-outline-offset-2"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-body font-semibold">{title}</span>
                  <span className="text-caption text-text-subtle">{place}</span>
                </span>
                <ChevronRight aria-hidden size={18} strokeWidth={1.5} className="shrink-0 text-text-subtle" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
