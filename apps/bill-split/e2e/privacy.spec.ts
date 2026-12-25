import { enter, expect, form, test } from "./fixtures";

test("F1.6 calculates after the connection is lost", async ({ page, context }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await context.setOffline(true);

  await enter(page, "47,30", "10", "3");

  const { result, rowAmounts } = form(page);
  await expect(result).toContainText("17,35 €");
  await expect(rowAmounts).toHaveText(["4,73 €", "52,03 €", "52,05 €", "0,02 €"]);
});

test("F1.7 input causes no requests, is not stored and is gone after reload", async ({
  page,
  context,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const url = page.url();
  const traffic: string[] = [];
  page.on("request", (request) => traffic.push(request.url()));
  page.on("websocket", (socket) => traffic.push(socket.url()));

  const { bill, tip, people, result } = form(page);
  await enter(page, "8765,43", "37", "13");
  await people.blur();
  await expect(result).toContainText("923,75 €");
  await page.waitForLoadState("networkidle");

  expect(traffic).toEqual([]);
  expect(page.url()).toBe(url);
  expect(await context.cookies()).toEqual([]);
  const stored = () =>
    page.evaluate(async () => ({
      cookie: document.cookie,
      local: localStorage.length,
      session: sessionStorage.length,
      databases: (await indexedDB.databases()).length,
      caches: (await caches.keys()).length,
      workers: (await navigator.serviceWorker.getRegistrations()).length,
    }));
  const nothing = { cookie: "", local: 0, session: 0, databases: 0, caches: 0, workers: 0 };
  expect(await stored()).toEqual(nothing);

  await page.reload({ waitUntil: "networkidle" });
  await expect(bill).toHaveValue("");
  await expect(tip).toHaveValue("10");
  await expect(people).toHaveValue("2");
  expect(await stored()).toEqual(nothing);
  expect(await context.cookies()).toEqual([]);
  expect(traffic.filter((entry) => /8765|923/.test(entry))).toEqual([]);
});
