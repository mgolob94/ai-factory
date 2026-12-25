"use client";

import Link from "next/link";

import { useAppState } from "@/components/app/app-state";
import { messages } from "@/i18n/messages";
import { PRIVACY_PATH } from "@/lib/routes";

const TARGETS = {
  privacy: { href: PRIVACY_PATH, label: "link" },
  calculator: { href: "/", label: "back" },
} as const;

export function PageLink({ to }: { to: keyof typeof TARGETS }) {
  const { locale } = useAppState();
  const { href, label } = TARGETS[to];

  return (
    <footer className="mt-2 flex justify-center">
      <Link
        href={href}
        className="inline-flex min-h-11 items-center px-3 text-center text-sm text-muted-foreground underline underline-offset-4"
      >
        {messages[locale].privacy[label]}
      </Link>
    </footer>
  );
}
