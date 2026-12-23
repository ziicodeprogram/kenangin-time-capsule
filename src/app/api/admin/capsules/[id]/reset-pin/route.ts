import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession, hashSecret } from "@/lib/auth";
import { generatePin } from "@/lib/generators";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_req: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.capsule.findUnique({
    where: { id },
    select: { id: true, nfcCode: true, subdomain: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Kapsul tidak ditemukan." }, { status: 404 });
  }

  const newPin = generatePin();
  const newPinHash = await hashSecret(newPin, 10);

  await prisma.capsule.update({
    where: { id },
    data: {
      pinHash: newPinHash,
      pinFailedAttempts: 0,
      pinLockedUntil: null,
    },
  });

  // PIN baru hanya ditampilkan satu kali untuk dikirim ke pembeli
  return NextResponse.json({
    ok: true,
    nfcCode: existing.nfcCode,
    subdomain: existing.subdomain,
    pin: newPin,
  });
}
