import "../globals.css";
import { fraunces, frauncesItalic, inter } from "@/lib/fonts";
import { themeScript } from "@/lib/theme";

// The addresses without a language: see components/Doorway.tsx.
export default function DoorwayLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${fraunces.variable} ${frauncesItalic.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
