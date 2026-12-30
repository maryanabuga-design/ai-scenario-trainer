import { X } from "lucide-react";
import { LessonText } from "@/components/LessonView/LessonText";
import { PanelButton, SidePanel } from "@/components/SidePanel/SidePanel";
import type { Lesson } from "@/lib/content";

/** The lesson as the student sees it, also with changes that are not saved yet. */
export function LessonPreview({ lesson, onClose }: { lesson: Lesson | null; onClose: () => void }) {
  return (
    <SidePanel open={lesson !== null} onClose={onClose} labelledBy="preview">
      <div className="flex items-center justify-between gap-3">
        <h2 id="preview" className="text-heading">
          As a student sees it
        </h2>
        <PanelButton icon={X} label="Close" onClick={onClose} />
      </div>
      {lesson && (
        <div className="rounded-card-lg border border-border bg-page px-4 pb-6">
          <LessonText lesson={lesson} />
        </div>
      )}
    </SidePanel>
  );
}
