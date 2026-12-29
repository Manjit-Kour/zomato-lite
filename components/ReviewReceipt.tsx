import { ReceiptEdge } from "./ReceiptEdge";
import { Stars } from "./Stars";
import { formatReceiptDate } from "@/lib/format";
import { categories, categoryKeys, type Review } from "@/lib/types";

export function ReviewReceipt({
  review,
  isLatest = false,
}: {
  review: Review;
  isLatest?: boolean;
}) {
  return (
    <article className="receipt">
      <ReceiptEdge position="top" />
      <div className="slip">
        <div className="row kicker">
          <span>Bill no. {String(review.id).padStart(4, "0")}</span>
          {isLatest && <span className="stamp">Latest</span>}
        </div>
        <div className="row small">
          <span>{review.authorName ?? "Guest diner"}</span>
          <time dateTime={review.createdAt}>
            {formatReceiptDate(review.createdAt)} UTC
          </time>
        </div>
        <div className="rule row">
          <span>Rating</span>
          <Stars rating={review.rating} />
        </div>
        {categoryKeys.map(
          (key) =>
            review.scores[key] != null && (
              <div className="row small" key={key}>
                <span>{categories[key]}</span>
                <span>{review.scores[key]} / 5</span>
              </div>
            ),
        )}
        <p className="my-4 whitespace-pre-wrap">{review.comment}</p>
        <div className="rule row kicker">
          <span>Zomato Lite</span>
          <span>Thank you</span>
        </div>
      </div>
      <ReceiptEdge position="bottom" />
    </article>
  );
}
