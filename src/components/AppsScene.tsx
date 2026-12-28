import type { CSSProperties } from "react";
import type { Dict, Locale } from "@/i18n";
import { scenes } from "@/lib/shots";
import { appIcon } from "@/lib/site";
import { Capsule } from "./Capsule";
import { Picture, primary } from "./Shot";
import { Stage } from "./Stage";
import { Wallpaper } from "./Wallpaper";
import s from "./AppsScene.module.css";

// Scrolling opens the four apps one after the other, each in its window with a real capture, or drawn while the set has none.
// Windows cascade like a session filling up.
// `box`: where the app's window stands in its capture (1440 × 900), as the capture set places it: only the window is shown.
const windows = [
  { app: "Files", base: "files-columns", x: 60, y: 70, w: 820, box: [250, 120, 940, 560] },
  { app: "Settings", base: "settings-appearance", x: 420, y: 140, w: 760, box: [240, 100, 960, 620] },
  { app: "Preview", base: "preview-image", x: 180, y: 300, w: 700, box: [220, 100, 1000, 620] },
  { app: "Store", base: "store", x: 560, y: 340, w: 700, box: [180, 60, 1080, 720] },
] as const;

export function AppsScene({ t, names, lang }: { t: Dict["scenes"]["apps"]; names: string[]; lang: Locale }) {
  const all = scenes(lang);
  return (
    <Stage steps={t.steps} label={t.label} height={300}>
      <Wallpaper />
      {windows.map((w, i) => {
        const sc = all.find((x) => x.kind === "screen" && x.base === w.base);
        const shot = sc ? primary(sc) : undefined;
        const [bx, by, bw, bh] = w.box;
        const place = { "--i": i, "--x": w.x, "--y": w.y, "--w": w.w, "--bx": bx / bw, "--by": by / bh, "--bw": 1440 / bw, aspectRatio: shot && `${bw} / ${bh}` } as CSSProperties;
        if (shot)
          return (
            <div key={w.app} className={`${s.win} ${s.shot}`} style={place}>
              <Picture shot={shot} sizes="(max-width: 1200px) 95vw, 1080px" />
            </div>
          );
        return (
          <div key={w.app} className={s.win} style={place}>
            <div className={s.bar}>
              <Capsule inactive={i < windows.length - 1} />
              <b>{names[i]}</b>
            </div>
            <div className={s.body}>
              <div className={s.plain}>
                <img src={appIcon(w.app)} width={96} height={96} alt="" />
                <b>{names[i]}</b>
                {w.app === "Store" && <p>{t.storeLine}</p>}
              </div>
            </div>
          </div>
        );
      })}
    </Stage>
  );
}
