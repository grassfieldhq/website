import type { NextConfig } from "next";

// Static export: the site is plain files, hostable on any static host (no server, no runtime).
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  // two root layouts (with and without a language): the 404 page is its own document, app/global-not-found.tsx
  experimental: { globalNotFound: true },
};

export default config;
