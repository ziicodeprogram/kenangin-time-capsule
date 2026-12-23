import { NextRequest, NextResponse } from "next/server";
import { CapsuleStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authPinSchema } from "@/lib/validators";
import { verifyCapsulePinWithLockout } from "@/lib/pin-lockout";
import {
  buildCapsuleCookieOptions,
  CAPSULE_COOKIE_NAME,
  signCapsuleToken,
} from "@/lib/auth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  const body = await req.json().catch(() => null);
  const parsed = authPinSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Format PIN tidak valid." },
      { status: 400 }
    );
  }

  const capsule = await prisma.capsule.findUnique({
    where: { id },
    select: {
      id: true,
      status: true,
      pinHash: true,
      pinFailedAttempts: true,
      pinLockedUntil: true,
    },
  });

  if (!capsule) {
    return NextResponse.json({ error: "Kapsul tidak ditemukan." }, { status: 404 });
  }

  if (capsule.status === CapsuleStatus.SUSPENDED) {
    return NextResponse.json(
      { error: "Kapsul ini sedang dinonaktifkan sementara." },
      { status: 403 }
    );
  }

  const pinResult = await verifyCapsulePinWithLockout(capsule, parsed.data.pin);
  if (!pinResult.ok) {
    return NextResponse.json(
      { error: pinResult.error },
      { status: pinResult.status }
    );
  }

  const token = await signCapsuleToken(capsule.id);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(CAPSULE_COOKIE_NAME, token, buildCapsuleCookieOptions());
  return response;
}
