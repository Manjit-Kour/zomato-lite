import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
import { AuthNav } from "@/components/AuthNav";
import type { AuthUser } from "@/lib/types";

type AuthScreenProps = {
  mode: "login" | "signup";
  next: string;
  user: AuthUser | null;
};

export function AuthScreen({ mode, next, user }: AuthScreenProps) {
  const isSignup = mode === "signup";

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[600px] flex-col px-4 sm:px-6 pb-16 pt-8 sm:pt-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          className="font-mono text-sm font-semibold uppercase tracking-[0.22em] text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          Zomato Lite
        </Link>
        <AuthNav user={user} next={next} />
      </div>

      <header className="mt-12">
        <p className="font-mono text-sm uppercase tracking-[0.18em] text-accent">
          {isSignup ? "Membership · Sign up" : "Membership · Log in"}
        </p>
        <h1 className="mt-4 font-serif text-[2.4rem] leading-[1.06] tracking-[-0.025em] text-ink sm:text-[2.8rem]">
          {isSignup ? (
            <>
              Create your account.
              <br />
              <span className="italic text-ink/75">Sign every bill.</span>
            </>
          ) : (
            "Welcome back."
          )}
        </h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
          {isSignup
            ? "One account, and your name goes on every review you leave across all 50 kitchens."
            : "Log in to pick up where you left off and sign your reviews with your name."}
        </p>
      </header>

      <AuthForm mode={mode} next={next} />

      <p className="mt-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-sm uppercase tracking-[0.06em] text-muted transition hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <span aria-hidden="true">&larr;</span>
          Back to the dashboard
        </Link>
      </p>
    </main>
  );
}
