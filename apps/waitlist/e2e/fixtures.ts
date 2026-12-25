import { randomUUID } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { test as base, expect, type Page, type Route } from "@playwright/test";

import en from "../messages/en.json";
import sl from "../messages/sl.json";

export { expect, en, sl };

/** Every test fails on a console error or an uncaught exception, unless it allows it. */
export const test = base.extend<{ allowedErrors: RegExp[]; consoleGuard: void }>({
  allowedErrors: async ({}, provide) => {
    await provide([]);
  },
  consoleGuard: [
    async ({ page, allowedErrors }, provide) => {
      const errors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("pageerror", (error) => errors.push(error.message));
      await provide();
      expect(errors.filter((text) => !allowedErrors.some((allowed) => allowed.test(text)))).toEqual([]);
    },
    { auto: true },
  ],
});

/** Console message of a request that the test itself aborted. */
export const abortedRequest = /net::ERR_FAILED/;

export const newEmail = () => `e2e-${randomUUID()}@example.com`;

export const heading = (page: Page, name: string) => page.getByRole("heading", { level: 1, name });

export const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

export const linkText = (page: Page) => page.getByRole("definition").filter({ hasText: "/my-signup#" });

/** Signs up through the Slovenian form and returns the personal link. */
export async function signUp(page: Page, email: string): Promise<string> {
  await page.goto("/sl");
  await page.getByLabel(sl.signup.emailLabel).fill(email);
  await button(page, sl.signup.submit).click();
  await expect(heading(page, sl.result.title)).toBeVisible();
  return (await linkText(page).innerText()).trim();
}

/** Server actions are the only POST requests of the app. */
export async function onPost(page: Page, handle: (route: Route) => Promise<void> | void) {
  await page.route("**/*", (route) =>
    route.request().method() === "POST" ? handle(route) : route.fallback(),
  );
}

/** Holds every POST until `release` is called. */
export async function holdPosts(page: Page) {
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  const held = { count: 0, release: () => release() };
  await onPost(page, async (route) => {
    held.count += 1;
    await released;
    await route.continue();
  });
  return held;
}

/** Asserted by its own test in language.spec.ts, so that one finding does not hide the later steps. */
const languageSwitchRule = "label-content-name-mismatch";

export async function expectNoAxeViolations(page: Page) {
  // A half faded dialog would give false contrast results.
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .disableRules([languageSwitchRule])
    .analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}
