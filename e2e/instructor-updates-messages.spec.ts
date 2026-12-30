import { expect, test, type Page } from "@playwright/test";
import { accessibilityProblems } from "./axe";
import { instructorSignedIn } from "./instructor";
import { signedIn } from "./student";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const MESSAGES = "/instructor/messages";
const UPDATES = "/instructor/updates";
const nav = (page: Page, name: string) => page.getByRole("navigation", { name: "Main" }).getByRole("link", { name, exact: true });

test.beforeEach(async ({ page }) => {
  await instructorSignedIn(page);
});

test("a new reply is counted, read and answered", async ({ page }) => {
  await page.goto("/instructor");
  await nav(page, "Messages 1 new").click();
  const chat = page.getByRole("region", { name: "Chloe Martin" });
  await expect(chat.getByText("Will do, thanks! Can I take it tomorrow?")).toBeVisible();
  await expect(nav(page, "Messages")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  const field = page.getByRole("textbox", { name: "Message to Chloe" });
  await expect(page.getByRole("button", { name: "Send" })).toBeDisabled();
  await field.fill("Sure.");
  await field.press("Shift+Enter");
  await field.pressSequentially("Good luck!");
  await field.press("Enter");
  await expect(chat.getByRole("log")).toContainText("Good luck!");
  await expect(field).toHaveValue("");
  await expect(field).toBeFocused();
  await page.reload();
  await expect(page.getByRole("list", { name: "Your conversations" }).getByRole("link").first()).toContainText("You: Sure.");
  await expect(nav(page, "Messages")).toBeVisible();
});

test("a new conversation starts from the search and keeps its draft", async ({ page }) => {
  await page.goto(MESSAGES);
  const search = page.getByRole("searchbox", { name: "Search students" });
  await search.fill("zebra");
  await expect(page.getByText("Nobody who joined is called “zebra”.")).toBeVisible();
  await search.fill("sofia");
  await page.getByRole("list", { name: "Start a conversation" }).getByRole("link", { name: /Sofia Marsh/ }).click();
  await search.fill("");
  await expect(page.getByRole("heading", { name: "Start a conversation with Sofia" })).toBeVisible();
  await page.getByRole("button", { name: "Offer help" }).click();
  await expect(page.getByRole("textbox", { name: "Message to Sofia" })).toHaveValue(/^Hi Sofia, is anything/);
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: /^Tom Reyes/ }).click();
  await expect(page.getByRole("textbox", { name: "Message to Tom" })).toHaveValue("");
  await page.getByRole("link", { name: /^Sofia Marsh Draft/ }).click();
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("region", { name: "Sofia Marsh" }).getByRole("log")).toContainText("Hi Sofia, is anything");
});

test("the student and the instructor write to each other", async ({ page, context }) => {
  await page.goto(`${MESSAGES}?with=chloe-martin`);
  await page.getByRole("textbox", { name: "Message to Chloe" }).fill("Not finished");
  const phone = await context.newPage();
  await signedIn(phone);
  await phone.goto("/messages");
  await phone.getByRole("textbox").fill("Can we talk on Friday?");
  await phone.getByRole("button", { name: "Send" }).click();

  // the open conversation stays, the new message is marked
  await expect(nav(page, "Messages 1 new")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Message to Chloe" })).toHaveValue("Not finished");
  await page.getByRole("link", { name: /Can we talk on Friday\?/ }).click();
  await expect(nav(page, "Messages")).toBeVisible();
  await page.getByRole("textbox", { name: "Message to Maryana" }).fill("Friday at 10 is fine.");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(phone.getByRole("log")).toContainText("Friday at 10 is fine.");
});

test("a message to the whole group is in Messages, in Updates and in the student app", async ({ page }) => {
  await page.goto(`${MESSAGES}?with=group`);
  await expect(page.getByRole("log")).toContainText("The training closes on 31 Dec");
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("textbox", { name: "Message to Fire safety team" }).fill("The office is closed on Monday.");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("Message sent to 26 students")).toBeVisible();
  await page.goto(`${UPDATES}?show=sent`);
  await expect(page.getByRole("region", { name: "Sent to group" }).getByRole("listitem").first()).toContainText("The office is closed on Monday.");
  expect(await accessibilityProblems(page)).toEqual([]);
  await signedIn(page);
  await page.goto("/notifications");
  await expect(page.getByRole("link", { name: /The office is closed on Monday/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /The training closes on 31 Dec/ })).toBeVisible();
});

test("a message to chosen students is only in Updates", async ({ page }) => {
  await page.goto(MESSAGES);
  await page.getByRole("button", { name: "New message" }).click();
  await page.getByRole("combobox", { name: /^To/ }).click();
  await page.getByRole("option", { name: /^Need attention/ }).click();
  await page.getByLabel("Subject").fill("Meeting on Friday");
  await page.getByRole("button", { name: /^Send to/ }).click();
  await expect(page.getByText(/^Message sent to/)).toBeVisible();
  await page.goto(`${MESSAGES}?with=group`);
  await expect(page.getByRole("log")).not.toContainText("Meeting on Friday");
  await page.goto(`${UPDATES}?show=sent`);
  await expect(page.getByRole("heading", { name: "Meeting on Friday" })).toBeVisible();
});

test("updates are read, one by one or all at once", async ({ page }) => {
  await page.goto(UPDATES);
  await expect(page.getByText("3 new since you last looked")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("button", { name: "Open student", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Dario Pell" })).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(nav(page, "Updates 2 new")).toBeVisible();
  await page.getByRole("button", { name: "Mark all as read" }).click();
  await expect(nav(page, "Updates")).toBeVisible();
  // what is read does not pop up on Overview
  await page.goto("/instructor");
  await page.waitForTimeout(3500);
  await expect(page.getByText("Students · New update")).toHaveCount(0);
});

test("one more attempt and the fixed questions leave nothing to do", async ({ page }) => {
  await page.goto(`${UPDATES}?show=action`);
  await page.getByRole("button", { name: "Give one more attempt" }).click();
  await page.getByRole("dialog").getByRole("button", { name: /^(Give|Allow)/ }).click();
  await expect(page.getByRole("dialog", { name: "Dario Pell" })).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByText("Dario Pell has no attempts left")).toHaveCount(0);

  await page.getByRole("link", { name: "See what to fix" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "2 quiz questions need a fix" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("link", { name: "Fix question 7" }).click();
  await page.getByRole("radio", { name: "Answer C is correct" }).check();
  await page.getByRole("button", { name: "Publish question" }).click();
  await expect(page.getByRole("status").getByText("Question published")).toBeVisible();
  await page.goto(`${UPDATES}/check`);
  await page.getByRole("link", { name: /^Question 14/ }).click();
  await page.getByRole("button", { name: "Delete" }).first().click();
  await page.goto(`${UPDATES}/check`);
  await expect(page.getByRole("heading", { name: "No questions to fix" })).toBeVisible();
  await page.goto(`${UPDATES}?show=action`);
  await expect(page.getByRole("heading", { name: "You’re all caught up" })).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
});

test("the invites open Students with the right filter", async ({ page }) => {
  await page.goto(`${UPDATES}?show=students`);
  await expect(page.getByText("2 quiz questions need a fix")).toHaveCount(0);
  await page.getByRole("button", { name: "Open students" }).click();
  await expect(page).toHaveURL("/instructor/students");
  await expect(page.getByRole("button", { name: "Eva Lindqvist" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Dario Pell" })).toHaveCount(0);
});

test("a new group has no conversations yet", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("scenario-trainer.instructor-auth", JSON.stringify({ instructorId: "iryna-koval-invited", pending: null })));
  await page.goto(MESSAGES);
  await expect(page.getByText("When your first student joins, you can write to them here.")).toBeVisible();
  await page.goto(`${UPDATES}?show=sent`);
  await expect(page.getByRole("heading", { name: "Nothing sent yet" })).toBeVisible();
});
