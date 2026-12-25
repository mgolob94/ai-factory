import type { Page } from "@playwright/test";

import { enter, expect, expectNoHorizontalScroll, form, test } from "./fixtures";

/** The same as choosing a larger default font in the browser settings (200 %). */
async function setDefaultFontSize(page: Page, size: number) {
  const session = await page.context().newCDPSession(page);
  await session.send("Page.enable");
  await session.send("Page.setFontSizes", { fontSizes: { standard: size, fixed: size } });
}

/** Everything that is cut off, overlapping or outside its container. */
function layoutProblems(page: Page) {
  return page.evaluate(() => {
    const textBox = (element: Element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return range.getBoundingClientRect();
    };
    const problems: string[] = [];

    const tile = document.querySelector('[aria-live="polite"][aria-atomic="true"]');
    const amount = tile?.querySelector("p:last-child");
    if (!tile || !amount) return ["no result"];
    const outer = tile.getBoundingClientRect();
    const inner = textBox(amount);
    if (inner.left < outer.left || inner.right > outer.right) problems.push("amount leaves tile");

    for (const input of document.querySelectorAll("input")) {
      if (input.scrollWidth > input.clientWidth) problems.push(`clipped value: ${input.id}`);
    }

    const texts = Array.from(document.querySelectorAll("label, dt, dd"), (element) => ({
      name: element.textContent,
      box: textBox(element),
    }));
    texts.forEach((first, index) => {
      for (const second of texts.slice(index + 1)) {
        const apart =
          first.box.right <= second.box.left ||
          second.box.right <= first.box.left ||
          first.box.bottom <= second.box.top + 1 ||
          second.box.bottom <= first.box.top + 1;
        if (!apart) problems.push(`overlap: ${first.name} / ${second.name}`);
      }
    });

    const card = document.querySelector('[data-slot="card"]')?.getBoundingClientRect();
    for (const element of document.querySelectorAll("h1, button, input, label, dt, dd")) {
      const box = textBox(element);
      const own = element.getBoundingClientRect();
      const right = Math.max(own.right, element.tagName === "INPUT" ? own.right : box.right);
      if (card && right > card.right) problems.push(`leaves card: ${element.textContent}`);
    }
    return problems;
  });
}

for (const width of [320, 375]) {
  test(`largest values fit with a 32 px default font at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    await setDefaultFontSize(page, 32);
    await page.goto("/");
    await expect(page.locator("html")).toHaveCSS("font-size", "32px");
    const { result, rowAmounts } = form(page);

    // One person gives the largest amount, several people add the two surplus rows.
    for (const [people, perPerson, rows] of [
      ["1", "200.000,00 €", 2],
      ["3", "66.666,67 €", 4],
    ] as const) {
      await enter(page, "100000,00", "100", people);
      await expect(result).toContainText(perPerson);
      await expect(rowAmounts).toHaveCount(rows);
      await expectNoHorizontalScroll(page);
      expect(await layoutProblems(page)).toEqual([]);
    }

    await page.getByRole("button", { name: "EN" }).click();
    await page.getByLabel("Number of people").fill("1");
    await expect(result).toContainText("€200,000.00");
    await expectNoHorizontalScroll(page);
    expect(await layoutProblems(page)).toEqual([]);
  });
}
