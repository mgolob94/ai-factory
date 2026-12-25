"use client";

import { ScreenShell, ScreenTitle } from "@/components/screen-shell";
import { Button } from "@/components/ui/button";
import { useMessages } from "@/i18n";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  const m = useMessages();

  return (
    <ScreenShell title={m.common.errorTitle}>
      <ScreenTitle autoFocus>{m.common.errorTitle}</ScreenTitle>
      <p>{m.common.errorBody}</p>
      <Button className="w-full" onClick={() => retry()}>
        {m.common.retry}
      </Button>
    </ScreenShell>
  );
}
