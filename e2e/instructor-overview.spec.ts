import { expect, test } from "@playwright/test";
import { accessibilityProblems } from "./axe";
import { instructorSignedIn } from "./instructor";
import { signedIn } from "./student";

test.use({ contextOptions: { reducedMotion: "reduce" } });

test.beforeEach(async ({ page }) => {
  await instructorSignedIn(page);
  await page.goto("/instructor");
});

test("shows who needs help and switches to one course", async ({ page }) => {
  const list = page.getByRole("list", { name: "Needs attention" });
  await expect(list.getByRole("listitem")).toHaveCount(5);
  expect(await accessibilityProblems(page)).toEqual([]);

  await page.getByRole("button", { name: "Electrical safety", exact: true }).click();
  await expect(page.getByText("Now showing Electrical safety")).toBeVisible();
  await expect(list.getByRole("listitem")).toHaveCount(3);
  await expect(page.getByRole("heading", { name: "Topics in this course" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);

  await page.getByRole("button", { name: "All 26" }).click();
  await page.getByLabel("Search students").fill("lena");
  // Lena Fischer, Lena Ortiz and Elena Ruiz
  await expect(page.getByRole("list", { name: "All", exact: true }).getByRole("listitem")).toHaveCount(3);
});

test("sends a reminder, and the student gets it", async ({ page }) => {
  await page.getByRole("button", { name: "All 26" }).click();
  await page.getByRole("button", { name: /^Maryana Buga/ }).click();
  const panel = page.getByRole("dialog", { name: "Maryana Buga" });
  await expect(panel.getByText("3 of 14", { exact: true })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await panel.getByRole("button", { name: "Send reminder" }).click();
  const reminder = page.getByRole("dialog", { name: "Send a reminder" });
  await expect(reminder.getByText("No reminders sent yet.")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await reminder.getByRole("button", { name: "Send reminder" }).click();
  await expect(panel.getByText("Reminder sent to Maryana Buga")).toBeVisible();

  await signedIn(page);
  await page.goto("/notifications");
  await expect(page.getByRole("link", { name: /Your training: 2 weeks left/ })).toBeVisible();
});

test("writes a message from a reminder and moves between students", async ({ page }) => {
  await page.getByRole("button", { name: /^Sofia Marsh/ }).click();
  await expect(page.getByText("Needs attention · 2 of 5")).toBeVisible();
  await page.getByRole("button", { name: "Next student" }).click();
  await expect(page.getByRole("dialog", { name: "Oleh Kravets" })).toBeVisible();
  await page.getByRole("button", { name: "Previous student" }).click();
  await page.getByRole("button", { name: "Send reminder" }).click();
  await page.getByRole("button", { name: "Write a message instead" }).click();
  await expect(page.getByLabel("Your message")).toHaveValue(/^Hi Sofia! The training closes on 31 Dec\./);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("log").getByText(/Hi Sofia!/)).toBeVisible();
  await expect(page.getByText("Sent. Sofia’s reply will show up here")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("invites more students and sends invites again", async ({ page }) => {
  await page.getByRole("button", { name: "Invite students" }).click();
  await page.getByLabel("Work emails").fill("nora.lind@example.com, sofia.marsh@example.com");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("dialog").getByText(/already in your group/)).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("button", { name: "Send 1 invite" }).click();
  await page.getByRole("button", { name: "View" }).click();
  await expect(page.getByRole("list", { name: "Not joined" }).getByRole("listitem")).toHaveCount(4);
  await page.getByRole("link", { name: "Resend invites" }).click();
  // the invite of today cannot be sent again
  await page.getByRole("button", { name: "Resend 3 invites" }).click();
  await expect(page.getByText("Invites sent to 3 students")).toBeVisible();
});

test("shows a new update once", async ({ page }) => {
  const update = page.getByRole("status").filter({ hasText: "Dario Pell used all attempts on the final exam" });
  const actions = await Promise.all(["Give one more attempt", "Open student"].map((name) => update.getByRole("button", { name }).boundingBox()));
  expect(actions[0]!.y).toBe(actions[1]!.y);
  await update.getByRole("button", { name: "Open student" }).click();
  await expect(page.getByRole("dialog", { name: "Dario Pell" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  await page.waitForTimeout(3500);
  await expect(update).toHaveCount(0);
});
