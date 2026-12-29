import test from "node:test";
import assert from "node:assert/strict";
import {
  defaultFilters,
  findRestaurants,
  queryString,
  readFilters,
  costForTwo,
  suggestions,
} from "../lib/discovery.ts";
const dish = (price, isMain = true) => ({ price, isMain });
test("The estimate doubles the median main price and excludes sides", () => {
  assert.equal(
    costForTwo([dish(240), dish(360), dish(180), dish(80, false)]),
    480,
  );
  assert.equal(costForTwo([dish(121), dish(220)]), 341);
  assert.equal(costForTwo([dish(240), dish(null)]), null);
  assert.equal(costForTwo([dish(180, false)]), null);
});
const places = ["Basil", "Apple", "Cafe", "Diner", "Elm"].map((name, i) => ({
  id: i + 1,
  name,
  cuisine: "Italian",
  averageRating: i === 4 ? null : 4.5,
  totalReviews: [8, 8, 12, 3, 0][i],
  dishes: [
    { name: "Chicken biryani", isVeg: false },
    { name: "Paneer tikka", isVeg: true },
  ],
  costForTwo: 400 + i * 80,
}));
test("Rating ties break by count then name, and unrated kitchens appear last", () => {
  const results = findRestaurants(
    places,
    { ...defaultFilters, sort: "rating" },
    [],
  );
  assert.deepEqual(
    results.map((r) => r.id),
    [3, 2, 1, 4, 5],
  );
  assert.equal(
    findRestaurants(places, { ...defaultFilters, sort: "reviews" }, [])[0].id,
    3,
  );
});
test("Diet and dish search apply to the same item", () => {
  assert.equal(
    findRestaurants(
      places,
      { ...defaultFilters, q: "chicken biryani", diet: "veg" },
      [],
    ).length,
    0,
  );
  assert.equal(
    findRestaurants(places, { ...defaultFilters, diet: "nonVeg" }, []).length,
    5,
  );
});
test("Saved filters round-trip through the URL", () => {
  const f = {
    q: "paneer tikka",
    diet: "veg",
    sort: "reviews",
    saved: "1",
    budget: "600",
    cuisine: "Italian",
  };
  assert.deepEqual(
    readFilters(Object.fromEntries(new URLSearchParams(queryString(f))), true),
    f,
  );
  assert.deepEqual(
    findRestaurants(places, f, [1, 5]).map((r) => r.id),
    [1],
  );
});
test("Suggestions respect preference, evidence and saved exclusions", () => {
  const prefs = { saved: [], highlyRated: [], enabled: true };
  assert.equal(suggestions(places, prefs)[0].reason, "");
  const picks = suggestions(places, { ...prefs, saved: [1, 2] });
  assert.equal(picks[0].reason, "Because you saved Italian restaurants");
  assert.ok(picks.every((p) => p.restaurant.id > 2));
  assert.deepEqual(suggestions(places, { ...prefs, enabled: false }), []);
});
