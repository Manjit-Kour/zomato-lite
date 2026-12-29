import { notFound } from "next/navigation";
import { AuthNav } from "@/components/AuthNav";
import { getCurrentUser } from "@/lib/auth";
import { getRestaurant } from "@/lib/restaurants";
import { readFilters, queryString, type Params } from "@/lib/discovery";
import ReviewForm from "./ReviewForm";
export const dynamic = "force-dynamic";

export default async function ReviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ restaurantId: string }>;
  searchParams: Promise<Params>;
}) {
  const { restaurantId } = await params;
  if (!/^\d+$/.test(restaurantId)) notFound();
  const [restaurant, user, p] = await Promise.all([
    getRestaurant(Number(restaurantId)),
    getCurrentUser(),
    searchParams,
  ]);
  if (!restaurant) notFound();
  const filters = readFilters(p, !!user);
  const dish = [...restaurant.menu.veg, ...restaurant.menu.nonVeg].find(
    (d) => d.id === Number(p.dish),
  );
  if (p.dish !== undefined && !dish) notFound();
  const query = queryString(filters, dish?.id);
  const href = `/restaurant/${restaurantId}${query}${dish ? "#dish-" + dish.id : "#reviews"}`;
  const next = `/review/${restaurantId}${query}`;
  return (
    <main className="sheet">
      <div className="row">
        <a href={href} className="back">
          ← Back to restaurant
        </a>
        <AuthNav user={user} next={next} />
      </div>
      <header className="intro">
        <p className="kicker">{dish ? "Dish review" : "Restaurant review"}</p>
        <h1>{dish?.name ?? restaurant.name}</h1>
        <p>
          {dish ? restaurant.name : restaurant.cuisine} ·{" "}
          {restaurant.neighborhood || restaurant.area}
        </p>
        {dish && (
          <p className="small">Your rating counts for this dish only.</p>
        )}
      </header>
      <ReviewForm
        restaurantId={restaurant.id}
        user={user}
        dishId={dish?.id}
        href={href}
        next={next}
      />
    </main>
  );
}
