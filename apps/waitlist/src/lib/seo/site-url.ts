// Read at build time: the pages, robots.txt and sitemap.xml that use it are static.
const fallback = "http://localhost:3000";

function parseOrigin(value: string | undefined): string | null {
  if (!value) return null;
  const url = URL.canParse(value) ? new URL(value) : null;
  if (url?.protocol !== "http:" && url?.protocol !== "https:") {
    // Fail the build: a silent fallback would hide the site from search engines.
    throw new Error("SITE_URL must be a full address, for example https://example.com");
  }
  return url.origin;
}

const configured = parseOrigin(process.env.SITE_URL);

/** False when `SITE_URL` is missing; the site then asks crawlers to stay out. */
export const isSiteUrlConfigured = configured !== null;

/** Public origin of the site, without a trailing slash. */
export const siteUrl = configured ?? fallback;
