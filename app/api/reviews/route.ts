import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Request body must be a JSON object." },
      { status: 400 }
    );
  }

  const { restaurantId, rating, comment } = body as Record<string, unknown>;

  if (
    typeof rating !== "number" ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return NextResponse.json(
      { error: "Rating must be a whole number between 1 and 5." },
      { status: 400 }
    );
  }

  if (typeof comment !== "string" || comment.trim().length === 0) {
    return NextResponse.json(
      { error: "Comment cannot be empty." },
      { status: 400 }
    );
  }

  if (
    typeof restaurantId !== "number" ||
    !Number.isInteger(restaurantId) ||
    restaurantId < 1
  ) {
    return NextResponse.json(
      { error: "Restaurant not found." },
      { status: 400 }
    );
  }

  try {
    const sql = getSql();

    const restaurants = (await sql`
      SELECT id FROM restaurants WHERE id = ${restaurantId}
    `) as { id: number }[];

    if (restaurants.length === 0) {
      return NextResponse.json(
        { error: "Restaurant not found." },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();

    const inserted = (await sql`
      INSERT INTO reviews (restaurant_id, user_id, rating, comment)
      VALUES (${restaurantId}, ${user?.id ?? null}, ${rating}, ${comment.trim()})
      RETURNING id
    `) as { id: number }[];

    return NextResponse.json(
      { success: true, reviewId: inserted[0].id },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/reviews failed:", error);
    return NextResponse.json(
      { error: "Could not save the review." },
      { status: 500 }
    );
  }
}
