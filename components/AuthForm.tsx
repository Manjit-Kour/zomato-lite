"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ReceiptEdge } from "@/components/ReceiptEdge";

type AuthFormProps = {
  mode: "login" | "signup";
  next: string;
};

const inputClass =
  "w-full rounded-lg border border-[#E3D9C6] bg-white/60 px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted/50 focus:border-accent focus:bg-white focus:ring-2 focus:ring-accent/10";

const labelClass =
  "font-mono text-[10px] uppercase tracking-[0.16em] text-muted";

export function AuthForm({ mode, next }: AuthFormProps) {
  const router = useRouter();
  const isSignup = mode === "signup";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isSignup ? { name, email, password } : { email, password }
        ),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(
          typeof data.error === "string"
            ? data.error
            : "Something went wrong. Please try again."
        );
        setSubmitting(false);
        return;
      }

      router.push(next);
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
      setSubmitting(false);
    }
  }

  const switchHref = `${isSignup ? "/login" : "/signup"}${
    next !== "/" ? `?next=${encodeURIComponent(next)}` : ""
  }`;

  return (
    <div className="mt-8">
      <form onSubmit={handleSubmit} noValidate>
        <ReceiptEdge position="top" />
        <div className="border-x border-[#E7DFCF] bg-[#FFFDF6] px-5 py-6 sm:px-6">
          <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            <span>Zomato Lite</span>
            <span>{isSignup ? "Membership slip" : "Welcome slip"}</span>
          </div>

          <div className="mt-3 space-y-5 border-t border-dashed border-[#D9D0BF] pt-5">
            {isSignup && (
              <div>
                <label htmlFor="name" className={labelClass}>
                  01 / Your name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  autoFocus
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setError(null);
                  }}
                  placeholder="Aarav Mehta"
                  className={`${inputClass} mt-2`}
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className={labelClass}>
                {isSignup ? "02" : "01"} / Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoFocus={!isSignup}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError(null);
                }}
                placeholder="you@example.com"
                className={`${inputClass} mt-2`}
              />
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="password" className={labelClass}>
                  {isSignup ? "03" : "02"} / Password
                </label>
                {isSignup && (
                  <span className="font-mono text-[10px] text-muted/80">
                    At least 8 characters
                  </span>
                )}
              </div>
              <div className="relative mt-2">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError(null);
                  }}
                  placeholder={isSignup ? "Make it memorable" : "Your password"}
                  className={`${inputClass} pr-16`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted transition hover:bg-paper hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-lg border border-[#E7C9BE] bg-[#FCF4F1] px-4 py-3 font-mono text-xs leading-relaxed text-[#9A3412]"
            >
              {error}
            </p>
          )}

          <div className="mt-6 border-t border-dashed border-[#D9D0BF] pt-5">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center rounded-lg bg-ink px-6 py-3.5 text-sm font-medium text-paper transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {submitting
                ? isSignup
                  ? "Printing your slip..."
                  : "Checking your slip..."
                : isSignup
                  ? "Create account"
                  : "Log in"}
            </button>
            <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              {isSignup
                ? "Your name goes on every bill you write"
                : "Good to see you again"}
            </p>
          </div>
        </div>
        <ReceiptEdge position="bottom" />
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {isSignup ? "Already have an account?" : "New to Zomato Lite?"}{" "}
        <Link
          href={switchHref}
          className="font-medium text-ink underline decoration-line underline-offset-4 transition hover:decoration-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {isSignup ? "Log in instead" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}
