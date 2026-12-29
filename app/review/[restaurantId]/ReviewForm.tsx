"use client";
import { useRef, useState } from "react";
import { ReceiptEdge } from "@/components/ReceiptEdge";
import { StarIcon } from "@/components/Stars";
import {
  categoryKeys,
  categories,
  type AuthUser,
  type Scores,
} from "@/lib/types";

function Picker({
  label,
  value = 0,
  pick,
  optional = false,
}: {
  label: string;
  value?: number;
  pick: (n: number) => void;
  optional?: boolean;
}) {
  const [hover, setHover] = useState(0);
  return (
    <div className={optional ? "picker" : "picker main-picker"}>
      <span>{label}</span>
      <div role="group" aria-label={label} onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
            aria-pressed={value === n}
            onMouseEnter={() => setHover(n)}
            onClick={() => {
              setHover(0);
              pick(optional && value === n ? 0 : n);
            }}
          >
            <StarIcon
              filled={n <= (hover || value)}
              className={n <= (hover || value) ? "text-accent" : "text-muted"}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ReviewForm({
  restaurantId,
  dishId,
  user,
  href,
  next,
}: {
  restaurantId: number;
  dishId?: number;
  user: AuthUser | null;
  href: string;
  next: string;
}) {
  const [rating, setRating] = useState(0);
  const [scores, setScores] = useState<Scores>({});
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const token = useRef("");
  const pending = useRef(false);
  const valid =
    rating >= 1 &&
    rating <= 5 &&
    comment.trim().length > 0 &&
    comment.length <= 1000;
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valid || pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      token.current ||= crypto.randomUUID();
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId,
          dishId,
          rating,
          comment,
          scores,
          clientToken: token.current,
        }),
      });
      const body = await res.json();
      if (res.ok && body.success) {
        location.replace(href);
        return;
      }
      setError(body.error ?? "Could not submit this review. Please try again.");
    } catch {
      setError(
        "Could not confirm your review. Your draft is here. Please try again.",
      );
    }
    pending.current = false;
    setBusy(false);
  }
  return (
    <div className="mt-8">
      <form onSubmit={submit} className="receipt">
        <ReceiptEdge position="top" />
        <fieldset disabled={busy} className="slip min-w-0">
          <legend className="sr-only">Write a review</legend>
          <div className="row kicker">
            <span>Zomato Lite</span>
            <span>{user ? "Member" : "Guest"} copy</span>
          </div>
          <p className="small mt-3">Review by {user?.name ?? "Guest diner"}</p>
          <div className="rule">
            <Picker
              label={dishId ? "Rate this dish" : "Overall rating"}
              value={rating}
              pick={setRating}
            />
            <p className="small" aria-live="polite">
              {rating ? `${rating} out of 5` : "Choose 1 to 5 stars"}
            </p>
          </div>
          {!dishId && (
            <details className="rule">
              <summary>
                Rate by category <span className="small">(optional)</span>
              </summary>
              <p className="small">
                Skip any category or tap the selected star again to clear it.
              </p>
              {categoryKeys.map((k) => (
                <Picker
                  key={k}
                  optional
                  label={categories[k]}
                  value={scores[k]}
                  pick={(n) =>
                    setScores((prev) => {
                      const updated = { ...prev };
                      if (n) updated[k] = n;
                      else delete updated[k];
                      return updated;
                    })
                  }
                />
              ))}
            </details>
          )}
          <div className="rule">
            <label htmlFor="comment">Comment</label>
            <textarea
              id="comment"
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
              aria-describedby="counter"
              aria-invalid={comment.length > 1000}
              placeholder={
                dishId
                  ? "What did you think of this dish?"
                  : "What stood out about your visit?"
              }
            />
            <p className="small text-right" id="counter">
              {comment.length > 1000 && (
                <strong className="text-red-800">Shorten your comment. </strong>
              )}
              {comment.length} / 1,000
            </p>
          </div>
          {error && (
            <p role="alert" className="my-3 text-red-800">
              {error}
            </p>
          )}
          <button
            className="primary w-full mt-5"
            type="submit"
            disabled={!valid || busy}
          >
            {busy ? "Submitting…" : "Submit review"}
          </button>
        </fieldset>
        <ReceiptEdge position="bottom" />
      </form>
      {!user && (
        <p className="guest-note">
          You can review as a guest.{" "}
          <a href={"/login?next=" + encodeURIComponent(next)}>Log in</a> or{" "}
          <a href={"/signup?next=" + encodeURIComponent(next)}>sign up</a> to
          add your name.
        </p>
      )}
    </div>
  );
}
