"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { ScreenShell, ScreenTitle } from "@/components/screen-shell";
import { Alert } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useLocale, useMessages } from "@/i18n";
import { deleteSignupAction, viewSignupAction } from "@/server/actions";
import type { ViewSignupResult } from "@/server/types";

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

const readToken = () => window.location.hash.slice(1);
// The server never receives the part after `#`.
const readServerToken = () => null;

export function MySignupScreen() {
  const m = useMessages();
  const token = useSyncExternalStore(subscribeToHash, readToken, readServerToken);
  const [loaded, setLoaded] = useState<{ token: string; result: ViewSignupResult } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [deleted, setDeleted] = useState(false);
  const [deletingToken, setDeletingToken] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let stale = false;
    // A rejected call (network, outdated page) is shown like a read error.
    viewSignupAction(token)
      .catch((): ViewSignupResult => ({ status: "error" }))
      .then((result) => {
        if (stale) return;
        setLoaded({ token, result });
        setDeleted(false);
      });
    return () => {
      stale = true;
    };
  }, [token, attempt]);

  // A response for a previous token is never shown.
  const result = loaded && loaded.token === token ? loaded.result : null;

  // Same key on every screen, so the live region stays mounted and changes are announced.
  const status = (text: string | false) => (
    <p key="status" role="status" className={text ? undefined : "sr-only"}>
      {text}
    </p>
  );

  if (deleted && token === "") {
    return (
      <ScreenShell title={m.deleted.title}>
        <ScreenTitle key="deleted" autoFocus>
          {m.deleted.title}
        </ScreenTitle>
        <p>{m.deleted.body}</p>
        {status(false)}
        <ToForm variant="outline" />
      </ScreenShell>
    );
  }

  if (token === "" || result?.status === "not_found") {
    return (
      <ScreenShell title={m.notFound.title}>
        <ScreenTitle key="not-found" autoFocus={attempt > 0}>
          {m.notFound.title}
        </ScreenTitle>
        <p>{m.notFound.body}</p>
        {status(false)}
        <ToForm />
      </ScreenShell>
    );
  }

  const loading = result === null;

  return (
    <ScreenShell title={m.view.title} busy={(loading && token !== null) || deletingToken === token}>
      {/* A retry removes the focused button; a new heading takes the focus. */}
      <ScreenTitle key={attempt} autoFocus={attempt > 0}>
        {m.view.title}
      </ScreenTitle>
      {status(loading && m.view.loading)}
      {result?.status === "error" && (
        <>
          <Alert variant="destructive">{m.view.readError}</Alert>
          <Button
            className="w-full"
            onClick={() => {
              setLoaded(null);
              setAttempt((value) => value + 1);
            }}
          >
            {m.common.retry}
          </Button>
        </>
      )}
      {token !== null && result?.status === "found" && (
        <FoundSignup
          key={token}
          token={token}
          email={result.email}
          issuedAt={result.issuedAt}
          onDeletingChange={(deleting) => setDeletingToken(deleting ? token : null)}
          onDeleted={() => {
            // Drop the deleted data, so that the old link cannot show it again.
            setLoaded((current) => (current?.token === token ? null : current));
            // Another link may have been pasted while the call was running.
            if (readToken() !== token) return;
            const { pathname, search } = window.location;
            window.history.replaceState(null, "", `${pathname}${search}`);
            setDeleted(true);
          }}
        />
      )}
    </ScreenShell>
  );
}

// A plain <a>: a full page load clears all state.
function ToForm({ variant = "default" }: { variant?: "default" | "outline" }) {
  const m = useMessages();
  const locale = useLocale();

  return (
    <Button asChild variant={variant} className="w-full">
      <a href={`/${locale}`}>{m.common.toForm}</a>
    </Button>
  );
}

function FoundSignup({
  token,
  email,
  issuedAt,
  onDeletingChange,
  onDeleted,
}: {
  token: string;
  email: string;
  issuedAt: number;
  onDeletingChange: (deleting: boolean) => void;
  onDeleted: () => void;
}) {
  const m = useMessages();
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [failed, setFailed] = useState(false);
  const confirmRef = useRef<HTMLButtonElement>(null);

  // Focus may have moved to Cancel during the call; put it on the retry button.
  useEffect(() => {
    if (failed) confirmRef.current?.focus();
  }, [failed]);

  const issued = new Intl.DateTimeFormat(locale === "sl" ? "sl-SI" : "en-GB", {
    dateStyle: "long",
    timeZone: "Europe/Ljubljana",
  }).format(issuedAt * 1000);

  async function remove() {
    setFailed(false);
    setDeleting(true);
    onDeletingChange(true);
    const result = await deleteSignupAction(token).catch(() => ({ status: "error" as const }));
    setDeleting(false);
    onDeletingChange(false);
    if (result.status === "deleted") onDeleted();
    else setFailed(true);
  }

  return (
    <>
      <dl className="flex flex-col gap-4">
        <div>
          <dt className="text-sm text-muted-foreground">{m.view.emailLabel}</dt>
          <dd className="break-all">{email}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">{m.view.issuedLabel}</dt>
          <dd>{issued}</dd>
        </div>
      </dl>
      <p>{m.view.deleteInfo}</p>
      <AlertDialog
        open={open}
        onOpenChange={(next) => {
          if (deleting) return;
          setFailed(false);
          setOpen(next);
        }}
      >
        <AlertDialogTrigger asChild>
          <Button variant="destructive" className="w-full">
            {m.view.delete}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent
          onEscapeKeyDown={(event) => {
            if (deleting) event.preventDefault();
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>{m.confirm.title}</AlertDialogTitle>
            <AlertDialogDescription>{m.confirm.description}</AlertDialogDescription>
          </AlertDialogHeader>
          {failed && <Alert variant="destructive">{m.confirm.error}</Alert>}
          <AlertDialogFooter>
            {/* `aria-disabled` keeps focus in the dialog; `onOpenChange` ignores the click. */}
            <AlertDialogCancel aria-disabled={deleting}>{m.confirm.cancel}</AlertDialogCancel>
            <AlertDialogAction
              ref={confirmRef}
              variant="destructive"
              aria-disabled={deleting}
              aria-busy={deleting}
              onClick={(event) => {
                // The dialog stays open until the server answers.
                event.preventDefault();
                if (!deleting) void remove();
              }}
            >
              {deleting ? m.confirm.deleting : m.confirm.confirm}
            </AlertDialogAction>
          </AlertDialogFooter>
          <p role="status" className="sr-only">
            {deleting && m.confirm.deleting}
          </p>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
