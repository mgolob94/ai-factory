import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { enter, ERRORS, expect, form, INCOMPLETE, test } from "./fixtures";

async function violations(page: Page) {
  const report = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  return report.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((n) => n.target) }));
}

test("F1.1 axe: initial state", async ({ page }) => {
  await page.goto("/");
  await expect(form(page).result).toHaveText(INCOMPLETE);
  expect(await violations(page)).toEqual([]);
});

test("F1.2 axe: valid state with all rows", async ({ page }) => {
  await page.goto("/");
  await enter(page, "47,30", "10", "3");
  await expect(form(page).rowAmounts).toHaveCount(4);
  expect(await violations(page)).toEqual([]);
});

test("F1.5 axe: error state", async ({ page }) => {
  await page.goto("/");
  await enter(page, "abc", "101", "0");
  await form(page).people.blur();
  for (const message of Object.values(ERRORS)) {
    await expect(page.getByText(message)).toBeVisible();
  }
  expect(await violations(page)).toEqual([]);
});
