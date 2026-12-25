"use client";

import { useAppState } from "@/components/app/app-state";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { messages } from "@/i18n/messages";

export function PrivacyNotice() {
  const { locale, setLocale } = useAppState();
  const t = messages[locale];

  return (
    <Card className="mx-auto flex w-full max-w-md flex-col gap-4 wrap-break-word">
      <PageHeader
        title={t.privacy.title}
        locale={locale}
        labels={t.language}
        onLocaleChange={setLocale}
      />
      {Object.entries(t.privacy.sections).map(([key, { heading, ...paragraphs }]) => (
        <section key={key} className="flex flex-col gap-1">
          <h2 className="font-bold">{heading}</h2>
          {Object.entries(paragraphs).map(([name, text]) => (
            <p key={name}>{text}</p>
          ))}
        </section>
      ))}
    </Card>
  );
}
