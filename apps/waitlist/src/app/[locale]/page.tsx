import type { Metadata } from "next";

import { SignupScreen } from "@/components/signup-screen";
import { isLocale, locales } from "@/i18n/locales";
import { isSiteUrlConfigured, siteUrl } from "@/lib/seo/site-url";

import en from "../../../messages/en.json";
import sl from "../../../messages/sl.json";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};

  const { signup } = { sl, en }[locale];
  const description = `${signup.title}. ${signup.intro}`;
  if (!isSiteUrlConfigured) return { description };

  const languages = Object.fromEntries(locales.map((item) => [item, `${siteUrl}/${item}`]));
  return {
    description,
    alternates: {
      canonical: `${siteUrl}/${locale}`,
      languages: { ...languages, "x-default": `${siteUrl}/sl` },
    },
  };
}

export default function SignupPage() {
  return <SignupScreen />;
}
