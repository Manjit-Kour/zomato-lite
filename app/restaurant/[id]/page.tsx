import Link from "next/link";
import { notFound } from "next/navigation";
import { StarIcon, Stars } from "@/components/Stars";
import { fetchRestaurant } from "@/lib/fetch-restaurant";
import { formatReviewDate } from "@/lib/format";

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

  const restaurant = await fetchRestaurant(id);

  if (!restaurant) {
    notFound();
  }

  const {
    name,
    cuisine,
    area,
    averageRating,
    totalReviews,
    latestReview,
    reviews,
  } = restaurant;
  const reviewHref = `/review/${id}`;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col px-6 pb-16 pt-10 sm:pt-16">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
          Zomato Lite
        </p>
        <h1 className="mt-8 font-serif text-[2.5rem] leading-[1.08] tracking-[-0.02em] text-ink sm:text-[2.85rem]">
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

      <section
        aria-label="Rating summary"
        className="mt-10 flex items-end justify-between gap-6 border-y border-line py-8"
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
      </section>

      {latestReview ? (
        <section
          className="mt-10"
          aria-labelledby="latest-review-heading"
        >
          <h2
            id="latest-review-heading"
            className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent"
          >
            Latest review
          </h2>
          <article className="mt-3 rounded-2xl border border-[#EADCCB] bg-accent-soft px-6 py-6">
            <div className="flex items-center justify-between gap-4">
              <Stars rating={latestReview.rating} />
              <time
                dateTime={latestReview.createdAt}
                className="text-xs tracking-wide text-muted"
              >
                {formatReviewDate(latestReview.createdAt)}
              </time>
            </div>
            <p className="mt-4 font-serif text-[1.3rem] leading-[1.5] text-ink">
              {latestReview.comment}
            </p>
          </article>
        </section>
      ) : (
        <section className="mt-10 rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <p className="font-serif text-2xl tracking-[-0.01em] text-ink">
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
        </section>
      )}

      {reviews.length > 0 && (
        <section className="mt-11" aria-labelledby="earlier-reviews-heading">
          <h2
            id="earlier-reviews-heading"
            className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
          >
            Earlier reviews
          </h2>
          <ol className="mt-2 divide-y divide-line">
            {reviews.map((review) => (
              <li key={review.id} className="py-5">
                <div className="flex items-center justify-between gap-4">
                  <Stars rating={review.rating} />
                  <time
                    dateTime={review.createdAt}
                    className="text-xs tracking-wide text-muted"
                  >
                    {formatReviewDate(review.createdAt)}
                  </time>
                </div>
                <p className="mt-2.5 text-[15px] leading-relaxed text-ink/90">
                  {review.comment}
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}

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
