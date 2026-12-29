import { NumberCard, percentText } from "@/components/InstructorTraining/parts";
import { ProgressBar } from "@/components/ProgressBar/ProgressBar";
import type { Assessment } from "@/lib/assessment";
import type { TestResults } from "@/lib/results";

/** A topic test in four numbers. */
export function TestNumbers({ test, results: { taken, passed, score, triesToPass, noAttempts } }: { test: Assessment; results: TestResults }) {
  return (
    <ul aria-label="The test in numbers" className="grid grid-cols-4 gap-4">
      <NumberCard label="Passed" value={`${passed} of ${taken.length}`} text="Students who took it" />
      <NumberCard label="Average score" value={percentText(score)} text={`Pass mark ${test.passMark}%`}>
        <ProgressBar label="Average score" percent={score ?? 0} passMark={test.passMark} />
      </NumberCard>
      <NumberCard label="Attempts to pass" value={triesToPass === null ? "–" : `${triesToPass}`} text="On average" />
      <NumberCard label="No attempts left" value={`${noAttempts}`} text={noAttempts === 1 ? "Student" : "Students"} />
    </ul>
  );
}
