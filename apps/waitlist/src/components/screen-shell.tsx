"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { LanguageSwitch } from "@/components/language-switch";
import { useLocale } from "@/i18n";

/** Page frame shared by all screens. `busy` blocks the language switch during a server call. */
export function ScreenShell({
  title,
  busy = false,
  children,
}: {
  title: string;
  busy?: boolean;
  children: ReactNode;
}) {
  const locale = useLocale();

  // The language switches without a reload, so the server-rendered attribute goes stale.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <div className="mx-auto w-full max-w-[30rem] px-4 pt-4 pb-12 md:pt-24">
      <title>{title}</title>
      <div className="flex justify-end">
        <LanguageSwitch disabled={busy} />
      </div>
      <main className="mt-8 flex flex-col gap-6">{children}</main>
    </div>
  );
}

/** The `h1` of a screen. With `autoFocus` it takes focus when it appears. */
export function ScreenTitle({
  autoFocus = false,
  children,
}: {
  autoFocus?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);

  return (
    <h1
      ref={ref}
      tabIndex={-1}
      className="text-[1.75rem] leading-[2.125rem] font-bold focus:outline-hidden md:text-[2rem] md:leading-10"
    >
      {children}
    </h1>
  );
}
