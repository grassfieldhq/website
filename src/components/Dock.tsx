import type { ReactNode } from "react";
import type { Dict } from "@/i18n";
import { appIcon } from "@/lib/site";
import { Mask } from "./Mask";
import s from "./Scene.module.css";

// The Dock in its default form (grassfield/docs/design-system.md, section 12.4): the icons rest on the horizon line, which
// thickens under an open app over a length that tells how many windows it has (one 25 %, two 50 %, three or more 70 % of the
// icon). Under the pointer a veil of Mist rises behind the icon and its name shows; nothing grows, nothing jumps.
export function DockItem({ label, windows = 0, children }: { label?: string; windows?: 0 | 1 | 2 | 3; children: ReactNode }) {
  return (
    <div className={s.it} data-windows={windows || undefined}>
      {children}
      {label && <span className={s.tip}>{label}</span>}
    </div>
  );
}

export const Trash = () => (
  <span className={s.bin}>
    <Mask name="trash" />
  </span>
);

export const DockSeparator = () => <div className={s.sep} />;

export function Dock({ t }: { t: Dict["scene"]["dock"] }) {
  return (
    <div className={s.dock}>
      <DockItem label={t.files} windows={2}>
        <img src={appIcon("Files")} alt="" />
      </DockItem>
      <DockItem label={t.apps}>
        <img src={appIcon("Apps")} alt="" />
      </DockItem>
      <DockItem label={t.store}>
        <img src={appIcon("Store")} alt="" />
      </DockItem>
      <DockItem label={t.preview} windows={1}>
        <img src={appIcon("Preview")} alt="" />
      </DockItem>
      <DockItem label={t.memos}>
        <img src={appIcon("Memos")} alt="" />
      </DockItem>
      <DockItem label={t.settings} windows={1}>
        <img src={appIcon("Settings")} alt="" />
      </DockItem>
      <DockSeparator />
      <DockItem label={t.trash}>
        <Trash />
      </DockItem>
    </div>
  );
}
