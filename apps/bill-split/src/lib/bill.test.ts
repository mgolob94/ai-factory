import { describe, expect, it } from "vitest";

import { calculateSplit, parseBillCents, parsePeople, parseTipPercent } from "./bill";
import { formatEuro } from "./format";

const euro = (value: string) => `${value}\u00a0€`;

function splitFrom(bill: string, tip: string, people: string) {
  const billCents = parseBillCents(bill);
  const tipPercent = parseTipPercent(tip);
  const count = parsePeople(people);
  if (billCents === null || tipPercent === null || count === null) {
    throw new Error("Test input must be valid");
  }
  return calculateSplit(billCents, tipPercent, count);
}

describe("spec test cases (F1.2)", () => {
  // bill, tip, people, per person, tip amount, total, paid, surplus (null = hidden row)
  it.each([
    ["40", "10", "4", "11,00", "4,00", "44,00", null, null],
    ["47,30", "10", "3", "17,35", "4,73", "52,03", "52,05", "0,02"],
    ["100", "0", "3", "33,34", "0,00", "100,00", "100,02", "0,02"],
    ["10,01", "15", "4", "2,88", "1,51", "11,52", null, null],
    ["100", "10", "1", "110,00", "10,00", "110,00", null, null],
    ["0,01", "0", "3", "0,01", "0,00", "0,01", "0,03", "0,02"],
    ["100000", "100", "1", "200.000,00", "100.000,00", "200.000,00", null, null],
  ])("bill %s, tip %s, people %s", (bill, tip, people, perPerson, tipAmount, total, paid, surplus) => {
    const split = splitFrom(bill, tip, people);

    expect(formatEuro(split.perPersonCents, "sl")).toBe(euro(perPerson));
    expect(formatEuro(split.tipCents, "sl")).toBe(euro(tipAmount));
    expect(formatEuro(split.totalCents, "sl")).toBe(euro(total));
    if (paid === null || surplus === null) {
      expect(split.surplusCents).toBe(0);
      expect(split.paidCents).toBe(split.totalCents);
    } else {
      expect(formatEuro(split.paidCents, "sl")).toBe(euro(paid));
      expect(formatEuro(split.surplusCents, "sl")).toBe(euro(surplus));
    }
  });
});

describe("parseBillCents", () => {
  it.each(["47,30", "47.30", "47,3", " 47,30 "])("accepts %j (F1.3)", (raw) => {
    expect(parseBillCents(raw)).toBe(4730);
    expect(splitFrom(raw, "10", "3").perPersonCents).toBe(1735);
  });

  it.each([
    ["12,", 1200],
    ["12.", 1200],
    ["0,01", 1],
    ["0.1", 10],
    ["007", 700],
    ["100000", 10_000_000],
    ["100000,00", 10_000_000],
  ])("accepts %j", (raw, cents) => {
    expect(parseBillCents(raw)).toBe(cents);
  });

  it.each([
    "0",
    "0,00",
    "-5",
    "abc",
    "12 €",
    "12,345",
    "1.000",
    "1.000,50",
    "1 000",
    ",5",
    "100000,01",
    "",
    "   ",
    ".",
    "+5",
    "1e3",
    "12,,5",
    "9".repeat(400),
  ])("rejects %j", (raw) => {
    expect(parseBillCents(raw)).toBeNull();
  });
});

describe("parseTipPercent", () => {
  it.each([
    ["0", 0],
    ["10", 10],
    [" 15 ", 15],
    ["100", 100],
  ])("accepts %j", (raw, value) => {
    expect(parseTipPercent(raw)).toBe(value);
  });

  it.each(["", "   ", "-1", "101", "10,5", "10.5", "10%", "abc", "1e1"])("rejects %j", (raw) => {
    expect(parseTipPercent(raw)).toBeNull();
  });
});

describe("parsePeople", () => {
  it.each([
    ["1", 1],
    [" 3 ", 3],
    ["50", 50],
  ])("accepts %j", (raw, value) => {
    expect(parsePeople(raw)).toBe(value);
  });

  it.each(["", "   ", "0", "51", "2,5", "2.5", "-2", "abc"])("rejects %j", (raw) => {
    expect(parsePeople(raw)).toBeNull();
  });
});

describe("calculateSplit", () => {
  it("does not add a cent through floating point error", () => {
    // 100 * 1.1 is 110.00000000000001 in floating point.
    expect(calculateSplit(10_000, 10, 1).totalCents).toBe(11_000);
  });

  it("rounds up by less than one cent per person and never underpays", () => {
    for (const bill of [1, 99, 1001, 4730, 9999, 10_000_000]) {
      for (let tip = 0; tip <= 100; tip += 1) {
        for (let people = 1; people <= 50; people += 1) {
          const { totalCents, surplusCents } = calculateSplit(bill, tip, people);
          const exact = BigInt(bill) * BigInt(100 + tip);
          const excess = BigInt(totalCents) * BigInt(100) - exact;

          if (excess < 0 || excess >= 100 || surplusCents < 0 || surplusCents >= people) {
            expect.fail(`wrong rounding for ${bill}, ${tip}, ${people}`);
          }
        }
      }
    }
  });
});
