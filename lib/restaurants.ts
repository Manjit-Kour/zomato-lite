import { getSql } from "@/lib/db";
import type {
  Dish,
  RestaurantListItem,
  RestaurantMenu,
  RestaurantResponse,
} from "@/lib/types";

type RestaurantRow = {
  id: number;
  name: string;
  cuisine: string;
  area: string;
};

type DishRow = {
  id: number;
  name: string;
  is_veg: boolean;
};

type RatingSummaryRow = {
  total_reviews: number;
  average_rating: number | null;
};

type ReviewRow = {
  id: number;
  rating: number;
  comment: string;
  created_at: string | Date;
  author_name: string | null;
};

type RestaurantReviewSummaryRow = {
  restaurant_id: number;
  total_reviews: number;
  average_rating: number | null;
};

function toIsoDate(value: string | Date) {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

export async function getRestaurants(): Promise<RestaurantListItem[]> {
  const sql = getSql();

  const restaurantRows = (await sql`
    SELECT id, name, cuisine, area
    FROM restaurants
    ORDER BY id ASC
  `) as RestaurantRow[];

  const dishRows = (await sql`
    SELECT id, restaurant_id, name, is_veg
    FROM dishes
    ORDER BY restaurant_id ASC, position ASC, id ASC
  `) as (DishRow & { restaurant_id: number })[];

  const reviewSummaries = (await sql`
    SELECT
      restaurant_id,
      COUNT(*)::int AS total_reviews,
      ROUND(AVG(rating)::numeric, 1)::float8 AS average_rating
    FROM reviews
    GROUP BY restaurant_id
  `) as RestaurantReviewSummaryRow[];

  const dishesByRestaurant = new Map<number, Dish[]>();
  for (const row of dishRows) {
    const list = dishesByRestaurant.get(row.restaurant_id) ?? [];
    list.push({ id: row.id, name: row.name, isVeg: row.is_veg });
    dishesByRestaurant.set(row.restaurant_id, list);
  }

  const summaryByRestaurant = new Map<number, RestaurantReviewSummaryRow>();
  for (const summary of reviewSummaries) {
    summaryByRestaurant.set(summary.restaurant_id, summary);
  }

  return restaurantRows.map((restaurant) => {
    const dishes = dishesByRestaurant.get(restaurant.id) ?? [];
    const summary = summaryByRestaurant.get(restaurant.id);

    return {
      id: restaurant.id,
      name: restaurant.name,
      cuisine: restaurant.cuisine,
      area: restaurant.area,
      averageRating:
        summary?.average_rating === null || summary === undefined
          ? null
          : Number(summary.average_rating),
      totalReviews: summary?.total_reviews ?? 0,
      vegCount: dishes.filter((dish) => dish.isVeg).length,
      nonVegCount: dishes.filter((dish) => !dish.isVeg).length,
      dishes,
    };
  });
}

export async function getRestaurant(
  restaurantId: number
): Promise<RestaurantResponse | null> {
  const sql = getSql();

  const restaurants = (await sql`
    SELECT id, name, cuisine, area
    FROM restaurants
    WHERE id = ${restaurantId}
  `) as RestaurantRow[];

  if (restaurants.length === 0) {
    return null;
  }

  const restaurant = restaurants[0];

  const dishRows = (await sql`
    SELECT id, name, is_veg
    FROM dishes
    WHERE restaurant_id = ${restaurantId}
    ORDER BY position ASC, id ASC
  `) as DishRow[];

  const menu: RestaurantMenu = { veg: [], nonVeg: [] };
  for (const row of dishRows) {
    const dish: Dish = { id: row.id, name: row.name, isVeg: row.is_veg };
    if (row.is_veg) {
      menu.veg.push(dish);
    } else {
      menu.nonVeg.push(dish);
    }
  }

  const summaries = (await sql`
    SELECT
      COUNT(*)::int AS total_reviews,
      ROUND(AVG(rating)::numeric, 1)::float8 AS average_rating
    FROM reviews
    WHERE restaurant_id = ${restaurantId}
  `) as RatingSummaryRow[];

  const reviews = (await sql`
    SELECT
      r.id,
      r.rating,
      r.comment,
      r.created_at,
      u.name AS author_name
    FROM reviews r
    LEFT JOIN users u ON u.id = r.user_id
    WHERE r.restaurant_id = ${restaurantId}
    ORDER BY r.created_at DESC, r.id DESC
  `) as ReviewRow[];

  const shapedReviews = reviews.map((review) => ({
    id: review.id,
    rating: review.rating,
    comment: review.comment,
    createdAt: toIsoDate(review.created_at),
    authorName: review.author_name,
  }));

  const summary = summaries[0];

  return {
    id: restaurant.id,
    name: restaurant.name,
    cuisine: restaurant.cuisine,
    area: restaurant.area,
    menu,
    averageRating:
      summary.average_rating === null ? null : Number(summary.average_rating),
    totalReviews: summary.total_reviews,
    latestReview: shapedReviews[0] ?? null,
    reviews: shapedReviews.slice(1),
  };
}
