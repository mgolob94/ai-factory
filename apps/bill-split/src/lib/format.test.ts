import { describe, expect, it } from "vitest";

import { formatEuro } from "./format";

describe("formatEuro", () => {
  it.each([
    [0, "0,00", "0.00"],
    [1, "0,01", "0.01"],
    [123_450, "1.234,50", "1,234.50"],
    [20_000_000, "200.000,00", "200,000.00"],
  ])("formats %i cents in both languages", (cents, sl, en) => {
    expect(formatEuro(cents, "sl")).toBe(`${sl}\u00a0€`);
    expect(formatEuro(cents, "en")).toBe(`€${en}`);
  });
});
