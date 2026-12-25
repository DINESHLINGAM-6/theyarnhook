import { Hero } from "@/components/home/hero";
import { HomeBestsellers } from "@/components/home/home-bestsellers";
import { CollectionsGrid } from "@/components/home/collections-grid";
import { StarterBundles } from "@/components/home/starter-bundles";
import { Reviews } from "@/components/home/reviews";
import { TrustBadges } from "@/components/layout/trust-badges";

export default function HomePage() {
  return (
    <>
      <Hero />
      <HomeBestsellers />
      <CollectionsGrid />
      <StarterBundles />
      <Reviews />
      <TrustBadges />
    </>
  );
}
