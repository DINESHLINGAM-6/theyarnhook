import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ConceptAAtelier } from "@/components/concepts/concept-a-atelier";
import { ConceptBColourLab } from "@/components/concepts/concept-b-colour-lab";
import { ConceptCPop } from "@/components/concepts/concept-c-pop";
import { ConceptDVelvet } from "@/components/concepts/concept-d-velvet";
import { CONCEPTS_META, type ConceptId } from "@/components/concepts/concepts-meta";

export function generateStaticParams() {
  return [{ slug: "a" }, { slug: "b" }, { slug: "c" }, { slug: "d" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const meta = CONCEPTS_META.find((c) => c.id === slug);
  if (!meta) return { title: "Concept not found" };
  return {
    title: `${meta.name} — Client Concept`,
    description: meta.story,
  };
}

export default async function ConceptDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const id = slug as ConceptId;
  if (id === "a") return <ConceptAAtelier />;
  if (id === "b") return <ConceptBColourLab />;
  if (id === "c") return <ConceptCPop />;
  if (id === "d") return <ConceptDVelvet />;
  notFound();
}
