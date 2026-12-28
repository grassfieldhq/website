// The public origin: grassfield.site (owner decision of 2026-11-03), served by Cloudflare (wrangler.jsonc).
// NEXT_PUBLIC_SITE_URL overrides it at build time (a preview host, a test).
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://grassfield.site").replace(/\/$/, "");

export const icon = (name: string) => `/icons/symbolic/${name}.svg`;
export const appIcon = (name: string) => `/icons/apps/org.grassfield.${name}.svg`;

// The site's publisher and host, for /legal/ (owner decisions of 2026-12-27, grassfield ADR-0109: a person, no postal address).
export const publisher = {
  name: "Chapdel KAMGA",
  email: "contact@grassfield.site",
  security: "security@grassfield.site",
  host: "Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107",
};

// Grassfield Desktop's privacy notice, whole, in each language: /legal/ gives the same facts in short.
export const privacyNotice = {
  fr: "https://github.com/grassfieldhq/grassfield/blob/main/PRIVACY.fr.md",
  en: "https://github.com/grassfieldhq/grassfield/blob/main/PRIVACY.md",
};
