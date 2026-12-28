import { expect, it } from "vitest";
import type { Question } from "./content";
import { isCorrect, isPass, percent, scoreAnswers } from "./scoring";

const question = (type: Question["type"], correct: string[]): Question => ({
  id: type,
  type,
  text: "",
  options: ["a", "b", "c"].map((id) => ({ id, text: id })),
  correct,
  why: "",
});

it("needs every right option for choose all that apply, in any order", () => {
  const multiple = question("multiple", ["a", "c"]);
  expect(isCorrect(multiple, ["c", "a"])).toBe(true);
  expect(isCorrect(multiple, ["a"])).toBe(false);
  expect(isCorrect(multiple, ["a", "b", "c"])).toBe(false);
});

it("needs the right order for put in order", () => {
  const order = question("order", ["b", "a", "c"]);
  expect(isCorrect(order, ["b", "a", "c"])).toBe(true);
  expect(isCorrect(order, ["a", "b", "c"])).toBe(false);
});

it("counts questions without an answer as wrong", () => {
  const questions = [question("single", ["a"]), question("multiple", ["a", "b"])];
  expect(scoreAnswers(questions, { single: ["a"] })).toEqual({ correct: 1, total: 2 });
});

it("passes at exactly 80%, and rounding never turns a fail into a pass", () => {
  expect(isPass({ correct: 16, total: 20 })).toBe(true);
  expect(isPass({ correct: 15, total: 20 })).toBe(false);
  expect(percent({ correct: 159, total: 200 })).toBe(80);
  expect(isPass({ correct: 159, total: 200 })).toBe(false);
  expect(isPass({ correct: 0, total: 0 })).toBe(false);
});
