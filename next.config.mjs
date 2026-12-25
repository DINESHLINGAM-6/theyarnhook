import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

/** @type {(phase: string) => import('next').NextConfig} */
export default function createNextConfig(phase) {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;

  if (process.env.NEXT_PUBLIC_PLACEHOLDER_MODE === "true") {
    console.warn(
      "\n⚠️  [TheYarnHook] NEXT_PUBLIC_PLACEHOLDER_MODE=true is active. Concept preview only — replace /public/placeholders/* before any public launch.\n",
    );
  }

  return {
    distDir: process.env.NEXT_DIST_DIR || (isDev ? ".next-dev" : ".next"),
    reactStrictMode: true,
    experimental: {
      devtoolSegmentExplorer: false,
      optimizePackageImports: ["lucide-react", "framer-motion"],
    },
    images: {
      unoptimized: isDev,
      formats: ["image/avif", "image/webp"],
      deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
      imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    },
    compress: true,
  };
}
