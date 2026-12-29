"use client";
import { useEffect, useState } from "react";
import type { Review } from "@/lib/types";
import { ReviewReceipt } from "./ReviewReceipt";

export function Reviews({
  restaurantId,
  dishId,
  total,
  initial,
}: {
  restaurantId: number;
  dishId?: number;
  total: number;
  initial?: Review[];
}) {
  const [list, setList] = useState<Review[]>(initial ?? []);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(!initial && total > 0);
  const [done, setDone] = useState(false);
  const base =
    "/api/reviews?restaurantId=" +
    restaurantId +
    (dishId ? "&dishId=" + dishId : "");
  useEffect(() => {
    if (initial || !total) return;
    const controller = new AbortController();
    fetch(base, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw Error();
        const data = await response.json();
        if (!controller.signal.aborted) {
          setList(data);
          setDone(data.length < 11);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [base, initial, total]);
  async function more() {
    setLoading(true);
    setError(false);
    try {
      const response = await fetch(
        base + (list.length ? "&before=" + list[list.length - 1].id : ""),
      );
      if (!response.ok) throw Error();
      const next: Review[] = await response.json();
      setList([...list, ...next]);
      setDone(next.length < (list.length ? 10 : 11));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }
  if (!total) return null;
  return (
    <div className="receipts">
      {list.map((review, i) => (
        <ReviewReceipt key={review.id} review={review} isLatest={i === 0} />
      ))}
      {error && <p role="alert">Could not load reviews.</p>}
      {!done && list.length < total && (
        <button className="secondary" onClick={more} disabled={loading}>
          {loading ? "Loading…" : error ? "Retry" : "Show older reviews"}
        </button>
      )}
    </div>
  );
}
