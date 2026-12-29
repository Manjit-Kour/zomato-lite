"use client";

import { useState } from "react";
import { NonVegMark, VegMark } from "./VegNonVegMarks";
import { Reviews } from "./Reviews";
import { queryString, type Filters } from "@/lib/discovery";
import type { RestaurantMenu } from "@/lib/types";

export function MenuCard({
  menu,
  filters,
  restaurantId,
  selected,
}: {
  menu: RestaurantMenu;
  filters: Filters;
  restaurantId: number;
  selected?: number;
}) {
  const [open, setOpen] = useState<number | undefined>(selected);
  const [diet, setDiet] = useState(() => {
    // A diner can switch diets in the menu before reviewing a dish.
    const hidden =
      filters.diet === "veg"
        ? menu.nonVeg
        : filters.diet === "nonVeg"
          ? menu.veg
          : [];
    return hidden.some((d) => d.id === selected) ? "" : filters.diet;
  });
  const options = [
    ["", "All", menu.veg.length + menu.nonVeg.length],
    ["veg", "Veg", menu.veg.length],
    ["nonVeg", "Non-veg", menu.nonVeg.length],
  ] as const;
  return (
    <section aria-labelledby="menu-heading" className="menu">
      <div className="row">
        <h2 id="menu-heading">Menu</h2>
        <div className="segments" role="group" aria-label="Filter menu">
          {options.map(([key, text, count]) => (
            <button
              key={key}
              aria-pressed={diet === key}
              onClick={() => setDiet(key)}
            >
              {text} {count}
            </button>
          ))}
        </div>
      </div>
      <p className="small">Select a dish to read or write a review.</p>
      {(["veg", "nonVeg"] as const).map((key) => {
        if (diet && diet !== key) return null;
        const veg = key === "veg";
        return (
          <section key={key} className="dish-group">
            <h3
              className="kicker"
              style={{ color: veg ? "#166437" : "#a82b27" }}
            >
              {veg ? <VegMark /> : <NonVegMark />}
              {veg ? "Vegetarian" : "Non-vegetarian"}
            </h3>
            {menu[key].length === 0 && (
              <p className="py-4">No dishes in this section.</p>
            )}
            {menu[key].map((d) => {
              const active = open === d.id;
              return (
                <article
                  id={"dish-" + d.id}
                  key={d.id}
                  className={active ? "dish active" : "dish"}
                >
                  <button
                    type="button"
                    aria-expanded={active}
                    onClick={() => setOpen(active ? undefined : d.id)}
                  >
                    <span className="min-w-0">
                      {d.isSignature && (
                        <span className="kicker block text-accent">
                          Signature
                        </span>
                      )}
                      <strong>{d.name}</strong>
                      <span className="small block">
                        {d.totalReviews
                          ? `★ ${d.averageRating?.toFixed(1)} · ${d.totalReviews} review${d.totalReviews === 1 ? "" : "s"}`
                          : "No reviews yet"}
                      </span>
                    </span>
                    <span className="price">
                      {d.price ? `₹${d.price}` : "Price unavailable"}
                    </span>
                    <span aria-hidden="true" className="text-xl">
                      {active ? "−" : "+"}
                    </span>
                  </button>
                  {active && (
                    <div className="dish-reviews">
                      <a
                        className="secondary"
                        href={`/review/${restaurantId}${queryString(filters, d.id)}`}
                      >
                        Review this dish
                      </a>
                      <Reviews
                        dishId={d.id}
                        restaurantId={restaurantId}
                        total={d.totalReviews}
                      />
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        );
      })}
    </section>
  );
}
