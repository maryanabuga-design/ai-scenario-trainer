"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Select } from "@/components/Select/Select";
import { RowTop } from "@/components/TileRow/TileRow";
import { courses, findTopic, type CourseId } from "@/lib/content";
import { demoNow } from "@/lib/demo-date";
import { changeTraining, readTrainingChanges, useTrainingChanges } from "@/lib/training-changes";
import type { FormProps } from "./EditTrainingDialog";
import { Field } from "./Field";
import { NumberTile } from "./parts";

export type TopicAction = "add" | "remove" | "order";

/** What happens after "Save changes". */
export const topicNotes: Record<TopicAction, string> = {
  add: "You see the topic in the course right away. Students see it when it has lessons.",
  remove: "Students don’t see the topic any more and get a notification. Their results are kept. The final exam stays the same.",
  order: "Students see the new order right away and get a notification.",
};
const FIRST = "first";

function Move({ label, icon: Icon, disabled, onClick }: { label: string; icon: typeof ArrowUp; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      // it keeps the focus when the topic comes to the end of the list
      aria-disabled={disabled}
      onClick={() => !disabled && onClick()}
      className={`flex size-11 items-center justify-center rounded-tile ${disabled ? "text-text-muted opacity-40" : "hover:bg-surface-muted"}`}
    >
      <Icon aria-hidden size={18} strokeWidth={1.75} />
    </button>
  );
}

/** Add, remove or move the topics of a course. */
export function TopicsForm({ formId, courseId, action, onAction, onSaved }: FormProps & { courseId?: string; action: TopicAction; onAction: (action: TopicAction) => void }) {
  const { newTopics } = useTrainingChanges();
  const [course, setCourse] = useState(() => courses.find(({ id }) => id === courseId) ?? courses[0]);
  const [title, setTitle] = useState("");
  const [after, setAfter] = useState<string | null>(null);
  const [topicId, setTopicId] = useState<string | null>(null);
  const [order, setOrder] = useState(() => course.topics.map(({ id }) => id));
  const [moved, setMoved] = useState("");
  const [error, setError] = useState<string | false>(false);

  const drafts = newTopics.filter((topic) => topic.courseId === course.id);
  // a course keeps at least one topic
  const canRemove = course.topics.length > 1 ? course.topics : [];
  const place = after ?? course.topics.at(-1)?.id ?? FIRST;

  function chooseCourse(id: CourseId) {
    const next = courses.find((item) => item.id === id)!;
    setCourse(next);
    setAfter(null);
    setTopicId(null);
    setOrder(next.topics.map((topic) => topic.id));
    setError(false);
  }

  function chooseAction(next: TopicAction) {
    onAction(next);
    setError(false);
  }

  function move(index: number, step: number) {
    const next = [...order];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    setOrder(next);
    setMoved(`${findTopic(order[index])?.title} is now topic ${index + step + 1} of ${order.length}`);
  }

  function save(event: FormEvent) {
    event.preventDefault();
    const changes = readTrainingChanges();
    const saveOrder = (ids: string[], text: string) =>
      changeTraining({ order: { ...changes.order, [course.id]: ids } }, { title: `${course.title} has changed`, text, at: demoNow() });

    if (action === "add") {
      const name = title.trim();
      if (!name) return setError("Write the name of the topic.");
      if ([...course.topics, ...drafts].some((topic) => topic.title.toLowerCase() === name.toLowerCase())) return setError(`${course.title} already has this topic.`);
      changeTraining({ newTopics: [...changes.newTopics, { id: `new-${demoNow()}`, courseId: course.id, title: name, after: place === FIRST ? null : place }] });
      return onSaved({ title: `${name} is added to ${course.title}`, detail: "Students see it when it has lessons." });
    }
    if (action === "remove") {
      const draft = drafts.find(({ id }) => id === topicId);
      const topic = canRemove.find(({ id }) => id === topicId);
      if (draft) changeTraining({ newTopics: changes.newTopics.filter(({ id }) => id !== draft.id) });
      else if (topic) saveOrder(course.topics.filter((item) => item !== topic).map(({ id }) => id), `${topic.title} is no longer part of the course.`);
      else return setError("Choose a topic.");
      return onSaved({ title: `${(draft ?? topic)?.title} is removed from ${course.title}`, detail: draft ? "Students hadn’t seen it yet." : "Your students got a notification." });
    }
    if (order.every((id, index) => id === course.topics[index]?.id)) return setError("Move at least one topic.");
    saveOrder(order, "The topics are in a new order. Your results stay.");
    onSaved({ title: `${course.title} has a new order`, detail: "Your students got a notification." });
  }

  return (
    <form id={formId} onSubmit={save} className="flex flex-col gap-4">
      <Select
        label="What should change?"
        placeholder="Choose"
        value={action}
        options={[
          { value: "add", label: "Add a topic" },
          { value: "remove", label: "Remove a topic" },
          { value: "order", label: "Change the order" },
        ]}
        onChoose={chooseAction}
      />
      {!courseId && (
        <Select label="Course" placeholder="Choose a course" value={course.id} options={courses.map(({ id, title: label }) => ({ value: id, label }))} onChoose={chooseCourse} />
      )}
      {action === "add" && (
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="New topic"
            maxLength={60}
            value={title}
            error={error}
            onChange={(value) => {
              setTitle(value);
              setError(false);
            }}
          />
          <Select
            label="Where in the course"
            placeholder="Choose"
            value={place}
            options={[{ value: FIRST, label: "At the start" }, ...course.topics.map((topic) => ({ value: topic.id, label: `After ${topic.title}` }))]}
            onChoose={setAfter}
          />
        </div>
      )}
      {action === "remove" &&
        (canRemove.length + drafts.length > 0 ? (
          <Select
            label="Topic to remove"
            placeholder="Choose a topic"
            value={topicId}
            options={[...canRemove, ...drafts].map((topic) => ({ value: topic.id, label: topic.title }))}
            onChoose={(id) => {
              setTopicId(id);
              setError(false);
            }}
          />
        ) : (
          <p className="text-body-sm text-text-secondary">A course needs at least one topic.</p>
        ))}
      {action === "order" && (
        <div className="flex flex-col gap-1.5">
          <p className="text-body-sm font-semibold">Order of the topics</p>
          <ol className="rounded-control border border-border bg-surface">
            {order.map((id, index) => {
              const name = findTopic(id)?.title;
              return (
                <li key={id} className="flex min-h-13 items-start gap-3 border-t border-border px-3 py-1 first:border-t-0">
                  <RowTop height={44}>
                    <NumberTile>{index + 1}</NumberTile>
                  </RowTop>
                  <span className="flex-1 py-[calc((2.75rem-1lh)/2)] text-body-sm font-medium">{name}</span>
                  <Move label={`Move ${name} up`} icon={ArrowUp} disabled={index === 0} onClick={() => move(index, -1)} />
                  <Move label={`Move ${name} down`} icon={ArrowDown} disabled={index === order.length - 1} onClick={() => move(index, 1)} />
                </li>
              );
            })}
          </ol>
          <span role="status" className="sr-only">
            {moved}
          </span>
        </div>
      )}
      {error && action !== "add" && (
        <p role="alert" className="text-caption text-answer-wrong-text">
          {error}
        </p>
      )}
    </form>
  );
}
