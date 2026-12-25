import type { Metadata } from "next";

import { AppStateProvider } from "@/components/app/app-state";
import { messages } from "@/i18n/messages";

import "./globals.css";

export const metadata: Metadata = {
  description: messages.sl.meta.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sl" className="antialiased">
      <body className="min-h-dvh font-sans">
        <AppStateProvider>{children}</AppStateProvider>
      </body>
    </html>
  );
}
