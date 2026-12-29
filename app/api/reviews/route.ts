import { getCurrentUser } from "@/lib/auth";
import { getSql } from "@/lib/db";
import { getReviews } from "@/lib/restaurants";
import { categoryKeys, type Scores } from "@/lib/types";

export const dynamic = "force-dynamic";
const error = (message: string, status = 400) =>
  Response.json({ error: message }, { status });
const validId = (n: unknown): n is number =>
  typeof n === "number" && Number.isInteger(n) && n > 0 && n <= 2147483647;
const validRating = (n: unknown) => validId(n) && n <= 5;
const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const restaurant = Number(params.get("restaurantId"));
  const dish = params.has("dishId") ? Number(params.get("dishId")) : null;
  const before = params.has("before") ? Number(params.get("before")) : null;
  if (
    !validId(restaurant) ||
    (dish !== null && !validId(dish)) ||
    (before !== null && !validId(before))
  )
    return error("Invalid review request.");
  return Response.json(await getReviews(restaurant, dish, before));
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json"))
    return error("Expected JSON.");
  const body: unknown = await request.json().catch(() => null);
  if (!object(body)) return error("Expected a review.");
  const {
    restaurantId,
    rating,
    comment,
    dishId = null,
    clientToken = null,
    scores = {},
  } = body;
  if (!validId(restaurantId) || (dishId !== null && !validId(dishId)))
    return error("Invalid restaurant or dish.");
  if (!validRating(rating)) return error("Choose a rating from 1 to 5.");
  if (typeof comment !== "string" || !comment.trim() || comment.length > 1000)
    return error("Enter a comment of 1 to 1,000 characters.");
  if (
    !object(scores) ||
    Object.entries(scores).some(
      ([key, n]) => !categoryKeys.some((k) => k === key) || !validRating(n),
    )
  )
    return error("Each category score must be from 1 to 5.");
  if (dishId !== null && Object.keys(scores).length)
    return error("Category scores only apply to restaurant reviews.");
  if (
    clientToken !== null &&
    (typeof clientToken !== "string" || !/^[a-f0-9-]{36}$/i.test(clientToken))
  )
    return error("Invalid review reference.");
  const s = scores as Scores;
  try {
    const sql = getSql();
    const user = await getCurrentUser();
    // Validate the restaurant/dish pair in the same statement as the insert.
    const rows = await sql`INSERT INTO reviews
      (restaurant_id,dish_id,user_id,rating,comment,food_rating,service_rating,ambience_rating,cleanliness_rating,value_rating,client_token)
      SELECT r.id,${dishId},${user?.id ?? null},${rating},${comment.trim()},${s.food ?? null},${s.service ?? null},${s.ambience ?? null},${s.cleanliness ?? null},${s.value ?? null},${clientToken}
      FROM restaurants r WHERE r.id=${restaurantId} AND
      (${dishId}::int IS NULL OR EXISTS(SELECT 1 FROM dishes WHERE id=${dishId} AND restaurant_id=r.id))
      ON CONFLICT (client_token) DO NOTHING RETURNING id`;
    if (rows.length)
      return Response.json(
        { success: true, reviewId: rows[0].id },
        { status: 201 },
      );
    if (clientToken) {
      const previous =
        await sql`SELECT id FROM reviews WHERE client_token=${clientToken}
        AND restaurant_id=${restaurantId} AND dish_id IS NOT DISTINCT FROM ${dishId}::int
        AND user_id IS NOT DISTINCT FROM ${user?.id ?? null}::int`;
      if (previous.length)
        return Response.json({ success: true, reviewId: previous[0].id });
    }
    return error("Restaurant or dish not found.");
  } catch {
    return error(
      "Could not save your review. Your draft is still here. Please try again.",
      500,
    );
  }
}
