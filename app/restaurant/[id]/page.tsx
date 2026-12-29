import { notFound } from "next/navigation";
import { AuthNav } from "@/components/AuthNav";
import { MenuCard } from "@/components/MenuCard";
import { Reviews } from "@/components/Reviews";
import { SaveButton } from "@/components/SaveButton";
import { getCurrentUser } from "@/lib/auth";
import { getRestaurant, getPreferences } from "@/lib/restaurants";
import { categoryKeys, categories } from "@/lib/types";
import { readFilters, queryString, type Params } from "@/lib/discovery";

export const dynamic = "force-dynamic";

export default async function RestaurantPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Params>;
}) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const [r, user, p] = await Promise.all([
    getRestaurant(Number(id)),
    getCurrentUser(),
    searchParams,
  ]);
  if (!r) notFound();
  const prefs = user ? await getPreferences(user.id) : null;
  const filters = readFilters(p, !!user);
  const back = queryString(filters);
  const selected = [...r.menu.veg, ...r.menu.nonVeg].find(
    (d) => d.id === Number(p.dish),
  );
  const href = `/restaurant/${r.id}${queryString(filters, selected?.id)}`;
  const visitHref = `/review/${r.id}${back}`;
  return (
    <main className="sheet">
      <div className="row">
        <a className="back" href={"/" + back}>
          ← All restaurants
        </a>
        <AuthNav user={user} next={href} />
      </div>
      <header className="intro">
        <div className="row">
          <span className="kicker">{r.cuisine}</span>
          <SaveButton
            key={String(user?.id)}
            id={r.id}
            name={r.name}
            href={href}
            saved={!!prefs?.saved.includes(r.id)}
            signedIn={!!user}
          />
        </div>
        <h1>{r.name}</h1>
        <p className="small">
          {[r.neighborhood, r.area].filter(Boolean).join(", ")}
        </p>
        {r.description && <p>{r.description}</p>}
        <div className="row mt-4">
          <a href="#reviews" className="review-jump">
            {r.averageRating !== null
              ? `★ ${r.averageRating.toFixed(1)} · ${r.totalReviews} review${r.totalReviews === 1 ? "" : "s"}`
              : "No reviews yet"}{" "}
            ↓
          </a>
          <a className="primary" href={visitHref}>
            Write a review
          </a>
        </div>
        {r.costForTwo !== null && (
          <p className="estimate">
            <strong>About ₹{r.costForTwo} for two</strong>
            <span> Based on two mains at the median price.</span>
          </p>
        )}
      </header>
      <MenuCard
        menu={r.menu}
        filters={filters}
        restaurantId={r.id}
        selected={selected?.id}
      />
      <section id="reviews">
        <h2>Restaurant reviews</h2>
        <div className="rating-breakdown">
          <div className="row">
            <span className="overall">
              {r.averageRating === null
                ? "No reviews yet"
                : `${r.averageRating.toFixed(1)} ★`}
            </span>
            <span>
              {r.totalReviews} visit{r.totalReviews === 1 ? "" : "s"}
            </span>
          </div>
          {categoryKeys.map((k) => {
            const stat = r.categories[k];
            return (
              <div className="row small" key={k}>
                <span>{categories[k]}</span>
                <span>
                  {stat.totalReviews
                    ? `${stat.averageRating?.toFixed(1)} / 5 · ${stat.totalReviews} response${stat.totalReviews === 1 ? "" : "s"}`
                    : "No scores yet"}
                </span>
              </div>
            );
          })}
        </div>
        <a className="primary w-full" href={visitHref}>
          {r.totalReviews
            ? "Write a restaurant review"
            : "Write the first review"}
        </a>
        <Reviews
          restaurantId={r.id}
          total={r.totalReviews}
          initial={r.latestReview ? [r.latestReview, ...r.reviews] : []}
        />
      </section>
    </main>
  );
}
