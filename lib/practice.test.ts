import { describe, expect, it } from "vitest";
import { findLesson, type Question } from "./content";
import { answeredCount, answerQuestion, isRetake, latestScore, nextQuestion, startOver } from "./practice";
import type { Practice } from "./progress";

const quiz = findLesson("moving-to-higher-ground")?.quiz ?? [];
const wrong = (question: Question) => (question.type === "order" ? [...question.correct].reverse() : ["none"]);

/** Answers every question; the first `mistakes` ones wrong. */
const take = (start: Practice | undefined, mistakes: number, now: number) =>
  quiz.reduce<Practice | undefined>(
    (practice, question, index) =>
      answerQuestion(practice, quiz, question.id, index < mistakes ? wrong(question) : question.correct, now),
    start,
  );

describe("a practice try", () => {
  it("goes on from the first question without an answer", () => {
    expect(nextQuestion(quiz, undefined)).toBe(0);
    const started = answerQuestion(undefined, quiz, quiz[0].id, ["a"], 5);
    expect(started).toEqual({ answers: { [quiz[0].id]: ["a"] }, answeredAt: 5 });
    expect(nextQuestion(quiz, started)).toBe(1);
    expect(answeredCount(quiz, started)).toBe(1);
  });

  it("is finished by the last answer", () => {
    const done = take(undefined, 1, 10);
    expect(done).toMatchObject({ firstScore: { correct: 4, total: 5 }, doneAt: 10, last: { at: 10 } });
    expect(done?.answers).toBeUndefined();
    expect(done && isRetake(done)).toBe(false);
  });

  it("keeps the first score when it is taken again", () => {
    const again = take(take(undefined, 2, 10), 0, 20);
    expect(again).toMatchObject({ firstScore: { correct: 3, total: 5 }, doneAt: 10 });
    expect(latestScore(again, quiz)).toEqual({ correct: 5, total: 5 });
    expect(again && isRetake(again)).toBe(true);
  });

  it("starts over without losing the finished tries", () => {
    const done = take(undefined, 1, 10);
    const retake = answerQuestion(done, quiz, quiz[0].id, ["a"], 20);
    expect(startOver(retake)).toEqual(done);
    expect(startOver(answerQuestion(undefined, quiz, quiz[0].id, ["a"], 1))).toEqual({});
  });
});
