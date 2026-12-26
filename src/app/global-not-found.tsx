import type { Metadata } from "next";
import "./globals.css";
import { fraunces, frauncesItalic, inter } from "@/lib/fonts";
import { themeScript } from "@/lib/theme";
import { Doorway, DoorwayScript } from "@/components/Doorway";

export const metadata: Metadata = { title: "Page introuvable · Page not found · Grassfield", robots: { index: false } };

// out/404.html: any address the site does not have, in the reader's language, with the site's header and menu.
export default function NotFoundPage() {
  return (
    <html lang="fr" className={`${inter.variable} ${fraunces.variable} ${frauncesItalic.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <DoorwayScript />
      </head>
      <body>
        <Doorway />
      </body>
    </html>
  );
}
