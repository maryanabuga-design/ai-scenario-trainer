import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync("app/globals.css", "utf8");
const design = readFileSync("DESIGN.md", "utf8");
const root = css.slice(css.indexOf(":root {"), css.indexOf("@theme"));

const tokens = new Map(
  [...root.matchAll(/^\s*(--[\w-]+):\s*([^;]+);/gm)].map(([, name, value]) => [name, normalise(value)]),
);

function normalise(value: string) {
  return value.replace(/\s+/g, "").toLowerCase();
}

function token(name: string) {
  const value = tokens.get(name);
  if (!value) throw new Error(`No token ${name}`);
  return value;
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [dark, light] = [luminance(token(a)), luminance(token(b))].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

/** The cells of every table row in DESIGN.md whose first cell matches. */
function row(firstCell: string) {
  const line = design.split("\n").find((text) => text.startsWith(`| ${firstCell} |`));
  if (!line) throw new Error(`No row "${firstCell}" in DESIGN.md`);
  return line.split("|").slice(2, -1).map((cell) => cell.trim());
}

describe("the tokens in globals.css match DESIGN.md", () => {
  it("has every token that DESIGN.md names, with the same value", () => {
    const rows = [...design.matchAll(/^\| (`--[^|]+) \| ([^|]+) \|/gm)];
    expect(rows.length).toBeGreaterThan(20);
    for (const [, names, values] of rows) {
      const list = [...names.matchAll(/`(--[\w-]+)`/g)].map((match) => match[1]);
      values.split(" / ").forEach((value, index) => expect([list[index], token(list[index])]).toEqual([list[index], normalise(value)]));
    }
  });

  it.each([
    ["Blocking (red)", "blocking"],
    ["Warning (warm)", "warning"],
    ["Neutral (grey)", "neutral"],
    ["Done (green)", "done"],
    ["On track (blue)", "on-track"],
    ["Permission (yellow)", "permission"],
  ])("status %s", (name, level) => {
    const parts = ["bg", "text", "border", "card", "card-border"];
    expect(parts.map((part) => token(`--status-${level}-${part}`))).toEqual(row(name).slice(0, 5).map(normalise));
  });

  it.each([
    ["Fire safety", "fire"],
    ["Electrical safety", "electrical"],
    ["Working at height", "height"],
    ["Hazardous substances", "hazardous"],
  ])("course %s", (name, course) => {
    expect(["bar", "bg", "text"].map((part) => token(`--course-${course}-${part}`))).toEqual(row(name).map(normalise));
  });
});

describe("text contrast is at least 4.5 to 1", () => {
  const status = ["blocking", "warning", "neutral", "done", "on-track", "permission"].flatMap((level) => [
    [`--status-${level}-text`, `--status-${level}-bg`],
    [`--status-${level}-text`, `--status-${level}-card`],
  ]);
  const courses = ["fire", "electrical", "height", "hazardous"].map((course) => [
    `--course-${course}-text`,
    `--course-${course}-bg`,
  ]);
  const greys = ["--text", "--text-body", "--text-secondary", "--text-muted", "--text-subtle"].flatMap((text) =>
    ["--page", "--surface", "--surface-muted"].map((background) => [text, background]),
  );
  it.each([
    ...status,
    ...courses,
    ...greys,
    ["--text", "--fill-secondary"],
    ["--text-on-dark", "--text"],
    ["--text-on-dark-muted", "--text"],
    ["--answer-right", "--answer-right-bg"],
    ["--answer-wrong-text", "--answer-wrong-bg"],
  ])("%s on %s", (text, background) => {
    expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
  });
});

it("app and component files have no hard-coded colours", () => {
  const files = ["app", "components"].flatMap((folder) =>
    readdirSync(folder, { recursive: true, encoding: "utf8" }).map((file) => join(folder, file)),
  );
  const found = files
    .filter((file) => file.endsWith(".tsx"))
    .filter((file) => /#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|rgba?\(/i.test(readFileSync(file, "utf8")));
  expect(found).toEqual([]);
});
