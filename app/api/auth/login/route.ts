import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import {
  createSession,
  normalizeEmail,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

type UserWithPasswordRow = {
  id: number;
  name: string;
  email: string;
  password_hash: string;
};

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

  const { email, password } = body as Record<string, unknown>;

  if (typeof email !== "string" || typeof password !== "string") {
    return NextResponse.json(
      { error: "Please enter your email and password." },
      { status: 400 }
    );
  }

  if (email.trim().length === 0 || password.length === 0) {
    return NextResponse.json(
      { error: "Please enter your email and password." },
      { status: 400 }
    );
  }

  try {
    const sql = getSql();
    const cleanEmail = normalizeEmail(email);

    const rows = (await sql`
      SELECT id, name, email, password_hash
      FROM users
      WHERE email = ${cleanEmail}
      LIMIT 1
    `) as UserWithPasswordRow[];

    const row = rows[0];

    if (!row || !(await verifyPassword(password, row.password_hash))) {
      return NextResponse.json(
        { error: "Incorrect email or password." },
        { status: 401 }
      );
    }

    await sql`
      DELETE FROM sessions
      WHERE user_id = ${row.id} AND expires_at <= NOW()
    `;

    const { token, expiresAt } = await createSession(row.id);

    const response = NextResponse.json({
      success: true,
      user: { id: row.id, name: row.name, email: row.email },
    });
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(expiresAt));
    return response;
  } catch (error) {
    console.error("POST /api/auth/login failed:", error);
    return NextResponse.json(
      { error: "Could not log you in. Please try again." },
      { status: 500 }
    );
  }
}
