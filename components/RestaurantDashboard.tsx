"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AuthNav } from "@/components/AuthNav";
import { StarIcon } from "@/components/Stars";
import { NonVegMark, VegMark } from "@/components/VegNonVegMarks";
import type { AuthUser, RestaurantListItem } from "@/lib/types";

type RestaurantDashboardProps = {
  restaurants: RestaurantListItem[];
  user: AuthUser | null;
};

export function RestaurantDashboard({
  restaurants,
  user,
}: RestaurantDashboardProps) {
  const [query, setQuery] = useState("");
  const [cuisineFilter, setCuisineFilter] = useState("All");

  const cuisines = useMemo(
    () => Array.from(new Set(restaurants.map((item) => item.cuisine))),
    [restaurants]
  );

  const cuisineCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const restaurant of restaurants) {
      counts.set(restaurant.cuisine, (counts.get(restaurant.cuisine) ?? 0) + 1);
    }
    return counts;
  }, [restaurants]);

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    return restaurants.filter((restaurant) => {
      if (
        cuisineFilter !== "All" &&
        restaurant.cuisine !== cuisineFilter
      ) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      return (
        restaurant.name.toLowerCase().includes(normalizedQuery) ||
        restaurant.cuisine.toLowerCase().includes(normalizedQuery) ||
        restaurant.dishes.some((dish) =>
          dish.name.toLowerCase().includes(normalizedQuery)
        )
      );
    });
  }, [restaurants, cuisineFilter, normalizedQuery]);

  const totalDishes = useMemo(
    () =>
      restaurants.reduce(
        (sum, restaurant) => sum + restaurant.dishes.length,
        0
      ),
    [restaurants]
  );

  const totalReviews = useMemo(
    () =>
      restaurants.reduce(
        (sum, restaurant) => sum + restaurant.totalReviews,
        0
      ),
    [restaurants]
  );

  const hasActiveFilters = normalizedQuery.length > 0 || cuisineFilter !== "All";

  function clearFilters() {
    setQuery("");
    setCuisineFilter("All");
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-6 pb-20 pt-8 sm:px-8 sm:pt-12">
      <header>
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            Zomato Lite
          </Link>
          <div className="flex items-center gap-3 sm:gap-5">
            <p className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-muted md:block">
              Ludhiana
            </p>
            <AuthNav user={user} />
          </div>
        </div>

        <div className="mt-12 max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
            The dashboard
          </p>
          <h1 className="mt-4 font-serif text-[3rem] leading-[1.02] tracking-[-0.035em] text-ink sm:text-[4rem]">
            Fifty kitchens.
            <br />
            <span className="italic text-ink/75">One honest bill.</span>
          </h1>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
            Browse every menu, spot the green and red marks at a glance, and
            read reviews printed the way they should be — on a bill.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-x-7 gap-y-2 border-y border-line py-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
          <span>
            <strong className="font-medium text-ink">
              {restaurants.length}
            </strong>{" "}
            restaurants
          </span>
          <span>
            <strong className="font-medium text-ink">{totalDishes}</strong>{" "}
            dishes
          </span>
          <span>
            <strong className="font-medium text-ink">{totalReviews}</strong>{" "}
            reviews
          </span>
        </div>
      </header>

      <section aria-label="Search and filter restaurants" className="mt-10">
        <label className="relative block">
          <span className="sr-only">Search restaurants or dishes</span>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4.2 4.2" />
          </svg>
          <input
            type="text"
            inputMode="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search restaurants or dishes..."
            autoComplete="off"
            className="w-full rounded-xl border border-line bg-surface py-3 pl-11 pr-11 text-sm text-ink outline-none transition placeholder:text-muted/65 focus:border-ink/35 focus:ring-2 focus:ring-ink/5"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-lg leading-none text-muted transition hover:bg-paper hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              ×
            </button>
          )}
        </label>

        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Cuisine filter">
          <button
            type="button"
            aria-pressed={cuisineFilter === "All"}
            onClick={() => setCuisineFilter("All")}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              cuisineFilter === "All"
                ? "border-ink bg-ink text-paper"
                : "border-line bg-surface text-muted hover:border-ink/30 hover:text-ink"
            }`}
          >
            All
            <span
              className={
                cuisineFilter === "All" ? "text-paper/60" : "text-muted/60"
              }
            >
              {restaurants.length}
            </span>
          </button>

          {cuisines.map((cuisine) => {
            const active = cuisineFilter === cuisine;
            return (
              <button
                key={cuisine}
                type="button"
                aria-pressed={active}
                onClick={() => setCuisineFilter(cuisine)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  active
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-surface text-muted hover:border-ink/30 hover:text-ink"
                }`}
              >
                {cuisine}
                <span className={active ? "text-paper/60" : "text-muted/60"}>
                  {cuisineCounts.get(cuisine) ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 text-xs text-muted">
          <p aria-live="polite">
            Showing{" "}
            <span className="font-medium text-ink">{filtered.length}</span> of{" "}
            {restaurants.length} restaurants
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="font-mono text-[10px] uppercase tracking-[0.14em] underline decoration-line underline-offset-4 transition hover:text-ink hover:decoration-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {filtered.length > 0 ? (
        <section
          aria-label="Restaurants"
          className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filtered.map((restaurant) => {
            const matchingDishes = normalizedQuery
              ? restaurant.dishes.filter((dish) =>
                  dish.name.toLowerCase().includes(normalizedQuery)
                )
              : [];
            const firstVeg = restaurant.dishes.find((dish) => dish.isVeg);
            const firstNonVeg = restaurant.dishes.find((dish) => !dish.isVeg);

            return (
              <Link
                key={restaurant.id}
                href={`/restaurant/${restaurant.id}`}
                className="group flex flex-col rounded-2xl border border-line bg-surface p-5 transition duration-200 hover:-translate-y-0.5 hover:border-ink/25 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                    {String(restaurant.id).padStart(2, "0")}
                  </span>
                  <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    {restaurant.cuisine}
                  </span>
                </div>

                <h2 className="mt-4 font-serif text-[1.45rem] leading-[1.15] tracking-[-0.01em] text-ink">
                  {restaurant.name}
                </h2>

                <div className="mt-2 flex items-center gap-2 text-xs text-muted">
                  {restaurant.averageRating !== null ? (
                    <>
                      <StarIcon filled className="h-3.5 w-3.5 text-accent" />
                      <span className="font-medium text-ink">
                        {restaurant.averageRating}
                      </span>
                      <span>
                        ({restaurant.totalReviews}{" "}
                        {restaurant.totalReviews === 1 ? "review" : "reviews"})
                      </span>
                    </>
                  ) : (
                    <span>No reviews yet</span>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-4 border-t border-dashed border-line pt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <VegMark className="h-3.5 w-3.5" />
                    {restaurant.vegCount} veg
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <NonVegMark className="h-3.5 w-3.5" />
                    {restaurant.nonVegCount} non-veg
                  </span>
                </div>

                {matchingDishes.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {matchingDishes.slice(0, 3).map((dish) => (
                      <span
                        key={dish.id}
                        className="inline-flex items-center gap-1 rounded-full bg-paper px-2 py-1 text-[11px] text-ink/80"
                      >
                        {dish.isVeg ? (
                          <VegMark className="h-3 w-3" />
                        ) : (
                          <NonVegMark className="h-3 w-3" />
                        )}
                        {dish.name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 line-clamp-1 text-[12px] text-muted/90">
                    {firstVeg?.name} · {firstNonVeg?.name}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between gap-3 pt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted transition group-hover:text-ink">
                  <span>View menu &amp; bills</span>
                  <span
                    aria-hidden="true"
                    className="text-sm transition-transform duration-200 group-hover:translate-x-0.5"
                  >
                    →
                  </span>
                </div>
              </Link>
            );
          })}
        </section>
      ) : (
        <section className="mt-6 rounded-2xl border border-dashed border-line bg-surface px-6 py-16 text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            No matches
          </p>
          <p className="mt-3 font-serif text-2xl tracking-[-0.01em] text-ink">
            Nothing on the menu for that search.
          </p>
          <p className="mt-2 text-sm text-muted">
            Try another restaurant name, cuisine or dish.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-ink px-5 py-3 text-sm font-medium text-paper transition hover:bg-ink/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Clear filters
          </button>
        </section>
      )}
    </main>
  );
}
