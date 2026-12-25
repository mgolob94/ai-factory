import { LanguageSwitch } from "@/components/app/language-switch";
import type { Messages } from "@/i18n/messages";
import type { Locale } from "@/lib/format";

type PageHeaderProps = {
  title: string;
  locale: Locale;
  labels: Messages["language"];
  onLocaleChange: (locale: Locale) => void;
};

export function PageHeader({ title, locale, labels, onLocaleChange }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      {/* Focusable so that focus can be moved here after navigation. */}
      <h1 tabIndex={-1} className="min-w-0 text-lg/6 font-bold wrap-break-word">
        {title}
      </h1>
      <LanguageSwitch locale={locale} labels={labels} onChange={onLocaleChange} />
    </header>
  );
}
