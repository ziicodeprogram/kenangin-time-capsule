import { NextRequest, NextResponse } from "next/server";
import { CapsuleStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createWishSchema } from "@/lib/validators";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const WISH_COOLDOWN_SECONDS = 30;

export async function POST(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  // Rate limit sederhana per browser cookie (jeda 30 detik antar kiriman)
  const cooldownCookie = `tc_wish_cd_${id}`;
  if (req.cookies.get(cooldownCookie)?.value === "1") {
    return NextResponse.json(
      { error: "Tunggu 30 detik sebelum mengirim ucapan berikutnya." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = createWishSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Isi ucapan tidak valid." },
      { status: 400 }
    );
  }

  const capsule = await prisma.capsule.findUnique({
    where: { id },
    select: { id: true, status: true, showGuestbook: true },
  });

  if (!capsule || capsule.status !== CapsuleStatus.ACTIVE) {
    return NextResponse.json({ error: "Kapsul tidak ditemukan." }, { status: 404 });
  }

  if (!capsule.showGuestbook) {
    return NextResponse.json(
      { error: "Buku tamu sedang dinonaktifkan oleh pemilik kapsul." },
      { status: 403 }
    );
  }

  const wish = await prisma.wish.create({
    data: {
      capsuleId: capsule.id,
      senderName: parsed.data.senderName,
      message: parsed.data.message,
    },
    select: {
      id: true,
      senderName: true,
      message: true,
      createdAt: true,
    },
  });

  const res = NextResponse.json(
    {
      ok: true,
      wish: {
        ...wish,
        createdAt: wish.createdAt.toISOString(),
      },
    },
    { status: 201 }
  );

  res.cookies.set(cooldownCookie, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: WISH_COOLDOWN_SECONDS,
  });

  return res;
}
