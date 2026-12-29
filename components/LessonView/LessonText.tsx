import { CircleQuestionMark, Clock, Lightbulb, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { Fragment } from "react";
import { IconTile } from "@/components/IconTile/IconTile";
import type { Lesson } from "@/lib/content";

/** The lessons that have an illustration in the design. It stands after the first section. */
const pictures: Record<string, { file: string; alt: string }> = {
  "moving-through-smoke": { file: "lesson-moving-through-smoke", alt: "A person crouches below the smoke and moves along the wall to the exit" },
  "before-the-water-rises": { file: "lesson-flood-lobby", alt: "Two people wait in a lobby as water comes in, next to the stairs and a lift" },
  "moving-to-higher-ground": { file: "lesson-flood-lobby", alt: "Two people wait in a lobby as water comes in, next to the stairs and a lift" },
  "safe-distance-from-panels": { file: "electrical-frayed-cable", alt: "" },
};

/** A lesson as the student reads it. The instructor sees the same as a preview. */
export function LessonText({ lesson }: { lesson: Lesson }) {
  const picture = pictures[lesson.id];
  return (
    <>
      <h1 className="mt-4.5 text-title-1">{lesson.title}</h1>
      <p className="mt-2 text-body text-text-secondary">{lesson.summary}</p>
      <div className="mt-3.5 flex flex-wrap gap-2 border-b border-border pb-5.5">
        <Fact icon={Clock}>{`${lesson.minutes} min read`}</Fact>
        <Fact icon={CircleQuestionMark}>{`Ends with a quiz · ${lesson.quiz.length} questions`}</Fact>
      </div>
      <article className="mt-5.5 flex flex-col gap-3.5 text-body-lg text-text-body">
        <p>{lesson.intro}</p>
        {lesson.sections.map(({ heading, text }, index) => (
          <Fragment key={index}>
            <h2 className="mt-2.5 text-heading text-text">{heading}</h2>
            <p>{text}</p>
            {index === 0 && picture && (
              <div className="relative h-47.5 overflow-hidden rounded-card">
                <Image src={`/images/${picture.file}.webp`} alt={picture.alt} fill sizes="430px" className="object-cover" />
              </div>
            )}
          </Fragment>
        ))}
        <aside
          aria-labelledby="remember"
          className="mt-2.5 flex flex-col gap-3.5 rounded-card-lg border border-segment-off bg-track p-4.5"
        >
          <div className="flex items-center gap-3">
            <IconTile icon={Lightbulb} tone="white" />
            <div className="flex flex-col">
              <h2 id="remember" className="text-heading text-text">
                Remember
              </h2>
              <p className="text-caption text-text-muted">{lesson.remember.length} things to keep in mind</p>
            </div>
          </div>
          <ol className="flex flex-col gap-2.5 text-body">
            {lesson.remember.map((text, index) => (
              <li key={index} className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="flex size-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-text text-micro font-semibold text-text"
                >
                  {index + 1}
                </span>
                {text}
              </li>
            ))}
          </ol>
        </aside>
      </article>
    </>
  );
}

function Fact({ icon: Icon, children }: { icon: LucideIcon; children: string }) {
  return (
    <span className="flex h-8 items-center gap-1.5 rounded-nav bg-surface px-3 text-caption">
      <Icon aria-hidden size={16} strokeWidth={1.5} />
      {children}
    </span>
  );
}
