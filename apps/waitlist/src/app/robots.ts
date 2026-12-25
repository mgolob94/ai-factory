import type { MetadataRoute } from "next";

import { isSiteUrlConfigured, siteUrl } from "@/lib/seo/site-url";

export default function robots(): MetadataRoute.Robots {
  if (!isSiteUrlConfigured) return { rules: { userAgent: "*", disallow: "/" } };

  // `my-signup` is not disallowed on purpose: crawlers must fetch it to see its `noindex` header.
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
