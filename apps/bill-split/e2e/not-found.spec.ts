import { expect, test } from "@playwright/test";

import { expectNoHorizontalScroll } from "./fixtures";

// Not the shared `test`: the browser reports the expected 404 as a console error.
test("an unknown address shows a translated 404 with one title", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" && !message.text().includes("status of 404")) {
      errors.push(message.text());
    }
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 375, height: 700 });

  const response = await page.goto("/nope", { waitUntil: "networkidle" });
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Stran ne obstaja");
  await expect(page.locator("title")).toHaveCount(1);
  await expect(page).toHaveTitle("Stran ne obstaja – Razdeli račun");
  await expectNoHorizontalScroll(page);

  await page.getByRole("button", { name: "EN" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
  await expect(page.locator("title")).toHaveCount(1);
  await expect(page).toHaveTitle("Page not found – Split the bill");

  await page.getByRole("link", { name: "Back to the calculator" }).click();
  await expect(page).toHaveURL("/");
  // Next.js loads a new document when leaving its 404 route, so the language starts over.
  await expect(page).toHaveTitle("Razdeli račun");
  expect(errors).toEqual([]);
});
