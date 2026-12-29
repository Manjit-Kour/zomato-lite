import { ReceiptEdge } from "@/components/ReceiptEdge";
import { Stars } from "@/components/Stars";
import { formatReceiptDate } from "@/lib/format";
import type { Review } from "@/lib/types";

type ReviewReceiptProps = {
  review: Review;
  isLatest?: boolean;
};

export function ReviewReceipt({ review, isLatest = false }: ReviewReceiptProps) {
  return (
    <article
      className={
        isLatest ? "drop-shadow-[0_16px_22px_rgba(28,25,23,0.07)]" : ""
      }
    >
      <ReceiptEdge position="top" />
      <div className="border-x border-[#E7DFCF] bg-[#FFFDF6] px-5 py-4 sm:px-6 sm:py-5">
        <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
          <span>Zomato Lite</span>
          <span className="flex items-center gap-2">
            {isLatest && (
              <span className="rounded-sm border border-accent/50 px-1.5 py-0.5 text-[9px] font-semibold tracking-[0.16em] text-accent">
                Latest
              </span>
            )}
            <span>Guest copy</span>
          </span>
        </div>

        <div className="mt-3 border-t border-dashed border-[#D9D0BF] pt-3">
          <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 font-mono text-[11px] text-muted">
            <span>BILL NO. {String(review.id).padStart(4, "0")}</span>
            <time dateTime={review.createdAt}>
              {formatReceiptDate(review.createdAt)}
            </time>
          </div>

          <p className="mt-1.5 font-mono text-[11px] text-muted">
            <span className="uppercase tracking-[0.12em]">Guest:</span>{" "}
            <span className="text-ink/85">
              {review.authorName ?? "Guest diner"}
            </span>
          </p>

          <div className="mt-3 flex items-center justify-between gap-4 border-y border-dashed border-[#D9D0BF] py-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              Rating
            </span>
            <Stars rating={review.rating} />
          </div>

          <p className="mt-4 whitespace-pre-line font-mono text-[13px] leading-[1.75] text-ink/90">
            {review.comment}
          </p>

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-dashed border-[#D9D0BF] pt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            <span>Verified visit</span>
            <span>Thank you</span>
          </div>
        </div>
      </div>
      <ReceiptEdge position="bottom" />
    </article>
  );
}
