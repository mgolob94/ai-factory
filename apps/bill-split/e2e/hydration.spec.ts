import { ERRORS, expect, form, test } from "./fixtures";

test("F1.2 F1.5 text typed before hydration is kept and evaluated", async ({ page }) => {
  // Hold back the scripts so that typing happens on the server-rendered page.
  let release = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/*.js", async (route) => {
    await released;
    await route.continue();
  });

  await page.goto("/", { waitUntil: "commit" });
  const { bill, tip, people, result } = form(page);
  await people.fill("0");
  await tip.fill("0");
  await bill.fill("90");
  await expect(page.getByText(ERRORS.people)).toHaveCount(0);

  release();

  // The people field was left before hydration, so its error must show up.
  await expect(page.getByText(ERRORS.people)).toBeVisible();
  await expect(bill).toHaveValue("90");
  await expect(tip).toHaveValue("0");
  await people.fill("3");
  await expect(result).toContainText("30,00 €");
});
