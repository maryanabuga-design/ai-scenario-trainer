import { useRef, useState } from "react";
import type { LessonEdit } from "@/lib/content";
import { minutesToRead } from "@/lib/lesson-text";

export type SectionRow = LessonEdit["sections"][number] & { key: number };

export const emptyLesson: LessonEdit = { title: "", intro: "", minutes: 1, remember: [], sections: [{ heading: "", text: "" }] };

const isEmpty = ({ heading, text }: { heading: string; text: string }) => !heading.trim() || !text.trim();

/** The texts of a lesson in a form, the same in Training and in Content. */
export function useLessonForm(lesson: LessonEdit) {
  const [title, setTitle] = useState(lesson.title);
  const [intro, setIntro] = useState(lesson.intro);
  const [points, setPoints] = useState(lesson.remember.join("\n"));
  const [cover, setCover] = useState(lesson.cover);
  const [sections, setSections] = useState<SectionRow[]>(() => lesson.sections.map((section, key) => ({ ...section, key })));
  const [openKey, setOpenKey] = useState<number | null>(0);
  const [checked, setChecked] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const nextKey = useRef(lesson.sections.length);

  const texts = { title: title.trim(), intro: intro.trim(), remember: points.split("\n").map((line) => line.trim()).filter(Boolean) };
  const cleanSections = sections.map(({ heading, text }) => ({ heading: heading.trim(), text: text.trim() }));
  const all = ({ title: name, intro: start, remember, sections: list, cover: picture }: Omit<LessonEdit, "minutes">) =>
    JSON.stringify([name, start, remember, list.map(({ heading, text }) => [heading, text]), picture]);
  const next = { ...texts, sections: cleanSections, ...(cover !== undefined && { cover }) };
  const changed = all(next) !== all(lesson);
  const edit: LessonEdit = { ...next, minutes: changed ? minutesToRead(next) : lesson.minutes };

  return {
    form,
    edit,
    changed,
    title: { value: title, onChange: setTitle, error: checked && !texts.title && ("Write a title." as const) },
    intro: { value: intro, onChange: setIntro, error: checked && !texts.intro && ("Write one or two sentences." as const) },
    points: { value: points, onChange: setPoints, error: checked && texts.remember.length === 0 && ("Write at least one key point." as const) },
    cover: { value: cover, onChange: setCover },
    sections: {
      rows: sections,
      onChange: setSections,
      openKey,
      onOpen: setOpenKey,
      checked,
      onAdd() {
        const key = nextKey.current++;
        setSections([...sections, { key, heading: "", text: "" }]);
        setChecked(false);
        return key;
      },
    },
    /** True when nothing is missing. If not, the focus goes to the first mistake. */
    check() {
      const empty = sections.find(isEmpty);
      if (texts.title && texts.intro && texts.remember.length > 0 && !empty) return true;
      setChecked(true);
      if (empty) setOpenKey(empty.key);
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return false;
    },
  };
}

export type LessonFormState = ReturnType<typeof useLessonForm>;
