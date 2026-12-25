import { Button } from "@/components/ui/button";
import type { Messages } from "@/i18n/messages";
import type { Locale } from "@/lib/format";

const LOCALES: readonly Locale[] = ["sl", "en"];

type LanguageSwitchProps = {
  locale: Locale;
  labels: Messages["language"];
  onChange: (locale: Locale) => void;
};

export function LanguageSwitch({ locale, labels, onChange }: LanguageSwitchProps) {
  return (
    <div role="group" aria-label={labels.label} className="flex shrink-0 gap-1">
      {LOCALES.map((option) => (
        <Button
          key={option}
          variant={option === locale ? "default" : "outline"}
          aria-pressed={option === locale}
          onClick={() => onChange(option)}
        >
          {labels[option]}
        </Button>
      ))}
    </div>
  );
}
