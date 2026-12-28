import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/i18n";
import { pageMeta } from "@/lib/meta";
import { hostPrivacy, privacyNotice, project, publisher } from "@/lib/site";
import { PageShell } from "@/components/PageShell";
import { PageHero } from "@/components/PageHero";
import s from "@/components/Legal.module.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/legal">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const p = getDict(lang).legal;
  return pageMeta(lang, "legal/", p.title, p.description);
}

// Legal notice and privacy: the site's own, then what Grassfield Desktop sends and keeps, in short (the whole notice is
// PRIVACY.md in the grassfield repository: change both together). The publisher and host are in src/lib/site.ts.
export default async function LegalPage({ params }: PageProps<"/[lang]/legal">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const l = t.legal;
  return (
    <PageShell t={t} lang={lang} path="legal/">
      <PageHero eyebrow={l.eyebrow} heading={l.heading} lead={l.lead} />
      <div className={`wrap ${s.legal}`}>
        <section aria-labelledby="pub">
          <h2 id="pub" className="h-3">
            {l.publisher.title}
          </h2>
          <p>
            {publisher.name}, {l.publisher.status}
          </p>
          <p>{l.publisher.reach}</p>
          <ul className={s.links}>
            {["discussions", "report", "vulnerability", "code"].map((k) => (
              <li key={k}>
                <a href={project[k]}>{t.links[k]}</a>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="host">
          <h2 id="host" className="h-3">
            {l.hosting.title}
          </h2>
          <p>
            {publisher.host}, {l.hosting.country}
          </p>
        </section>
        <section aria-labelledby="priv">
          <h2 id="priv" className="h-3">
            {l.privacy.title}
          </h2>
          <ul>
            {l.privacy.items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ul>
          <p>
            <a href={hostPrivacy}>{l.privacy.policy}</a>
          </p>
        </section>
        <section aria-labelledby="desktop">
          <h2 id="desktop" className="h-3">
            {l.desktop.title}
          </h2>
          <p>{l.desktop.lead}</p>
          {l.desktop.parts.map((part) => (
            <div key={part.title} className={s.part}>
              <h3>{part.title}</h3>
              <ul>
                {part.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
          ))}
          <p>
            <a href={privacyNotice[lang]}>{l.desktop.whole}</a>
          </p>
        </section>
        <section aria-labelledby="lic">
          <h2 id="lic" className="h-3">
            {l.licences.title}
          </h2>
          <ul>
            {l.licences.items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="marks">
          <h2 id="marks" className="h-3">
            {l.marks.title}
          </h2>
          <p>{l.marks.body}</p>
        </section>
        <section aria-labelledby="contact">
          <h2 id="contact" className="h-3">
            {l.contact.title}
          </h2>
          <p>
            <a href={`mailto:${publisher.email}`}>{publisher.email}</a>
          </p>
          <p>
            {l.contact.security} <a href={`mailto:${publisher.security}`}>{publisher.security}</a>
          </p>
        </section>
      </div>
    </PageShell>
  );
}
