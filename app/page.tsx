import { RestaurantDashboard } from "@/components/RestaurantDashboard";
import { getCurrentUser } from "@/lib/auth";
import { getRestaurants } from "@/lib/restaurants";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [restaurants, user] = await Promise.all([
    getRestaurants(),
    getCurrentUser(),
  ]);

  return <RestaurantDashboard restaurants={restaurants} user={user} />;
}
