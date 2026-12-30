import { Avatar } from "@/components/Avatar/Avatar";
import { Button } from "@/components/Button/Button";
import { NumberCard, percentText } from "@/components/InstructorTraining/parts";
import { ProgressBar } from "@/components/ProgressBar/ProgressBar";
import { cardLook } from "@/components/StudentProfile/parts";
import { topics } from "@/lib/content";
import { formatDay } from "@/lib/dates";
import { courseScores, type QuestionResult, type readyForExam, type TestResults } from "@/lib/results";
import { FINAL_EXAM } from "@/lib/training-rules";

export type Ready = ReturnType<typeof readyForExam>;

const { passMark } = FINAL_EXAM;

/** The final exam in four numbers. */
export function ExamNumbers({ results: { taken, passed, score, noAttempts }, ready }: { results: TestResults; ready: number }) {
  const canTake = ready + taken.filter(({ passed: done, status }) => !done && status.state !== "noAttempts" && status.state !== "locked").length;
  return (
    <ul aria-label="The final exam in numbers" className="grid grid-cols-4 gap-4">
      <NumberCard label="Certified" value={`${passed}`} text="Passed the final exam" />
      <NumberCard label="Can take it now" value={`${canTake}`} text={`Passed all ${topics.length} topic tests`} />
      <NumberCard label="Average score" value={percentText(score)} text={`${taken.length} ${taken.length === 1 ? "student" : "students"} took it · pass mark ${passMark}%`}>
        <ProgressBar label="Average score" percent={score ?? 0} passMark={passMark} />
      </NumberCard>
      <NumberCard label="No attempts left" value={`${noAttempts}`} text={noAttempts ? "Needs your decision" : "Nobody is waiting for you"} />
    </ul>
  );
}

const SHOWN = 3;

export function ExamCards({ questions, ready, onSeeAll, onRemind }: { questions: QuestionResult[]; ready: Ready; onSeeAll: () => void; onRemind: () => void }) {
  const scores = courseScores(questions);
  const weakest = scores.at(-1);
  if (scores.length === 0 && ready.length === 0) return null;
  return (
    <div className="grid grid-cols-2 gap-6">
      {weakest && (
        <section aria-labelledby="by-course" className={`${cardLook} flex flex-col`}>
          <h2 id="by-course" className="text-heading">
            Score by course
          </h2>
          <p className="mt-1 text-caption text-text-muted">How the group did on each course’s questions in the exam. Strongest first.</p>
          <ol className="mt-4 mb-5 flex flex-col gap-3.5">
            {scores.map(({ course, percent }) => (
              <li key={course.id} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_44px] items-center gap-3 text-body-sm">
                <span className={course === weakest.course ? "font-semibold" : ""}>{course.title}</span>
                <ProgressBar label={`${course.title} in the final exam`} percent={percent} passMark={passMark} />
                <span className="text-right font-semibold">{percent}%</span>
              </li>
            ))}
          </ol>
          <p className="mt-auto border-t border-border pt-4 text-body-sm text-text-secondary">
            <strong className="font-semibold text-text">{weakest.course.title}</strong> causes most mistakes in the exam.
          </p>
        </section>
      )}
      <section aria-labelledby="ready" className={`${cardLook} flex flex-col`}>
        <h2 id="ready" className="text-heading">
          Ready, not started · {ready.length}
        </h2>
        <p className="mt-1 text-caption text-text-muted">{ready.length ? "Passed all topic tests but haven’t taken the exam yet." : "Everyone who can take the exam has started it."}</p>
        <ul className="mt-2 mb-2">
          {ready.slice(0, SHOWN).map(({ student, since }) => (
            <li key={student.id} className="flex min-h-14 items-center gap-3 border-t border-border py-2 first:border-t-0">
              <Avatar name={student.name} size={36} />
              <p className="flex flex-col gap-px">
                <span className="text-body-sm font-semibold">{student.name}</span>
                <span className="text-caption text-text-subtle">Ready since {formatDay(since)}</span>
              </p>
            </li>
          ))}
        </ul>
        {ready.length > 0 && (
          <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-3">
            <button type="button" onClick={onSeeAll} className="min-h-11 text-body-sm font-medium underline underline-offset-4">
              {ready.length === 1 ? "See details" : `See all ${ready.length}`}
            </button>
            <Button variant="secondary" size="desktop" onClick={onRemind}>
              Send reminder to {ready.length === 1 ? ready[0].student.firstName : ready.length}
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
