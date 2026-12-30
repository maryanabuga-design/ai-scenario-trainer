"use client";

import { BookOpen, Calendar, MessageCircle, Shield, Target, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useId, useState } from "react";
import { Button } from "@/components/Button/Button";
import { DesktopDialog } from "@/components/Dialog/DesktopDialog";
import { IconTile } from "@/components/IconTile/IconTile";
import { RowEnd, TileRow } from "@/components/TileRow/TileRow";
import type { ToastMessage } from "@/components/Toast/Toast";
import { courses } from "@/lib/content";
import { deadlineDay } from "@/lib/dates";
import { DeadlineForm, OtherForm, RulesForm } from "./EditForms";
import { TopicsForm, topicNotes, type TopicAction } from "./TopicsForm";

export type EditSection = "deadline" | "topics" | "rules" | "other";

/** The open dialog and the message after a change, for the pages that can edit the training. */
export function useEditTraining() {
  const [section, setSection] = useState<EditSection | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const close = useCallback(() => setSection(null), []);
  const hideToast = useCallback(() => setToast(null), []);

  // Next.js keeps the page after leaving it: come back to it with nothing open
  useEffect(
    () => () => {
      setSection(null);
      setToast(null);
    },
    [],
  );
  return {
    section,
    start: setSection,
    close,
    toast,
    say: setToast,
    hideToast,
    saved: (message: ToastMessage) => {
      setSection(null);
      setToast(message);
    },
  };
}

/** What every form of the dialog gets. A form draws its fields and gives back what to do on "Save changes". */
export type FormProps = {
  now: number;
  /** The button of the dialog submits the form with this id. */
  formId: string;
  onSaved: (message: ToastMessage) => void;
};

const notes = {
  deadline: "Students get a notification with the new date.",
  rules: "Students see the change right away and get a notification.",
  other: "When it’s done, students see the change and get a notification.",
};

export function EditTrainingDialog({
  first,
  courseId,
  now,
  onClose,
  onSaved,
}: {
  first: EditSection;
  /** Opened from a course: only its topics can change. */
  courseId?: string;
  now: number;
  onClose: () => void;
  onSaved: (message: ToastMessage) => void;
}) {
  const id = useId();
  const [section, setSection] = useState(first);
  const [action, setAction] = useState<TopicAction>("add");
  const options: { id: EditSection; icon: LucideIcon; title: string; text: string }[] = [
    { id: "deadline", icon: Calendar, title: "Deadline", text: `One date for all ${courses.length} courses. Now ${deadlineDay()}.` },
    { id: "topics", icon: BookOpen, title: "Courses and topics", text: "Add or remove topics, change their order" },
    { id: "rules", icon: Target, title: "Rules for topic tests and the final exam", text: "Questions, time, pass mark or attempts" },
    { id: "other", icon: MessageCircle, title: "Something else", text: "Describe it in your own words" },
  ];
  const form: FormProps = { now, formId: `${id}-form`, onSaved };
  const other = section === "other";
  return (
    <DesktopDialog
      open
      onClose={onClose}
      width="large"
      closeButton
      title="Edit training"
      text={other ? "Tell us what you need. The Scenario Trainer team helps with changes the app can’t make yet." : "Changes apply right away. Your students get a notification."}
      actions={
        <>
          <span className="mr-auto">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
          </span>
          <Button type="submit" form={form.formId}>
            {other ? "Send" : "Save changes"}
          </Button>
        </>
      }
    >
      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-body font-semibold">What do you want to change?</legend>
        {options.map(({ id: value, icon, title, text }) => {
          const chosen = value === section;
          return (
            <label
              key={value}
              className={`flex cursor-pointer items-start gap-3 rounded-option border p-3 pr-4 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-text ${chosen ? "border-text" : "border-border hover:bg-page"}`}
            >
              <input
                type="radio"
                name={`${id}-section`}
                checked={chosen}
                onChange={() => setSection(value)}
                className="sr-only"
              />
              <TileRow
                tile={<IconTile icon={icon} tone={chosen ? "black" : "neutral"} />}
                height={42}
                end={
                  <RowEnd>
                    <span aria-hidden className={`size-5.5 shrink-0 rounded-full border-2 ${chosen ? "border-[7px] border-text" : "border-border-control"}`} />
                  </RowEnd>
                }
              >
                <span className="text-body font-semibold">{title}</span>
                <span className="text-caption text-text-muted">{text}</span>
              </TileRow>
            </label>
          );
        })}
      </fieldset>
      <div className="flex flex-col gap-4 rounded-option bg-page p-4">
        {section === "deadline" && <DeadlineForm {...form} />}
        {section === "topics" && <TopicsForm {...form} courseId={courseId} action={action} onAction={setAction} />}
        {section === "rules" && <RulesForm {...form} />}
        {other && <OtherForm {...form} />}
      </div>
      <div className="flex items-start gap-3">
        <IconTile icon={Shield} />
        <p className="flex min-h-10 items-center text-caption text-text-secondary">
          {section === "topics" ? topicNotes[action] : notes[section]}
        </p>
      </div>
    </DesktopDialog>
  );
}
