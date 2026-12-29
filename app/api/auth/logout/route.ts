import { NextRequest, NextResponse } from "next/server";
import {
  clearSessionCookieOptions,
  deleteSession,
  SESSION_COOKIE,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (token) {
    try {
      await deleteSession(token);
    } catch (error) {
      console.error("POST /api/auth/logout failed:", error);
    }
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE, "", clearSessionCookieOptions());
  return response;
}
