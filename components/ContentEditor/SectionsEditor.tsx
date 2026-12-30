import { Field } from "@/components/InstructorTraining/Field";
import { RowsEditor } from "./RowsEditor";
import type { LessonFormState } from "./useLessonForm";

export function SectionsEditor({ sections: { checked, ...rest } }: { sections: LessonFormState["sections"] }) {
  const { onChange } = rest;
  return (
    <RowsEditor name="Section" titleOf={({ heading }) => heading || "No heading yet"} deleteText={({ heading }) => `${heading.trim() ? `“${heading.trim()}”` : "This section"} and its text will be removed from this lesson.`} {...rest}>
      {(row) => {
        const change = (part: Partial<typeof row>) => onChange((rows) => rows.map((other) => (other.key === row.key ? { ...other, ...part } : other)));
        return (
          <>
            <Field label="Heading" maxLength={80} value={row.heading} onChange={(heading) => change({ heading })} error={checked && !row.heading.trim() && "Write a heading."} />
            <Field label="Text" rows={4} maxLength={1000} value={row.text} onChange={(text) => change({ text })} error={checked && !row.text.trim() && "Write the text of the section."} />
          </>
        );
      }}
    </RowsEditor>
  );
}
