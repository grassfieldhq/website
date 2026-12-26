import { useId } from "react";
import { hillPaths } from "@/lib/hills";

// The Grassfield wallpaper, drawn like grassfield/ui/Grassfield/Ui/GrassfieldArtwork.qml: a sky, a low sun, four hills. Two of
// its hours: the evening (dark) and the day (light); the colours are the product's `artwork.grassfield*` tokens.
// Artwork: CC-BY-SA-4.0.
const hours = {
  evening: { sky: ["#0F2A3F", "#2F6F7E", "#E8C98B"], sun: "#FFF1C2", at: [0.68, 0.52, 0.25], hills: ["#3E7D5A", "#2E6B3F", "#1F4F2C", "#16391F"] },
  day: { sky: ["#8FC1DA", "#CDE6EA", "#F6EAC8"], sun: "#FFFCEB", at: [0.68, 0.4, 0.22], hills: ["#8CC497", "#62A672", "#428554", "#2D6A41"] },
} as const;

export function Wallpaper({ ratio = 1.6, className = "wp", hour = "evening" }: { ratio?: number; className?: string; hour?: keyof typeof hours }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const w = 1600;
  const h = Math.round(w / ratio);
  const art = hours[hour];
  return (
    <div className={className} aria-hidden="true">
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" focusable="false">
        <defs>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={art.sky[0]} />
            <stop offset=".55" stopColor={art.sky[1]} />
            <stop offset=".78" stopColor={art.sky[2]} />
          </linearGradient>
          <radialGradient id={`${id}r`}>
            <stop offset="0" stopColor={art.sun} />
            <stop offset=".35" stopColor={art.sun} stopOpacity=".55" />
            <stop offset="1" stopColor={art.sun} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={w} height={h} fill={`url(#${id}s)`} />
        <circle cx={w * art.at[0]} cy={h * art.at[1]} r={h * art.at[2]} fill={`url(#${id}r)`} />
        {hillPaths(w, h).map((d, i) => (
          <path key={i} fill={art.hills[i]} d={d} />
        ))}
      </svg>
    </div>
  );
}
