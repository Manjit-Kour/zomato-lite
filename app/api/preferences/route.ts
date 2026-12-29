import { getCurrentUser } from "@/lib/auth";
import { getSql } from "@/lib/db";
import { getPreferences } from "@/lib/restaurants";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return new Response(null, { status: 401 });
  return Response.json(await getPreferences(user.id), {
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user) return new Response(null, { status: 401 });
  if (!request.headers.get("content-type")?.includes("application/json"))
    return new Response(null, { status: 415 });
  const body = await request.json().catch(() => null);
  const sql = getSql();
  if (typeof body?.enabled === "boolean") {
    await sql`UPDATE users SET suggestions_enabled=${body.enabled} WHERE id=${user.id}`;
  } else if (
    typeof body?.saved === "boolean" &&
    Number.isInteger(body.restaurantId) &&
    body.restaurantId > 0 &&
    body.restaurantId <= 2147483647
  ) {
    if (body.saved) {
      const result =
        await sql`INSERT INTO saved_restaurants (user_id,restaurant_id)
        SELECT ${user.id},id FROM restaurants WHERE id=${body.restaurantId}
        ON CONFLICT(user_id,restaurant_id) DO NOTHING RETURNING restaurant_id`;
      if (!result.length) {
        const existing =
          await sql`SELECT 1 FROM saved_restaurants WHERE user_id=${user.id} AND restaurant_id=${body.restaurantId}`;
        if (!existing.length) return new Response(null, { status: 404 });
      }
    } else {
      await sql`DELETE FROM saved_restaurants WHERE user_id=${user.id} AND restaurant_id=${body.restaurantId}`;
    }
  } else return new Response(null, { status: 400 });
  return new Response(null, { status: 204 });
}
