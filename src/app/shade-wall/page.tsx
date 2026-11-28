import type { Metadata } from "next";
import { ShadeWallView } from "@/components/commerce/shade-wall-view";

export const metadata: Metadata = {
  title: "Shade Wall",
  description:
    "Explore every dye-lot shade code across Desire, Milka, Souffle and Plush Luxe under daylight, warm lamp and studio light.",
  alternates: { canonical: "/shade-wall" },
};

export default function ShadeWallPage() {
  return <ShadeWallView />;
}
