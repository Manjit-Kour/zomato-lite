import { RestaurantDashboard } from "@/components/RestaurantDashboard";
import { getCurrentUser } from "@/lib/auth";
import { getPreferences, getRestaurants } from "@/lib/restaurants";
import { readFilters, type Params } from "@/lib/discovery";
export const dynamic = "force-dynamic";
export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const [restaurants, user, params] = await Promise.all([
    getRestaurants(),
    getCurrentUser(),
    searchParams,
  ]);
  const prefs = user ? await getPreferences(user.id) : null;
  return (
    <RestaurantDashboard
      restaurants={restaurants}
      user={user}
      initial={readFilters(params, !!user)}
      preferences={prefs}
    />
  );
}
