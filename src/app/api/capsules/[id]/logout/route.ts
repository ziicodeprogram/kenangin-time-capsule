import { NextResponse } from "next/server";
import { CAPSULE_COOKIE_NAME, getRootCookieDomain } from "@/lib/auth";

export async function POST() {
  const domain = getRootCookieDomain();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(CAPSULE_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
    ...(domain ? { domain } : {}),
  });
  return response;
}
