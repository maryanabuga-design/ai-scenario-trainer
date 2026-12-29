"use client";

import { useState, type FormEvent } from "react";
import { Select } from "@/components/Select/Select";
import { formatDay, formatDayYear } from "@/lib/dates";
import { demoNow } from "@/lib/demo-date";
import { changeRule, changeTraining } from "@/lib/training-changes";
import { FINAL_EXAM, HOURS_BETWEEN_ATTEMPTS, TOPIC_TEST, trainingDeadline, type RuleId } from "@/lib/training-rules";
import type { FormProps } from "./EditTrainingDialog";
import { Field } from "./Field";

const pad = (value: number) => String(value).padStart(2, "0");
/** The value of a date field. */
const toField = (time: number) => {
  const date = new Date(time);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};
const inYear = (now: number) => new Date(now).setFullYear(new Date(now).getFullYear() + 1);

export function DeadlineForm({ now, formId, onSaved }: FormProps) {
  const [day, setDay] = useState(() => toField(trainingDeadline()));
  const [error, setError] = useState<string | false>(false);
  const latest = inYear(now);

  function save(event: FormEvent) {
    event.preventDefault();
    const deadline = day ? new Date(`${day}T18:00:00`).getTime() : NaN;
    if (!(day >= toField(now) && day <= toField(latest))) return setError(`Choose a day from ${formatDay(now)} to ${formatDayYear(latest)}.`);
    if (deadline === trainingDeadline()) return setError("This is the deadline now. Choose another day.");
    changeTraining({ deadline }, { title: "Deadline moved", text: `Finish your training by ${formatDayYear(deadline)}.`, at: demoNow() });
    onSaved({ title: `The deadline is now ${formatDay(deadline)}`, detail: "Your students got a notification." });
  }

  return (
    <form id={formId} noValidate onSubmit={save} className="max-w-[260px]">
      <Field
        label="New deadline"
        type="date"
        min={toField(now)}
        max={toField(latest)}
        value={day}
        error={error}
        onChange={(value) => {
          setDay(value);
          setError(false);
        }}
      />
    </form>
  );
}

const MAX_ATTEMPTS = 5;
const attemptsText = (value: number) => `${value} attempts, ${HOURS_BETWEEN_ATTEMPTS} h apart`;
const minutesText = (value: number) => `${value} minutes`;
/** Students may have used their attempts already, so there can only be more. */
const moreThan = (value: number) => Array.from({ length: Math.max(0, MAX_ATTEMPTS - value) }, (_, index) => value + index + 1);

type RuleOption = { id: RuleId; label: string; now: () => number; options: (now: number) => number[]; write: (value: number) => string; news: (value: number) => string };

const rules: RuleOption[] = [
  {
    id: "topicAttempts",
    label: "Topic tests: attempts",
    now: () => TOPIC_TEST.attempts,
    options: moreThan,
    write: attemptsText,
    news: (value) => `You now have ${value} attempts for each topic test.`,
  },
  {
    id: "topicQuestions",
    label: "Topic tests: number of questions",
    now: () => TOPIC_TEST.questions,
    options: () => [10, 15, 20],
    write: (value) => `${value} questions`,
    news: (value) => `A topic test now has ${value} questions.`,
  },
  {
    id: "topicMinutes",
    label: "Topic tests: time limit",
    now: () => TOPIC_TEST.minutes,
    options: () => [15, 20, 25, 30, 40],
    write: minutesText,
    news: (value) => `You now have ${value} minutes for a topic test.`,
  },
  {
    id: "topicPassMark",
    label: "Topic tests: pass mark",
    now: () => TOPIC_TEST.passMark,
    options: () => [70, 75, 80, 85, 90],
    write: (value) => `${value}%`,
    news: (value) => `You now need ${value}% to pass a topic test. Tests you passed stay passed.`,
  },
  {
    id: "examAttempts",
    label: "Final exam: attempts",
    now: () => FINAL_EXAM.attempts,
    options: moreThan,
    write: attemptsText,
    news: (value) => `You now have ${value} attempts for the final exam.`,
  },
  {
    id: "examMinutes",
    label: "Final exam: time limit",
    now: () => FINAL_EXAM.minutes,
    options: () => [45, 60, 75, 90],
    write: minutesText,
    news: (value) => `You now have ${value} minutes for the final exam.`,
  },
];

const optionsOf = (rule: RuleOption) => rule.options(rule.now()).filter((value) => value !== rule.now());
const firstOption = (rule: RuleOption) => optionsOf(rule).find((value) => value > rule.now()) ?? optionsOf(rule)[0];

export function RulesForm({ formId, onSaved }: FormProps) {
  const [ruleId, setRuleId] = useState<RuleId>("topicAttempts");
  const rule = rules.find(({ id }) => id === ruleId)!;
  const [value, setValue] = useState<number | undefined>(() => firstOption(rule));

  function save(event: FormEvent) {
    event.preventDefault();
    if (value === undefined) return;
    changeRule(rule.id, value, { title: "New rule", text: rule.news(value), at: demoNow() });
    onSaved({ title: `${rule.label.split(":")[0]}: ${rule.write(value)}`, detail: "The new rule works from now on. Your students got a notification." });
  }

  return (
    <form id={formId} onSubmit={save} className="flex flex-col gap-4">
      <Select
        label="Which rule?"
        placeholder="Choose a rule"
        value={ruleId}
        options={rules.map(({ id, label }) => ({ value: id, label }))}
        onChoose={(id) => {
          setRuleId(id);
          setValue(firstOption(rules.find((item) => item.id === id)!));
        }}
      />
      {value === undefined ? (
        <p className="text-body-sm text-text-secondary">{`${rule.write(rule.now())}. This is the most the app allows.`}</p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <p className="text-body-sm font-semibold">Now</p>
            <p className="flex h-12 items-center rounded-control border border-border bg-surface px-3.5 text-body text-text-muted">{rule.write(rule.now())}</p>
          </div>
          <Select
            label="Change to"
            placeholder="Choose"
            value={String(value)}
            options={optionsOf(rule).map((option) => ({ value: String(option), label: rule.write(option) }))}
            onChoose={(option) => setValue(Number(option))}
          />
        </div>
      )}
      <p className="text-caption text-text-muted">Results your students already have stay as they are.</p>
    </form>
  );
}

export function OtherForm({ formId, onSaved }: FormProps) {
  const [text, setText] = useState("");
  const [why, setWhy] = useState("");
  const [error, setError] = useState<string | false>(false);

  function send(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return setError("Describe what you want to change.");
    onSaved({ title: "Sent to the Scenario Trainer team", detail: "We’ll answer you by email." });
  }

  return (
    <form id={formId} onSubmit={send} className="flex flex-col gap-4">
      <Field
        label="Describe the change"
        rows={3}
        maxLength={600}
        value={text}
        error={error}
        onChange={(value) => {
          setText(value);
          setError(false);
        }}
      />
      <Field label="Why is it needed?" rows={2} maxLength={600} value={why} onChange={setWhy} />
    </form>
  );
}
