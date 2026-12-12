import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { products } from "@/lib/commerce/data";
import { getAccessoryProducts, getCollectionById, getProduct, getRelated, getReviewsForProduct, productInStock } from "@/lib/commerce/provider";
import { ProductDetail } from "@/components/commerce/product-detail";
import { ProductGrid } from "@/components/commerce/product-grid";
import { RatingStars } from "@/components/commerce/rating-stars";

const SITE_URL = "https://theyarnhook.example";

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Yarn not found" };
  return {
    title: product.name,
    description: `${product.description} ${product.fibre} yarn, ${product.weightLabel}.`,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: `${product.name} — TheYarnHook`,
      description: product.description,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const collection = getCollectionById(product.collectionId);
  const related = getRelated(product, 4);
  const accessories = product.productKind === "yarn" ? getAccessoryProducts(4) : [];
  const productReviews = getReviewsForProduct(product.id);
  const inStock = productInStock(product);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.id,
    brand: { "@type": "Brand", name: product.brand },
    category: `${collection.name} yarn`,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.price,
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/products/${product.slug}`,
    },
  };

  return (
    <>
      <ProductDetail product={product} />

      {accessories.length > 0 ? (
        <section className="border-t-2 border-espresso/15 bg-[#FBEEDB]/50 py-14 sm:py-16" aria-labelledby="supplies-heading">
          <div className="container-x">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-pop text-xs font-bold uppercase tracking-wider text-crimson">
                  More Supplies
                </p>
                <h2 id="supplies-heading" className="display mt-1 text-3xl sm:text-4xl text-ink">
                  Pair with hooks &amp; accessories
                </h2>
              </div>
              <Link
                href="/collections/crochet-accessories"
                className="font-pop text-xs font-bold text-crimson underline underline-offset-4 hover:text-ink"
              >
                Shop all accessories →
              </Link>
            </div>
            <ProductGrid products={accessories} />
          </div>
        </section>
      ) : null}

      {productReviews.length > 0 ? (
        <section id="reviews" className="container-x py-12" aria-labelledby="pdp-reviews-heading">
          <h2 id="pdp-reviews-heading" className="display text-2xl sm:text-3xl text-ink">
            Maker reviews
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {productReviews.map((rev) => (
              <div key={rev.id} className="pop-card rounded-2xl p-5">
                <RatingStars rating={rev.rating} showCount={false} size={13} />
                <p className="mt-2 font-pop text-base font-bold text-ink">“{rev.title}”</p>
                <p className="mt-1.5 text-sm text-ink-soft">{rev.body}</p>
                <p className="mt-3 text-xs font-medium text-muted">
                  {rev.name} · {rev.city} {rev.verified ? "· Verified buyer" : ""}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {related.length > 0 ? (
        <section className="container-x py-14 sm:py-16" aria-labelledby="related-heading">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 id="related-heading" className="display text-3xl sm:text-4xl text-ink">
              More like this
            </h2>
            <p className="text-xs font-medium text-muted">{collection.name} &amp; nearby shades</p>
          </div>
          <ProductGrid products={related} />
        </section>
      ) : null}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
