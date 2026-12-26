import type { Dict, Locale } from "@/i18n";
import { scenes } from "@/lib/shots";
import { Mask } from "./Mask";
import { Picture, primary } from "./Shot";
import { DesktopGround } from "./DesktopScene";
import { Stage } from "./Stage";
import { Wallpaper } from "./Wallpaper";
import s from "./InstallScene.module.css";

// Scrolling installs Grassfield: the install script checks the system and puts the signed packages in, the machine
// restarts, the login screen leads to the Grassfield desktop. The lines are some of those the script prints; the exact commands
// are on the page, under the scene.
export function InstallScene({ t, lang }: { t: Dict["scenes"]["install"]; lang: Locale }) {
  const desktop = scenes(lang).find((sc) => sc.kind === "screen" && sc.base === "desktop");
  return (
    <Stage steps={t.steps} label={t.label}>
      <div className={s.term}>
        {t.terminal.map((line, i) => (
          <p key={line} style={{ ["--i" as string]: i }}>
            {line}
          </p>
        ))}
        <div className={s.progress}>
          <i />
        </div>
      </div>
      <div className={s.restart}>
        <Mask name="grassfield-logo" />
        <span>{t.restart}</span>
      </div>
      <div className={s.login}>
        <Wallpaper className={`wp ${s.ground}`} />
        <span className={s.av}>{t.user[0]}</span>
        <span className={s.name}>{t.user}</span>
        <span className={s.pw}>{t.login}</span>
      </div>
      <div className={s.desk}>{desktop ? <Picture shot={primary(desktop)} sizes="(max-width: 1200px) 100vw, 1180px" /> : <DesktopGround />}</div>
    </Stage>
  );
}
