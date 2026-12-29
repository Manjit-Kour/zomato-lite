import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import {
  createSession,
  isValidEmail,
  normalizeEmail,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

function isUniqueViolation(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "23505"
  );
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Request body must be a JSON object." },
      { status: 400 }
    );
  }

  const { name, email, password } = body as Record<string, unknown>;

  if (typeof name !== "string") {
    return NextResponse.json(
      { error: "Please enter your name." },
      { status: 400 }
    );
  }

  const cleanName = name.trim().replace(/\s+/g, " ");

  if (cleanName.length < 2 || cleanName.length > 60) {
    return NextResponse.json(
      { error: "Name must be between 2 and 60 characters." },
      { status: 400 }
    );
  }

  if (typeof email !== "string") {
    return NextResponse.json(
      { error: "Please enter your email address." },
      { status: 400 }
    );
  }

  const cleanEmail = normalizeEmail(email);

  if (cleanEmail.length > 254 || !isValidEmail(cleanEmail)) {
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 400 }
    );
  }

  if (typeof password !== "string" || password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters." },
      { status: 400 }
    );
  }

  if (password.length > 128) {
    return NextResponse.json(
      { error: "Password must be 128 characters or fewer." },
      { status: 400 }
    );
  }

  try {
    const sql = getSql();

    const existing = (await sql`
      SELECT id FROM users WHERE email = ${cleanEmail} LIMIT 1
    `) as { id: number }[];

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    let inserted: { id: number; name: string; email: string }[];

    try {
      inserted = (await sql`
        INSERT INTO users (name, email, password_hash)
        VALUES (${cleanName}, ${cleanEmail}, ${passwordHash})
        RETURNING id, name, email
      `) as { id: number; name: string; email: string }[];
    } catch (error) {
      if (isUniqueViolation(error)) {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 }
        );
      }
      throw error;
    }

    const user = inserted[0];
    const { token, expiresAt } = await createSession(user.id);

    const response = NextResponse.json(
      { success: true, user },
      { status: 201 }
    );
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt));
    return response;
  } catch (error) {
    console.error("POST /api/auth/signup failed:", error);
    return NextResponse.json(
      { error: "Could not create your account. Please try again." },
      { status: 500 }
    );
  }
}
