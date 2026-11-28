import manifest from "../../../public/placeholders/placeholders.json";
import type { CollectionId, ProjectId } from "./types";

export const IS_PLACEHOLDER_MODE = process.env.NEXT_PUBLIC_PLACEHOLDER_MODE === "true";

const productMap = new Map(manifest.products.map((entry) => [entry.id, entry.file]));

export function getPlaceholderProductImage(productId: string, collectionId: CollectionId): string {
  return (
    productMap.get(productId) ??
    manifest.collections[collectionId] ??
    manifest.collections.desire
  );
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
