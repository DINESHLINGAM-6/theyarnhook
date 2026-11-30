import Link from "next/link";
import Image from "next/image";
import { getFeaturedReviews, getProductById } from "@/lib/commerce/provider";
import { getPlaceholderCollectionImage } from "@/lib/commerce/placeholders";
import { products } from "@/lib/commerce/data";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "@/components/commerce/rating-stars";

export function Reviews() {
  const reviews = getFeaturedReviews(3);
  const total = products.reduce((sum, product) => sum + product.reviewCount, 0);
  const average =
    products.reduce((sum, product) => sum + product.rating * product.reviewCount, 0) / total;

  return (
    <section className="container-x py-16 sm:py-24" aria-labelledby="reviews-heading">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">From the people who make</p>
          <h2 id="reviews-heading" className="display mt-2 text-4xl sm:text-5xl">
            Soft words from makers.
          </h2>
        </div>
        <div className="text-left sm:text-right">
          <div className="flex items-center gap-2 sm:justify-end">
            <RatingStars rating={average} showCount={false} size={16} />
            <span className="font-display text-2xl leading-none">{average.toFixed(1)}</span>
          </div>
          <p className="mt-1 text-xs text-muted">
            from {total.toLocaleString("en-IN")}+ reviews
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {reviews.map((review) => {
          const reviewedProduct = review.productId ? getProductById(review.productId) : undefined;
          return (
            <figure
              key={review.id}
              className="flex flex-col rounded-lg border border-line bg-paper p-6 shadow-[0_1px_0_rgba(26,22,19,.02)]"
            >
              <RatingStars rating={review.rating} showCount={false} size={14} />
              <blockquote className="mt-3 flex-1">
                <p className="font-display text-xl leading-snug text-ink">“{review.title}”</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{review.body}</p>
              </blockquote>
              {reviewedProduct ? (
                <Link
                  href={`/products/${reviewedProduct.slug}`}
                  className="group mt-4 flex items-center gap-2.5 rounded-lg border border-line/70 bg-oat/30 p-2 transition-colors hover:border-ink/30 hover:bg-oat/55"
                >
                  <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md border border-line/60 bg-[#FCF9F4]">
                    <Image
                      src={reviewedProduct.image ?? getPlaceholderCollectionImage(reviewedProduct.collectionId)}
                      alt={reviewedProduct.name}
                      fill
                      sizes="40px"
                      className="object-contain p-0.5 transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium text-ink">{reviewedProduct.name}</span>
                    <span className="block truncate text-[11px] text-muted">{reviewedProduct.weightLabel} · {reviewedProduct.fibre}</span>
                  </span>
                </Link>
              ) : null}
              <figcaption className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3 text-xs">
                <span className="text-ink-soft">
                  {review.name} <span className="text-muted">/ {review.city}</span>
                </span>
                {review.verified ? <Badge variant="neutral">Verified</Badge> : null}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
