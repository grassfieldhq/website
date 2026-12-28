// The public origin: grassfield.site (owner decision of 2026-11-03), served by Cloudflare (wrangler.jsonc).
// NEXT_PUBLIC_SITE_URL overrides it at build time (a preview host, a test).
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://grassfield.site").replace(/\/$/, "");

export const icon = (name: string) => `/icons/symbolic/${name}.svg`;
export const appIcon = (name: string) => `/icons/apps/org.grassfield.${name}.svg`;

// The site's publisher and host, for /legal/ and the footer's Contact (owner decisions of 2026-12-27, grassfield ADR-0109: a person,
// no postal address).
export const publisher = {
  name: "Chapdel KAMGA",
  email: "contact@grassfield.site",
  security: "security@grassfield.site",
  host: "Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107",
};
export const hostPrivacy = "https://www.cloudflare.com/privacypolicy/";

// The project's public places, on GitHub: the footer, the FAQ and /legal/ link to them (words: `links` in the dictionaries).
const repo = "https://github.com/grassfieldhq/grassfield";
export const project: Record<string, string> = {
  code: repo,
  report: `${repo}/issues`,
  discussions: `${repo}/discussions`,
  // how to report a flaw privately (SECURITY.md): never a public issue
  vulnerability: `${repo}/security/policy`,
};

// Grassfield Desktop's privacy notice, whole, in each language: /legal/ gives the same facts in short.
export const privacyNotice = {
  fr: `${repo}/blob/main/PRIVACY.fr.md`,
  en: `${repo}/blob/main/PRIVACY.md`,
};
