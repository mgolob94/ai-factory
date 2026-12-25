"use client";

import { useActionState, useEffect, useRef, useState } from "react";

import { ScreenShell, ScreenTitle } from "@/components/screen-shell";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale, useMessages } from "@/i18n";
import { createSignupAction } from "@/server/actions";
import type { CreateSignupResult } from "@/server/types";

type FormState = CreateSignupResult | { status: "idle" };

async function submit(_previous: FormState, data: FormData): Promise<FormState> {
  try {
    return await createSignupAction(String(data.get("email") ?? ""));
  } catch {
    // Network failure or an outdated page: same message as a storage error.
    return { status: "error" };
  }
}

export function SignupScreen() {
  const m = useMessages();
  const [state, formAction, pending] = useActionState(submit, { status: "idle" });
  const [email, setEmail] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Keeps an address typed before hydration: the next render would overwrite it with "".
  useEffect(() => {
    const typed = inputRef.current?.value;
    if (typed) setEmail(typed);
  }, []);

  useEffect(() => {
    if (state.status === "invalid_email" || state.status === "error") inputRef.current?.focus();
  }, [state]);

  if (state.status === "created") {
    return (
      <ScreenShell title={m.result.title}>
        <SignupResult token={state.token} />
      </ScreenShell>
    );
  }

  const invalid = !pending && state.status === "invalid_email";
  const failed = !pending && state.status === "error";

  return (
    <ScreenShell title={m.signup.title} busy={pending}>
      <ScreenTitle>{m.signup.title}</ScreenTitle>
      <p>{m.signup.intro}</p>
      {/* `action`, not `onSubmit`: a submit before hydration must not put the address in the URL. */}
      <form action={formAction} noValidate className="flex flex-col gap-4">
        {failed && <Alert variant="destructive">{m.signup.saveError}</Alert>}
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">{m.signup.emailLabel}</Label>
          <Input
            ref={inputRef}
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            readOnly={pending}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? "email-error" : undefined}
          />
          {invalid && (
            <p id="email-error" role="alert" className="text-sm text-destructive">
              {m.signup.invalidEmail}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2 text-sm text-muted-foreground">
          <p>{m.signup.noticePurpose}</p>
          <p>{m.signup.noticeData}</p>
          <p>{m.signup.noticeDeletion}</p>
        </div>
        {/* `aria-disabled`, not `disabled`: the button keeps focus while the call runs. */}
        <Button
          type="submit"
          className="w-full"
          aria-disabled={pending}
          aria-busy={pending}
          onClick={(event) => {
            // Also stops Enter in the field, which clicks this button.
            if (pending) event.preventDefault();
          }}
        >
          {pending ? m.signup.submitting : m.signup.submit}
        </Button>
        <p role="status" className="sr-only">
          {pending && m.signup.submitting}
        </p>
      </form>
    </ScreenShell>
  );
}

function SignupResult({ token }: { token: string }) {
  const m = useMessages();
  const locale = useLocale();
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");
  // Only rendered after a submit in the browser, so `window` exists.
  const link = `${window.location.origin}/${locale}/my-signup#${token}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopy("copied");
    } catch {
      setCopy("failed");
    }
  }

  return (
    <>
      <ScreenTitle autoFocus>{m.result.title}</ScreenTitle>
      <Alert role="note">{m.result.warning}</Alert>
      <dl className="flex flex-col gap-2">
        <dt className="font-semibold">{m.result.linkLabel}</dt>
        <dd className="rounded-md bg-muted p-3 font-mono text-sm break-all select-all">{link}</dd>
      </dl>
      <div className="flex flex-col gap-2">
        <Button className="w-full" onClick={copyLink}>
          {m.result.copy}
        </Button>
        <p role="status" className="text-sm">
          {copy === "copied" && m.result.copied}
          {copy === "failed" && m.result.copyFailed}
        </p>
        <Button asChild variant="link" size="sm" className="self-start px-0">
          <a href={link}>{m.result.open}</a>
        </Button>
      </div>
    </>
  );
}
