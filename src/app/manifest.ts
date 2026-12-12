import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TheYarnHook",
    short_name: "TheYarnHook",
    description:
      "Heart & Hook Pop yarn & crochet studio in India — seven categories with shade-code previews and instant UPI checkout.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFF7EC",
    theme_color: "#FFF7EC",
    icons: [
      {
        src: "/favicon.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
