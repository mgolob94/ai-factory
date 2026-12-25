import type { NextConfig } from "next";

const privatePageHeaders = [
  { key: "Cache-Control", value: "no-store" },
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "X-Frame-Options", value: "DENY" },
];

const nextConfig: NextConfig = {
  // In development Next.js logs server action arguments, here an email address or a token (ADR 0002).
  logging: false,
  async headers() {
    return [
      { source: "/:locale(sl|en)", headers: privatePageHeaders },
      {
        source: "/:locale(sl|en)/my-signup",
        headers: [...privatePageHeaders, { key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
  async redirects() {
    return [{ source: "/", destination: "/sl", permanent: false }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
