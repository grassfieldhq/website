import type { Dict, Locale } from "@/i18n";
import { getDict, locales } from "@/i18n";
import { Dot } from "./Dot";
import { Mask } from "./Mask";
import shell from "./Shell.module.css";
import s from "./Doorway.module.css";

// The pages without a language: an address typed as /download or /tour, the root, and the 404 page. Static hosting cannot read
// the browser's language, so a short script does, before the page draws: it goes to the page in that language (/download/ to
// /en/download/), or keeps the part of the 404 page written in it. Without JavaScript both languages stay, with their links.
const known = '["desktop","apps","security","os","tour","download","faq","legal"]';
const language = `(navigator.languages||[navigator.language||"fr"]).map(function(x){return /^(fr|en)/i.exec(x)}).filter(Boolean).map(function(m){return m[1].toLowerCase()})[0]||"fr"`;
const go = (path: string) => `try{location.replace("/"+(${language})+"/${path}"+location.search+location.hash)}catch(e){}`;
// On the 404 page: the language is the address's own (/en/xyz), else the browser's. An address that only differs by its
// capitals or its ending (/Download, /faq.html) goes to its page.
const lost = `try{var p=location.pathname.toLowerCase().replace(/\\.html?$/,"").split("/").filter(Boolean),d=document.documentElement,a=p[0]==="fr"||p[0]==="en"?p.shift():null,l=a||(${language});d.lang=l;d.dataset.only=l;if(p.length===1&&${known}.indexOf(p[0])>=0)location.replace("/"+l+"/"+p[0]+"/")}catch(e){}`;

const root = "/"; // a full load on purpose: the root picks the language, in a layout of its own
const pages = (t: Dict): [string, string][] => [
  ["os/", t.nav.os],
  ["desktop/", t.nav.desktop],
  ["apps/", t.nav.apps],
  ["security/", t.nav.security],
  ["tour/", t.nav.tour],
  ["download/", t.nav.download],
  ["faq/", t.nav.faq],
];

/** The head of these pages: the script that picks the language, before anything is drawn. */
export function DoorwayScript({ path }: { path?: string }) {
  return <script dangerouslySetInnerHTML={{ __html: path === undefined ? lost : go(path) }} />;
}

/** `path`: the page the address names (its language is picked by the script). Without it, the 404 page. */
export function Doorway({ path }: { path?: string }) {
  const missing = path === undefined;
  return (
    <>
      <header className={shell.header}>
        <div className={`wrap ${shell.row} ${s.bar}`}>
          <a className={shell.brand} href={root} aria-label="Grassfield">
            <Mask name="grassfield-logo-full" className={shell.mark} />
            <span className={shell.name} aria-hidden="true">
              Grassfield
            </span>
          </a>
          {locales.map((lang) => {
            const t = getDict(lang);
            return (
              <nav key={lang} lang={lang} data-for={lang} className={s.nav} aria-label={t.nav.label}>
                <ul>
                  {pages(t).map(([p, label]) => (
                    <li key={p}>
                      <a className={shell.link} href={`/${lang}/${p}`}>
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            );
          })}
        </div>
      </header>
      <main id="main" className={s.main}>
        <div className="contours" aria-hidden="true" />
        <div className={`wrap ${s.parts}`}>
          {locales.map((lang) => (
            <Part key={lang} lang={lang} path={path} missing={missing} />
          ))}
        </div>
      </main>
    </>
  );
}

function Part({ lang, path, missing }: { lang: Locale; path?: string; missing: boolean }) {
  const t = getDict(lang);
  const other = locales.find((l) => l !== lang)!;
  const title = missing ? t.pages.notFound.heading : pageTitle(t, path!);
  return (
    <section lang={lang} data-for={lang} className={s.part}>
      {missing && <p className="eyebrow">404</p>}
      <h1 className="h-1">
        <Dot>{title}</Dot>
      </h1>
      {missing && <p className="lead">{t.pages.notFound.lead}</p>}
      <p className={s.go}>
        <a className="btn btn-primary" href={`/${lang}/${path ?? ""}`}>
          {missing ? t.pages.notFound.home : t.footer.locale.replace(/ \(.*/, "")}
        </a>
        {missing && (
          <a className="btn btn-link" href={`/${other}/`} hrefLang={other} lang={other}>
            {t.nav.switchLang}
          </a>
        )}
      </p>
    </section>
  );
}

function pageTitle(t: Dict, path: string) {
  const p = path.replace("/", "");
  if (p === "download") return `${t.nav.download} Grassfield Desktop.`;
  if (p === "legal") return t.legal.heading;
  return (t.pages as Record<string, { heading: string }>)[p || "os"]!.heading;
}
