"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ReceiptEdge } from "@/components/ReceiptEdge";
import { StarIcon } from "@/components/Stars";
import type { AuthUser } from "@/lib/types";

type ReviewFormProps = {
  restaurantId: number;
  user: AuthUser | null;
};

export default function ReviewForm({ restaurantId, user }: ReviewFormProps) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeRating = hovered || rating;
  const canSubmit = rating >= 1 && comment.trim().length > 0 && !submitting;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSubmit) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId,
          rating,
          comment: comment.trim(),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(
          typeof data.error === "string"
            ? data.error
            : "Something went wrong. Please try again."
        );
        setSubmitting(false);
        return;
      }

      router.push(`/restaurant/${restaurantId}`);
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
      setSubmitting(false);
    }
  }

  const nextPath = `/review/${restaurantId}`;

  return (
    <div className="mt-8">
      <form onSubmit={handleSubmit}>
        <ReceiptEdge position="top" />
        <div className="border-x border-[#E7DFCF] bg-[#FFFDF6] px-5 py-6 sm:px-6">
          <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            <span>Zomato Lite</span>
            <span>{user ? "Member copy" : "Guest copy"}</span>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 border-t border-dashed border-[#D9D0BF] pt-3 font-mono text-[11px] text-muted">
            <span className="uppercase tracking-[0.12em]">Guest</span>
            <span className="truncate pl-3 text-ink/85">
              {user ? user.name : "Guest diner"}
            </span>
          </div>

          <div className="mt-3 border-t border-dashed border-[#D9D0BF] pt-5">
            <p
              id="rating-label"
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted"
            >
              01 / Rate your visit
            </p>
            <div
              role="group"
              aria-labelledby="rating-label"
              className="mt-3 flex items-center gap-1"
              onMouseLeave={() => setHovered(0)}
            >
              {[1, 2, 3, 4, 5].map((value) => {
                const isActive = value <= activeRating;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${value} star${value === 1 ? "" : "s"}`}
                    aria-pressed={rating === value}
                    onClick={() => {
                      setRating(value);
                      setError(null);
                    }}
                    onMouseEnter={() => setHovered(value)}
                    className="rounded-md p-1.5 transition-transform duration-150 hover:scale-110 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <StarIcon
                      filled={isActive}
                      className={`h-9 w-9 transition-colors ${
                        isActive ? "text-accent" : "text-stone-300"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <p
              className="mt-1.5 h-5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
              aria-live="polite"
            >
              {rating > 0 ? `${rating} out of 5` : "Tap a star to rate"}
            </p>
          </div>

          <div className="mt-6 border-t border-dashed border-[#D9D0BF] pt-5">
            <label
              htmlFor="comment"
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted"
            >
              02 / Leave a note
            </label>
            <textarea
              id="comment"
              name="comment"
              rows={4}
              value={comment}
              onChange={(event) => {
                setComment(event.target.value);
                setError(null);
              }}
              placeholder="What stood out? The food, the service, the wait..."
              className="mt-3 w-full resize-none border-b border-dashed border-[#D9D0BF] bg-transparent px-0 py-2 font-mono text-[13px] leading-[1.75] text-ink outline-none transition placeholder:text-muted/55 focus:border-accent"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-lg border border-[#E7C9BE] bg-[#FCF4F1] px-4 py-3 font-mono text-xs leading-relaxed text-[#9A3412]"
            >
              {error}
            </p>
          )}

          <div className="mt-6 border-t border-dashed border-[#D9D0BF] pt-5">
            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex w-full items-center justify-center rounded-lg bg-ink px-6 py-3.5 text-sm font-medium text-paper transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {submitting ? "Printing bill..." : "Submit review"}
            </button>
            <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              Thank you · Come again
            </p>
          </div>
        </div>
        <ReceiptEdge position="bottom" />
      </form>

      {!user && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-line bg-surface px-4 py-3.5">
          <p className="text-[13px] leading-relaxed text-muted">
            Writing as a guest.{" "}
            <span className="text-ink">
              Log in or sign up to sign your bill.
            </span>
          </p>
          <span className="flex items-center gap-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em]">
            <Link
              href={`/login?next=${encodeURIComponent(nextPath)}`}
              className="text-muted underline decoration-line underline-offset-4 transition hover:text-ink hover:decoration-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Log in
            </Link>
            <Link
              href={`/signup?next=${encodeURIComponent(nextPath)}`}
              className="rounded-lg bg-ink px-3 py-2 text-paper transition hover:bg-ink/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Sign up
            </Link>
          </span>
        </div>
      )}
    </div>
  );
}
