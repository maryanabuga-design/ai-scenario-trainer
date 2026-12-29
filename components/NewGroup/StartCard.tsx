import { Plus } from "lucide-react";
import Image from "next/image";
import groups from "@/content/groups.json";

const { name: groupName, size, deadline } = groups.current;

const pictures = [
  { course: "Fire safety", src: "/images/course-fire-safety-exit.webp" },
  { course: "Electrical safety", src: "/images/course-electrical-safety.webp" },
  { course: "Working at height", src: "/images/course-first-aid-cabinet.webp" },
  { course: "Hazardous substances", src: "/images/course-flood-stairs.webp" },
];

/** The first thing on Overview until a student joins. */
export function StartCard({ invited, onAdd }: { invited: number; onAdd: () => void }) {
  return (
    <section aria-labelledby="start" className="grid grid-cols-2 items-center gap-10 rounded-sheet bg-text p-9 text-text-on-dark">
      <div className="flex flex-col items-start gap-5">
        <div className="flex flex-col gap-2.5">
          <p className="text-caption font-semibold text-text-on-dark-muted">
            {groupName} · {invited ? `${invited} invited, 0 joined` : "no students yet"}
          </p>
          <h2 id="start" className="text-display">
            {invited ? "Waiting for your students to join" : "Add your students to start the training"}
          </h2>
          <p className="text-body-lg text-text-on-dark-muted">
            {invited
              ? `We sent each student an email with a personal link. When they open it on their phone, they join ${groupName} and you’ll see their progress here.`
              : "Enter their work emails. Each student gets an email with a personal link to join on their phone. As soon as they join, you’ll see who is on track and who needs your help."}
          </p>
        </div>
        <ul className="flex flex-wrap gap-2">
          {[size, "Final exam", `Finish by ${deadline}`].map((fact) => (
            <li key={fact} className="rounded-tile bg-chip-on-dark px-2.5 py-1.5 text-caption font-medium">
              {fact}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex h-12 items-center gap-2 rounded-control bg-surface px-5 text-body font-semibold text-text hover:bg-fill-secondary focus-visible:outline-text-on-dark"
        >
          <Plus aria-hidden size={18} strokeWidth={1.75} />
          {invited ? "Add more students" : "Add students"}
        </button>
      </div>
      <ul aria-label="Courses in this training" className="grid grid-cols-2 gap-4">
        {pictures.map(({ course, src }) => (
          <li key={course} className="flex flex-col gap-2">
            <span className="relative h-28 overflow-hidden rounded-option">
              <Image src={src} alt="" fill sizes="240px" loading="eager" className="object-cover" />
            </span>
            <span className="text-caption font-medium">{course}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
