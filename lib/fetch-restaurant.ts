import { headers } from "next/headers";
import type { RestaurantResponse } from "@/lib/types";

export async function fetchRestaurant(
  id: string
): Promise<RestaurantResponse | null> {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    headerList.get("host")?.split(",")[0]?.trim();
  const forwardedProto = headerList
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();
  const protocol = forwardedProto || "http";

  if (!host) {
    throw new Error("Could not determine the current host.");
  }

  const response = await fetch(
    `${protocol}://${host}/api/restaurants/${encodeURIComponent(id)}`,
    { cache: "no-store" }
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Failed to load restaurant (${response.status}).`);
  }

  return (await response.json()) as RestaurantResponse;
}
