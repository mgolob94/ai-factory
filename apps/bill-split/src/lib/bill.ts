const MIN_BILL_CENTS = 1;
const MAX_BILL_CENTS = 10_000_000;
const MAX_TIP_PERCENT = 100;
const MIN_PEOPLE = 1;
const MAX_PEOPLE = 50;

// Digits with at most one decimal separator (comma or dot) and two decimals.
const AMOUNT_PATTERN = /^(\d+)(?:[.,](\d{0,2}))?$/;
const INTEGER_PATTERN = /^\d+$/;

function parseIntegerInRange(raw: string, min: number, max: number): number | null {
  const value = raw.trim();
  if (!INTEGER_PATTERN.test(value)) return null;

  const parsed = Number(value);
  return parsed >= min && parsed <= max ? parsed : null;
}

/** Bill amount as typed (for example "47,30") to whole cents, or null if invalid. */
export function parseBillCents(raw: string): number | null {
  const match = AMOUNT_PATTERN.exec(raw.trim());
  if (!match) return null;

  const [, euros, decimals = ""] = match;
  const cents = Number(euros) * 100 + Number(decimals.padEnd(2, "0"));
  return cents >= MIN_BILL_CENTS && cents <= MAX_BILL_CENTS ? cents : null;
}

export function parseTipPercent(raw: string): number | null {
  return parseIntegerInRange(raw, 0, MAX_TIP_PERCENT);
}

export function parsePeople(raw: string): number | null {
  return parseIntegerInRange(raw, MIN_PEOPLE, MAX_PEOPLE);
}

export type Split = {
  perPersonCents: number;
  tipCents: number;
  totalCents: number;
  paidCents: number;
  surplusCents: number;
};

/**
 * Splits a bill into equal shares. Expects values accepted by the parsers above.
 * Both the total and the share are rounded up to a whole cent, using integers only.
 */
export function calculateSplit(billCents: number, tipPercent: number, people: number): Split {
  const totalCents = Math.floor((billCents * (100 + tipPercent) + 99) / 100);
  const perPersonCents = Math.floor((totalCents + people - 1) / people);
  const paidCents = perPersonCents * people;

  return {
    perPersonCents,
    tipCents: totalCents - billCents,
    totalCents,
    paidCents,
    surplusCents: paidCents - totalCents,
  };
}
