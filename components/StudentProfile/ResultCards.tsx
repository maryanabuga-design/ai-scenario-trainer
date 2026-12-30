import { Award, GraduationCap, Layers, Lock } from "lucide-react";
import { TestChip } from "@/components/GroupOverview/StudentPanel";
import { StatusChip } from "@/components/StatusChip/StatusChip";
import { Tooltip } from "@/components/Tooltip/Tooltip";
import { bestScore, FINAL_ID } from "@/lib/assessment";
import type { Course, Topic } from "@/lib/content";
import { dayName, formatDay } from "@/lib/dates";
import type { GroupStudent } from "@/lib/group-students";
import { studentAnswersHref } from "@/lib/instructor-routes";
import { finalExamStatus, topicTestStatus, type Attempt, type StudentProgress, type TestRecord } from "@/lib/progress";
import { isPass, percent, type Score } from "@/lib/scoring";
import { canGiveExtra } from "@/lib/student-status";
import { FINAL_EXAM, PASS_MARK, TOPIC_TEST } from "@/lib/training-rules";
import { cell, NotPassed, ProfileCard, ResultRow, SmallTable } from "./parts";

const NOTHING = "–";
const EXAM_TEXT = "One exam for the whole training, on all 4 courses.";

const usedText = ({ attempts, extra }: TestRecord, allowed: number) => `${Math.min(attempts.length, allowed)} of ${allowed}${extra ? " + 1 extra" : ""}`;

function ScoreTip({ score }: { score: Score }) {
  return <Tooltip text={`Best score in this test. Pass mark is ${score.passMark ?? TOPIC_TEST.passMark}%.`}>{`${percent(score)}%`}</Tooltip>;
}

function PassedChip() {
  return (
    <Tooltip text={`Passed: scored the pass mark or more. This test is done.`}>
      <StatusChip level="done">Passed</StatusChip>
    </Tooltip>
  );
}

function AttemptChip({ attempt: { finishedAt, score } }: { attempt: Attempt }) {
  if (finishedAt === undefined) return <StatusChip level="neutral">In progress</StatusChip>;
  return score && isPass(score) ? <PassedChip /> : <NotPassed />;
}

export function ExamCard({ student, now }: { student: GroupStudent; now: number }) {
  const { exam } = student.progress;
  const { state } = finalExamStatus(student.progress, now);
  const best = bestScore(exam);

  if (exam.attempts.length === 0) {
    return (
      <ProfileCard
        icon={Award}
        title="Final exam"
        text={
          state === "locked"
            ? `${EXAM_TEXT} It opens when every topic test in all 4 courses is passed, and has its own ${FINAL_EXAM.attempts} attempts. Passing it gives the certificate.`
            : `${EXAM_TEXT} It is open now, with its own ${FINAL_EXAM.attempts} attempts. Passing it gives the certificate.`
        }
      >
        <div>
          <TestChip status={finalExamStatus(student.progress, now)} now={now} />
        </div>
      </ProfileCard>
    );
  }

  const facts = [
    { label: "Result", value: state === "passed" ? "Passed" : "Not passed" },
    { label: "Best score", value: best ? `${percent(best)}%` : NOTHING },
    { label: "Attempts used", value: usedText(exam, FINAL_EXAM.attempts) },
  ];
  return (
    <ProfileCard icon={Award} title="Final exam" text={`${EXAM_TEXT} It has its own ${FINAL_EXAM.attempts} attempts. Click a row to see the answers.`}>
      <dl className="grid grid-cols-3 gap-3 rounded-option bg-track px-4 py-3">
        {facts.map(({ label, value }) => (
          <div key={label} className="flex flex-col gap-0.5">
            <dt className="text-micro font-normal text-text-secondary">{label}</dt>
            <dd className="text-body font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <SmallTable label="Final exam attempts" heads={["Attempt", "Date", "Score", "Result"]} widths={["w-[34%]", "", "w-[16%]", "w-[30%]"]} right={[2, 3]}>
        {exam.attempts.map((attempt, index) => (
          <ResultRow
            key={index}
            href={attempt.score && studentAnswersHref(student.id, FINAL_ID, index + 1)}
            title={index < FINAL_EXAM.attempts ? `Attempt ${index + 1}` : "Extra attempt"}
            middle={dayName(attempt.finishedAt ?? attempt.startedAt, now)}
            score={attempt.score ? `${percent(attempt.score)}%` : NOTHING}
            chip={<AttemptChip attempt={attempt} />}
          />
        ))}
        {canGiveExtra({ id: FINAL_ID, record: exam }) && state === "noAttempts" && (
          <ResultRow
            title="Extra attempt"
            middle={NOTHING}
            score={NOTHING}
            chip={
              <StatusChip level="neutral" icon={Lock}>
                Not allowed yet
              </StatusChip>
            }
          />
        )}
        {exam.extra && exam.attempts.length === FINAL_EXAM.attempts && (
          <ResultRow
            title="Extra attempt"
            middle={exam.extra.dueAt === undefined ? NOTHING : `Take by ${formatDay(exam.extra.dueAt)}`}
            score={NOTHING}
            chip={<TestChip status={finalExamStatus(student.progress, now)} now={now} />}
          />
        )}
      </SmallTable>
    </ProfileCard>
  );
}

export function TestsCard({ student, course, now }: { student: GroupStudent; course: Course; now: number }) {
  const { progress } = student;
  return (
    <ProfileCard icon={GraduationCap} title="Topic tests" text={`Topic tests in this course. Each test has its own ${TOPIC_TEST.attempts} attempts. Click a row to see the answers.`}>
      <SmallTable label={`Topic tests, ${course.title}`} heads={["Topic", "Attempts used", "Best score", "Result"]} widths={["w-[34%]", "", "w-[16%]", "w-[30%]"]} right={[2, 3]}>
        {course.topics.map((topic) => {
          const record = progress.tests[topic.id] ?? { attempts: [] };
          const status = topicTestStatus(progress, topic, now);
          const best = bestScore(record);
          const last = record.attempts.findLastIndex(({ score }) => score);
          return (
            <ResultRow
              key={topic.id}
              href={last < 0 ? undefined : studentAnswersHref(student.id, topic.id, last + 1)}
              title={topic.title}
              middle={usedText(record, TOPIC_TEST.attempts)}
              score={best ? <ScoreTip score={best} /> : NOTHING}
              chip={status.state === "passed" ? <PassedChip /> : <TestChip status={status} now={now} />}
            />
          );
        })}
      </SmallTable>
    </ProfileCard>
  );
}

const average = (scores: Score[]) => Math.round(scores.reduce((sum, score) => sum + percent(score), 0) / scores.length);

function learningOf({ lessons, scenarios }: StudentProgress, topic: Topic) {
  const read = topic.lessons.filter(({ id }) => lessons[id]?.readAt !== undefined).length;
  const quizzes = topic.lessons.flatMap(({ id }) => lessons[id]?.quiz?.firstScore ?? []);
  const tried = topic.scenarios.flatMap(({ id }) => scenarios[id]?.firstScore ?? []);
  const score = average(tried);
  return [
    `${read} of ${topic.lessons.length}`,
    `${quizzes.length} of ${topic.lessons.length}${quizzes.length ? ` · ${average(quizzes)}%` : ""}`,
    tried.length ? `${score >= PASS_MARK ? "Done" : "Tried"} · ${score}%` : NOTHING,
  ];
}

export function LearningCard({ student, course }: { student: GroupStudent; course: Course }) {
  return (
    <ProfileCard icon={Layers} title="Learning" text={`Lessons, lesson quizzes and scenarios. They don’t count towards the result, they show how ${student.firstName} is learning.`}>
      <SmallTable label={`Learning, ${course.title}`} heads={["Topic", "Lessons", "Quizzes", "Scenario"]} widths={["w-[42%]", "", "w-[20%]", "w-[20%]"]}>
        {course.topics.map((topic) => (
          <tr key={topic.id}>
            <th scope="row" className={`${cell} text-left font-medium`}>
              {topic.title}
            </th>
            {learningOf(student.progress, topic).map((text, index) => (
              <td key={index} className={cell}>
                {text}
              </td>
            ))}
          </tr>
        ))}
      </SmallTable>
    </ProfileCard>
  );
}
