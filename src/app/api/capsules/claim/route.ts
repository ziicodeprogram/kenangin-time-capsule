import { NextRequest, NextResponse } from "next/server";
import { CapsuleStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { claimCapsuleSchema } from "@/lib/validators";
import { verifyCapsulePinWithLockout } from "@/lib/pin-lockout";
import {
  buildCapsuleCookieOptions,
  CAPSULE_COOKIE_NAME,
  signCapsuleToken,
} from "@/lib/auth";
import { getThemePalette } from "@/lib/themes";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = claimCapsuleSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data klaim tidak valid." },
        { status: 400 }
      );
    }

    const { nfcCode, pin, subdomain, themeId, colorPalette } = parsed.data;

    const capsule = await prisma.capsule.findUnique({
      where: { nfcCode },
      select: {
        id: true,
        nfcCode: true,
        status: true,
        pinHash: true,
        pinFailedAttempts: true,
        pinLockedUntil: true,
      },
    });

    if (!capsule) {
      return NextResponse.json(
        { error: "Kode NFC tidak ditemukan." },
        { status: 404 }
      );
    }

    if (capsule.status !== CapsuleStatus.UNCLAIMED) {
      return NextResponse.json(
        { error: "Kapsul ini sudah pernah diklaim atau sedang dinonaktifkan." },
        { status: 409 }
      );
    }

    // Verifikasi PIN dengan lockout 5x gagal -> kunci 15 menit
    const pinResult = await verifyCapsulePinWithLockout(capsule, pin);
    if (!pinResult.ok) {
      return NextResponse.json(
        { error: pinResult.error },
        { status: pinResult.status }
      );
    }

    // Cek ketersediaan subdomain
    const slugTaken = await prisma.capsule.findUnique({
      where: { subdomain },
      select: { id: true },
    });
    if (slugTaken) {
      return NextResponse.json(
        { error: `Subdomain "${subdomain}" sudah dipakai. Silakan pilih nama lain.` },
        { status: 409 }
      );
    }

    const safePalette = getThemePalette(themeId, colorPalette).id;

    await prisma.capsule.update({
      where: { id: capsule.id },
      data: {
        status: CapsuleStatus.ACTIVE,
        subdomain,
        themeId,
        colorPalette: safePalette,
        claimedAt: new Date(),
        pinFailedAttempts: 0,
        pinLockedUntil: null,
      },
    });

    const token = await signCapsuleToken(capsule.id);
    const protocol = process.env.NEXT_PUBLIC_PROTOCOL || "http";
    const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";
    const redirectUrl = `${protocol}://${subdomain}.${rootDomain}/edit`;

    const response = NextResponse.json({
      ok: true,
      capsuleId: capsule.id,
      subdomain,
      redirectUrl,
    });

    response.cookies.set(CAPSULE_COOKIE_NAME, token, buildCapsuleCookieOptions());
    return response;
  } catch (err) {
    console.error("[POST /api/capsules/claim]", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengklaim kapsul." },
      { status: 500 }
    );
  }
}
