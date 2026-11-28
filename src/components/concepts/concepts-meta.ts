export type ConceptId = "a" | "b" | "c" | "d";

export const CONCEPTS_META: {
  id: ConceptId;
  name: string;
  subtitle: string;
  fonts: string;
  palette: string[];
  scores: Record<string, number>;
  avg: string;
  story: string;
  gap: string;
}[] = [
  {
    id: "a",
    name: "A · Soft Atelier",
    subtitle: "Editorial Ivory & Blush Luxury",
    fonts: "Fraunces Display Serif + Manrope + JetBrains Mono",
    palette: ["#F7F1E8", "#BC9DA3", "#D96977", "#7A232E", "#1E1712"],
    scores: {
      Originality: 9.4,
      Typography: 9.6,
      Composition: 9.5,
      Motion: 9.3,
      Tactility: 9.6,
      Polish: 9.5,
      "Logo Fit": 9.8,
    },
    avg: "9.5",
    story:
      "Built like an unhurried Bengaluru textile monograph: generous ivory breathing room, the 3D ball-and-hook anchored in the hero, and a continuous heart-ended thread guiding the eye down to purchase.",
    gap: "Turns yarn shopping from crowded discount tables into a calm, trusted studio atelier.",
  },
  {
    id: "b",
    name: "B · Colour Lab",
    subtitle: "Shade-Obsessed Interactive Mosaic",
    fonts: "Plus Jakarta Sans + JetBrains Mono (Shade Codes) + Fraunces",
    palette: ["#FAFAFA", "#1E1712", "#D96977", "#F2C879", "#3A2350"],
    scores: {
      Originality: 9.6,
      Typography: 9.3,
      Composition: 9.4,
      Motion: 9.4,
      Tactility: 9.2,
      Polish: 9.4,
      "Logo Fit": 9.3,
    },
    avg: "9.4",
    story:
      "Flips the storefront upside down so the Shade Wall IS the homepage: hovering any dye-lot shade code floods the gallery backdrop and updates a live 3D skein under Daylight, Warm Lamp, or Studio Kelvin light.",
    gap: "Solves YarnAddict's flat radio-list utility by making exact shade matching visual, joyful, and light-calibrated.",
  },
  {
    id: "c",
    name: "C · Heart & Hook Pop",
    subtitle: "Joyful Collage & Bouncy Makers",
    fonts: "Bricolage Grotesque + Manrope + JetBrains Mono",
    palette: ["#FFF7EC", "#D96977", "#F2C879", "#F4DCE2", "#1E1712"],
    scores: {
      Originality: 9.5,
      Typography: 9.4,
      Composition: 9.2,
      Motion: 9.6,
      Tactility: 9.5,
      Polish: 9.2,
      "Logo Fit": 9.7,
    },
    avg: "9.4",
    story:
      "Celebrates the logo's hearts and curling thread with sticker badges, tactile ink outlines, and a squishy rolling 3D ball — tailored for amigurumi makers and Gen-Z crochet clubs.",
    gap: "Captures young Indian crocheters who find legacy mill sites dated and cold.",
  },
  {
    id: "d",
    name: "D · Velvet Night",
    subtitle: "Nocturnal Obsidian & Plush Luxe",
    fonts: "Fraunces Editorial + Manrope + JetBrains Mono",
    palette: ["#120B18", "#241430", "#E7C766", "#F6B8C0", "#FAF3EB"],
    scores: {
      Originality: 9.7,
      Typography: 9.5,
      Composition: 9.4,
      Motion: 9.5,
      Tactility: 9.8,
      Polish: 9.4,
      "Logo Fit": 9.4,
    },
    avg: "9.5",
    story:
      "A nocturnal dark-luxury showcase spotlighting Plush Luxe velvet chenille: frosted glass cards, reversed rose-and-gold logo lockup, and a pointer-reactive chenille shader field.",
    gap: "Establishes an unmistakable heirloom premium tier none of the Indian competitors occupy.",
  },
];
