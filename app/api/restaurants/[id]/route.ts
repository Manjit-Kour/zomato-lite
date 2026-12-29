import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

type RestaurantRow = {
  id: number;
  name: string;
  cuisine: string;
  area: string;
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
};

function toIsoDate(value: string | Date) {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (!/^\d+$/.test(id)) {
      return NextResponse.json(
        { error: "Restaurant not found." },
        { status: 404 }
      );
    }

    const restaurantId = Number(id);
    const sql = getSql();

    const restaurants = (await sql`
      SELECT id, name, cuisine, area
      FROM restaurants
      WHERE id = ${restaurantId}
    `) as RestaurantRow[];

    if (restaurants.length === 0) {
      return NextResponse.json(
        { error: "Restaurant not found." },
        { status: 404 }
      );
    }

    const restaurant = restaurants[0];

    const summaries = (await sql`
      SELECT
        COUNT(*)::int AS total_reviews,
        ROUND(AVG(rating)::numeric, 1)::float8 AS average_rating
      FROM reviews
      WHERE restaurant_id = ${restaurantId}
    `) as RatingSummaryRow[];

    const reviews = (await sql`
      SELECT id, rating, comment, created_at
      FROM reviews
      WHERE restaurant_id = ${restaurantId}
      ORDER BY created_at DESC, id DESC
    `) as ReviewRow[];

    const shapedReviews = reviews.map((review) => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      createdAt: toIsoDate(review.created_at),
    }));

    const summary = summaries[0];

    return NextResponse.json({
      name: restaurant.name,
      cuisine: restaurant.cuisine,
      area: restaurant.area,
      averageRating:
        summary.average_rating === null ? null : Number(summary.average_rating),
      totalReviews: summary.total_reviews,
      latestReview: shapedReviews[0] ?? null,
      reviews: shapedReviews.slice(1),
    });
  } catch (error) {
    console.error("GET /api/restaurants/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not load the restaurant." },
      { status: 500 }
    );
  }
}
