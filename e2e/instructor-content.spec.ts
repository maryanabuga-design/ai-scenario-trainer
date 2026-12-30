import { expect, test } from "@playwright/test";
import { accessibilityProblems } from "./axe";
import { instructorSignedIn } from "./instructor";
import { signedIn } from "./student";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const CONTENT = "/instructor/content";
const SMOKE = `${CONTENT}?lesson=moving-through-smoke`;

test.beforeEach(async ({ page }) => {
  await instructorSignedIn(page);
});

test("the library: courses, filters, search and what is open", async ({ page }) => {
  await page.goto(CONTENT);
  await expect(page.getByRole("heading", { name: "2 questions need a fix" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);

  const library = page.getByRole("region", { name: "Library" });
  await library.getByRole("link", { name: /^Moving through smoke Quiz/ }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Moving through smoke" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);

  await library.getByRole("searchbox").fill("why should you stay low");
  await library.getByRole("link", { name: /Why should you stay low/ }).click();
  await expect(page.getByRole("heading", { name: "Edit question" })).toBeVisible();
  await library.getByRole("searchbox").fill("zebra");
  await expect(library.getByText("Nothing found for “zebra”.")).toBeVisible();

  await page.getByRole("link", { name: "Final exam · all courses" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Final exam", exact: true }).last()).toBeVisible();
  await expect(page.getByText("Showing 1–10 of 60")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
});

test("a question from the check is fixed and published", async ({ page }) => {
  await page.goto(CONTENT);
  await page.getByRole("link", { name: "See what to fix" }).click();
  await expect(page.getByRole("heading", { name: "No answer is marked as correct" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("radio", { name: "Answer C is correct" }).check();
  await expect(page.getByRole("heading", { name: "No answer is marked as correct" })).toBeHidden();
  await page.getByRole("button", { name: "Publish question" }).click();
  await expect(page.getByRole("status").getByText("Question published")).toBeVisible();
  await expect(page.getByRole("region", { name: "Moving through smoke" }).getByRole("link", { name: /cleanest air in a smoky room/ })).toBeVisible();
  await page.goto(CONTENT);
  await expect(page.getByRole("heading", { name: "1 question needs a fix" })).toBeVisible();
});

test("a changed question shows its first text and survives a reload", async ({ page }) => {
  await page.goto(`${CONTENT}?test=evacuation`);
  await page.getByRole("region", { name: "Evacuation test" }).getByRole("listitem").first().getByRole("link").click();
  const text = page.getByLabel("Statement");
  await text.fill("");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(text).toBeFocused();
  await text.fill("Changed statement.");
  await page.getByRole("button", { name: "Hard" }).click();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("New attempts get the new version.")).toBeVisible();
  await page.reload();
  await expect(text).toHaveValue("Changed statement.");
  await expect(page.getByText(/^Changed from: “/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Hard" })).toHaveAttribute("aria-pressed", "true");
  expect(await accessibilityProblems(page)).toEqual([]);
});

test("a lesson and a scenario are edited", async ({ page }) => {
  await page.goto(SMOKE);
  await page.getByRole("link", { name: "Edit", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Edit lesson" })).toBeVisible();
  await page.getByLabel("Title").fill("Smoke on your way");
  await page.getByRole("button", { name: "Change cover" }).click();
  await page.getByText("No picture").click();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Smoke on your way" })).toBeVisible();

  await page.goto(`${CONTENT}?scenario=evacuating-a-crowded-hall&edit=1`);
  await page.getByRole("button", { name: /^Step 3/ }).click();
  await page.getByLabel("Feedback the student sees after this choice").nth(1).fill("The hall is not safe.");
  await page.getByRole("button", { name: "Reorder step 3" }).press("Space");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: "Reorder step 2" })).toBeFocused();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("status").getByText("Changes saved")).toBeVisible();
  await expect(page.getByRole("region", { name: "Evacuating a crowded hall" }).getByRole("listitem").nth(1)).toContainText("thin smoke");
});

test("sections are dragged, moved with the keyboard and deleted after a question", async ({ page }) => {
  await page.goto(`${SMOKE}&edit=1`);
  const sections = page.locator("[data-row]");
  const names = () => sections.evaluateAll((rows) => rows.map((row) => row.querySelector("h3")!.textContent!.replace(/^Section \d/, "")));
  const handle = (place: number) => page.getByRole("button", { name: `Reorder section ${place}` });
  // all closed: every section shows its heading
  await page.getByRole("button", { name: /^Section 1/ }).click();
  const [first, second, third, fourth] = await names();

  const from = (await handle(1).boundingBox())!;
  const to = (await sections.nth(2).boundingBox())!;
  await page.mouse.move(from.x + 20, from.y + 20);
  await page.mouse.down();
  await page.mouse.move(to.x + 20, to.y + to.height - 5, { steps: 8 });
  await page.mouse.up();
  expect(await names()).toEqual([second, third, first, fourth]);
  await expect(page.locator("[aria-pressed=true][aria-label^=Reorder]")).toHaveCount(0);

  // the arrow keys do nothing until it is picked up
  await handle(3).focus();
  await page.keyboard.press("ArrowUp");
  expect(await names()).toEqual([second, third, first, fourth]);
  await page.keyboard.press("Space");
  await expect(page.getByText(/^Section 3 of 4 picked up/)).toBeAttached();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.keyboard.press("ArrowUp");
  await expect(page.getByText("Place 2 of 4.")).toBeAttached();
  await expect(handle(2)).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Space");
  await expect(page.getByText("Dropped. It is now section 1 of 4.")).toBeAttached();
  expect(await names()).toEqual([first, second, third, fourth]);
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Escape");
  expect(await names()).toEqual([first, second, third, fourth]);

  await page.getByRole("button", { name: /^Section 2/ }).click();
  const remove = page.getByRole("button", { name: "Delete section" });
  await remove.first().click();
  const dialog = page.getByRole("dialog", { name: "Delete section 2?" });
  await expect(dialog).toContainText(`“${second}” and its text will be removed from this lesson.`);
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.keyboard.press("Enter");
  await expect(dialog).toBeHidden();
  await expect(sections).toHaveCount(4);
  await expect(remove).toBeFocused();
  await remove.click();
  await dialog.getByRole("button", { name: "Delete section" }).click();
  await expect(page.getByText("Section deleted")).toBeVisible();
  await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0);
  expect(await names()).toEqual([first, third, fourth]);
  await expect(page.getByRole("button", { name: /^Section 2/ })).toBeFocused();
});

test("the list of lessons opens over the dialog", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto(CONTENT);
  await page.getByRole("button", { name: "Add content" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Continue" }).click();
  await dialog.getByRole("combobox", { name: /Which lesson/ }).click();
  for (const option of await dialog.getByRole("option").all()) {
    const seen = await option.evaluate((row) => {
      const { x, y, width, height } = row.getBoundingClientRect();
      return row.contains(document.elementFromPoint(x + width / 2, y + height / 2));
    });
    expect(seen).toBe(true);
  }
  await dialog.getByRole("option", { name: "Checking the route" }).click();
  await expect(dialog.getByRole("combobox", { name: /Which lesson/ })).toContainText("Checking the route");
});

test("a new lesson with a quiz question reaches the student", async ({ page }) => {
  await page.goto(CONTENT);
  await page.getByRole("button", { name: "Add content" }).click();
  const dialog = page.getByRole("dialog");
  expect(await accessibilityProblems(page)).toEqual([]);
  await dialog.getByText("Lesson", { exact: true }).click();
  await dialog.getByRole("button", { name: "Continue" }).click();
  await expect(dialog.getByText("Step 2 of 2")).toBeVisible();
  await dialog.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "New lesson" })).toBeVisible();
  await page.getByLabel("Title").fill("Never use the lift");
  await page.getByLabel("Introduction").fill("A lift can stop in a fire.");
  await page.getByLabel("Heading").fill("Take the stairs");
  await page.getByLabel("Text", { exact: true }).fill("The stairs are the safe way out.");
  await page.getByLabel(/^Remember/).fill("Stairs, not the lift.");
  await page.getByRole("button", { name: "Save lesson" }).click();
  await expect(page.getByText("Students see it as soon as its quiz has a question.")).toBeVisible();

  await page.getByRole("link", { name: "Add a question" }).click();
  await expect(page.getByRole("heading", { name: "Write questions" })).toBeVisible();
  await page.getByRole("button", { name: "Publish 1 question" }).click();
  await expect(page.getByText("Write the question.")).toBeVisible();
  await page.getByLabel("Question", { exact: true }).fill("Which way out do you take?");
  await page.getByLabel("Answer A", { exact: true }).fill("The lift");
  await page.getByLabel("Answer B", { exact: true }).fill("The stairs");
  await page.getByRole("radio", { name: "Answer B is correct" }).check();
  await page.getByLabel("Explanation").fill("A lift can stop between floors.");
  expect(await accessibilityProblems(page)).toEqual([]);
  // a draft is saved with every letter
  await page.reload();
  await expect(page.getByLabel("Question", { exact: true })).toHaveValue("Which way out do you take?");
  await page.getByRole("button", { name: "Publish 1 question" }).click();
  await expect(page.getByRole("status").getByText("Question published")).toBeVisible();

  await signedIn(page);
  await page.goto("/topics/evacuation");
  await page.getByRole("link", { name: /Never use the lift/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Never use the lift" })).toBeVisible();
  await page.getByRole("link", { name: /quiz · 1 question/ }).click();
  await page.getByRole("group").getByText("The stairs").click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("A lift can stop between floors.")).toBeVisible();
});

test("a file is checked, fixed and added once", async ({ page }) => {
  await page.goto(`${CONTENT}/upload?to=quiz&id=moving-through-smoke`);
  const upload = page.getByRole("button", { name: "Upload and check" });
  await expect(upload).toBeDisabled();
  const input = page.locator('input[type="file"]');
  await input.setInputFiles({ name: "quiz.pdf", mimeType: "application/pdf", buffer: Buffer.from("x") });
  await expect(page.getByText("Choose an Excel (.xlsx) or a CSV file.")).toBeVisible();
  await input.setInputFiles({ name: "quiz.csv", mimeType: "text/csv", buffer: Buffer.from("x") });
  await expect(page.getByText(/your file stays on your computer and is not read/)).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await upload.click();

  await expect(page.getByText("18 ready")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("button", { name: /^Fix: What do you do if your clothes/ }).click();
  const panel = page.getByRole("dialog");
  await panel.getByRole("combobox", { name: /^Topic/ }).click();
  await panel.getByRole("option", { name: /^First aid/ }).click();
  await expect(panel.getByText("Fixed. Save it to add it with the others.")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await panel.getByRole("button", { name: "Save" }).click();
  await page.getByRole("button", { name: "Add 19 questions" }).click();
  await expect(page.getByRole("status").getByText("Questions published")).toBeVisible();
  await expect(page.getByText("23 questions · correct on first try")).toBeVisible();

  await page.goto(`${CONTENT}/upload/check`);
  await expect(page.getByText("Already in the quiz").first()).toBeVisible();
});

test("the template is there, and a wrong address says what to do", async ({ page, request }) => {
  expect((await request.get("/templates/questions-template.xlsx")).ok()).toBe(true);
  await page.goto(`${CONTENT}/write?to=quiz&id=nothing`);
  await expect(page.getByText("Choose in Content where the questions go.")).toBeVisible();
});

test("Results and Training open the question in Content", async ({ page }) => {
  await page.goto("/instructor/training/lessons/moving-through-smoke");
  await page.getByRole("link", { name: /Why should you stay low/ }).click();
  await expect(page.getByLabel("Question", { exact: true })).toHaveValue("Why should you stay low in smoke?");
  await page.goto("/instructor/results?test=evacuation");
  await page.getByRole("table").getByRole("row").nth(1).getByRole("button").click();
  await page.getByRole("link", { name: "Open in Content" }).click();
  await expect(page.getByRole("heading", { name: "Edit question" })).toBeVisible();
});
