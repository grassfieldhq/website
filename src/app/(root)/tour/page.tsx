import type { Metadata } from "next";
import { Doorway, DoorwayScript } from "@/components/Doorway";

// /tour goes to the page in the browser's language (components/Doorway.tsx).
export const metadata: Metadata = { title: "Grassfield OS", robots: { index: false }, alternates: { canonical: "/fr/tour/" } };

export default function Page() {
  return (
    <>
      <DoorwayScript path="tour/" />
      <Doorway path="tour/" />
    </>
  );
}
