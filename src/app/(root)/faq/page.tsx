import type { Metadata } from "next";
import { Doorway, DoorwayScript } from "@/components/Doorway";

// /faq goes to the page in the browser's language (components/Doorway.tsx).
export const metadata: Metadata = { title: "Grassfield OS", robots: { index: false }, alternates: { canonical: "/fr/faq/" } };

export default function Page() {
  return (
    <>
      <DoorwayScript path="faq/" />
      <Doorway path="faq/" />
    </>
  );
}
