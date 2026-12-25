import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { enter, expect, expectNoHorizontalScroll, form, test } from "./fixtures";

/** Headings and paragraphs of the notice, without the leading draft note. */
function documentLines(locale: "sl" | "en") {
  return readFileSync(`docs/gdpr/privacy-policy.${locale}.md`, "utf8")
    .split("\n")
    .filter((line) => line.trim() !== "" && !line.startsWith(">"))
    .map((line) => line.replace(/^#+ /, ""));
}

async function expectNotice(page: Page, locale: "sl" | "en") {
  const [title, ...lines] = documentLines(locale);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  await expect(page.locator("main section > *")).toHaveText(lines);
  await expect(page).toHaveTitle(`${title} – ${locale === "sl" ? "Razdeli račun" : "Split the bill"}`);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
}

async function violations(page: Page) {
  const report = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  return report.violations.map(({ id }) => id);
}

test("the notice opens directly and shows the document in both languages", async ({ page }) => {
  await page.goto("/zasebnost");
  await expectNotice(page, "sl");
  expect(await violations(page)).toEqual([]);

  await page.getByRole("button", { name: "EN" }).click();
  await expectNotice(page, "en");
  expect(await violations(page)).toEqual([]);

  await page.getByRole("link", { name: "Back to the calculator" }).click();
  await expect(page).toHaveURL("/");
  await expect(page).toHaveTitle("Split the bill");
  await expect(page.getByLabel("Tip (%)")).toHaveValue("10");
});

test("values, errors and language survive a visit to the notice", async ({ page, context }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await enter(page, "47,30", "101", "3");
  await form(page).people.focus();
  await page.getByRole("button", { name: "EN" }).click();

  for (const back of ["link", "history"] as const) {
    await page.getByRole("link", { name: "Privacy" }).click();
    await expect(page).toHaveURL("/zasebnost");
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    await expectNotice(page, "en");

    if (back === "link") await page.getByRole("link", { name: "Back to the calculator" }).click();
    else await page.goBack();

    await expect(page).toHaveURL("/");
    await expect(page).toHaveTitle("Split the bill");
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    await expect(page.getByLabel("Bill amount (€)")).toHaveValue("47,30");
    await expect(page.getByLabel("Tip (%)")).toHaveValue("101");
    await expect(page.getByLabel("Number of people")).toHaveValue("3");
    await expect(page.getByText("Enter a whole number from 0 to 100.")).toBeVisible();
  }

  expect(await context.cookies()).toEqual([]);
  expect(
    await page.evaluate(() => [localStorage.length, sessionStorage.length, location.search]),
  ).toEqual([0, 0, ""]);
});

for (const size of [16, 32]) {
  test(`the notice fits 320 px with a ${size} px default font`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const session = await page.context().newCDPSession(page);
    await session.send("Page.enable");
    await session.send("Page.setFontSizes", { fontSizes: { standard: size, fixed: size } });
    await page.goto("/zasebnost");

    for (const locale of ["sl", "en"] as const) {
      await page.getByRole("button", { name: locale.toUpperCase() }).click();
      await expectNotice(page, locale);
      await expectNoHorizontalScroll(page);
    }
  });
}

test("values and language survive a visit to the notice without a connection", async ({
  page,
  context,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await enter(page, "47,30", "10", "3");
  await page.getByRole("button", { name: "EN" }).click();
  await context.setOffline(true);

  await page.getByRole("link", { name: "Privacy" }).click();
  await expectNotice(page, "en");
  await page.getByRole("link", { name: "Back to the calculator" }).click();

  await expect(page).toHaveURL("/");
  await expect(page).toHaveTitle("Split the bill");
  await expect(page.getByLabel("Bill amount (€)")).toHaveValue("47,30");
  await expect(page.getByLabel("Number of people")).toHaveValue("3");
});
