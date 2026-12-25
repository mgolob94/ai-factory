"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { messages } from "@/i18n/messages";
import type { Locale } from "@/lib/format";
import { PRIVACY_PATH } from "@/lib/routes";

export type Field = "bill" | "tip" | "people";

export const INITIAL_VALUES: Record<Field, string> = { bill: "", tip: "10", people: "2" };
export const NO_ERRORS: Record<Field, boolean> = { bill: false, tip: false, people: false };

type AppState = {
  locale: Locale;
  setLocale: Dispatch<SetStateAction<Locale>>;
  values: Record<Field, string>;
  setValues: Dispatch<SetStateAction<Record<Field, string>>>;
  flagged: Record<Field, boolean>;
  setFlagged: Dispatch<SetStateAction<Record<Field, boolean>>>;
};

const AppStateContext = createContext<AppState | null>(null);

// Lives in the root layout, so the language and the entered values survive navigation between
// pages. Memory only: nothing goes to the URL or to browser storage.
export function AppStateProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("sl");
  const [values, setValues] = useState(INITIAL_VALUES);
  // Set when a field is left with an invalid value, cleared as soon as it is valid again.
  const [flagged, setFlagged] = useState(NO_ERRORS);
  const pathname = usePathname();
  const previousPathname = useRef(pathname);

  const t = messages[locale];
  // Any other path is the 404 page.
  const pageTitle = pathname === PRIVACY_PATH ? t.privacy.title : t.notFound.title;
  const title = pathname === "/" ? t.title : `${pageTitle} – ${t.title}`;

  // The root layout does not rerender on a language switch.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // After a client-side navigation focus moves to the new page's heading, not on the first load.
  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    document.querySelector("h1")?.focus();
  }, [pathname]);

  return (
    <AppStateContext value={{ locale, setLocale, values, setValues, flagged, setFlagged }}>
      {/* The only <title>: route metadata would overwrite the language after navigation. */}
      <title>{title}</title>
      {children}
    </AppStateContext>
  );
}

export function useAppState(): AppState {
  const state = useContext(AppStateContext);
  if (state === null) throw new Error("useAppState needs AppStateProvider");
  return state;
}
