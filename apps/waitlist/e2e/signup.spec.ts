import {
  abortedRequest,
  button,
  expect,
  expectNoAxeViolations,
  heading,
  holdPosts,
  linkText,
  newEmail,
  onPost,
  signUp,
  sl,
  test,
} from "./fixtures";

const today = () =>
  new Intl.DateTimeFormat("sl-SI", { dateStyle: "long", timeZone: "Europe/Ljubljana" }).format(new Date());

test("F1.1 F2.1 signup shows a link once, and the link shows the signup", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const email = newEmail();

  await page.goto("/sl");
  await expect(page.getByText(sl.signup.noticeData)).toBeVisible();
  await expectNoAxeViolations(page);

  const before = today();
  const link = await signUp(page, email);
  expect(link).toMatch(/\/sl\/my-signup#[A-Za-z0-9_-]{43}$/);
  await expect(heading(page, sl.result.title)).toBeFocused();
  await expect(page.getByText(sl.result.warning)).toBeVisible();
  await expectNoAxeViolations(page);

  await button(page, sl.result.copy).click();
  await expect(page.getByRole("status")).toHaveText(sl.result.copied);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(link);
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("denied"));
  });
  await button(page, sl.result.copy).click();
  await expect(page.getByRole("status")).toHaveText(sl.result.copyFailed);

  await page.reload();
  await expect(heading(page, sl.signup.title)).toBeVisible();
  await expect(linkText(page)).toHaveCount(0);

  await page.getByLabel(sl.signup.emailLabel).waitFor();
  await page.goto(link);
  await expect(page.getByText(email)).toBeVisible();
  await expect(page.getByRole("definition").nth(1)).toHaveText(new RegExp(`^(${before}|${today()})$`));
  await expect(button(page, sl.view.delete)).toBeVisible();
  await expectNoAxeViolations(page);
});

test("F1.2 a repeated signup shows the same screen with a new link", async ({ page }) => {
  const email = newEmail();
  const screen = async () => (await page.getByRole("main").innerText()).replace(/http\S+/, "<link>");

  const first = await signUp(page, email);
  const firstScreen = await screen();
  const second = await signUp(page, `  ${email.toUpperCase()}  `);

  expect(second).not.toBe(first);
  expect(await screen()).toBe(firstScreen);
  for (const link of [first, second]) {
    await page.goto(link);
    await expect(page.getByText(email, { exact: true })).toBeVisible();
  }
});

test("F1.3 an empty or invalid address is reported at the field", async ({ page }) => {
  await page.goto("/sl");
  const field = page.getByLabel(sl.signup.emailLabel);

  for (const value of ["", "ni-naslov"]) {
    await field.fill(value);
    await button(page, sl.signup.submit).click();
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription(sl.signup.invalidEmail);
    await expect(field).toBeFocused();
    await expect(field).toHaveValue(value);
    await expect(linkText(page)).toHaveCount(0);
  }
  await expectNoAxeViolations(page);
});

test("F1.4 a pending submit cannot be sent again", async ({ page }) => {
  await page.goto("/sl");
  const posts = await holdPosts(page);
  const field = page.getByLabel(sl.signup.emailLabel);

  await field.fill(newEmail());
  await button(page, sl.signup.submit).click();

  const pending = button(page, sl.signup.submitting);
  await expect(pending).toBeDisabled();
  await expect(pending).toHaveAttribute("aria-busy", "true");
  await expect(field).not.toBeEditable();
  await field.press("Enter");
  await pending.dispatchEvent("click");

  posts.release();
  await expect(heading(page, sl.result.title)).toBeVisible();
  expect(posts.count).toBe(1);
});

test("F1.4 focus stays on the submit button while a signup is pending", async ({ page }) => {
  await page.goto("/sl");
  const posts = await holdPosts(page);
  await page.getByLabel(sl.signup.emailLabel).fill(newEmail());
  await button(page, sl.signup.submit).focus();
  await page.keyboard.press("Enter");

  await expect.poll(() => posts.count).toBe(1);
  const pending = button(page, sl.signup.submitting);
  await expect(pending).toHaveAttribute("aria-busy", "true");
  await expect(pending).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(pending).toBeFocused();

  posts.release();
  await expect(heading(page, sl.result.title)).toBeFocused();
  expect(posts.count).toBe(1);
});

test.describe("failed requests", () => {
  test.use({ allowedErrors: [abortedRequest] });

  test("F1.5 a failed signup keeps the address and can be retried", async ({ page }) => {
    const email = newEmail();
    await page.goto("/sl");
    await onPost(page, (route) => route.abort());
    const field = page.getByLabel(sl.signup.emailLabel);

    await field.fill(email);
    await button(page, sl.signup.submit).click();
    await expect(page.getByRole("alert").filter({ hasText: sl.signup.saveError })).toBeVisible();
    await expect(field).toHaveValue(email);
    await expect(field).toBeFocused();
    await expect(linkText(page)).toHaveCount(0);
    await expectNoAxeViolations(page);

    await page.unrouteAll();
    await button(page, sl.signup.submit).click();
    await expect(heading(page, sl.result.title)).toBeVisible();
  });

  test("F1.5 an address typed before hydration survives an error", async ({ page }) => {
    const email = newEmail();
    let loadScripts = () => {};
    const scripts = new Promise<void>((resolve) => (loadScripts = resolve));
    await page.route("**/_next/static/**/*.js", async (route) => {
      await scripts;
      await route.continue();
    });

    await page.goto("/sl", { waitUntil: "commit" });
    const field = page.getByLabel(sl.signup.emailLabel);
    await field.fill(email);
    // React marks the nodes it has hydrated; nothing visible changes.
    const hydrated = () =>
      field.evaluate((node) => Object.keys(node).some((key) => key.startsWith("__reactProps")));
    expect(await hydrated()).toBe(false);

    loadScripts();
    await expect.poll(hydrated).toBe(true);
    await onPost(page, (route) => route.abort());
    await button(page, sl.signup.submit).click();

    await expect(page.getByRole("alert").filter({ hasText: sl.signup.saveError })).toBeVisible();
    await expect(field).toHaveValue(email);
  });
});
