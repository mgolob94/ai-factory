import { randomUUID } from "node:crypto";
import type { Locator, Page } from "@playwright/test";

import { button, expect, heading, linkText, newEmail, signUp, sl, test } from "./fixtures";

/** 254 characters, the longest address the app accepts. */
const longEmail = () =>
  `${randomUUID().replaceAll("-", "").padEnd(64, "a")}@${"b".repeat(63)}.${"c".repeat(63)}.${"d".repeat(57)}.com`;

async function expectFits(page: Page) {
  for (const width of [360, 375]) {
    await page.setViewportSize({ width, height: 740 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `horizontal overflow at ${width} px`).toBeLessThanOrEqual(0);
  }
}

test("F1.7 no screen scrolls horizontally at 360 and 375 px", async ({ page }) => {
  const email = longEmail();
  await page.goto("/sl");
  await expectFits(page);
  const link = await signUp(page, email);
  await expect(linkText(page)).toBeInViewport();
  await expectFits(page);
  await page.goto(link);
  await expect(page.getByText(email)).toBeVisible();
  await expectFits(page);
  await button(page, sl.view.delete).click();
  await expect(button(page, sl.confirm.confirm)).toBeInViewport();
  await expect(button(page, sl.confirm.cancel)).toBeInViewport();
  await expectFits(page);
  await button(page, sl.confirm.confirm).click();
  await expect(heading(page, sl.deleted.title)).toBeVisible();
  await expectFits(page);
});

/** Moves focus with Tab only, as a keyboard user would. */
async function tabTo(page: Page, target: Locator) {
  await expect(target).toBeVisible();
  for (let presses = 0; presses < 12; presses += 1) {
    await page.keyboard.press("Tab");
    if (await target.evaluate((node) => node === document.activeElement)) return;
  }
  await expect(target).toBeFocused();
}

test("F1.1 F3.1 signup and deletion work with the keyboard only", async ({ page }) => {
  await page.goto("/sl");
  await tabTo(page, page.getByLabel(sl.signup.emailLabel));
  await page.keyboard.type(newEmail());
  await page.keyboard.press("Enter");
  await expect(heading(page, sl.result.title)).toBeFocused();

  await tabTo(page, page.getByRole("link", { name: sl.result.open }));
  await page.keyboard.press("Enter");
  await tabTo(page, button(page, sl.view.delete));
  await page.keyboard.press("Enter");
  await expect(button(page, sl.confirm.cancel)).toBeFocused();
  await tabTo(page, button(page, sl.confirm.confirm));
  await page.keyboard.press("Enter");
  await expect(heading(page, sl.deleted.title)).toBeFocused();
});
