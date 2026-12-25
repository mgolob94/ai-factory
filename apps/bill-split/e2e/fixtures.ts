import { expect, test as base, type Page } from "@playwright/test";

// Every test also fails on a console error or an uncaught exception.
export const test = base.extend<{ consoleErrors: void }>({
  consoleErrors: [
    async ({ page }, provide) => {
      const errors: string[] = [];
      page.on("console", (message) => {
        if (message.type() !== "error") return;
        // Offline tests only: the browser asks for the favicon again after a navigation.
        const offlineIcon =
          message.location().url.includes("/icon.svg") &&
          message.text().includes("ERR_INTERNET_DISCONNECTED");
        if (!offlineIcon) errors.push(message.text());
      });
      page.on("pageerror", (error) => errors.push(error.message));
      await provide();
      expect(errors, "console errors").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export function form(page: Page) {
  return {
    bill: page.getByLabel("Znesek računa (€)"),
    tip: page.getByLabel("Napitnina (%)"),
    people: page.getByLabel("Število oseb"),
    // The result tile has no role or name; its live region attributes are its contract.
    result: page.locator('[aria-live="polite"][aria-atomic="true"]'),
    rowLabels: page.getByRole("term"),
    rowAmounts: page.getByRole("definition"),
  };
}

export async function enter(page: Page, bill: string, tip: string, people: string) {
  const fields = form(page);
  await fields.bill.fill(bill);
  await fields.tip.fill(tip);
  await fields.people.fill(people);
}

export async function expectNoHorizontalScroll(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    )
    .toBeLessThanOrEqual(0);
}

export const INCOMPLETE = "Za izračun vnesite veljavne podatke.";
export const ERRORS = {
  bill: "Vnesite znesek od 0,01 do 100.000,00\u00a0€.",
  tip: "Vnesite celo število od 0 do 100.",
  people: "Vnesite celo število od 1 do 50.",
};
