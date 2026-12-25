import { enter, expect, form, INCOMPLETE, test } from "./fixtures";

test("F1.1 first visit shows initial values, the prompt and no errors", async ({ page }) => {
  await page.goto("/");
  const { bill, tip, people, result, rowAmounts } = form(page);

  await expect(bill).toHaveValue("");
  await expect(tip).toHaveValue("10");
  await expect(people).toHaveValue("2");
  await expect(result).toHaveText(INCOMPLETE);
  await expect(rowAmounts).toHaveCount(0);
  for (const field of [bill, tip, people]) {
    await expect(field).toHaveAttribute("aria-invalid", "false");
  }
  await expect(page.getByText(/^Vnesite/)).toHaveCount(0);
});

// bill, tip, people, per person, tip amount, total, paid, surplus
const CASES = [
  ["40", "10", "4", "11,00 €", "4,00 €", "44,00 €"],
  ["47,30", "10", "3", "17,35 €", "4,73 €", "52,03 €", "52,05 €", "0,02 €"],
  ["100", "0", "3", "33,34 €", "0,00 €", "100,00 €", "100,02 €", "0,02 €"],
  ["10,01", "15", "4", "2,88 €", "1,51 €", "11,52 €"],
  ["100", "10", "1", "110,00 €", "10,00 €", "110,00 €"],
  ["0,01", "0", "3", "0,01 €", "0,00 €", "0,01 €", "0,03 €", "0,02 €"],
  ["100000", "100", "1", "200.000,00 €", "100.000,00 €", "200.000,00 €"],
];
const LABELS = [
  "Napitnina",
  "Skupaj z napitnino",
  "Skupaj plačano",
  "Presežek zaradi zaokrožitve",
];

test("F1.2 results update on every change and match the calculation table", async ({ page }) => {
  await page.goto("/");
  const { result, rowLabels, rowAmounts } = form(page);

  for (const [bill, tip, people, perPerson, ...amounts] of CASES) {
    await test.step(`${bill} / ${tip} % / ${people}`, async () => {
      await enter(page, bill, tip, people);
      await expect(result.locator("p")).toHaveText(["Vsaka oseba plača", perPerson]);
      await expect(rowLabels).toHaveText(LABELS.slice(0, amounts.length));
      await expect(rowAmounts).toHaveText(amounts);
    });
  }
  // No calculate button and no loading indicator: the only buttons are SL and EN.
  await expect(page.getByRole("button")).toHaveCount(2);
  await expect(page.getByRole("progressbar")).toHaveCount(0);
});

test("F1.3 accepts comma, dot, one decimal and surrounding spaces", async ({ page }) => {
  await page.goto("/");
  const { bill, result } = form(page);
  await enter(page, "", "10", "3");

  for (const value of ["47,30", "47.30", "47,3", " 47,30 "]) {
    await test.step(JSON.stringify(value), async () => {
      // Clear first so that a stale result cannot satisfy the assertion.
      await bill.fill("");
      await expect(result).toHaveText(INCOMPLETE);
      await bill.fill(value);
      await expect(result).toContainText("17,35 €");
    });
  }
});

test("F1.4 an empty or invalid field hides every amount", async ({ page }) => {
  await page.goto("/");
  const fields = form(page);

  for (const [name, value] of [
    ["bill", ""],
    ["bill", "12,345"],
    ["tip", ""],
    ["tip", "101"],
    ["people", ""],
    ["people", "0"],
  ] as const) {
    await test.step(`${name} = ${JSON.stringify(value)}`, async () => {
      await enter(page, "47,30", "10", "3");
      await expect(fields.rowAmounts).toHaveCount(4);
      await fields[name].fill(value);
      await expect(fields.result).toHaveText(INCOMPLETE);
      await expect(fields.rowAmounts).toHaveCount(0);
    });
  }
});
