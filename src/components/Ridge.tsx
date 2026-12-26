import { hillPaths } from "@/lib/hills";
import s from "./Ridge.module.css";

// The plateau's ridge line: the hills of the Grassfield wallpaper without its sky, as a band a capture can stand on. `dusk`
// is the evening palette that closes a page.
const palettes = {
  day: ["#3e7d5a", "#2e6b3f", "#1f4f2c", "#16391f"],
  dusk: ["#3b4e4a", "#2b3d37", "#1d2c27", "#121d19"],
};
const hills = hillPaths(1600, 800); // the lower half of the picture is the land

export function Ridge({ variant = "day", className = "" }: { variant?: "day" | "dusk"; className?: string }) {
  const pal = palettes[variant];
  return (
    <svg className={`${s.ridge} ${className}`} viewBox="0 400 1600 400" preserveAspectRatio="none" aria-hidden="true">
      {hills.map((d, i) => (
        <path key={i} d={d} fill={pal[i]} />
      ))}
    </svg>
  );
}
