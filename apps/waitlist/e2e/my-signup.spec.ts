import {
  abortedRequest,
  button,
  expect,
  expectNoAxeViolations,
  heading,
  holdPosts,
  newEmail,
  onPost,
  signUp,
  sl,
  test,
} from "./fixtures";

test("F3.1 deleting needs confirmation and removes every link", async ({ page }) => {
  const email = newEmail();
  const first = await signUp(page, email);
  const second = await signUp(page, email);
  await page.goto(second);
  const dialog = page.getByRole("alertdialog", { name: sl.confirm.title });

  await button(page, sl.view.delete).click();
  await expectNoAxeViolations(page);
  await button(page, sl.confirm.cancel).click();
  await expect(dialog).toBeHidden();
  await button(page, sl.view.delete).click();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.reload();
  await expect(page.getByText(email)).toBeVisible();

  await button(page, sl.view.delete).click();
  await button(page, sl.confirm.confirm).click();
  await expect(heading(page, sl.deleted.title)).toBeFocused();
  await expect(page).toHaveURL(/\/sl\/my-signup$/);
  await expect(page.getByText(email)).toHaveCount(0);
  await expectNoAxeViolations(page);

  for (const link of [first, second]) {
    await page.goto("/sl");
    await page.goto(link);
    await expect(heading(page, sl.notFound.title)).toBeVisible();
    await expect(page.getByText(email)).toHaveCount(0);
  }
});

test("F3.1 focus stays in the dialog while deletion is pending and Escape does not close it", async ({
  page,
}) => {
  const email = newEmail();
  await page.goto(await signUp(page, email));
  await button(page, sl.view.delete).click();
  const posts = await holdPosts(page);
  await button(page, sl.confirm.confirm).focus();
  await page.keyboard.press("Enter");

  await expect.poll(() => posts.count).toBe(1);
  const dialog = page.getByRole("alertdialog", { name: sl.confirm.title });
  const pending = button(page, sl.confirm.deleting);
  await expect(pending).toHaveAttribute("aria-busy", "true");
  await expect(pending).toBeFocused();

  await page.keyboard.press("Escape");
  // `data-state` as well: a closing dialog stays visible during its animation.
  await expect(dialog).toHaveAttribute("data-state", "open");
  await expect(pending).toBeFocused();
  // The dialog traps focus: Tab cycles between its two buttons.
  for (const key of ["Tab", "Tab", "Shift+Tab"]) {
    await page.keyboard.press(key);
    await expect(dialog.locator(":focus")).toHaveCount(1);
  }
  await button(page, sl.confirm.cancel).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveAttribute("data-state", "open");
  await expect(button(page, sl.confirm.cancel)).toBeFocused();

  posts.release();
  await expect(heading(page, sl.deleted.title)).toBeFocused();
  expect(posts.count).toBe(1);
});

test("F2.2 F3.1 a deleted link pasted again never shows the address", async ({ page }) => {
  const email = newEmail();
  const link = await signUp(page, email);
  await page.goto(link);
  await button(page, sl.view.delete).click();
  await button(page, sl.confirm.confirm).click();
  await expect(heading(page, sl.deleted.title)).toBeVisible();

  // Records even a single frame with the address or the delete button.
  await page.evaluate(
    ([address, deleteLabel]) => {
      const seen = () => {
        const buttons = [...document.querySelectorAll("button")];
        if (
          document.body.textContent?.includes(address) ||
          buttons.some((b) => b.textContent === deleteLabel)
        ) {
          document.documentElement.dataset.leaked = "true";
        }
      };
      new MutationObserver(seen).observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
      });
    },
    [email, sl.view.delete],
  );
  const posts = await holdPosts(page);
  // Only the fragment differs, so this is the same document, as when pasted in the address bar.
  await page.goto(link);

  await expect(page.getByRole("status")).toHaveText(sl.view.loading);
  await expect.poll(() => posts.count).toBe(1);
  await expect(page.getByText(email)).toHaveCount(0);
  await expect(button(page, sl.view.delete)).toHaveCount(0);

  posts.release();
  await expect(heading(page, sl.notFound.title)).toBeVisible();
  await expect(page.locator("html")).not.toHaveAttribute("data-leaked");
});

test("F2.2 an unknown or missing token shows no data and leads to the form", async ({ page }) => {
  for (const path of [`/sl/my-signup#${"A".repeat(43)}`, "/sl/my-signup#napacna", "/sl/my-signup"]) {
    await page.goto("/sl");
    await page.goto(path);
    await expect(heading(page, sl.notFound.title)).toBeVisible();
    await expect(page.getByRole("main")).not.toContainText("@");
  }
  await expectNoAxeViolations(page);
  await page.getByRole("link", { name: sl.common.toForm }).click();
  await expect(heading(page, sl.signup.title)).toBeVisible();
});

test.describe("failed requests", () => {
  test.use({ allowedErrors: [abortedRequest] });

  test("F3.2 a failed delete keeps the signup and can be retried", async ({ page }) => {
    const email = newEmail();
    const link = await signUp(page, email);
    await page.goto(link);
    await expect(page.getByText(email)).toBeVisible();
    await onPost(page, (route) => route.abort());

    await button(page, sl.view.delete).click();
    const confirm = button(page, sl.confirm.confirm);
    await confirm.click();
    const dialog = page.getByRole("alertdialog");
    await expect(dialog.getByRole("alert")).toHaveText(sl.confirm.error);
    await expect(confirm).toBeFocused();
    await expectNoAxeViolations(page);

    await page.unrouteAll();
    await page.reload();
    await expect(page.getByText(email)).toBeVisible();
    await button(page, sl.view.delete).click();
    await confirm.click();
    await expect(heading(page, sl.deleted.title)).toBeVisible();
  });
});
