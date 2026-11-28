import type { MetadataRoute } from "next";

const BASE_URL = "https://theyarnhook.example";
const IS_PLACEHOLDER_MODE = process.env.NEXT_PUBLIC_PLACEHOLDER_MODE === "true";

export default function robots(): MetadataRoute.Robots {
  if (IS_PLACEHOLDER_MODE) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
      host: BASE_URL,
    };
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/cart", "/checkout", "/wishlist", "/search"],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}
