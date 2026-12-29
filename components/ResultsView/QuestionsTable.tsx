import { ArrowUpDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import { ProgressBar } from "@/components/ProgressBar/ProgressBar";
import { StatusChip } from "@/components/StatusChip/StatusChip";
import { cell, SmallTable } from "@/components/StudentProfile/parts";
import { Pages } from "@/components/StudentsView/Pages";
import type { Assessment } from "@/lib/assessment";
import { examTopicOf } from "@/lib/attempt-answers";
import type { QuestionResult } from "@/lib/results";

const ON_PAGE = 6;

export function QuestionsTable({ test, questions, onOpen }: { test: Assessment; questions: QuestionResult[]; onOpen: (questionId: string) => void }) {
  const [page, setPage] = useState(0);
  const [hardest, setHardest] = useState(false);
  const shown = Math.min(page, Math.ceil(questions.length / ON_PAGE) - 1);
  const list = hardest ? questions.toReversed() : questions;
  const isExam = !test.topic;
  return (
    <section aria-labelledby="questions" className="overflow-hidden rounded-card-lg border border-border bg-surface">
      <div className="flex items-center justify-between gap-4 px-6 pt-4">
        <h2 id="questions" className="text-heading">
          Questions
        </h2>
        <button
          type="button"
          onClick={() => {
            setHardest(!hardest);
            setPage(0);
          }}
          className="flex min-h-11 items-center gap-1.5 text-caption font-medium text-text-muted hover:text-text"
        >
          <span className="sr-only">Change the order: </span>
          {hardest ? "Hardest first" : "Most correct first"}
          <ArrowUpDown aria-hidden size={14} strokeWidth={1.75} />
        </button>
      </div>
      <p className="px-6 pb-2 text-caption text-text-muted">
        {`Each ${isExam ? "exam" : "test"} question, how many students got it right and the wrong answer they chose most. Open a question to see who got it wrong.`}
      </p>
      <div className="px-6">
        <SmallTable
          label={`${test.title} questions, ${hardest ? "hardest" : "most correct"} first`}
          heads={["Question", ...(isExam ? ["Topic"] : []), "Correct", "Most common mistake", "Hint"]}
          widths={["", ...(isExam ? ["w-[14%]"] : []), "w-[15%]", isExam ? "w-[20%]" : "w-[24%]", "w-[15%]"]}
          quiet={[isExam ? 4 : 3]}
        >
          {list.slice(shown * ON_PAGE, (shown + 1) * ON_PAGE).map(({ question, percent, common, hint }) => (
            <tr key={question.id} onClick={() => onOpen(question.id)} className="group cursor-pointer hover:bg-page">
              <th scope="row" className={`${cell} py-3.5 text-left font-semibold`}>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={(event) => {
                    event.stopPropagation();
                    onOpen(question.id);
                  }}
                  className="text-left group-hover:underline"
                >
                  {question.text}
                </button>
              </th>
              {isExam && <td className={cell}>{examTopicOf(question.id)?.title}</td>}
              <td className={cell}>
                <span className="flex items-center gap-2.5">
                  <span className="w-20">
                    <ProgressBar label={`Correct: ${question.text}`} percent={percent} />
                  </span>
                  <span className="font-semibold">{percent}%</span>
                </span>
              </td>
              <td className={`${cell} py-3.5`}>
                {common ? (
                  <span className="flex flex-col gap-px">
                    <span>{common.text}</span>
                    <span className="text-micro font-normal text-text-muted">{common.percent}% of students</span>
                  </span>
                ) : (
                  <span className="text-text-muted">No mistakes</span>
                )}
              </td>
              <td className={`${cell} pr-0`}>
                <span className="flex items-center justify-end gap-3">
                  {hint === "wording" && <StatusChip level="warning">Check wording</StatusChip>}
                  <ChevronRight aria-hidden size={16} strokeWidth={1.75} className="shrink-0 text-text-subtle" />
                </span>
              </td>
            </tr>
          ))}
        </SmallTable>
      </div>
      <Pages page={shown} total={questions.length} size={ON_PAGE} onPage={setPage} />
    </section>
  );
}
