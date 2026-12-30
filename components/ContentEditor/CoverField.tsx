import { ImageIcon } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/Button/Button";
import { coverOf, covers } from "@/lib/covers";

/** The picture of a lesson: one of the pictures of the app, or none. */
export function CoverField({ lessonId, cover, minutes, onChange }: { lessonId: string; cover?: string | null; minutes: number; onChange: (cover: string | null) => void }) {
  const [open, setOpen] = useState(false);
  const shown = coverOf({ id: lessonId, cover });
  const choices = [...Object.entries(covers), [null, "No picture"] as const];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <span className="relative flex h-18 w-29 shrink-0 items-center justify-center overflow-hidden rounded-control bg-surface-muted text-text-subtle">
          {shown ? <Image src={`/images/${shown.file}.webp`} alt="" fill sizes="232px" className="object-cover" /> : <ImageIcon aria-hidden size={24} strokeWidth={1.5} />}
        </span>
        <div className="flex flex-1 flex-col items-start gap-1.5">
          <span className="text-body-sm font-semibold">Cover</span>
          <Button variant="secondary" size="desktop" aria-expanded={open} onClick={() => setOpen(!open)}>
            <ImageIcon aria-hidden size={16} strokeWidth={1.75} />
            {shown ? "Change cover" : "Choose a cover"}
          </Button>
        </div>
        <p className="text-caption text-text-muted">{`About ${minutes} min to read`}</p>
      </div>
      {open && (
        <fieldset className="grid grid-cols-4 gap-2.5 rounded-option bg-page p-3">
          <legend className="sr-only">Choose a cover</legend>
          {choices.map(([file, text]) => {
            const chosen = (shown?.file ?? null) === file;
            return (
              <label
                key={text}
                className={`relative flex h-20 cursor-pointer items-center justify-center overflow-hidden rounded-control bg-surface text-caption outline-offset-2 has-focus-visible:outline-2 has-focus-visible:outline-focus-ring ${chosen ? "ring-2 ring-text ring-offset-2" : ""}`}
              >
                <input type="radio" name="cover" checked={chosen} onChange={() => onChange(file)} className="sr-only" />
                {file ? <Image src={`/images/${file}.webp`} alt={text} fill sizes="240px" className="object-cover" /> : text}
              </label>
            );
          })}
        </fieldset>
      )}
    </div>
  );
}
