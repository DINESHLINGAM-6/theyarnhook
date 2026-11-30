import manifest from "../../../public/placeholders/placeholders.json";
import type { CollectionId, ProjectId } from "./types";

export const IS_PLACEHOLDER_MODE = process.env.NEXT_PUBLIC_PLACEHOLDER_MODE === "true";

const productMap = new Map(manifest.products.map((entry) => [entry.id, entry.file]));
const shadeMap = new Map(
  Object.entries(manifest.shades ?? {}).map(([code, entry]) => [
    code.replace(/\s+/g, "").toUpperCase(),
    entry.file,
  ]),
);
const swatchMap = new Map(
  Object.entries(manifest.shades ?? {}).map(([code, entry]) => [
    code.replace(/\s+/g, "").toUpperCase(),
    "swatch" in entry && typeof entry.swatch === "string" ? entry.swatch : entry.file,
  ]),
);

export function getPlaceholderProductImage(productId: string, collectionId: CollectionId): string {
  return (
    productMap.get(productId) ??
    manifest.collections[collectionId] ??
    manifest.collections.desire
  );
}

export function getPlaceholderShadeImage(code?: string): string | undefined {
  if (!code) return undefined;
  return shadeMap.get(code.replace(/\s+/g, "").toUpperCase());
}

export function getPlaceholderShadeSwatch(code?: string): string | undefined {
  if (!code) return undefined;
  return swatchMap.get(code.replace(/\s+/g, "").toUpperCase());
}

export function getPlaceholderCollectionImage(collectionId: CollectionId): string {
  return manifest.collections[collectionId] ?? manifest.collections.desire;
}

export function getPlaceholderLookbookImage(id: keyof typeof manifest.lookbook): string {
  return manifest.lookbook[id];
}

export function getPlaceholderProjectImage(id: ProjectId): string {
  return manifest.projects[id];
}

export function getPlaceholderInstagramImages(): string[] {
  return manifest.instagram;
}

export function getPlaceholderEmptyImage(): string {
  return manifest.collections.desire;
}
