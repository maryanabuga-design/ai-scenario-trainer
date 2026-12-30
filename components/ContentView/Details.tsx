import { Eye, Pencil, Plus } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/Button/Button";
import { QuestionsPreview } from "@/components/ContentEditor/QuestionsPreview";
import { LessonPreview } from "@/components/InstructorTraining/LessonPreview";
import { counted, NumberTile, percentText } from "@/components/InstructorTraining/parts";
import { ProgressBar } from "@/components/ProgressBar/ProgressBar";
import { ScenarioPicture } from "@/components/ScenarioPicture/ScenarioPicture";
import { StatusChip } from "@/components/StatusChip/StatusChip";
import { Pages, PAGE_SIZE } from "@/components/StudentsView/Pages";
import type { Assessment } from "@/lib/assessment";
import { examTopicOf, type Lesson, type Scenario, type Topic } from "@/lib/content";
import { isLow, testQuestions } from "@/lib/content-library";
import { coverOf } from "@/lib/covers";
import type { GroupStudent } from "@/lib/group-students";
import { addQuestionsHref, contentPageHref, type ContentParams } from "@/lib/instructor-routes";
import { testResults } from "@/lib/results";
import { PASS_MARK } from "@/lib/training-rules";
import { courseOf, lessonStats, topicStats } from "@/lib/training-stats";
import { DetailHead, Fact, Facts, filterCountLook, filterLook, Published, squareLook } from "./parts";
import { QuestionsList } from "./QuestionsList";

const cardLook = "overflow-hidden rounded-card-lg border border-border bg-surface";

export function LessonDetail({ lesson, topic, group, base }: { lesson: Lesson; topic: Topic; group: GroupStudent[]; base: ContentParams }) {
  const [preview, setPreview] = useState(false);
  const stats = lessonStats(group, lesson);
  const cover = coverOf(lesson);
  const index = topic.lessons.indexOf(lesson);
  const addHref = addQuestionsHref("write", { kind: "quiz", id: lesson.id });
  return (
    <section aria-label={lesson.title} className={cardLook}>
      {cover && (
        <div className="relative h-45">
          <Image src={`/images/${cover.file}.webp`} alt="" fill sizes="620px" className="object-cover" />
        </div>
      )}
      <div className="flex flex-col gap-5 p-7">
        <DetailHead
          eyebrow={index < 0 ? `${topic.title} · New lesson` : `${topic.title} · Lesson ${index + 1} of ${topic.lessons.length}`}
          title={lesson.title}
          chip={index < 0 ? <StatusChip level="neutral">Not live yet</StatusChip> : <Published />}
          note={index < 0 ? "Students see it as soon as its quiz has a question." : undefined}
        />
        <div className="flex gap-2">
          <Button variant="secondary" size="desktop" onClick={() => setPreview(true)}>
            <Eye aria-hidden size={18} strokeWidth={1.75} />
            Preview as student
          </Button>
          <ButtonLink href={contentPageHref({ ...base, lesson: lesson.id, edit: "1" })} size="desktop" scroll={false}>
            <Pencil aria-hidden size={18} strokeWidth={1.75} />
            Edit
          </ButtonLink>
        </div>
        <Facts label="The lesson in numbers">
          <Fact label="Read by" value={`${stats.read} of ${stats.total}`} text="Students" />
          <Fact label="Quiz, first try" value={percentText(stats.score)} text={`Pass mark ${PASS_MARK}%`}>
            <ProgressBar label="Quiz, first try" percent={stats.score ?? 0} passMark={PASS_MARK} />
          </Fact>
          <Fact label="Reading time" value={`${lesson.minutes} min`} text={counted(lesson.sections.length, "section")} />
        </Facts>
        <div>
          <h3 className="text-body font-semibold">Sections</h3>
          <ol>
            {lesson.sections.map(({ heading }, position) => (
              <li key={position} className="flex min-h-12 items-start gap-3 border-t border-border py-2 text-body-sm first:border-t-0">
                <NumberTile round>{position + 1}</NumberTile>
                <span className="py-[calc((2rem-1lh)/2)]">{heading}</span>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-body font-semibold">Quiz</h3>
            <p className="text-caption text-text-muted">{`${counted(lesson.quiz.length, "question")}${stats.tried ? " · correct on first try" : ""}`}</p>
          </div>
          <QuestionsList
            label="Quiz questions, hardest first"
            rows={stats.questions.map(({ question, percent }) => ({ id: question.id, href: contentPageHref({ ...base, question: question.id }), text: question.text, percent }))}
          />
          <ButtonLink href={addHref} variant="secondary" size="desktop">
            <Plus aria-hidden size={18} strokeWidth={1.75} />
            Add a question
          </ButtonLink>
        </div>
      </div>
      <LessonPreview lesson={preview ? lesson : null} onClose={() => setPreview(false)} />
    </section>
  );
}

export function ScenarioDetail({ scenario, topic, group, base, now }: { scenario: Scenario; topic: Topic; group: GroupStudent[]; base: ContentParams; now: number }) {
  const [preview, setPreview] = useState(false);
  const { total, scenarios } = topicStats(group, topic, now);
  const stats = scenarios.find((item) => item.scenario === scenario);
  return (
    <section aria-label={scenario.title} className={`${cardLook} flex flex-col gap-5 p-7`}>
      <div className="flex flex-col">
        <ScenarioPicture scenarioId={scenario.id} course={courseOf(topic.id).id} size="briefing" />
      </div>
      <DetailHead eyebrow={`${topic.title} · Scenario ${topic.scenarios.indexOf(scenario) + 1} of ${topic.scenarios.length}`} title={scenario.title} chip={<Published />} />
      <div className="flex gap-2">
        <Button variant="secondary" size="desktop" onClick={() => setPreview(true)}>
          <Eye aria-hidden size={18} strokeWidth={1.75} />
          Preview as student
        </Button>
        <ButtonLink href={contentPageHref({ ...base, scenario: scenario.id, edit: "1" })} size="desktop" scroll={false}>
          <Pencil aria-hidden size={18} strokeWidth={1.75} />
          Edit
        </ButtonLink>
      </div>
      <Facts label="The scenario in numbers">
        <Fact label="Played by" value={`${stats?.done ?? 0} of ${total}`} text="Students" />
        <Fact label="Average, first try" value={percentText(stats?.score ?? null)} text={`Pass mark ${PASS_MARK}%`}>
          <ProgressBar label="Average, first try" percent={stats?.score ?? 0} passMark={PASS_MARK} />
        </Fact>
        <Fact label="Length" value={counted(scenario.steps.length, "step")} text={`About ${scenario.minutes} min`} />
      </Facts>
      <div>
        <h3 className="text-body font-semibold">Briefing</h3>
        <p className="mt-1.5 text-body-sm text-text-secondary">{scenario.briefing}</p>
      </div>
      <div>
        <h3 className="text-body font-semibold">Steps</h3>
        <ol className="-mb-4">
          {scenario.steps.map(({ situation, question }, index) => (
            <li key={question.id} className="flex items-start gap-3 border-t border-border py-3 text-body-sm first:border-t-0">
              <NumberTile round>{index + 1}</NumberTile>
              <span className="flex flex-col gap-0.5 pt-1">
                {situation && <span>{situation}</span>}
                <span className={situation ? "text-text-muted" : ""}>{question.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <QuestionsPreview items={preview ? scenario.steps : null} name="Step" onClose={() => setPreview(false)} />
    </section>
  );
}

export function TestDetail({ test, group, base, now, onAdd }: { test: Assessment; group: GroupStudent[]; base: ContentParams; now: number; onAdd: () => void }) {
  const [preview, setPreview] = useState(false);
  const [onlyLow, setOnlyLow] = useState(false);
  const [page, setPage] = useState(0);
  const { taken, passed, score } = testResults(group, test, now);
  const questions = testQuestions(group, test, now);
  const low = questions.filter(({ percent }) => isLow(percent));
  const list = onlyLow ? low : questions;
  const waiting = (test.topic?.test.length ?? questions.length) - questions.length;
  const title = test.topic ? `${test.title} test` : "Final exam";
  return (
    <section aria-label={title} className={`${cardLook} flex flex-col gap-5 p-7`}>
      <DetailHead
        eyebrow={test.topic ? `${test.title} · Topic test` : "All courses"}
        title={title}
        chip={<Published />}
        actions={
          <>
            <button type="button" aria-label="Preview as student" title="Preview as student" onClick={() => setPreview(true)} className={`${squareLook} bg-fill-secondary hover:bg-border-strong`}>
              <Eye aria-hidden size={18} strokeWidth={1.75} />
            </button>
            <button type="button" aria-label="Add a question" title="Add a question" onClick={onAdd} className={`${squareLook} bg-fill-secondary hover:bg-border-strong`}>
              <Plus aria-hidden size={18} strokeWidth={1.75} />
            </button>
          </>
        }
      />
      <Facts label={`${title} in numbers`}>
        <Fact label="Passed" value={`${passed} of ${taken.length}`} text="Students who took it" />
        <Fact label="Average score" value={percentText(score)} text={`Pass mark ${test.passMark}%`}>
          <ProgressBar label="Average score" percent={score ?? 0} passMark={test.passMark} />
        </Fact>
        <Fact label="Questions" value={`${questions.length}`} text={low.length ? `${low.length} with low scores` : "No low scores"} />
      </Facts>
      <div>
        <div className="mb-2 flex items-center justify-between gap-4">
          <h3 className="text-body font-semibold">Questions</h3>
          <div role="group" aria-label="Filter questions" className="flex gap-2">
            {[false, true].map((value) => (
              <button
                key={`${value}`}
                type="button"
                aria-pressed={onlyLow === value}
                onClick={() => {
                  setOnlyLow(value);
                  setPage(0);
                }}
                className={filterLook(onlyLow === value)}
              >
                {value ? "Low score" : "All"}
                <span className={filterCountLook(onlyLow === value)}>{value ? low.length : questions.length}</span>
              </button>
            ))}
          </div>
        </div>
        {list.length === 0 && <p className="py-6 text-body-sm text-text-secondary">No question has a low score.</p>}
        <QuestionsList
          label={`${title} questions`}
          rows={list.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map(({ question, number, percent, result }) => ({
            id: question.id,
            href: contentPageHref({ ...base, question: question.id }),
            number,
            text: question.text,
            note: test.topic ? undefined : examTopicOf(question.id)?.title,
            percent,
            checkWording: result?.hint === "wording",
          }))}
        />
        {waiting > 0 && <p className="pt-2 pb-4 text-caption text-text-muted">{`A test asks ${counted(questions.length, "question")}, new ones first. ${counted(waiting, "other question is", "other questions are")} not asked now.`}</p>}
        <div className="-mx-4 -mb-3">
          <Pages page={page} total={list.length} onPage={setPage} />
        </div>
      </div>
      <QuestionsPreview items={preview ? questions : null} onClose={() => setPreview(false)} />
    </section>
  );
}
