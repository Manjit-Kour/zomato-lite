type MarkProps = {
  className?: string;
};

export function VegMark({ className = "h-4 w-4" }: MarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      role="img"
      aria-label="Vegetarian"
      className={className}
    >
      <rect
        x="1.75"
        y="1.75"
        width="20.5"
        height="20.5"
        rx="2.5"
        fill="#FFFFFF"
        stroke="#15803D"
        strokeWidth="2"
      />
      <circle cx="12" cy="12" r="5" fill="#15803D" />
    </svg>
  );
}

export function NonVegMark({ className = "h-4 w-4" }: MarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      role="img"
      aria-label="Non-vegetarian"
      className={className}
    >
      <rect
        x="1.75"
        y="1.75"
        width="20.5"
        height="20.5"
        rx="2.5"
        fill="#FFFFFF"
        stroke="#B91C1C"
        strokeWidth="2"
      />
      <path d="M12 6.2L18.2 17.2H5.8L12 6.2Z" fill="#B91C1C" />
    </svg>
  );
}
