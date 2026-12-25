import type { MetadataRoute } from "next";

import { locales } from "@/i18n/locales";
import { siteUrl } from "@/lib/seo/site-url";

/** Only the signup form is public; the personal page stays out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(locales.map((locale) => [locale, `${siteUrl}/${locale}`]));

  return locales.map((locale) => ({
    url: `${siteUrl}/${locale}`,
    alternates: { languages },
  }));
}
