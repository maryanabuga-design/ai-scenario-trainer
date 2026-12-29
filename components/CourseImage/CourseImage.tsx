import { FlaskConical } from "lucide-react";
import Image from "next/image";
import { courseLooks, type CourseAccent } from "@/components/CourseChip/CourseChip";

/** The design has no illustration for Hazardous substances: it shows an icon on the course colour. */
const pictures: Record<CourseAccent, string | null> = {
  fire: "/images/course-fire-safety-exit.webp",
  electrical: "/images/course-electrical-safety.webp",
  height: "/images/course-first-aid-cabinet.webp",
  hazardous: null,
};

const sizes = {
  28: { box: "size-7 rounded-tile", icon: 16 },
  48: { box: "size-12 rounded-control", icon: 22 },
  72: { box: "size-18 rounded-card", icon: 32 },
};

/** Decorative: the course name is always written next to it. The 72px one stands on the course colour. */
export function CourseImage({ course, size }: { course: CourseAccent; size: keyof typeof sizes }) {
  const picture = pictures[course];
  const { box, icon } = sizes[size];
  return (
    <span
      aria-hidden
      className={`relative flex shrink-0 items-center justify-center overflow-hidden ${box} ${size === 72 ? "bg-surface" : courseLooks[course]}`}
    >
      {picture ? (
        <Image src={picture} alt="" fill sizes={`${size}px`} className="object-cover" />
      ) : (
        <FlaskConical size={icon} strokeWidth={1.5} />
      )}
    </span>
  );
}
