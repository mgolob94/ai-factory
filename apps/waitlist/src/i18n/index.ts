import { usePathname } from "next/navigation";

import en from "../../messages/en.json";
import sl from "../../messages/sl.json";
import { isLocale, type Locale } from "./locales";

export type { Locale };
export type Messages = typeof sl;

const messages: Record<Locale, Messages> = { sl, en };

export function useLocale(): Locale {
  const segment = usePathname().split("/")[1] ?? "";
  return isLocale(segment) ? segment : "sl";
}

export function useMessages(): Messages {
  return messages[useLocale()];
}
