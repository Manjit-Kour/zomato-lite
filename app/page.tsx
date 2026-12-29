import { RestaurantDashboard } from "@/components/RestaurantDashboard";
import { getRestaurants } from "@/lib/restaurants";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const restaurants = await getRestaurants();

  return <RestaurantDashboard restaurants={restaurants} />;
}
