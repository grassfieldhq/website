import s from "./Capsule.module.css";

// The window capsule (grassfield/docs/design-system.md, section 12.3): close, minimise and zoom in one group, monochrome at
// rest. Drawn in the scene's --u units. With `onMinimise` its middle sign is a real button (the fold demo).
function Sign({ kind }: { kind: "close" | "minimise" | "zoom" }) {
  return (
    <svg viewBox="0 0 10 10" aria-hidden="true" focusable="false">
      {kind === "close" && <path d="M1.5 1.5 8.5 8.5M8.5 1.5 1.5 8.5" />}
      {kind === "minimise" && <path d="M1 5H9" />}
      {kind === "zoom" && <rect x="1.5" y="1.5" width="7" height="7" rx="1.25" />}
    </svg>
  );
}

export function Capsule({ light, inactive, minimise, onMinimise }: { light?: boolean; inactive?: boolean; minimise?: string; onMinimise?: () => void }) {
  return (
    <span className={s.capsule} data-light={light || undefined} data-inactive={inactive || undefined}>
      <i data-close>
        <Sign kind="close" />
      </i>
      {onMinimise ? (
        <button type="button" className={s.press} onClick={onMinimise} aria-label={minimise}>
          <Sign kind="minimise" />
        </button>
      ) : (
        <i>
          <Sign kind="minimise" />
        </i>
      )}
      <i>
        <Sign kind="zoom" />
      </i>
    </span>
  );
}
