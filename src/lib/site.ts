// The public origin: grassfield.site (owner decision of 2026-11-03), served by Cloudflare (wrangler.jsonc).
// NEXT_PUBLIC_SITE_URL overrides it at build time (a preview host, a test).
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://grassfield.site").replace(/\/$/, "");

export const icon = (name: string) => `/icons/symbolic/${name}.svg`;
export const appIcon = (name: string) => `/icons/apps/org.grassfield.${name}.svg`;

// The site's publisher, for /legal/ and the footer's Contact. Null until the owner gives it: the page then says in one sentence
// that it is not published yet, and how to reach the project. Fill every field at once. The host is known (Cloudflare): its
// name and address are in the dictionaries (legal.hosting).
export const publisher: null | { name: string; status: string; address: string; email: string } = null;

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
