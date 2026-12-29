"use client";

import { useState } from "react";
import { NonVegMark, VegMark } from "@/components/VegNonVegMarks";
import type { RestaurantMenu } from "@/lib/types";

type MenuFilter = "all" | "veg" | "nonVeg";

type MenuCardProps = {
  menu: RestaurantMenu;
};

export function MenuCard({ menu }: MenuCardProps) {
  const [filter, setFilter] = useState<MenuFilter>("all");

  const options: { key: MenuFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: menu.veg.length + menu.nonVeg.length },
    { key: "veg", label: "Veg", count: menu.veg.length },
    { key: "nonVeg", label: "Non-veg", count: menu.nonVeg.length },
  ];

  const showVeg = filter !== "nonVeg";
  const showNonVeg = filter !== "veg";

  return (
    <section aria-labelledby="menu-heading" className="mt-9">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2
          id="menu-heading"
          className="font-serif text-[1.8rem] leading-none tracking-[-0.02em] text-ink"
        >
          Menu
        </h2>

        <div
          role="group"
          aria-label="Filter menu"
          className="inline-flex rounded-lg border border-line bg-surface p-0.5"
        >
          {options.map((option) => {
            const active = filter === option.key;
            return (
              <button
                key={option.key}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(option.key)}
                className={`rounded-md px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  active
                    ? "bg-ink text-paper"
                    : "text-muted hover:text-ink"
                }`}
              >
                {option.label}{" "}
                <span className={active ? "text-paper/60" : "text-muted/60"}>
                  {option.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface">
        {showVeg && (
          <div className="px-5 py-5 sm:px-6">
            <div className="flex items-center gap-2">
              <VegMark className="h-4 w-4" />
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#15803D]">
                Vegetarian
              </h3>
              <span className="font-mono text-[11px] text-muted">
                / {menu.veg.length}
              </span>
            </div>

            <ul className="mt-2 divide-y divide-dashed divide-line">
              {menu.veg.map((dish) => (
                <li
                  key={dish.id}
                  className="flex items-center gap-3 py-3.5 text-[15px] text-ink/90"
                >
                  <VegMark className="h-[18px] w-[18px] shrink-0" />
                  <span>{dish.name}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {showNonVeg && (
          <div
            className={`px-5 py-5 sm:px-6 ${
              showVeg ? "border-t border-dashed border-line" : ""
            }`}
          >
            <div className="flex items-center gap-2">
              <NonVegMark className="h-4 w-4" />
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B91C1C]">
                Non-vegetarian
              </h3>
              <span className="font-mono text-[11px] text-muted">
                / {menu.nonVeg.length}
              </span>
            </div>

            <ul className="mt-2 divide-y divide-dashed divide-line">
              {menu.nonVeg.map((dish) => (
                <li
                  key={dish.id}
                  className="flex items-center gap-3 py-3.5 text-[15px] text-ink/90"
                >
                  <NonVegMark className="h-[18px] w-[18px] shrink-0" />
                  <span>{dish.name}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <p className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <VegMark className="h-3 w-3" /> Veg
        </span>
        <span className="inline-flex items-center gap-1.5">
          <NonVegMark className="h-3 w-3" /> Non-veg
        </span>
      </p>
    </section>
  );
}
