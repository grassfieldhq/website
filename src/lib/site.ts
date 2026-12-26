import type { Locale } from "@/i18n";

// The public origin: grassfield.site (owner decision of 2026-11-03), served by Cloudflare (wrangler.jsonc).
// NEXT_PUBLIC_SITE_URL overrides it at build time (a preview host, a test).
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://grassfield.site").replace(/\/$/, "");

export const icon = (name: string) => `/icons/symbolic/${name}.svg`;
export const appIcon = (name: string) => `/icons/apps/org.grassfield.${name}.svg`;

// The site's publisher, for /legal/ and the footer's Contact, as the owner gave it on 2026-12-26 (a private person). The status and
// the address are written in each language. Null would hide them: the page then says in one sentence that they are not given, and
// how to reach the project. The host is known (Cloudflare): its name and address are in the dictionaries (legal.hosting).
export const publisher: null | { name: string; status: Record<Locale, string>; address: Record<Locale, string>; email: string } = {
  name: "Chapdel KAMGA",
  status: { fr: "particulier", en: "private individual" },
  address: { fr: "Yaoundé, Cameroun", en: "Yaoundé, Cameroon" },
  email: "chapdel.kamga2@gmail.com",
};

// The project's public places, on GitHub: the footer, the FAQ and /legal/ link to them (words: `links` in the dictionaries).
const repo = "https://github.com/grassfieldhq/grassfield";
export const project: Record<string, string> = {
  code: repo,
  report: `${repo}/issues`,
  discussions: `${repo}/discussions`,
  // how to report a flaw privately (SECURITY.md): never a public issue
  vulnerability: `${repo}/security/policy`,
};
export const hostPrivacy = "https://www.cloudflare.com/privacypolicy/";
