import { ArrowRight } from "lucide-react";
import { Button } from "@/components/Button/Button";
import { cardLook } from "@/components/StudentProfile/parts";
import type { Assessment } from "@/lib/assessment";
import type { CourseId } from "@/lib/content";
import { bands, type TestResults } from "@/lib/results";

/** Not passed is the light one of the two colours. The final exam is about all courses, so it has no accent. */
const looks: Record<CourseId | "exam", { passed: string; notPassed: string }> = {
  fire: { passed: "bg-course-fire-text", notPassed: "bg-course-fire-bar/40" },
  electrical: { passed: "bg-course-electrical-text", notPassed: "bg-course-electrical-bar/40" },
  height: { passed: "bg-course-height-text", notPassed: "bg-course-height-bar/40" },
  hazardous: { passed: "bg-course-hazardous-text", notPassed: "bg-course-hazardous-bar/40" },
  exam: { passed: "bg-text", notPassed: "bg-segment-off" },
};

const HEIGHT = 80;
const EMPTY = 4;

/** How many students are in each band of scores, with a line at the pass mark. */
export function ScoresCard({ test, results: { taken, bands: counts, close }, onSeeClose }: { test: Assessment; results: TestResults; onSeeClose: () => void }) {
  const look = looks[test.course?.id ?? "exam"];
  const most = Math.max(...counts);
  // the first column is everything under 50%, the others are 10 points wide; 12px between them
  const columns = (test.passMark - 40) / 10;
  return (
    <section aria-labelledby="scores" className={cardLook}>
      <h2 id="scores" className="text-heading">
        Scores
      </h2>
      <div className="relative mt-3 pt-6">
        <ol aria-label={`Best scores of ${taken.length} ${taken.length === 1 ? "student" : "students"}`} className="grid grid-cols-6 items-end gap-3">
          {bands.map(({ from, label }, index) => (
            <li key={label} className="flex flex-col-reverse items-center gap-2">
              <span className="text-micro font-normal text-text-muted">{label}</span>
              <span className="sr-only">: </span>
              <span className="flex w-full flex-col items-center gap-1.5">
                <span className="text-caption font-semibold">
                  {counts[index]}
                  <span className="sr-only">{counts[index] === 1 ? " student" : " students"}</span>
                </span>
                <span
                  aria-hidden
                  className={`w-full rounded-t-chip ${from >= test.passMark ? look.passed : look.notPassed}`}
                  style={{ height: counts[index] ? Math.max(EMPTY * 2, (counts[index] / most) * HEIGHT) : EMPTY }}
                />
              </span>
            </li>
          ))}
        </ol>
        <p className="absolute top-0 bottom-6 border-l-2 border-text pl-1.5 text-micro font-semibold" style={{ left: `calc((100% + 12px) * ${columns / bands.length} - 7px)` }}>
          Pass mark {test.passMark}%
        </p>
      </div>
      {close.length > 0 && (
        <div className="mt-4 flex items-center justify-between gap-4 border-t border-border pt-4">
          <p className="text-body-sm text-text-secondary">
            <strong className="font-semibold text-text">
              {`${close.length} ${close.length === 1 ? "student" : "students"} scored ${test.passMark - 10}–${test.passMark - 1}%`}
            </strong>{" "}
            {close.length === 1 ? "and is" : "and are"} close to passing.
            <br />A short revision before the next attempt usually helps to reach {test.passMark}%.
          </p>
          <Button variant="secondary" size="desktop" onClick={onSeeClose}>
            {close.length === 1 ? "See the student" : "See students"}
            <ArrowRight aria-hidden size={16} strokeWidth={1.75} />
          </Button>
        </div>
      )}
    </section>
  );
}
