import { NextRequest, NextResponse } from "next/server";
import { CapsuleStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const VIEW_DEBOUNCE_SECONDS = 60 * 10; // 10 menit

export async function POST(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const cookieKey = `tc_viewed_${id}`;

  if (req.cookies.get(cookieKey)?.value === "1") {
    return NextResponse.json({ ok: true, counted: false });
  }

  const updated = await prisma.capsule.updateMany({
    where: { id, status: CapsuleStatus.ACTIVE },
    data: { viewCount: { increment: 1 } },
  });

  if (updated.count === 0) {
    return NextResponse.json({ error: "Kapsul tidak ditemukan." }, { status: 404 });
  }

  const res = NextResponse.json({ ok: true, counted: true });
  res.cookies.set(cookieKey, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: VIEW_DEBOUNCE_SECONDS,
  });

  return res;
}
