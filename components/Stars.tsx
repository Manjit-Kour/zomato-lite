type StarIconProps = {
  filled?: boolean;
  className?: string;
};

export function StarIcon({ filled = false, className = "" }: StarIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path d="M12 3.6l2.6 5.27 5.82.85-4.21 4.1.99 5.8L12 16.88 6.8 19.62l.99-5.8-4.21-4.1 5.82-.85L12 3.6z" />
    </svg>
  );
}

type StarsProps = {
  rating: number;
  className?: string;
};

export function Stars({ rating, className = "" }: StarsProps) {
  return (
    <span
      className={`inline-flex items-center gap-0.5 ${className}`}
      aria-label={`${rating} out of 5 stars`}
      role="img"
    >
      {[1, 2, 3, 4, 5].map((value) => (
        <StarIcon
          key={value}
          filled={value <= rating}
          className={`h-4 w-4 ${
            value <= rating ? "text-accent" : "text-stone-300"
          }`}
        />
      ))}
    </span>
  );
}
