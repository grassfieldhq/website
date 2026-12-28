"use client";

import { useState } from "react";
import type { Dict } from "@/i18n";
import { appIcon } from "@/lib/site";
import { Capsule } from "./Capsule";
import { DockItem, DockSeparator, Trash } from "./Dock";
import { Wallpaper } from "./Wallpaper";
import sc from "./Scene.module.css";
import s from "./Proof.module.css";

// The fold (grassfield/docs/design-system.md, section 8): the window folds into a band around its middle, then joins its place
// in the Dock, before the Trash; a click plays it backwards. Under reduced motion it is a short fade.
export function MinimiseDemo({ t }: { t: Dict["proof"] }) {
  // "open" before the first click, so the page does not start with the way back
  const [state, setState] = useState<"open" | "folded" | "back">("open");
  const folded = state === "folded";
  return (
    <div className={s.demoWrap}>
      <div className="mini" style={{ ["--ar" as string]: "16 / 10" }} data-state={state}>
        <Wallpaper />
        <div className={s.win} aria-hidden={folded || undefined} inert={folded || undefined} role="group" aria-label={t.capsule}>
          <div className={s.bar}>
            <Capsule light minimise={t.minimise} onMinimise={() => setState("folded")} />
            <b>{t.demoTitle}</b>
          </div>
          <div className={s.body}>
            <b className={s.h}>{t.demoBody[0]}</b>
            {t.demoBody.slice(1).map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>
        <div className={sc.dock}>
          <DockItem windows={2}>
            <img src={appIcon("Files")} alt="" />
          </DockItem>
          <DockItem>
            <img src={appIcon("Apps")} alt="" />
          </DockItem>
          <DockItem windows={1}>
            <img src={appIcon("Memos")} alt="" />
          </DockItem>
          <DockSeparator />
          <button type="button" className={`${sc.it} ${s.thumb}`} onClick={() => setState("back")} aria-label={t.restore} tabIndex={folded ? 0 : -1} aria-hidden={!folded || undefined}>
            <span />
          </button>
          <DockItem>
            <Trash />
          </DockItem>
        </div>
      </div>
      <p className={s.hint} aria-live="polite">
        {folded ? t.hintBack : t.hint}
      </p>
    </div>
  );
}
