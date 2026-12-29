import { getSql } from "@/lib/db";
import { costForTwo } from "./discovery";
import {
  categoryKeys,
  type Category,
  type Dish,
  type MenuDish,
  type Rating,
  type RestaurantListItem,
  type RestaurantResponse,
  type Review,
  type Preferences,
} from "./types";

type Place = {
  id: number;
  name: string;
  cuisine: string;
  area: string;
  neighborhood: string | null;
  description: string;
};
function details(place: Place, dishes: Dish[]) {
  return {
    ...place,
    costForTwo: costForTwo(dishes),
    signature: dishes.find((d) => d.isSignature) ?? null,
  };
}
export async function getRestaurants(): Promise<RestaurantListItem[]> {
  const sql = getSql();
  const [places, items] = await sql.transaction(
    [
      sql`SELECT r.id,r.name,r.cuisine,r.area,r.neighborhood,r.description,
      round(avg(v.rating),1)::float8 as "averageRating",count(v.id)::int as "totalReviews"
      FROM restaurants r LEFT JOIN reviews v ON v.restaurant_id=r.id AND v.dish_id IS NULL
      WHERE NOT (r.cuisine='Test Kitchen' AND r.name LIKE 'ZZ Test %')
      GROUP BY r.id ORDER BY r.id`,
      sql`SELECT id,restaurant_id,name,is_veg as "isVeg",price,is_main as "isMain",is_signature as "isSignature"
      FROM dishes ORDER BY restaurant_id,position,id`,
    ],
    { readOnly: true },
  );
  const grouped = new Map<number, Dish[]>();
  for (const { restaurant_id, ...dish } of items) {
    const group = grouped.get(restaurant_id) ?? [];
    group.push(dish as Dish);
    grouped.set(restaurant_id, group);
  }
  return (places as (Place & Rating)[]).map((place) => {
    const dishes = grouped.get(place.id) ?? [];
    const vegCount = dishes.filter((d) => d.isVeg).length;
    return {
      ...details(place, dishes),
      averageRating: place.averageRating,
      totalReviews: place.totalReviews,
      dishes,
      vegCount,
      nonVegCount: dishes.length - vegCount,
    };
  });
}

export async function getPreferences(userId: number): Promise<Preferences> {
  const sql = getSql();
  const [users, saved, ratings] = await sql.transaction(
    [
      sql`SELECT suggestions_enabled FROM users WHERE id=${userId}`,
      sql`SELECT restaurant_id FROM saved_restaurants WHERE user_id=${userId}`,
      sql`SELECT DISTINCT ON (restaurant_id) restaurant_id,rating FROM reviews
      WHERE user_id=${userId} AND dish_id IS NULL ORDER BY restaurant_id, created_at DESC,id DESC`,
    ],
    { readOnly: true },
  );
  return {
    enabled: users[0]?.suggestions_enabled ?? false,
    saved: saved.map((r) => r.restaurant_id),
    highlyRated: ratings
      .filter((r) => r.rating >= 4)
      .map((r) => r.restaurant_id),
  };
}

export async function getReviews(
  restaurantId: number,
  dishId: number | null,
  before: number | null = null,
): Promise<Review[]> {
  const sql = getSql();
  // Include the newest receipt on the first page, then ten older receipts per request.
  const rows =
    await sql`SELECT v.id,v.rating,v.comment,v.created_at,u.name AS author_name,
      v.food_rating,v.service_rating,v.ambience_rating,v.cleanliness_rating,v.value_rating
    FROM reviews v LEFT JOIN users u ON u.id=v.user_id
    WHERE v.restaurant_id=${restaurantId} AND v.dish_id IS NOT DISTINCT FROM ${dishId}::int
    AND (${before}::int IS NULL OR (v.created_at,v.id) < (
        SELECT created_at,id FROM reviews WHERE id=${before} AND restaurant_id=${restaurantId}
        AND dish_id IS NOT DISTINCT FROM ${dishId}::int))
    ORDER BY v.created_at DESC,v.id DESC LIMIT ${before ? 10 : 11}`;
  return rows.map((r) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    createdAt: new Date(r.created_at).toISOString(),
    authorName: r.author_name,
    scores: Object.fromEntries(
      categoryKeys
        .filter((k) => r[k + "_rating"] != null)
        .map((k) => [k, r[k + "_rating"]]),
    ),
  }));
}

export async function getRestaurant(
  restaurantId: number,
): Promise<RestaurantResponse | null> {
  if (
    !Number.isInteger(restaurantId) ||
    restaurantId < 1 ||
    restaurantId > 2147483647
  )
    return null;
  const sql = getSql();
  const [[places, dishes, stats], reviews] = await Promise.all([
    sql.transaction(
      [
        sql`SELECT id,name,cuisine,area,neighborhood,description FROM restaurants WHERE id=${restaurantId}`,
        sql`SELECT d.id,d.name,d.price,d.is_veg AS "isVeg",d.is_main AS "isMain",d.is_signature AS "isSignature",
        round(avg(v.rating),1)::float8 AS "averageRating",count(v.id)::int AS "totalReviews"
        FROM dishes d LEFT JOIN reviews v ON v.dish_id=d.id AND v.restaurant_id=d.restaurant_id
        WHERE d.restaurant_id=${restaurantId} GROUP BY d.id ORDER BY d.position,d.id`,
        sql`SELECT count(*)::int AS total,round(avg(rating),1)::float8 AS average,
        count(food_rating)::int AS food_count,round(avg(food_rating),1)::float8 AS food,
        count(service_rating)::int AS service_count,round(avg(service_rating),1)::float8 AS service,
        count(ambience_rating)::int AS ambience_count,round(avg(ambience_rating),1)::float8 AS ambience,
        count(cleanliness_rating)::int AS cleanliness_count,round(avg(cleanliness_rating),1)::float8 AS cleanliness,
        count(value_rating)::int AS value_count,round(avg(value_rating),1)::float8 AS value
        FROM reviews WHERE restaurant_id=${restaurantId} AND dish_id IS NULL`,
      ],
      { readOnly: true },
    ),
    getReviews(restaurantId, null),
  ]);
  if (!places.length) return null;
  const items = dishes as MenuDish[],
    summary = stats[0];
  const categories = Object.fromEntries(
    categoryKeys.map((k) => [
      k,
      { averageRating: summary[k], totalReviews: summary[k + "_count"] },
    ]),
  ) as Record<Category, Rating>;
  return {
    ...details(places[0] as Place, items),
    menu: {
      veg: items.filter((d) => d.isVeg),
      nonVeg: items.filter((d) => !d.isVeg),
    },
    averageRating: summary.average,
    totalReviews: summary.total,
    categories,
    latestReview: reviews[0] ?? null,
    reviews: reviews.slice(1),
  };
}
