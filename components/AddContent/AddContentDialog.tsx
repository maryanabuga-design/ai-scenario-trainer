"use client";

import { BookOpen, CircleQuestionMark, ClipboardList, Download, Pencil, Shield, Signpost, Upload, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState, type ReactNode } from "react";
import { Button } from "@/components/Button/Button";
import { DesktopDialog } from "@/components/Dialog/DesktopDialog";
import { IconTile } from "@/components/IconTile/IconTile";
import { counted } from "@/components/InstructorTraining/parts";
import { Select } from "@/components/Select/Select";
import { StepStrip } from "@/components/StepStrip/StepStrip";
import { RowEnd, TileRow } from "@/components/TileRow/TileRow";
import { TopicPicture } from "@/components/TopicPicture/TopicPicture";
import { courses, newLessonsOf, type Place, type Topic } from "@/lib/content";
import { addQuestionsHref, contentPageHref, QUESTIONS_TEMPLATE } from "@/lib/instructor-routes";
import { courseOf } from "@/lib/training-stats";

type Kind = "lesson" | "quiz" | "scenario" | "test";

const kinds: { id: Kind; icon: LucideIcon; title: string; text: string }[] = [
  { id: "lesson", icon: BookOpen, title: "Lesson", text: "Text in short sections, key points and pictures" },
  { id: "quiz", icon: CircleQuestionMark, title: "Quiz questions", text: "Practice questions at the end of a lesson" },
  { id: "scenario", icon: Signpost, title: "Scenario", text: "A short story where students decide step by step" },
  { id: "test", icon: ClipboardList, title: "Topic test or exam questions", text: "Questions that count towards the certificate" },
];

const ways: { id: "write" | "upload"; icon: LucideIcon; title: string; text: string }[] = [
  { id: "write", icon: Pencil, title: "Write them here", text: "Add questions one by one in the editor" },
  { id: "upload", icon: Upload, title: "Upload a file", text: "Fill in our template and upload it. Best for many questions." },
];

const topicTexts: Record<Kind, string> = {
  lesson: "Pick the topic the lesson belongs to.",
  quiz: "Pick the topic and the lesson the quiz belongs to.",
  scenario: "Pick the topic the scenario belongs to.",
  test: "Pick the topic, then the topic test or the final exam.",
};

function Choice({ name, chosen, onChoose, media, title, text }: { name: string; chosen: boolean; onChoose: () => void; media: ReactNode; title: string; text: string }) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-option border p-3 pr-4 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-text ${chosen ? "border-text" : "border-border hover:bg-page"}`}
    >
      <input type="radio" name={name} checked={chosen} onChange={onChoose} className="sr-only" />
      <TileRow
        tile={media}
        height={44}
        end={
          <RowEnd>
            <span aria-hidden className={`size-5.5 shrink-0 rounded-full border-2 ${chosen ? "border-[7px] border-text" : "border-border-control"}`} />
          </RowEnd>
        }
      >
        <span className="text-body font-semibold">{title}</span>
        <span className="text-caption text-text-muted">{text}</span>
      </TileRow>
    </label>
  );
}

/** Asks what to add, where, and how. Then the right editor opens. `first` and `lessonId` are what is open now. */
export function AddContentDialog({ open, exam, first, lessonId, onClose }: { open: boolean; /** Starts with a question for the final exam. */ exam: boolean; first: Topic; lessonId?: string; onClose: () => void }) {
  const id = useId();
  const router = useRouter();
  const [step, setStep] = useState(exam ? 2 : 1);
  const [kind, setKind] = useState<Kind>(exam ? "test" : "quiz");
  const [topic, setTopic] = useState(first);
  const [lesson, setLesson] = useState(lessonId ?? first.lessons[0]?.id);
  const [target, setTarget] = useState<"test" | "exam">(exam ? "exam" : "test");
  const [way, setWay] = useState<"write" | "upload">("write");
  const course = courseOf(topic.id);
  const hasQuestions = kind === "quiz" || kind === "test";
  const total = hasQuestions ? 3 : 2;
  const lessons = [...new Set([...topic.lessons, ...newLessonsOf(topic.id)])];

  function choose(next: Topic) {
    setTopic(next);
    setLesson(next.lessons[0].id);
  }

  function next() {
    if (step < total) return setStep(step + 1);
    onClose();
    if (kind === "lesson" || kind === "scenario") return router.push(contentPageHref({ course: course.id, topic: topic.id, new: kind }), { scroll: false });
    const place: Place = kind === "quiz" ? { kind, id: lesson } : { kind: target, id: topic.id };
    router.push(addQuestionsHref(way, place));
  }

  const texts = {
    1: { title: "What do you want to add?", text: "Choose one. You can add more later." },
    2: { title: "Which topic is it for?", text: topicTexts[kind] },
    3: { title: "How do you want to add them?", text: "Choose what’s easiest for you." },
  }[step]!;

  return (
    <DesktopDialog
      open={open}
      onClose={onClose}
      width="large"
      closeButton
      eyebrow={
        <div className="mb-3 flex flex-col gap-2">
          <p className="flex h-11 items-center text-body font-semibold">Add content</p>
          {/* also under the close button */}
          <div className="-mr-15">
            <StepStrip label="Add content" done={step} total={total} current={false} />
          </div>
          <p className="text-caption font-medium text-text-muted">{`Step ${step} of ${total}`}</p>
        </div>
      }
      {...texts}
      actions={
        <>
          <span className="mr-auto">
            <Button variant="secondary" size="desktop" onClick={step === 1 ? onClose : () => setStep(step - 1)}>
              {step === 1 ? "Cancel" : "Back"}
            </Button>
          </span>
          <Button size="desktop" onClick={next}>
            Continue
          </Button>
        </>
      }
    >
      {step === 1 && (
        <fieldset className="flex flex-col gap-2.5">
          <legend className="sr-only">What do you want to add?</legend>
          {kinds.map((item) => (
            <Choice key={item.id} name={`${id}-kind`} chosen={kind === item.id} onChoose={() => setKind(item.id)} media={<IconTile icon={item.icon} size={44} tone={kind === item.id ? "black" : "neutral"} />} title={item.title} text={item.text} />
          ))}
        </fieldset>
      )}
      {step === 2 && (
        <div className="flex flex-col gap-4">
          <Select label="Course" placeholder="Choose a course" value={course.id} options={courses.map((item) => ({ value: item.id, label: item.title }))} onChoose={(value) => value !== course.id && choose(courses.find((item) => item.id === value)!.topics[0])} />
          <fieldset className="flex flex-col gap-2.5">
            <legend className="sr-only">Topic</legend>
            {course.topics.map((item) => (
              <Choice key={item.id} name={`${id}-topic`} chosen={topic === item} onChoose={() => choose(item)} media={<TopicPicture topicId={item.id} course={course.id} small eager />} title={item.title} text={counted(item.lessons.length, "lesson")} />
            ))}
          </fieldset>
          {kind === "quiz" && <Select label="Which lesson are the questions for?" placeholder="Choose a lesson" value={lesson} options={lessons.map((item) => ({ value: item.id, label: item.title }))} onChoose={setLesson} />}
          {kind === "test" && (
            <Select
              label="Which test are the questions for?"
              placeholder="Choose a test"
              value={target}
              options={[
                { value: "test", label: `${topic.title} test`, text: "The test of this topic" },
                { value: "exam", label: "Final exam", text: `Its questions about ${topic.title}` },
              ]}
              onChoose={setTarget}
            />
          )}
        </div>
      )}
      {step === 3 && (
        <div className="flex flex-col gap-4">
          <fieldset className="flex flex-col gap-2.5">
            <legend className="sr-only">How do you want to add them?</legend>
            {ways.map((item) => (
              <Choice key={item.id} name={`${id}-way`} chosen={way === item.id} onChoose={() => setWay(item.id)} media={<IconTile icon={item.icon} size={44} tone={way === item.id ? "black" : "neutral"} />} title={item.title} text={item.text} />
            ))}
          </fieldset>
          <a href={QUESTIONS_TEMPLATE} download className="flex min-h-11 items-center gap-2 self-start text-body-sm font-semibold hover:underline">
            <Download aria-hidden size={16} strokeWidth={1.75} />
            Download the template
          </a>
          <p className="flex items-start gap-3 text-body-sm text-text-secondary">
            <IconTile icon={Shield} />
            <span className="flex min-h-10 items-center">New content goes live as soon as you publish it.</span>
          </p>
        </div>
      )}
    </DesktopDialog>
  );
}
