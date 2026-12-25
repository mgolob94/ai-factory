import { enter, ERRORS, expect, form, INCOMPLETE, test } from "./fixtures";

test.describe("English browser", () => {
  test.use({ locale: "en-US" });

  test("F2.1 opens in Slovenian with SL marked as selected", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Razdeli račun");
    await expect(page).toHaveTitle("Razdeli račun");
    await expect(page.locator("html")).toHaveAttribute("lang", "sl");
    await expect(page.getByRole("button", { name: "SL" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("button", { name: "EN" })).toHaveAttribute("aria-pressed", "false");
  });
});

test("F2.2 switching translates texts, amounts, title and lang and keeps values", async ({
  page,
}) => {
  await page.goto("/");
  const { result, rowLabels, rowAmounts } = form(page);
  await enter(page, "1234.50", "10", "1");
  await expect(result).toContainText("1.357,95 €");

  await page.getByRole("button", { name: "EN" }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Split the bill");
  await expect(page).toHaveTitle("Split the bill");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("button", { name: "EN" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Bill amount (€)")).toHaveValue("1234.50");
  await expect(page.getByLabel("Tip (%)")).toHaveValue("10");
  await expect(page.getByLabel("Number of people")).toHaveValue("1");
  await expect(result.locator("p")).toHaveText(["Each person pays", "€1,357.95"]);
  await expect(rowLabels).toHaveText(["Tip", "Total with tip"]);
  await expect(rowAmounts).toHaveText(["€123.45", "€1,357.95"]);

  await page.getByLabel("Number of people").fill("7");
  await expect(rowLabels).toHaveText([
    "Tip",
    "Total with tip",
    "Total paid",
    "Extra due to rounding",
  ]);

  await page.getByRole("button", { name: "SL" }).click();
  await expect(page).toHaveTitle("Razdeli račun");
  await expect(page.locator("html")).toHaveAttribute("lang", "sl");
  await expect(result).toContainText("194,00 €");
});

test("F2.2 F1.5 error messages and the prompt switch language", async ({ page }) => {
  await page.goto("/");
  const { bill, tip, people, result } = form(page);
  await enter(page, "abc", "101", "0");
  await people.blur();
  for (const message of Object.values(ERRORS)) {
    await expect(page.getByText(message)).toBeVisible();
  }
  await expect(result).toHaveText(INCOMPLETE);

  await page.getByRole("button", { name: "EN" }).click();

  await expect(page.getByText("Enter an amount from €0.01 to €100,000.00.")).toBeVisible();
  await expect(page.getByText("Enter a whole number from 0 to 100.")).toBeVisible();
  await expect(page.getByText("Enter a whole number from 1 to 50.")).toBeVisible();
  await expect(page.getByText("Enter valid values to see the result.")).toBeVisible();
  await expect(page.getByLabel("Bill amount (€)")).toHaveValue("abc");
  await expect(page.getByLabel("Tip (%)")).toHaveValue("101");
  await expect(page.getByLabel("Number of people")).toHaveValue("0");
  await expect(bill).toHaveCount(0);
  await expect(tip).toHaveCount(0);
});
