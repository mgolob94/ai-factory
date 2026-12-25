import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { button, en, expect, heading, linkText, newEmail, signUp, sl, test } from "./fixtures";

// The accessible names start with the visible text (WCAG 2.5.3); they are not translated.
const toEnglish = `EN – ${en.common.english}`;
const toSlovenian = `SL – ${sl.common.slovenian}`;

const switchTo = (page: Page, name: string) => button(page, name).click();

async function expectLanguage(page: Page, lang: "sl" | "en", title: string) {
  await expect(heading(page, title)).toBeVisible();
  await expect(page).toHaveTitle(title);
  await expect(page.locator("html")).toHaveAttribute("lang", lang);
  await expect(page).toHaveURL(new RegExp(`/${lang}(/|$|#)`));
}

test("F1.6 switching on the form and the result keeps the state", async ({ page }) => {
  await page.goto("/sl");
  await page.getByLabel(sl.signup.emailLabel).fill("ni-naslov");
  await button(page, sl.signup.submit).click();
  await expect(page.getByText(sl.signup.invalidEmail)).toBeVisible();

  await switchTo(page, toEnglish);
  await expectLanguage(page, "en", en.signup.title);
  await expect(page.getByText(en.signup.invalidEmail)).toBeVisible();
  await expect(page.getByText(en.signup.noticeDeletion)).toBeVisible();
  const field = page.getByLabel(en.signup.emailLabel);
  await expect(field).toHaveValue("ni-naslov");

  await field.fill(newEmail());
  await button(page, en.signup.submit).click();
  await expectLanguage(page, "en", en.result.title);
  const link = await linkText(page).innerText();
  expect(link).toContain("/en/my-signup#");

  await switchTo(page, toSlovenian);
  await expectLanguage(page, "sl", sl.result.title);
  await expect(page.getByText(sl.result.warning)).toBeVisible();
  await expect(linkText(page)).toHaveText(link.replace("/en/", "/sl/"));
});

test("F1.6 the signup page, dialog and end screens work in English", async ({ page }) => {
  const email = newEmail();
  const link = await signUp(page, email);
  const issued = (locale: string) =>
    new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "Europe/Ljubljana" }).format(new Date());
  await page.goto(link);
  await expect(page.getByText(issued("sl-SI"))).toBeVisible();

  await switchTo(page, toEnglish);
  await expectLanguage(page, "en", en.view.title);
  await expect(page.getByText(email)).toBeVisible();
  await expect(page.getByText(issued("en-GB"))).toBeVisible();

  await button(page, en.view.delete).click();
  await expect(page.getByRole("alertdialog", { name: en.confirm.title })).toBeVisible();
  await button(page, en.confirm.confirm).click();
  await expectLanguage(page, "en", en.deleted.title);
  await switchTo(page, toSlovenian);
  await expectLanguage(page, "sl", sl.deleted.title);

  await page.reload();
  await expectLanguage(page, "sl", sl.notFound.title);
  await switchTo(page, toEnglish);
  await expectLanguage(page, "en", en.notFound.title);
});

test("F1.6 language buttons are named with their visible text (WCAG 2.5.3)", async ({ page }) => {
  await page.goto("/sl");
  const { violations } = await new AxeBuilder({ page }).withRules(["label-content-name-mismatch"]).analyze();
  expect(violations.flatMap((v) => v.nodes.map((n) => n.html))).toEqual([]);
});
