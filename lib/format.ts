const receiptDateFormatter = new Intl.DateTimeFormat("en-US", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
});

export function formatReceiptDate(isoDate: string) {
  return receiptDateFormatter.format(new Date(isoDate));
}
