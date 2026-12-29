import type { ReactNode } from "react";
import { CourseSwitcher } from "@/components/CourseSwitch/CourseSwitch";

/** The top of a tab: its name, the course the app shows and at most one button. */
export function TabHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <header className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="text-title-1">{title}</h1>
          <CourseSwitcher />
        </div>
        {action}
      </div>
      {description && <p className="text-body text-text-subtle">{description}</p>}
    </header>
  );
}
