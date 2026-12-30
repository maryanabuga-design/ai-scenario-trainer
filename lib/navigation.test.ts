import { expect, it } from "vitest";
import { isActive } from "./navigation";

it("marks the page and the pages below it", () => {
  expect(isActive("/materials", "/materials", "/")).toBe(true);
  expect(isActive("/materials/flood", "/materials", "/")).toBe(true);
  expect(isActive("/materials-old", "/materials", "/")).toBe(false);
});

it("marks a home page only on itself", () => {
  expect(isActive("/", "/", "/")).toBe(true);
  expect(isActive("/exams", "/", "/")).toBe(false);
  expect(isActive("/instructor/students", "/instructor", "/instructor")).toBe(false);
});
