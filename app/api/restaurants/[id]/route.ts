import { NextResponse } from "next/server";
import { getRestaurant } from "@/lib/restaurants";

export const dynamic = "force-dynamic";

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

    const restaurant = await getRestaurant(Number(id));

    if (!restaurant) {
      return NextResponse.json(
        { error: "Restaurant not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(restaurant);
  } catch (error) {
    console.error("GET /api/restaurants/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not load the restaurant." },
      { status: 500 }
    );
  }
}
