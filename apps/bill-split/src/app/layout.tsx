import type { Metadata } from "next";

import { messages } from "@/i18n/messages";

import "./globals.css";

export const metadata: Metadata = {
  title: messages.sl.title,
  description: messages.sl.meta.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sl" className="antialiased">
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
