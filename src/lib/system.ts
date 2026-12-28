import type { Locale } from "@/i18n";
import { scenes, type Focus, type Scene } from "./shots";

// "Everything in the system": one tile per surface of Grassfield OS, grouped as the desktop, the apps and the system.
// A tile shows a real capture (a close-up when the set has one, else a screen zoomed on the surface) and opens that
// capture in the guided tour (`shot-<base>`, an anchor every scene has there). A tile whose surface has no capture
// shows its icon and links to the page that covers it. Words live in the dictionaries (`system.tiles`), keyed by id.
export type TileGroup = "desktop" | "apps" | "system";
export type SystemTile = {
  id: string;
  group: TileGroup;
  /** the tour feature the surface belongs to */
  feature: string;
  /** capture bases to look for, in order; the first one in the page's language wins */
  bases: string[];
  /** a region of the capture to frame; close-ups are framed whole (cover) around their centre */
  focus?: { x: number; y: number; zoom: number };
  /** two columns wide on the large layouts */
  wide?: boolean;
  /** shown on the home page's summary; `narrow` there for a tile that is wide on the OS page */
  home?: boolean | "narrow";
  /** shown while the set has no capture: a symbolic icon or an app icon, and the page that covers the surface */
  icon?: { symbolic?: string; app?: string };
  href?: string;
  soon?: boolean;
};

export const systemTiles: SystemTile[] = [
  { id: "overview", group: "desktop", feature: "overview", bases: ["overview"], wide: true, home: true, focus: { x: 0.5, y: 0.55, zoom: 1 } },
  { id: "controlcenter", group: "desktop", feature: "controlcenter", bases: ["detail-controlcenter", "controlcenter"], home: true, focus: { x: 0.5, y: 0.2, zoom: 1 } },
  { id: "tiling", group: "desktop", feature: "tiling", bases: ["detail-tiling"], home: true, focus: { x: 0.2, y: 0.1, zoom: 1 } },
  { id: "search", group: "desktop", feature: "search", bases: ["detail-search", "search"], wide: true, home: true, focus: { x: 0.05, y: 0.2, zoom: 1 } },
  { id: "dock", group: "desktop", feature: "dock", bases: ["detail-dock"], wide: true, home: true, focus: { x: 0.5, y: 1, zoom: 1 } },
  { id: "menus", group: "desktop", feature: "menubar", bases: ["detail-menus"], focus: { x: 0.3, y: 0, zoom: 1 } },
  { id: "feed", group: "desktop", feature: "feed", bases: ["detail-feed"], focus: { x: 0.5, y: 0.2, zoom: 1 } },
  { id: "widgets", group: "desktop", feature: "widgets", bases: ["detail-widgets"], focus: { x: 0.3, y: 0.2, zoom: 1 } },
  { id: "plateaus", group: "desktop", feature: "plateaus", bases: ["plateaus"], soon: true, focus: { x: 0, y: 0.6, zoom: 1.4 } },
  { id: "shortcuts", group: "desktop", feature: "shortcuts", bases: ["shortcuts"], focus: { x: 0.5, y: 0.3, zoom: 1.4 } },
  { id: "files", group: "apps", feature: "files", bases: ["files-columns", "files-gallery"], wide: true, home: true, focus: { x: 0.35, y: 0.35, zoom: 1.2 } },
  { id: "settings", group: "apps", feature: "settings", bases: ["settings-appearance"], home: true, focus: { x: 0.6, y: 0.4, zoom: 1.6 } },
  { id: "preview", group: "apps", feature: "preview", bases: ["preview-pdf"], focus: { x: 0.5, y: 0.4, zoom: 1.4 } },
  { id: "activity", group: "apps", feature: "activity", bases: ["activity"], wide: true, focus: { x: 0.4, y: 0.4, zoom: 1.3 } },
  { id: "memos", group: "apps", feature: "memos", bases: ["memos"], focus: { x: 0.4, y: 0.4, zoom: 1.8 } },
  { id: "apps", group: "apps", feature: "apps", bases: ["apps"], wide: true, focus: { x: 0.5, y: 0.4, zoom: 1.2 } },
  { id: "store", group: "apps", feature: "store", bases: ["store"], icon: { app: "Store" }, href: "apps/#store", focus: { x: 0.5, y: 0.4, zoom: 1.2 } },
  { id: "lock", group: "system", feature: "lock", bases: ["lock"], wide: true, home: "narrow", focus: { x: 0.5, y: 0.12, zoom: 1.5 } },
  { id: "update", group: "system", feature: "update", bases: ["settings-updates"], focus: { x: 0.6, y: 0.35, zoom: 1.6 } },
  { id: "polkit", group: "system", feature: "polkit", bases: ["detail-polkit"], icon: { symbolic: "shield" }, href: "security/#protections", focus: { x: 0.5, y: 0.4, zoom: 1 } },
  { id: "accessibility", group: "system", feature: "settings", bases: ["settings-accessibility"], focus: { x: 0.6, y: 0.35, zoom: 1.6 } },
];

export const tileGroups: TileGroup[] = ["desktop", "apps", "system"];

export type ResolvedTile = SystemTile & { scene?: Scene; frame?: Focus; link: string };

/**
 * The tiles to show, with their capture in the page's language. A tile whose capture is missing shows its
 * icon when it has one, else it is left out (the set can change). `home` keeps the home page's summary, in its own order.
 */
export function resolveTiles(lang: Locale, opts: { home?: boolean } = {}): ResolvedTile[] {
  const list = scenes(lang).filter((sc) => sc.kind !== "clip");
  const out: ResolvedTile[] = [];
  for (const tile of systemTiles) {
    if (opts.home && !tile.home) continue;
    const scene = tile.bases.map((b) => list.find((sc) => sc.base === b)).find(Boolean);
    if (!scene) {
      if (tile.icon && tile.href) out.push({ ...tile, link: `/${lang}/${tile.href}` });
      continue;
    }
    const f = tile.focus ?? { x: 0.5, y: 0.5, zoom: 1 };
    const wide = opts.home && tile.home === "narrow" ? false : tile.wide;
    // the frame's shape comes from the tile (CSS), so the ratio is left to it
    out.push({ ...tile, wide, scene, frame: { ...f, ar: "auto" }, link: `/${lang}/tour/#shot-${scene.base}` });
  }
  return out;
}
