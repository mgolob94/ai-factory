import type { Request } from "@playwright/test";

import { button, expect, heading, newEmail, sl, test } from "./fixtures";

test("F1.1 F2.1 F3.1 the token and address are never in a request URL or header", async ({ page }) => {
  const requests: Request[] = [];
  page.context().on("request", (request) => requests.push(request));
  const email = newEmail();

  await page.goto("/sl");
  await page.getByLabel(sl.signup.emailLabel).fill(email);
  await button(page, sl.signup.submit).click();
  await page.getByRole("link", { name: sl.result.open }).click();
  await expect(page.getByText(email)).toBeVisible();
  const token = new URL(page.url()).hash.slice(1);
  expect(token).toHaveLength(43);
  await button(page, sl.view.delete).click();
  await button(page, sl.confirm.confirm).click();
  await expect(heading(page, sl.deleted.title)).toBeVisible();
  await page.getByRole("link", { name: sl.common.toForm }).click();
  await expect(heading(page, sl.signup.title)).toBeVisible();

  const secrets = [email, encodeURIComponent(email), email.split("@")[0], token];
  for (const request of requests) {
    // The browser keeps the fragment to itself; Playwright may still report it.
    const sent = [request.url().split("#")[0], JSON.stringify(await request.allHeaders())].join(" ");
    for (const secret of secrets) expect(sent).not.toContain(secret);
  }
  // Guards against an empty check: the values did travel, in POST bodies.
  const bodies = requests.map((request) => request.postData() ?? "").join(" ");
  expect(bodies).toContain(email);
  expect(bodies).toContain(token);
});
