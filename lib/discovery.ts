import type {
  Dish,
  Preferences,
  RestaurantListItem as Restaurant,
} from "./types";

export function costForTwo(dishes: Dish[]) {
  const prices = dishes.filter((d) => d.isMain).map((d) => d.price);
  if (!prices.length || prices.some((price) => price === null || price <= 0))
    return null;
  const sorted = (prices as number[]).sort((a, b) => a - b);
  return (
    sorted[Math.floor((sorted.length - 1) / 2)] +
    sorted[Math.floor(sorted.length / 2)]
  );
}

export type Params = Record<string, string | string[] | undefined>;
export const defaultFilters = {
  q: "",
  cuisine: "",
  diet: "",
  sort: "",
  budget: "",
  saved: "",
};
export type Filters = typeof defaultFilters;
export function readFilters(params: Params, signedIn: boolean): Filters {
  const value = (key: string) =>
    typeof params[key] === "string" ? params[key] : "";
  return {
    q: value("q").slice(0, 150),
    cuisine: value("cuisine").slice(0, 60),
    diet: ["veg", "nonVeg"].includes(value("diet")) ? value("diet") : "",
    sort: ["rating", "reviews"].includes(value("sort")) ? value("sort") : "",
    budget: ["400", "600", "800", "1000"].includes(value("budget"))
      ? value("budget")
      : "",
    saved: signedIn && value("saved") === "1" ? "1" : "",
  };
}

export function queryString(filters: Filters, dishId?: number) {
  const p = new URLSearchParams();
  for (const [key, value] of Object.entries(filters))
    if (value) p.set(key, value);
  if (dishId) p.set("dish", String(dishId));
  return p.size ? "?" + p.toString() : "";
}
export function matchesDiet(dish: Dish, diet: string) {
  return !diet || dish.isVeg === (diet === "veg");
}
export function byRating(a: Restaurant, b: Restaurant) {
  return (
    (b.averageRating ?? -1) - (a.averageRating ?? -1) ||
    b.totalReviews - a.totalReviews ||
    a.name.localeCompare(b.name, "en")
  );
}
export function findRestaurants(
  all: Restaurant[],
  f: Filters,
  saved: number[],
) {
  const q = f.q.trim().toLowerCase();
  const results = all.filter((r) => {
    if (f.saved && !saved.includes(r.id)) return false;
    if (f.cuisine && r.cuisine !== f.cuisine) return false;
    if (f.budget && (r.costForTwo === null || r.costForTwo > Number(f.budget)))
      return false;
    const nameMatch = [r.name, r.cuisine, r.neighborhood, r.area].some((s) =>
      s?.toLowerCase().includes(q),
    );
    const matching = r.dishes.filter(
      (d) => q && d.name.toLowerCase().includes(q),
    );
    if (matching.length) return matching.some((d) => matchesDiet(d, f.diet));
    return (
      nameMatch && (!f.diet || r.dishes.some((d) => matchesDiet(d, f.diet)))
    );
  });
  if (f.sort === "rating") results.sort(byRating);
  if (f.sort === "reviews")
    results.sort((a, b) => b.totalReviews - a.totalReviews || byRating(a, b));
  return results;
}
export function suggestions(all: Restaurant[], prefs: Preferences) {
  if (!prefs.enabled) return [];
  const history = all.filter(
    (r) => prefs.saved.includes(r.id) || prefs.highlyRated.includes(r.id),
  );
  const candidates = all
    .filter(
      (r) => !prefs.saved.includes(r.id) && !prefs.highlyRated.includes(r.id),
    )
    .sort(byRating);
  const picks = candidates
    .flatMap((r) => {
      const matches = history.filter((h) => h.cuisine === r.cuisine);
      if (matches.length < 2) return [];
      const saved = matches.filter((h) => prefs.saved.includes(h.id)).length;
      const action =
        saved >= 2
          ? "saved"
          : saved === 0
            ? "rated highly"
            : "saved or rated highly";
      const reason =
        action === "saved"
          ? `Because you saved ${r.cuisine} restaurants`
          : `Based on ${r.cuisine} restaurants you ${action}`;
      return [{ restaurant: r, reason, weight: matches.length }];
    })
    .sort((a, b) => b.weight - a.weight);
  if (picks.length) return picks.slice(0, 3);
  return candidates
    .filter((r) => r.averageRating !== null)
    .slice(0, 3)
    .map((restaurant) => ({ restaurant, reason: "", weight: 0 }));
}
