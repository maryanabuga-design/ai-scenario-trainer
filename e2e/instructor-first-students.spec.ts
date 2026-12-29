import { expect, test, type Page } from "@playwright/test";
import { accessibilityProblems } from "./axe";
import { instructorSignedIn } from "./instructor";

const dialog = (page: Page, name: string | RegExp) => page.getByRole("dialog", { name });
const invited = (page: Page) => page.getByRole("list", { name: "Invited students" }).getByRole("listitem");

// contrast is checked on the final colours, not half way through a change
test.use({ contextOptions: { reducedMotion: "reduce" } });

test.beforeEach(async ({ page }) => {
  await instructorSignedIn(page, "iryna-koval-invited");
  await page.goto("/instructor");
});

test("add the example students and see them as invited", async ({ page }) => {
  await expect(page.getByText("Students you add will show up here")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.getByRole("button", { name: "Add students" }).click();
  const add = dialog(page, "Add students");
  await expect(add.getByLabel("Work emails")).toBeFocused();
  await expect(add.getByRole("button", { name: "Send invites" })).toBeDisabled();
  expect(await accessibilityProblems(page)).toEqual([]);

  await add.getByRole("button", { name: "Demo: add 24 example students" }).click();
  await expect(add.getByText("Showing 5 of 24 · scroll to see all")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await add.getByRole("button", { name: "Remove chloe.martin@example.com" }).click();
  await add.getByRole("button", { name: "Send 23 invites" }).click();

  const sent = dialog(page, "Invites sent to 23 students");
  await expect(sent).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await sent.getByRole("button", { name: "Done" }).click();
  await expect(page.getByText("Fire safety team · 23 invited, 0 joined")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your group · 23 students" })).toBeVisible();
  await expect(invited(page)).toHaveCount(23);
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.reload();
  await expect(invited(page)).toHaveCount(23);
});

test("paste a list with mistakes, fix them and send", async ({ page }) => {
  await page.getByRole("button", { name: "Add students" }).click();
  const add = dialog(page, "Add students");
  const field = add.getByLabel("Work emails");
  await field.evaluate((input) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text", "ann@example.com\nbob@exmaple\nnadia.koval@example.com");
    input.dispatchEvent(new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }));
  });
  await expect(add.getByText("bob@exmaple doesn’t look like an email.")).toBeVisible();
  await expect(add.getByText("nadia.koval@example.com is in another group: only your admin can move them.")).toBeVisible();
  await expect(field).toHaveValue("bob@exmaple");
  expect(await accessibilityProblems(page)).toEqual([]);

  // a typo is not sent
  await add.getByRole("button", { name: "Send 1 invite" }).click();
  await expect(add).toBeVisible();
  // an email that was typed but not added is sent too; Escape keeps the list
  await field.fill("bob@example.com");
  await page.keyboard.press("Escape");
  await expect(add).toBeHidden();
  await page.getByRole("button", { name: "Add students" }).click();
  await add.getByRole("button", { name: "Send 1 invite" }).click();
  await dialog(page, "Invites sent to 2 students").getByRole("button", { name: "Done" }).click();
  await expect(invited(page)).toHaveCount(2);

  await page.getByRole("button", { name: "Add more", exact: true }).click();
  await field.fill("ann@example.com");
  await page.keyboard.press("Enter");
  await expect(add.getByText("ann@example.com is already in your group.")).toBeVisible();
  await add.getByRole("button", { name: "Cancel" }).click();
  await expect(add).toBeHidden();
});

test("the menu of a student: change the email, send again, remove", async ({ page }) => {
  await page.getByRole("button", { name: "Add students" }).click();
  await page.getByLabel("Work emails").fill("ann@example.com, bob@example.com");
  await page.getByRole("button", { name: "Send invites" }).click();
  await page.getByRole("button", { name: "Done" }).click();

  const more = page.getByRole("button", { name: "More actions for ann@example.com" });
  const item = (name: string) => page.getByRole("menuitem", { name });
  await more.focus();
  await page.keyboard.press("Enter");
  await expect(item("Change email")).toBeFocused();
  expect(await accessibilityProblems(page)).toEqual([]);
  await page.keyboard.press("ArrowUp");
  await expect(item("Remove from group")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(item("Change email")).toBeHidden();
  await expect(more).toBeFocused();

  await more.click();
  await item("Send invite again").click();
  await expect(page.getByText("Invite sent again")).toBeVisible();

  await more.click();
  await item("Change email").click();
  const change = dialog(page, "Change email");
  await change.getByLabel("Work email").fill("bob@example.com");
  await page.keyboard.press("Enter");
  await expect(change.getByText("bob@example.com is already in your group.")).toBeVisible();
  expect(await accessibilityProblems(page)).toEqual([]);
  await change.getByLabel("Work email").fill("anna@example.com");
  await page.keyboard.press("Enter");
  await expect(page.getByText("We sent a new invite to anna@example.com.")).toBeVisible();
  await expect(invited(page).first()).toContainText("anna@example.com");

  await page.getByRole("button", { name: "More actions for anna@example.com" }).click();
  await item("Remove from group").click();
  const remove = dialog(page, "Remove from group?");
  expect(await accessibilityProblems(page)).toEqual([]);
  await remove.getByRole("button", { name: "Remove" }).click();
  await expect(invited(page)).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Your group · 1 student" })).toBeVisible();
});
