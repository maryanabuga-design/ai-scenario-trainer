"use client";

import { Download, FileText, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { Button, ButtonLink } from "@/components/Button/Button";
import { IconTile } from "@/components/IconTile/IconTile";
import { NumberTile } from "@/components/InstructorTraining/parts";
import { FieldError } from "@/components/TextField/TextField";
import { cardLook } from "@/components/StudentProfile/parts";
import { placeName } from "@/lib/content-drafts";
import { addQuestionsHref, contentHref, QUESTIONS_TEMPLATE } from "@/lib/instructor-routes";
import { fileError } from "@/lib/question-form";
import { AddHeader, NoPlace, placeKind, usePlace } from "./usePlace";

const steps = [
  { title: "Download the template", text: "A spreadsheet with all the columns and an example." },
  { title: "Fill in your questions", text: "One question per row. The second sheet explains each column." },
  { title: "Upload it here", text: "We check every row and show what to fix before anything is added." },
];

export function UploadFileView() {
  const place = usePlace();
  const router = useRouter();
  const [file, setFile] = useState<{ name: string; size: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(
    () => () => {
      setFile(null);
      setError(null);
    },
    [],
  );

  if (!place) return <NoPlace />;

  function take(files: FileList | null) {
    const next = files?.[0];
    if (!next) return;
    const problem = fileError(next);
    setError(problem);
    setFile(problem ? null : { name: next.name, size: next.size });
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setOver(false);
    take(event.dataTransfer.files);
  }

  return (
    <>
      <AddHeader place={place} title="Upload your file" text={`Questions for the ${placeKind(place)}: ${placeName(place)}.`} />
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start gap-6">
        <section aria-label="Your file" className={cardLook}>
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={drop}
            className={`flex min-h-80 flex-col items-center justify-center gap-3 rounded-option border-2 border-dashed p-6 text-center ${over ? "border-text bg-surface-muted" : "border-border-control bg-page"}`}
          >
            <IconTile icon={file ? FileText : Upload} size={64} />
            <h2 role={file ? "status" : undefined} className="text-title-3 wrap-anywhere">
              {file ? file.name : "Drag your file here"}
            </h2>
            <p className="text-body-sm text-text-muted">{file ? `${Math.max(1, Math.round(file.size / 1024))} KB` : "or"}</p>
            <div className="flex gap-2">
              <Button variant={file ? "secondary" : "primary"} size="desktop" onClick={() => input.current?.click()}>
                {file ? "Choose another file" : "Choose a file"}
              </Button>
              {file && (
                <Button variant="secondary" size="desktop" aria-label="Remove the file" onClick={() => setFile(null)}>
                  <Trash2 aria-hidden size={18} strokeWidth={1.75} />
                </Button>
              )}
            </div>
            <input
              ref={input}
              type="file"
              aria-label="Your file"
              accept=".xlsx,.csv"
              hidden
              onChange={(event) => {
                take(event.target.files);
                // the same file can be chosen again
                event.target.value = "";
              }}
            />
            {error && (
              <div role="alert">
                <FieldError id="file-error">{error}</FieldError>
              </div>
            )}
            <p className="text-caption text-text-muted">Excel (.xlsx) or CSV, up to 5 MB</p>
          </div>
        </section>
        <section aria-labelledby="template" className={`${cardLook} flex flex-col gap-4`}>
          <div className="flex items-start gap-3">
            <IconTile icon={FileText} />
            <h2 id="template" className="py-[calc((2.5rem-1lh)/2)] text-title-3">
              Use our template
            </h2>
          </div>
          <ol className="flex flex-col gap-3.5">
            {steps.map(({ title, text }, index) => (
              <li key={title} className="flex items-start gap-3">
                <NumberTile round>{index + 1}</NumberTile>
                <span className="flex flex-col gap-0.5">
                  <span className="text-body-sm font-semibold">{title}</span>
                  <span className="text-caption text-text-muted">{text}</span>
                </span>
              </li>
            ))}
          </ol>
          <a href={QUESTIONS_TEMPLATE} download className="flex h-11 items-center justify-center gap-2 rounded-control bg-fill-secondary text-body font-medium hover:bg-border-strong">
            <Download aria-hidden size={18} strokeWidth={1.75} />
            Download the template
          </a>
        </section>
      </div>
      <div className="flex items-center gap-4 rounded-card-lg border border-border bg-surface p-5">
        <ButtonLink href={contentHref} variant="secondary" size="desktop">
          Back
        </ButtonLink>
        <p className="ml-auto max-w-[480px] text-right text-caption text-text-muted">
          {file ? "Demo: your file stays on your computer and is not read. Next you see the check of an example file." : "Choose a file to continue."}
        </p>
        <Button size="desktop" disabled={!file} onClick={() => router.push(addQuestionsHref("upload/check", place))}>
          Upload and check
        </Button>
      </div>
    </>
  );
}
