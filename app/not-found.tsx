import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[600px] flex-col justify-center px-6 py-16">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
        Zomato Lite
      </p>
      <h1 className="mt-6 font-serif text-4xl leading-tight tracking-[-0.02em] text-ink">
        Page not found.
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-muted">
        That bill does not exist. Head back to the dashboard and pick a
        restaurant.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex w-fit items-center justify-center rounded-lg bg-ink px-5 py-3 text-sm font-medium text-paper transition hover:bg-ink/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Back to dashboard
      </Link>
    </main>
  );
}
