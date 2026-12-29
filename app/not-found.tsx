import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col justify-center px-6 py-16">
      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
        Zomato Lite
      </p>
      <h1 className="mt-6 font-serif text-4xl leading-tight tracking-[-0.02em] text-ink">
        Restaurant not found.
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-muted">
        There is no restaurant at this address.
      </p>
      <Link
        href="/restaurant/1"
        className="mt-8 inline-flex w-fit items-center justify-center rounded-lg bg-ink px-5 py-3 text-sm font-medium text-paper transition hover:bg-ink/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Go to Ludhiana Burrito
      </Link>
    </main>
  );
}
