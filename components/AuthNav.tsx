"use client";

import Link from "next/link";

import { useState } from "react";
import type { AuthUser } from "@/lib/types";

type AuthNavProps = {
  user: AuthUser | null;
  next?: string;
};

export function AuthNav({ user, next }: AuthNavProps) {
  const [loggingOut, setLoggingOut] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleLogout() {
    if (loggingOut) {
      return;
    }

    setLoggingOut(true);
    setFailed(false);

    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      window.location.reload();
    } catch {
      setLoggingOut(false);
      setFailed(true);
    }
  }

  if (!user) {
    return (
      <nav aria-label="Account" className="flex items-center gap-1.5 sm:gap-2">
        <Link
          href={next ? "/login?next=" + encodeURIComponent(next) : "/login"}
          className="rounded-lg px-2.5 py-2 font-mono text-sm font-semibold uppercase tracking-[0.06em] text-muted transition hover:bg-surface hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Log in
        </Link>
        <Link
          href={next ? "/signup?next=" + encodeURIComponent(next) : "/signup"}
          className="rounded-lg bg-ink px-3 py-2 font-mono text-sm font-semibold uppercase tracking-[0.06em] text-paper transition hover:bg-ink/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Sign up
        </Link>
      </nav>
    );
  }

  const initial = user.name.trim().charAt(0).toUpperCase() || "Z";

  return (
    <nav aria-label="Account" className="flex items-center gap-1.5 sm:gap-2.5">
      <span className="inline-flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft font-mono text-sm font-semibold uppercase text-accent ring-1 ring-accent/15"
        >
          {initial}
        </span>
        <span className="max-w-[84px] truncate text-sm font-medium text-ink sm:max-w-[150px]">
          {user.name}
        </span>
      </span>
      <span aria-hidden="true" className="h-4 w-px bg-line" />
      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        className="rounded-lg px-2 py-2 font-mono text-sm font-semibold uppercase tracking-[0.06em] text-muted transition hover:bg-surface hover:text-ink disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {loggingOut ? "Bye..." : failed ? "Retry" : "Log out"}
      </button>
      {failed && (
        <span role="alert" className="sr-only">
          Could not log out. Please try again.
        </span>
      )}
    </nav>
  );
}
