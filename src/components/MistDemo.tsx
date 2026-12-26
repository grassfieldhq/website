"use client";

import { useState, type CSSProperties } from "react";
import type { Dict } from "@/i18n";
import { Wallpaper } from "./Wallpaper";
import s from "./Mist.module.css";

// Highland Mist (grassfield/docs/design-system.md, section 4): the three levels of Settings, Appearance, Material on a panel, and
// the accents from ui/tokens/tokens.json (color.*.accent, accentDark, accentLight): [dark fill, dark ink, light fill, light ink].
const ACCENTS: [string, string, string, string][] = [
  ["#52AE71", "#06240F", "#27723F", "#FFFFFF"],
  ["#709FFD", "#06182E", "#1F5FCC", "#FFFFFF"],
  ["#B48CF2", "#1E0A3A", "#7A3FC4", "#FFFFFF"],
  ["#F479A7", "#3A0820", "#C2306F", "#FFFFFF"],
  ["#F2766E", "#3A0804", "#C0302A", "#FFFFFF"],
  ["#FEA242", "#331800", "#964D08", "#FFFFFF"],
  ["#F2D14B", "#2B2300", "#DCAE16", "#241C00"],
  ["#8BD34E", "#10240A", "#77B335", "#10240A"],
  ["#A0A4AE", "#121316", "#5C616B", "#FFFFFF"],
];
// the panel class: 0.80 at the Mist level, times 0.78 at Light Mist with less blur; Opaque lets nothing through
const LEVELS = [
  { alpha: 1, blur: 0 },
  { alpha: 0.8, blur: 28 },
  { alpha: 0.624, blur: 18 },
];

export function MistDemo({ t }: { t: Dict["mist"] }) {
  const [level, setLevel] = useState(1);
  const [accent, setAccent] = useState(0);
  const [look, setLook] = useState<"light" | "dark">("dark");
  const a = ACCENTS[accent]!;
  const [fill, ink] = look === "dark" ? [a[0], a[1]] : [a[2], a[3]];
  const { alpha, blur } = LEVELS[level]!;

  return (
    <div className={s.demo}>
      <div className="mini reveal" style={{ ["--ar" as string]: "4 / 3", borderRadius: "var(--r-tile)" }} role="img" aria-label={`${t.panelTitle}: ${t.levels[level]}, ${t.accents[accent]}, ${look === "dark" ? t.dark : t.light}`}>
        <Wallpaper ratio={4 / 3} hour={look === "dark" ? "evening" : "day"} />
        <div className={s.panel} data-look={look} data-opaque={alpha === 1 || undefined} style={{ "--a": alpha, "--blur": blur, "--ac": fill, "--ac-ink": ink } as CSSProperties}>
          <b className={s.h}>{t.panelTitle}</b>
          <div className={s.row}>
            <span>{t.reduceMotion}</span>
            <span className={s.toggle} />
          </div>
          <div className={s.row}>
            <span>{t.iconSize}</span>
          </div>
          <div className={s.bar} />
          <div className={s.btns}>
            <span>{t.cancel}</span>
            <span data-primary>{t.apply}</span>
          </div>
        </div>
      </div>

      <div className={s.controls}>
        <fieldset className={s.ctrl}>
          <legend>{t.level}</legend>
          <div className={s.seg}>
            {t.levels.map((name, i) => (
              <button key={name} id={`mist-level-${i}`} type="button" aria-pressed={level === i} onClick={() => setLevel(i)}>
                {name}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className={s.ctrl}>
          <legend>
            {t.accent}
            <output>{t.accents[accent]}</output>
          </legend>
          <div className={s.swatches}>
            {ACCENTS.map((c, i) => (
              <button
                key={c[0]}
                id={`mist-accent-${i}`}
                type="button"
                className={s.sw}
                style={{ "--c": look === "dark" ? c[0] : c[2] } as CSSProperties}
                aria-label={t.accents[i]}
                aria-pressed={i === accent}
                onClick={() => setAccent(i)}
              />
            ))}
          </div>
        </fieldset>
        <fieldset className={s.ctrl}>
          <legend>{t.appearance}</legend>
          <div className={s.seg}>
            {(["light", "dark"] as const).map((v) => (
              <button key={v} id={`mist-look-${v}`} type="button" aria-pressed={look === v} onClick={() => setLook(v)}>
                {v === "light" ? t.light : t.dark}
              </button>
            ))}
          </div>
        </fieldset>
        <p className="small">{t.note}</p>
      </div>
    </div>
  );
}
