import type { CourseAccent } from "@/components/CourseChip/CourseChip";

const fills = {
  black: "bg-text",
  fire: "bg-course-fire-bar",
  electrical: "bg-course-electrical-bar",
  height: "bg-course-height-bar",
  hazardous: "bg-course-hazardous-bar",
};

export function ProgressBar({
  label,
  percent,
  fill = "black",
  onTint = false,
  onDark = false,
  passMark,
  thick = false,
}: {
  /** What is measured, for example "Fire safety progress". */
  label: string;
  percent: number;
  fill?: "black" | CourseAccent;
  /** A white track, for a bar on a course colour. */
  onTint?: boolean;
  /** A white bar, on black. */
  onDark?: boolean;
  /** The pass mark in percent, drawn as a black line. */
  passMark?: number;
  /** 10px instead of 6px, for the main score of a screen. */
  thick?: boolean;
}) {
  const value = Math.round(Math.min(100, Math.max(0, percent)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className={`relative w-full rounded-chip ${thick ? "h-2.5" : "h-1.5"} ${onDark ? "bg-track-on-dark" : onTint ? "bg-surface" : "bg-track"}`}
    >
      <div className={`h-full rounded-chip ${onDark ? "bg-surface" : fills[fill]}`} style={{ width: `${value}%` }} />
      {passMark !== undefined && (
        <div aria-hidden className="absolute -inset-y-1 w-0.5 bg-text" style={{ left: `${passMark}%` }} />
      )}
    </div>
  );
}
