"use client";

import { useEffect, useState } from "react";
import { AuthNav } from "./AuthNav";
import { StarIcon } from "./Stars";
import { NonVegMark, VegMark } from "./VegNonVegMarks";
import { SaveButton, updatePreference } from "./SaveButton";
import { ReceiptEdge } from "./ReceiptEdge";
import {
  defaultFilters,
  findRestaurants,
  matchesDiet,
  queryString,
  suggestions,
  type Filters,
} from "@/lib/discovery";
import type {
  AuthUser,
  Dish,
  Preferences,
  RestaurantListItem,
} from "@/lib/types";

type Props = {
  restaurants: RestaurantListItem[];
  user: AuthUser | null;
  initial: Filters;
  preferences: Preferences | null;
};
function MenuPick({
  dish,
  label,
  href,
}: {
  dish: Dish;
  label: string;
  href: string;
}) {
  return (
    <a className="pick" href={href}>
      <span className="kicker">{label}</span>
      <span className="dish-title">
        {dish.isVeg ? <VegMark /> : <NonVegMark />}
        <span>{dish.name}</span>
      </span>
      <span className="price">
        {dish.price ? `₹${dish.price}` : "Price unavailable"}
      </span>
    </a>
  );
}

export function RestaurantDashboard({
  restaurants,
  user,
  initial,
  preferences,
}: Props) {
  const [filters, setFilters] = useState(initial);
  const [prefs, setPrefs] = useState(preferences);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const results = findRestaurants(restaurants, filters, prefs?.saved ?? []);
  const cuisines = Array.from(
    new Set(restaurants.map((r) => r.cuisine)),
  ).sort();
  const search = queryString(filters);
  const q = filters.q.trim().toLowerCase();
  const count = restaurants.reduce((sum, r) => sum + r.dishes.length, 0);
  const visits = restaurants.reduce((sum, r) => sum + r.totalReviews, 0);
  const recs = prefs && !search ? suggestions(restaurants, prefs) : [];
  const href = (id: number, dish?: number) =>
    `/restaurant/${id}${queryString(filters, dish)}${dish ? "#dish-" + dish : ""}`;
  function change(next: Partial<Filters>) {
    const updated = { ...filters, ...next };
    setFilters(updated);
    window.history.replaceState(null, "", "/" + queryString(updated));
  }

  useEffect(() => {
    // The menu's return link and browser Back both reopen this exact query.
    function restore() {
      try {
        const recent = JSON.parse(
          sessionStorage.getItem("zl:results") ?? "null",
        );
        if (
          recent?.url === location.search &&
          Date.now() - recent.time < 3600000
        ) {
          sessionStorage.removeItem("zl:results");
          requestAnimationFrame(() => window.scrollTo(0, recent.y));
        }
      } catch {}
    }
    restore();
    function onReturn(e: PageTransitionEvent) {
      if (e.persisted) {
        restore();
        if (user)
          fetch("/api/preferences", { cache: "no-store" })
            .then((res) => (res.ok ? res.json() : location.reload()))
            .then((p) => {
              if (p) setPrefs(p);
            })
            .catch(() => {});
      }
    }
    window.addEventListener("pageshow", onReturn);
    return () => window.removeEventListener("pageshow", onReturn);
  }, [user]);
  function remember(event: React.MouseEvent) {
    if (!(event.target as Element).closest("a")) return;
    try {
      sessionStorage.setItem(
        "zl:results",
        JSON.stringify({
          url: location.search,
          y: window.scrollY,
          time: Date.now(),
        }),
      );
    } catch {}
  }

  async function toggleSuggestions() {
    if (!prefs || saving) return;
    setSaving(true);
    setError("");
    const enabled = !prefs.enabled;
    try {
      if (await updatePreference({ enabled }))
        setPrefs((p) => p && { ...p, enabled });
    } catch {
      setError("Could not change suggestions. Try again.");
    } finally {
      setSaving(false);
    }
  }
  function setSaved(id: number, saved: boolean) {
    setPrefs(
      (p) =>
        p && {
          ...p,
          saved: saved
            ? [...new Set([...p.saved, id])]
            : p.saved.filter((x) => x !== id),
        },
    );
  }
  const reset = (
    <button className="text-button" onClick={() => change(defaultFilters)}>
      Clear filters
    </button>
  );
  return (
    <main className="directory" onClickCapture={remember}>
      <header className="mast">
        <a className="wordmark" href="/">
          <svg
            width="27"
            height="32"
            viewBox="0 0 27 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 2l3.5 2.5L10 2l3.5 2.5L17 2l3.5 2.5L24 2v28l-3.5-2.5L17 30l-3.5-2.5L10 30l-3.5-2.5L3 30z" />
            <path d="M8 11h11L8 21h11" />
          </svg>
          Zomato Lite
        </a>
        <div className="flex items-center gap-5">
          <span className="kicker hidden sm:block">Ludhiana</span>
          <AuthNav user={user} next={"/" + search} />
        </div>
      </header>
      <div className="hero">
        <div>
          <h1>
            Fifty kitchens.
            <br />
            <em>One honest bill.</em>
          </h1>
          <p>
            Explore Ludhiana’s menus, compare prices and read diners’ reviews.
          </p>
        </div>
        <aside className="tally" aria-label="Directory totals">
          <ReceiptEdge position="top" />
          <div>
            <div className="kicker">
              Ludhiana <span>IN</span>
            </div>
            <dl>
              {[
                ["Restaurants", restaurants.length],
                ["Dishes", count],
                ["Visit reviews", visits],
              ].map(([title, value]) => (
                <div key={title}>
                  <dt>{title}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <div className="barcode" aria-hidden="true" />
          </div>
          <ReceiptEdge position="bottom" />
        </aside>
      </div>
      {prefs && !search && (
        <section className="member-area" aria-label="Suggestions">
          <div className="row">
            <h2>
              {!prefs.enabled
                ? "Suggestions off"
                : recs[0]?.reason
                  ? "For you"
                  : "Top rated"}
            </h2>
            <button
              className="text-button"
              disabled={saving}
              onClick={toggleSuggestions}
            >
              Turn suggestions {prefs.enabled ? "off" : "on"}
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
          {recs.length > 0 && (
            <div className="recs">
              {recs.map(({ restaurant: r, reason }) => (
                <a href={href(r.id)} key={r.id}>
                  <strong>{r.name} ↗</strong>
                  <span>
                    {reason ||
                      `${r.cuisine} · ${r.averageRating?.toFixed(1)} ★`}
                  </span>
                </a>
              ))}
            </div>
          )}
          {prefs.enabled && !search && !recs.length && (
            <p>No new picks right now.</p>
          )}
        </section>
      )}
      <section aria-label="Search and filter restaurants" className="filters">
        <label className="search">
          <span className="sr-only">Search restaurants or dishes</span>
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="m15.5 15.5 5.5 5.5" />
          </svg>
          <input
            type="search"
            maxLength={150}
            placeholder="Search restaurants or dishes"
            value={filters.q}
            onChange={(e) => change({ q: e.target.value })}
          />
        </label>
        <div className="controls">
          <label>
            Cuisine
            <select
              value={filters.cuisine}
              onChange={(e) => change({ cuisine: e.target.value })}
            >
              <option value="">All cuisines</option>
              {cuisines.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Diet
            <select
              value={filters.diet}
              onChange={(e) => change({ diet: e.target.value })}
            >
              <option value="">All</option>
              <option value="veg">Veg options</option>
              <option value="nonVeg">Non-veg options</option>
            </select>
          </label>
          <label>
            Cost for two
            <select
              value={filters.budget}
              onChange={(e) => change({ budget: e.target.value })}
            >
              <option value="">Any budget</option>
              {[400, 600, 800, 1000].map((n) => (
                <option key={n} value={n}>
                  Up to ₹{n}
                </option>
              ))}
            </select>
          </label>
          <label>
            Sort by
            <select
              value={filters.sort}
              onChange={(e) => change({ sort: e.target.value })}
            >
              <option value="">Default</option>
              <option value="rating">Highest rated</option>
              <option value="reviews">Most reviewed</option>
            </select>
          </label>
        </div>
      </section>
      <div className="list-head row">
        <div className="flex flex-wrap items-center gap-x-4">
          <h2 aria-live="polite">
            {results.length} {filters.saved ? "saved " : ""}restaurant
            {results.length === 1 ? "" : "s"}
          </h2>
          {prefs && (
            <button
              className="text-button"
              aria-pressed={!!filters.saved}
              onClick={() => change({ saved: filters.saved ? "" : "1" })}
            >
              {filters.saved
                ? "All restaurants"
                : `Saved (${prefs.saved.length})`}
            </button>
          )}
        </div>
        {search && !!results.length && reset}
      </div>
      {!results.length ? (
        <section className="empty">
          <h2>
            {filters.saved && !prefs?.saved.length
              ? "No saved restaurants yet"
              : "No matches"}
          </h2>
          <p>
            {filters.saved && !prefs?.saved.length
              ? "Choose Save on a restaurant to find it here."
              : "Try a different dish, cuisine or budget."}
          </p>
          {reset}
        </section>
      ) : (
        <section className="restaurant-grid" aria-label="Restaurants">
          {results.map((r) => {
            const matching = r.dishes.filter(
              (d) =>
                q &&
                matchesDiet(d, filters.diet) &&
                d.name.toLowerCase().includes(q),
            );
            const featured =
              r.signature && matchesDiet(r.signature, filters.diet)
                ? r.signature
                : null;
            const pick =
              matching[0] ??
              featured ??
              r.dishes.find((d) => matchesDiet(d, filters.diet));
            return (
              <article key={r.id} className="kitchen">
                <div className="row">
                  <span className="kicker">{r.cuisine}</span>
                  <SaveButton
                    id={r.id}
                    name={r.name}
                    href={href(r.id)}
                    saved={!!prefs?.saved.includes(r.id)}
                    signedIn={!!user}
                    onChange={(saved) => setSaved(r.id, saved)}
                  />
                </div>
                <a href={href(r.id)} className="kitchen-name">
                  <h3>{r.name}</h3>
                  <p>{r.neighborhood || r.area}</p>
                </a>
                <div className="facts">
                  <span className="score">
                    <StarIcon filled className="h-4 w-4" />
                    {r.averageRating?.toFixed(1) ?? "New"}
                  </span>
                  <span>
                    {r.totalReviews} review{r.totalReviews === 1 ? "" : "s"}
                  </span>
                  <span className="veg-count">
                    <VegMark />
                    {r.vegCount} <NonVegMark />
                    {r.nonVegCount}
                  </span>
                </div>
                {pick && (
                  <MenuPick
                    dish={pick}
                    label={
                      pick.isSignature
                        ? "Signature"
                        : matching.length
                          ? "Dish match"
                          : "On the menu"
                    }
                    href={href(r.id, pick.id)}
                  />
                )}
                <a href={href(r.id)} className="menu-link">
                  {r.costForTwo ? (
                    <span>About ₹{r.costForTwo} for two</span>
                  ) : (
                    <span />
                  )}
                  <strong>View menu →</strong>
                </a>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
