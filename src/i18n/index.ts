import source from "./fr";
import en from "./en";

export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

type Widen<T> = T extends string
  ? string
  : T extends (...args: infer A) => infer R
    ? (...args: A) => R
    : T extends readonly (infer U)[]
      ? Widen<U>[]
      : T extends object
        ? { [K in keyof T]: Widen<T[K]> }
        : T;

export type Dict = Widen<typeof source>;

/** French puts a no-break space before « : ; ? ! % » and inside « », so that no line starts with one of them. */
export const typeset = (text: string) => text.replace(/ ([:;?!%»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");

function deep<T>(v: T): T {
  if (typeof v === "string") return typeset(v) as T;
  if (Array.isArray(v)) return v.map(deep) as T;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) as T;
  return v;
}

const dicts: Record<Locale, Dict> = { fr: deep(source), en };

export function isLocale(v: string): v is Locale {
  return (locales as readonly string[]).includes(v);
}

export function getDict(lang: Locale): Dict {
  return dicts[lang];
}

export const otherLocale = (lang: Locale): Locale => (lang === "fr" ? "en" : "fr");
