"use client";

import { useCallback, useEffect, useState } from "react";

import { AmountField } from "@/components/app/amount-field";
import { Breakdown } from "@/components/app/breakdown";
import { LanguageSwitch } from "@/components/app/language-switch";
import { ResultTile } from "@/components/app/result-tile";
import { Card } from "@/components/ui/card";
import { messages } from "@/i18n/messages";
import { calculateSplit, parseBillCents, parsePeople, parseTipPercent } from "@/lib/bill";
import type { Locale } from "@/lib/format";

type Field = "bill" | "tip" | "people";

const INITIAL_VALUES: Record<Field, string> = { bill: "", tip: "10", people: "2" };
const NO_ERRORS: Record<Field, boolean> = { bill: false, tip: false, people: false };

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
  const [locale, setLocale] = useState<Locale>("sl");
  const [values, setValues] = useState(INITIAL_VALUES);
  // Set when a field is left with an invalid value, cleared as soon as it is valid again.
  const [flagged, setFlagged] = useState(NO_ERRORS);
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
  }, []);

  // The root layout does not rerender on a language switch.
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = messages[locale].title;
  }, [locale]);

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
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-lg/6 font-bold">{t.title}</h1>
        <LanguageSwitch locale={locale} labels={t.language} onChange={setLocale} />
      </header>

      <ResultTile locale={locale} labels={t.result} split={split} />

      <AmountField {...fieldProps("bill")} inputMode="decimal" />
      <div className="grid grid-cols-2 items-start gap-2.5">
        <AmountField {...fieldProps("tip")} inputMode="numeric" />
        <AmountField {...fieldProps("people")} inputMode="numeric" />
      </div>

      {split && <Breakdown locale={locale} labels={t.result} split={split} />}
    </Card>
  );
}
