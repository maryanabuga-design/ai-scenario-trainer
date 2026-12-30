import { courses, type Course } from "@/lib/content";

/** Shows one course or all of them on an instructor page. */
export function CourseTabs({ course, onChoose }: { course?: Course; onChoose: (course?: Course) => void }) {
  return (
    <div className="-my-1 flex flex-wrap items-center gap-3">
      <span aria-hidden className="text-caption font-medium text-text-subtle">
        Showing
      </span>
      <div role="group" aria-label="Choose a course" className="inline-flex flex-wrap gap-0.5 rounded-control bg-track p-1">
        {[undefined, ...courses].map((item) => {
          const chosen = item?.id === course?.id;
          return (
            // 36px high in the design; the touch area is 44px
            <button
              key={item?.id ?? "all"}
              type="button"
              aria-pressed={chosen}
              onClick={() => onChoose(item)}
              className={`relative h-9 rounded-nav px-3.5 text-body-sm whitespace-nowrap after:absolute after:-inset-y-1 after:inset-x-0 ${chosen ? "bg-surface font-semibold text-switch-text shadow-switch" : "font-medium text-text-hover hover:text-text"}`}
            >
              {item?.title ?? "All courses"}
            </button>
          );
        })}
      </div>
    </div>
  );
}
