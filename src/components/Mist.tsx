import type { Dict, Locale } from "@/i18n";
import { themePair } from "@/lib/shots";
import { Dot } from "./Dot";
import { MistDemo } from "./MistDemo";
import { Frame } from "./Shot";
import g from "./Gallery.module.css";

export function Mist({ t, lang, shots }: { t: Dict["mist"]; lang: Locale; shots: Dict["shots"] }) {
  // the proof under the demo: one real scene in both appearances, side by side
  const pair = themePair(lang);
  return (
    <section className="chapter alt" id="mist" aria-labelledby="mist-title">
      <div className="wrap">
        <div className="chapter-head">
          <p className="eyebrow">{t.eyebrow}</p>
          <h2 className="h-1" id="mist-title">
            {t.title[0]}
            <br />
            <Dot>{t.title[1]}</Dot>
          </h2>
          <p className="lead">
            {t.lead}
            <strong>{t.leadStrong}</strong>
            {t.leadAfter}
          </p>
        </div>
        <MistDemo t={t} />
        {pair?.dark && pair.light && (
          <figure className={`${g.pair} reveal`}>
            <div className={g.pairRow}>
              {([[pair.dark, shots.dark], [pair.light, shots.light]] as const).map(([shot, label]) => (
                <div key={shot.id}>
                  <Frame shot={shot} sizes="(max-width: 700px) calc(100vw - 44px), (max-width: 1164px) calc(50vw - 32px), 550px" />
                  <span className={g.pairLabel}>{label}</span>
                </div>
              ))}
            </div>
            <figcaption className="cap-note">{shots.pair}</figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}
