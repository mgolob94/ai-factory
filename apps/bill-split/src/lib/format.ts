export type Locale = "sl" | "en";

// "always" keeps the thousands separator for four-digit amounts, which sl-SI omits by default.
const options: Intl.NumberFormatOptions = {
  style: "currency",
  currency: "EUR",
  useGrouping: "always",
};

const formatters: Record<Locale, Intl.NumberFormat> = {
  sl: new Intl.NumberFormat("sl-SI", options),
  en: new Intl.NumberFormat("en-IE", options),
};

export function formatEuro(cents: number, locale: Locale): string {
  return formatters[locale].format(cents / 100);
}
