"use client";

import { useAppState } from "@/components/app/app-state";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { messages } from "@/i18n/messages";

export function NotFoundNotice() {
  const { locale, setLocale } = useAppState();
  const t = messages[locale];

  return (
    <Card className="mx-auto flex w-full max-w-md flex-col gap-4 wrap-break-word">
      <PageHeader
        title={t.notFound.title}
        locale={locale}
        labels={t.language}
        onLocaleChange={setLocale}
      />
      <p>{t.notFound.body}</p>
    </Card>
  );
}
