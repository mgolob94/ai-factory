import type { Page } from "@playwright/test";

import { enter, ERRORS, expect, expectNoHorizontalScroll, form, test } from "./fixtures";

/** Elements whose content is cut off or that reach outside the viewport. */
function clipped(page: Page) {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll("h1, button, label, input, p, dt, dd"))
      .filter((element) => {
        const box = element.getBoundingClientRect();
        return (
          element.scrollWidth > element.clientWidth ||
          box.left < 0 ||
          box.right > document.documentElement.clientWidth
        );
      })
      .map((element) => `${element.tagName} ${element.id} ${element.textContent}`),
  );
}

for (const width of [320, 375]) {
  test(`F1.8 largest values and errors fit at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto("/");
    const { bill, tip, people, result, rowAmounts } = form(page);

    await enter(page, "100000,00", "100", "1");
    await expect(result).toContainText("200.000,00 €");
    await expect(rowAmounts).toHaveText(["100.000,00 €", "200.000,00 €"]);
    await expectNoHorizontalScroll(page);
    expect(await clipped(page)).toEqual([]);

    await enter(page, "100000,01", "101", "51");
    await people.blur();
    for (const message of Object.values(ERRORS)) {
      await expect(page.getByText(message)).toBeVisible();
    }
    await expectNoHorizontalScroll(page);
    expect(await clipped(page)).toEqual([]);

    // Which keyboard a phone opens is decided by inputmode.
    await expect(bill).toHaveAttribute("inputmode", "decimal");
    await expect(tip).toHaveAttribute("inputmode", "numeric");
    await expect(people).toHaveAttribute("inputmode", "numeric");
  });
}
