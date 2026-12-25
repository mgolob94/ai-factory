import type { Locale } from "@/lib/format";

import en from "../../messages/en.json";
import sl from "../../messages/sl.json";

export type Messages = typeof sl;

export const messages: Record<Locale, Messages> = { sl, en };
