const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function formatReviewDate(isoDate: string) {
  return dateFormatter.format(new Date(isoDate));
}
