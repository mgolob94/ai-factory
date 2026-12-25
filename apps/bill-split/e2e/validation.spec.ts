import { ERRORS, expect, form, test } from "./fixtures";

const INVALID = {
  bill: ["0", "0,00", "-5", "abc", "12 €", "12,345", "1.000", "1.000,50", "1 000", ",5", "100000,01"],
  tip: ["", "-1", "101", "10,5", "10%"],
  people: ["", "0", "51", "2,5", "-2"],
};
const VALID = { bill: "12,", tip: "15", people: "4" };

test("F1.5 errors appear on leaving a field, keep the text and clear once valid", async ({
  page,
}) => {
  await page.goto("/");
  const fields = form(page);

  for (const name of ["bill", "tip", "people"] as const) {
    const field = fields[name];
    const message = page.getByText(ERRORS[name]);

    for (const value of INVALID[name]) {
      await test.step(`${name} = ${JSON.stringify(value)}`, async () => {
        await field.fill(value);
        await expect(message).toHaveCount(0);
        await field.blur();
        await expect(message).toBeVisible();
        await expect(field).toHaveValue(value);
        await expect(field).toHaveAttribute("aria-invalid", "true");
        await expect(field).toHaveAccessibleDescription(ERRORS[name]);

        await field.fill(VALID[name]);
        await expect(message).toHaveCount(0);
        await expect(field).toHaveAttribute("aria-invalid", "false");
      });
    }
  }

  await test.step("an empty bill is not an error", async () => {
    await fields.bill.fill("");
    await fields.bill.blur();
    await expect(page.getByText(ERRORS.bill)).toHaveCount(0);
    await expect(fields.bill).toHaveAttribute("aria-invalid", "false");
  });
});
