import type { CourseAccent } from "@/components/CourseChip/CourseChip";

const strokes: Record<CourseAccent, string> = {
  fire: "stroke-course-fire-bar",
  electrical: "stroke-course-electrical-bar",
  height: "stroke-course-height-bar",
  hazardous: "stroke-course-hazardous-bar",
};

/** How much of one task is done, with the number inside. */
export function ProgressRing({ percent, course }: { percent: number; course: CourseAccent }) {
  const value = Math.round(percent);
  const circle = { cx: 18, cy: 18, r: 14, fill: "none", strokeWidth: 4 };
  return (
    <span role="img" aria-label={`${value}% done`} className="relative flex size-14 shrink-0 items-center justify-center">
      <svg aria-hidden viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
        <circle {...circle} className="stroke-track" />
        {value > 0 && (
          <circle
            {...circle}
            pathLength={100}
            strokeDasharray={`${value} 100`}
            strokeLinecap="round"
            className={strokes[course]}
          />
        )}
      </svg>
      <span className="relative text-caption font-semibold">{value}%</span>
    </span>
  );
}
