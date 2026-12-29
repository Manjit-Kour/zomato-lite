import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthNav } from "@/components/AuthNav";
import { MenuCard } from "@/components/MenuCard";
import { ReviewReceipt } from "@/components/ReviewReceipt";
import { StarIcon } from "@/components/Stars";
import { getCurrentUser } from "@/lib/auth";
import { getRestaurant } from "@/lib/restaurants";

export const dynamic = "force-dynamic";

export default async function RestaurantPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    notFound();
  }

  const [restaurant, user] = await Promise.all([
    getRestaurant(Number(id)),
    getCurrentUser(),
  ]);

  if (!restaurant) {
    notFound();
  }

  const {
    name,
    cuisine,
    area,
    menu,
    averageRating,
    totalReviews,
    latestReview,
    reviews,
  } = restaurant;
  const reviewHref = `/review/${id}`;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[600px] flex-col px-6 pb-16 pt-10 sm:pt-16">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted transition hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <span aria-hidden="true">&larr;</span>
          All restaurants
        </Link>
        <AuthNav user={user} />
      </div>

      <header className="mt-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
          Restaurant {String(restaurant.id).padStart(2, "0")}
        </p>
        <h1 className="mt-3 font-serif text-[2.5rem] leading-[1.08] tracking-[-0.02em] text-ink sm:text-[2.85rem]">
          {name}
        </h1>
        <p className="mt-2.5 text-[15px] text-muted">
          {cuisine}
          <span aria-hidden="true" className="mx-2 text-line">
            /
          </span>
          {area}
        </p>
      </header>

      <MenuCard menu={menu} />

      <section aria-labelledby="reviews-heading" className="mt-12">
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="reviews-heading"
            className="font-serif text-[1.8rem] leading-none tracking-[-0.02em] text-ink"
          >
            Reviews
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            {totalReviews} {totalReviews === 1 ? "visit" : "visits"}
          </span>
        </div>

        <div
          aria-label="Rating summary"
          className="mt-5 flex items-end justify-between gap-6 border-y border-line py-7"
        >
          {totalReviews > 0 && averageRating !== null ? (
            <>
              <div className="flex items-end gap-3">
                <p className="font-serif text-[5rem] leading-[0.82] tracking-[-0.05em] text-ink">
                  {averageRating}
                </p>
                <span className="pb-2 text-accent">
                  <StarIcon filled className="h-6 w-6" />
                </span>
              </div>
              <div className="pb-1 text-right">
                <p className="text-sm text-muted">Average rating</p>
                <p className="mt-1 text-sm font-medium text-ink">
                  {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
                </p>
              </div>
            </>
          ) : (
            <div>
              <p className="font-serif text-[5rem] leading-[0.82] tracking-[-0.05em] text-stone-300">
                &mdash;
              </p>
              <p className="mt-4 text-sm text-muted">No reviews yet</p>
            </div>
          )}
        </div>

        {latestReview ? (
          <div className="mt-8 space-y-8">
            <div>
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
                Latest review
              </p>
              <ReviewReceipt review={latestReview} isLatest />
            </div>

            {reviews.length > 0 && (
              <div>
                <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  Earlier reviews
                </p>
                <div className="space-y-6">
                  {reviews.map((review) => (
                    <ReviewReceipt key={review.id} review={review} />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              Bill no. 0000
            </p>
            <p className="mt-3 font-serif text-2xl tracking-[-0.01em] text-ink">
              No reviews yet.
            </p>
            <p className="mt-2 text-sm text-muted">
              Be the first to tell people how it was.
            </p>
            <Link
              href={reviewHref}
              className="mt-7 inline-flex items-center justify-center rounded-lg bg-ink px-5 py-3 text-sm font-medium text-paper transition hover:bg-ink/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Write the first review
            </Link>
          </div>
        )}
      </section>

      {latestReview && (
        <div className="mt-10">
          <Link
            href={reviewHref}
            className="inline-flex w-full items-center justify-center rounded-lg bg-ink px-6 py-3.5 text-sm font-medium text-paper transition hover:bg-ink/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Write a review
          </Link>
        </div>
      )}
    </main>
  );
}
