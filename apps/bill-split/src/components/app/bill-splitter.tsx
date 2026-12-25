"use client";

import { useCallback } from "react";

import { AmountField } from "@/components/app/amount-field";
import { type Field, INITIAL_VALUES, NO_ERRORS, useAppState } from "@/components/app/app-state";
import { Breakdown } from "@/components/app/breakdown";
import { PageHeader } from "@/components/app/page-header";
import { ResultTile } from "@/components/app/result-tile";
import { Card } from "@/components/ui/card";
import { messages } from "@/i18n/messages";
import { calculateSplit, parseBillCents, parsePeople, parseTipPercent } from "@/lib/bill";

const PARSERS: Record<Field, (raw: string) => number | null> = {
  bill: parseBillCents,
  tip: parseTipPercent,
  people: parsePeople,
};

// An empty bill is only incomplete, not an error. Empty tip and people are errors.
function hasError(field: Field, value: string) {
  if (field === "bill" && value.trim() === "") return false;
  return PARSERS[field](value) === null;
}

export function BillSplitter() {
  const { locale, setLocale, values, setValues, flagged, setFlagged } = useAppState();
  const t = messages[locale];

  // Text typed before hydration exists only in the DOM, so adopt it when the card is attached.
  const adoptTypedText = useCallback((card: HTMLDivElement | null) => {
    if (!card) return;
    const typed = { ...INITIAL_VALUES };
    const errors = { ...NO_ERRORS };
    for (const field of ["bill", "tip", "people"] as const) {
      const input = card.querySelector<HTMLInputElement>(`#${field}`);
      if (!input) continue;
      typed[field] = input.value;
      // A field the user already left will not blur again on its own.
      errors[field] = input !== document.activeElement && hasError(field, input.value);
    }
    setValues(typed);
    setFlagged(errors);
  }, [setValues, setFlagged]);

  const billCents = parseBillCents(values.bill);
  const tipPercent = parseTipPercent(values.tip);
  const people = parsePeople(values.people);
  const split =
    billCents !== null && tipPercent !== null && people !== null
      ? calculateSplit(billCents, tipPercent, people)
      : null;

  function fieldProps(field: Field) {
    return {
      id: field,
      label: t.fields[field],
      value: values[field],
      error: flagged[field] && hasError(field, values[field]) ? t.errors[field] : null,
      onValueChange: (value: string) => {
        setValues((current) => ({ ...current, [field]: value }));
        if (!hasError(field, value)) {
          setFlagged((current) => ({ ...current, [field]: false }));
        }
      },
      onBlur: () => setFlagged((current) => ({ ...current, [field]: hasError(field, values[field]) })),
    };
  }

  return (
    <Card ref={adoptTypedText} className="mx-auto flex w-full max-w-md flex-col gap-3">
      <PageHeader title={t.title} locale={locale} labels={t.language} onLocaleChange={setLocale} />

      <ResultTile locale={locale} labels={t.result} split={split} />

      <AmountField {...fieldProps("bill")} inputMode="decimal" />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] items-start gap-2.5">
        <AmountField {...fieldProps("tip")} inputMode="numeric" />
        <AmountField {...fieldProps("people")} inputMode="numeric" />
      </div>

      {split && <Breakdown locale={locale} labels={t.result} split={split} />}
    </Card>
  );
}
