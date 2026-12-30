import { questionsOf, type Assessment } from "@/lib/assessment";
import { newLessonsOf, type Course, type Question, type Topic } from "@/lib/content";
import { placeTitle, problemOf, topicOfPlace, type Draft } from "@/lib/content-drafts";
import type { GroupStudent } from "@/lib/group-students";
import type { ContentParams } from "@/lib/instructor-routes";
import { questionResults, testResults } from "@/lib/results";
import { topicStats } from "@/lib/training-stats";
import { isBlank } from "@/lib/question-form";

/** Under this many percent right, a quiz, a scenario or a question of a test is worth a look. */
export const LOW_SCORE = 65;
export const isLow = (percent: number | null | undefined) => typeof percent === "number" && percent < LOW_SCORE;

export type LibraryFilter = "all" | "fix" | "low" | "drafts";
export const libraryFilters: Record<LibraryFilter, string> = { all: "All", fix: "Needs a fix", low: "Low scores", drafts: "Drafts" };

export type LibraryItem = {
  kind: "lesson" | "scenario" | "test" | "draft" | "question";
  id: string;
  title: string;
  text: string;
  /** Where it opens. */
  open: ContentParams;
  low?: boolean;
  /** A draft with something our check found. */
  fix?: boolean;
};
export type LibraryTopic = { id: string; title: string; groups: { title: string; items: LibraryItem[] }[] };

const count = (value: number, one: string) => `${value} ${value === 1 ? one : `${one}s`}`;

/** Every asked question of a test with its result, in the order of the test. Percent is null before anyone had it. */
export function testQuestions(group: GroupStudent[], test: Assessment, now: number) {
  const results = questionResults(test, testResults(group, test, now).taken);
  return test.questions.map((question, index) => {
    const result = results.find((item) => item.question.id === question.id);
    return { question, number: index + 1, percent: result?.percent ?? null, result };
  });
}

const draftItem = (draft: Draft): LibraryItem => {
  const problem = problemOf(draft);
  return {
    kind: "draft",
    id: draft.id,
    title: draft.question.text || "Question without a text",
    text: `${problem ? "Needs a fix" : "Draft"} · ${placeTitle(draft.place)}`,
    open: { draft: draft.id },
    fix: problem !== null,
  };
};

const testItem = (group: GroupStudent[], test: Assessment, now: number): LibraryItem => {
  const low = testQuestions(group, test, now).filter(({ percent }) => isLow(percent)).length;
  return {
    kind: "test",
    id: test.id,
    title: test.topic ? `${test.title} test` : "Final exam",
    text: [count(test.questions.length, "question"), low > 0 && `${low} with low scores`].filter(Boolean).join(" · "),
    open: { test: test.id },
    low: low > 0,
  };
};

const questionItem = (question: Question, text: string): LibraryItem => ({ kind: "question", id: question.id, title: question.text, text, open: { question: question.id } });

const shownDrafts = (drafts: Draft[], fits: (draft: Draft) => boolean) => drafts.filter((draft) => !isBlank(draft.question) && fits(draft)).map(draftItem);

/** The content of a topic. The questions are only for the search. */
export function topicContent(group: GroupStudent[], topic: Topic, test: Assessment, drafts: Draft[], now: number): LibraryTopic {
  const stats = topicStats(group, topic, now);
  const waiting = newLessonsOf(topic.id).filter((lesson) => !topic.lessons.includes(lesson));
  return {
    id: topic.id,
    title: topic.title,
    groups: [
      {
        title: "Lessons",
        items: [
          ...stats.lessons.map(({ lesson, score }): LibraryItem => ({ kind: "lesson", id: lesson.id, title: lesson.title, text: score === null ? "Published" : `Quiz ${score}% on first try`, open: { lesson: lesson.id }, low: isLow(score) })),
          ...waiting.map((lesson): LibraryItem => ({ kind: "lesson", id: lesson.id, title: lesson.title, text: "Not live yet · needs quiz questions", open: { lesson: lesson.id } })),
        ],
      },
      {
        title: "Scenarios",
        items: stats.scenarios.map(({ scenario, score }) => ({
          kind: "scenario",
          id: scenario.id,
          title: scenario.title,
          text: `${count(scenario.steps.length, "step")} · ${score === null ? "published" : `${score}% average`}`,
          open: { scenario: scenario.id },
          low: isLow(score),
        })),
      },
      { title: "Topic test", items: [testItem(group, test, now)] },
      { title: "Not published", items: shownDrafts(drafts, ({ place }) => place.kind !== "exam" && topicOfPlace(place)?.id === topic.id) },
      {
        title: "Questions",
        items: [...topic.lessons.flatMap((lesson) => lesson.quiz.map((question) => questionItem(question, `Quiz · ${lesson.title}`))), ...test.questions.map((question) => questionItem(question, `${topic.title} test`))],
      },
    ],
  };
}

export const examContent = (group: GroupStudent[], exam: Assessment, drafts: Draft[], now: number): LibraryTopic => ({
  id: exam.id,
  title: "Final exam",
  groups: [
    { title: "Exam", items: [testItem(group, exam, now)] },
    { title: "Not published", items: shownDrafts(drafts, ({ place }) => place.kind === "exam") },
    { title: "Questions", items: questionsOf(exam, { startedAt: now, contentStep: Infinity }).map((question) => questionItem(question, "Final exam")) },
  ],
});

const fits: Record<LibraryFilter, (item: LibraryItem) => boolean> = {
  all: () => true,
  fix: ({ fix }) => fix === true,
  low: ({ low }) => low === true,
  drafts: ({ kind, fix }) => kind === "draft" && !fix,
};

/** What the filter and the search leave. Single questions are only found by a search. */
export function filterLibrary(topics: LibraryTopic[], filter: LibraryFilter, search: string): LibraryTopic[] {
  const words = search.trim().toLowerCase();
  if (filter === "all" && !words) return topics.map((topic) => ({ ...topic, groups: topic.groups.filter(({ title, items }) => title !== "Questions" && items.length > 0) }));
  return topics.flatMap((topic) => {
    const groups = topic.groups.flatMap(({ title, items }) => {
      const left = items.filter((item) => fits[filter](item) && (item.kind !== "question" || words) && item.title.toLowerCase().includes(words));
      return left.length ? [{ title, items: left }] : [];
    });
    return groups.length ? [{ ...topic, groups }] : [];
  });
}

export const countIn = (topics: LibraryTopic[], filter: LibraryFilter) => topics.flatMap(({ groups }) => groups.flatMap(({ items }) => items)).filter(fits[filter]).length;

export const courseOfTopic = (courses: Course[], topicId?: string) => courses.find(({ topics }) => topics.some(({ id }) => id === topicId));
