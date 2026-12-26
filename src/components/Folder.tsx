import { useId } from "react";

// A folder as Files shows it, drawn for the site's scenes (Lac and Ardoise of the brand palette).
export function Folder({ className }: { className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9fbdd6" />
          <stop offset="1" stopColor="#6d93b4" />
        </linearGradient>
      </defs>
      <path fill="#2f5878" d="M6 16a6 6 0 0 1 6-6h12c2 0 3.400 .7 4.600 2.100L32 16h20a6 6 0 0 1 6 6v14H6Z" />
      <rect x="6" y="22" width="52" height="33" rx="6" fill={`url(#${id})`} />
    </svg>
  );
}
