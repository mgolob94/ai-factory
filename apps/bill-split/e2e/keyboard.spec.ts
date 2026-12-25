import { expect, form, test } from "./fixtures";

test("F1.2 F2.2 the whole flow works with the keyboard alone", async ({ page }) => {
  await page.goto("/");
  const { bill, tip, people, result } = form(page);
  const slovenian = page.getByRole("button", { name: "SL" });
  const english = page.getByRole("button", { name: "EN" });

  await page.keyboard.press("Tab");
  await expect(slovenian).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(english).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(bill).toBeFocused();
  await expect(bill).toHaveCSS("outline-style", "solid");
  await page.keyboard.type("47,30");
  await page.keyboard.press("Tab");
  await expect(tip).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(people).toBeFocused();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("3");
  await expect(result).toContainText("17,35 €");

  for (let step = 0; step < 3; step += 1) await page.keyboard.press("Shift+Tab");
  await expect(english).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(result).toContainText("€17.35");
});
