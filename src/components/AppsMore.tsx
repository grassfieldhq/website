import type { Dict } from "@/i18n";
import { appIcon } from "@/lib/site";
import { Dot } from "./Dot";
import { Mask } from "./Mask";
import s from "./SecurityMore.module.css";

// The smaller apps that come with the desktop, and the two sister apps of the session.
export function AppsMore({ t }: { t: Dict["appsMore"] }) {
  return (
    <section className="chapter" id="more-apps" aria-labelledby="more-apps-title">
      <div className="wrap">
        <h2 className="h-1" id="more-apps-title" style={{ marginBottom: "clamp(40px, 5vw, 64px)" }}>
          <Dot>{t.title}</Dot>
        </h2>
        <ul className={s.grid}>
          {t.items.map((it) => (
            <li key={it.name} className="reveal">
              {it.icon ? (
                <img src={appIcon(it.icon)} width={56} height={56} alt="" />
              ) : (
                <span className={s.icon}>
                  <Mask name="globe" />
                </span>
              )}
              <b>{it.name}</b>
              <p>{it.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
