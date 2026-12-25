"use client";

import { Button } from "@/components/ui/button";
import { useLocale, useMessages } from "@/i18n";
import { locales, type Locale } from "@/i18n/locales";
import { cn } from "@/lib/utils";

// Replaces only the locale segment, without a reload, so that screen state and `#token` survive.
function switchTo(locale: Locale) {
  const { pathname, search, hash } = window.location;
  const path = pathname.replace(/^\/[^/]*/, `/${locale}`);
  window.history.replaceState(null, "", `${path}${search}${hash}`);
}

export function LanguageSwitch({ disabled }: { disabled: boolean }) {
  const current = useLocale();
  const m = useMessages();
  const names: Record<Locale, string> = { sl: m.common.slovenian, en: m.common.english };

  return (
    <div role="group" aria-label={m.common.languageSwitch} className="flex gap-1">
      {locales.map((locale) => (
        <Button
          key={locale}
          variant="ghost"
          size="sm"
          lang={locale}
          aria-label={`${locale.toUpperCase()} – ${names[locale]}`}
          aria-current={locale === current ? "true" : undefined}
          disabled={disabled}
          className={cn("font-normal", locale === current && "font-bold underline underline-offset-4")}
          onClick={() => switchTo(locale)}
        >
          {locale.toUpperCase()}
        </Button>
      ))}
    </div>
  );
}
