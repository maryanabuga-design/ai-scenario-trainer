import { BookOpen, Search, Signpost } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Checkbox } from "@/components/Checkbox/Checkbox";
import { IconTile } from "@/components/IconTile/IconTile";
import { TileRow } from "@/components/TileRow/TileRow";
import { courses, type CourseId } from "@/lib/content";
import type { RevisionTask, StudentProgress } from "@/lib/progress";
import { taskKey } from "@/lib/revision-tasks";
import { percent } from "@/lib/scoring";

type Item = { task: RevisionTask; title: string; text: string; state: string; course: CourseId; topicId: string };

function itemsOf(progress: StudentProgress): Item[] {
  return courses.flatMap((course) =>
    course.topics.flatMap((topic) => {
      const shared = { course: course.id, topicId: topic.id };
      return [
        ...topic.lessons.map(({ id, title }): Item => {
          const { readAt, quiz } = progress.lessons[id] ?? {};
          const score = quiz?.firstScore ? ` · quiz ${percent(quiz.firstScore)}%` : "";
          return { ...shared, task: { kind: "quiz", id }, title, text: `Lesson with quiz · ${topic.title}`, state: readAt === undefined ? "Not read" : `Read${score}` };
        }),
        ...topic.scenarios.map(({ id, title, stepCount }): Item => {
          const score = progress.scenarios[id]?.firstScore;
          return { ...shared, task: { kind: "scenario", id }, title, text: `Scenario · ${topic.title} · ${stepCount} steps`, state: score ? `Done · ${percent(score)}%` : "Not started" };
        }),
      ];
    }),
  );
}

/** Lessons and scenarios of the whole training to pick from. */
export function AddTask({
  progress,
  firstCourse,
  tasks,
  picked,
  onPick,
}: {
  progress: StudentProgress;
  firstCourse?: CourseId;
  /** What the student will get already. */
  tasks: RevisionTask[];
  picked: RevisionTask[];
  onPick: (picked: RevisionTask[]) => void;
}) {
  const [search, setSearch] = useState("");
  const [course, setCourse] = useState<CourseId | null>(firstCourse ?? null);
  const input = useRef<HTMLInputElement>(null);
  const words = search.trim().toLowerCase();
  // the search looks in all courses
  const shown = itemsOf(progress).filter((item) => (words ? `${item.title} ${item.text}`.toLowerCase().includes(words) : !course || item.course === course));
  const isGiven = ({ task, topicId }: Item) =>
    tasks.some((given) => taskKey(given) === taskKey(task) || (task.kind === "quiz" && given.kind === "lessons" && given.id === topicId));

  useEffect(() => input.current?.focus(), []);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search aria-hidden size={18} strokeWidth={1.5} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-text-subtle" />
        <input
          ref={input}
          type="search"
          aria-label="Search lessons and scenarios"
          placeholder="Search lessons and scenarios"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-12 w-full rounded-control border border-border-input bg-surface pr-3.5 pl-10 text-body placeholder:text-text-subtle focus-visible:-outline-offset-1 focus-visible:outline-[1.5px]"
        />
      </div>
      <div role="group" aria-label="Course" className="flex flex-wrap gap-1.5">
        {[null, ...courses].map((item) => {
          const chosen = !words && (item?.id ?? null) === course;
          return (
            <button
              key={item?.id ?? "all"}
              type="button"
              aria-pressed={chosen}
              onClick={() => {
                setSearch("");
                setCourse(item?.id ?? null);
              }}
              className={`relative h-9 rounded-nav border px-3 text-caption font-medium after:absolute after:-inset-y-1 after:inset-x-0 ${chosen ? "border-text bg-text text-text-on-dark" : "border-border bg-surface hover:bg-surface-muted"}`}
            >
              {item?.title ?? "All courses"}
            </button>
          );
        })}
      </div>
      <ul aria-label="Lessons and scenarios" className="h-[min(400px,40dvh)] overflow-y-auto rounded-card border border-border px-3">
        {shown.map((item) => {
          const { task, title, text, state } = item;
          const given = isGiven(item);
          const checked = given || picked.some((other) => taskKey(other) === taskKey(task));
          return (
            <li key={taskKey(task)} className="border-t border-border first:border-t-0">
              <label className={`flex min-h-16 items-start gap-3 px-1 py-2.5 ${given ? "cursor-not-allowed" : "cursor-pointer"}`}>
                <Checkbox
                  label={`${task.kind === "quiz" ? "Lesson" : "Scenario"}: ${title}`}
                  checked={checked}
                  disabled={given}
                  onChange={() => onPick(checked ? picked.filter((other) => taskKey(other) !== taskKey(task)) : [...picked, task])}
                />
                <TileRow
                  tile={<IconTile icon={task.kind === "quiz" ? BookOpen : Signpost} tone={task.kind === "quiz" ? "lesson" : "scenario"} />}
                  height={44}
                  gap="gap-px"
                  end={<span className="text-micro font-normal text-text-muted">{given ? "Already in the tasks" : state}</span>}
                >
                  <span className={`text-body-sm font-semibold ${given ? "text-text-subtle" : ""}`}>{title}</span>
                  <span className="text-micro font-normal text-text-subtle">{text}</span>
                </TileRow>
              </label>
            </li>
          );
        })}
        {shown.length === 0 && (
          <li role="status" className="py-8 text-center text-body text-text-secondary">
            No lesson or scenario with this name.
          </li>
        )}
      </ul>
    </div>
  );
}
