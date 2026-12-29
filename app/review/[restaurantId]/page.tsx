import Link from "next/link";
import { notFound } from "next/navigation";
import { getRestaurant } from "@/lib/restaurants";
import ReviewForm from "./ReviewForm";

export const dynamic = "force-dynamic";

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ restaurantId: string }>;
}) {
  const { restaurantId } = await params;

  if (!/^\d+$/.test(restaurantId)) {
    notFound();
  }

  const restaurant = await getRestaurant(Number(restaurantId));

  if (!restaurant) {
    notFound();
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[600px] flex-col px-6 pb-16 pt-10 sm:pt-16">
      <div className="flex items-center justify-between gap-4">
        <Link
          href={`/restaurant/${restaurantId}`}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted transition hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <span aria-hidden="true">&larr;</span>
          Back to restaurant
        </Link>
        <Link
          href="/"
          className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted transition hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          Dashboard
        </Link>
      </div>

      <header className="mt-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
          New bill · Write a review
        </p>
        <h1 className="mt-4 font-serif text-[2.4rem] leading-[1.08] tracking-[-0.02em] text-ink sm:text-[2.7rem]">
          {restaurant.name}
        </h1>
        <p className="mt-2.5 text-[15px] text-muted">
          {restaurant.cuisine}
          <span aria-hidden="true" className="mx-2 text-line">
            /
          </span>
          {restaurant.area}
        </p>
      </header>

      <ReviewForm restaurantId={Number(restaurantId)} />
    </main>
  );
}
