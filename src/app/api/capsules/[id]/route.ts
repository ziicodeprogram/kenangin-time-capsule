import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession, getCapsuleSession } from "@/lib/auth";
import { ownerUpdateCapsuleSchema } from "@/lib/validators";
import { deleteCloudinaryObject } from "@/lib/cloudinary";
import { getThemePalette } from "@/lib/themes";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, context: RouteContext) {
  const [adminSession, ownerSession] = await Promise.all([
    getAdminSession(),
    getCapsuleSession(),
  ]);
  const { id } = await context.params;

  if (!adminSession && (!ownerSession || ownerSession.capsuleId !== id)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const capsule = await prisma.capsule.findUnique({
    where: { id },
    include: {
      mediaItems: {
        orderBy: { sortOrder: "asc" },
      },
      wishes: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!capsule) {
    return NextResponse.json({ error: "Kapsul tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({
    capsule: {
      id: capsule.id,
      nfcCode: capsule.nfcCode,
      subdomain: capsule.subdomain,
      status: capsule.status,
      themeId: capsule.themeId,
      colorPalette: capsule.colorPalette,
      occasion: capsule.occasion,
      title: capsule.title,
      subtitle: capsule.subtitle,
      eventDate: capsule.eventDate,
      location: capsule.location,
      coverUrl: capsule.coverUrl,
      coverObjectKey: capsule.coverObjectKey,
      letterHeading: capsule.letterHeading,
      letterBody: capsule.letterBody,
      letterSender: capsule.letterSender,
      audioSourceType: capsule.audioSourceType,
      audioUrl: capsule.audioUrl,
      audioObjectKey: capsule.audioObjectKey,
      audioTitle: capsule.audioTitle,
      audioArtist: capsule.audioArtist,
      showGuestbook: capsule.showGuestbook,
      viewCount: capsule.viewCount,
      mediaItems: capsule.mediaItems.map((m) => ({
        id: m.id,
        imageUrl: m.imageUrl,
        objectKey: m.objectKey,
        caption: m.caption,
        dateLabel: m.dateLabel,
        storyBehind: m.storyBehind,
        sortOrder: m.sortOrder,
      })),
      wishes: capsule.wishes.map((w) => ({
        id: w.id,
        senderName: w.senderName,
        message: w.message,
        isHidden: w.isHidden,
        createdAt: w.createdAt.toISOString(),
      })),
    },
  });
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const [adminSession, ownerSession] = await Promise.all([
    getAdminSession(),
    getCapsuleSession(),
  ]);
  const { id } = await context.params;

  const isAdmin = Boolean(adminSession);
  if (!isAdmin && (!ownerSession || ownerSession.capsuleId !== id)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = ownerUpdateCapsuleSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data pembaruan tidak valid." },
      { status: 400 }
    );
  }

  const existing = await prisma.capsule.findUnique({
    where: { id },
    select: {
      id: true,
      subdomain: true,
      status: true,
      claimedAt: true,
      themeId: true,
      colorPalette: true,
      coverObjectKey: true,
      audioObjectKey: true,
    },
  });

  if (!existing) {
    return NextResponse.json({ error: "Kapsul tidak ditemukan." }, { status: 404 });
  }

  const input = parsed.data;

  // Pemilik biasa tidak boleh mengosongkan subdomain yang sudah aktif
  if (!isAdmin && input.subdomain === null) {
    return NextResponse.json(
      { error: "Subdomain tidak boleh dikosongkan." },
      { status: 400 }
    );
  }

  // Validasi keunikan subdomain jika berubah dan tidak null
  if (input.subdomain && input.subdomain !== existing.subdomain) {
    const conflict = await prisma.capsule.findUnique({
      where: { subdomain: input.subdomain },
      select: { id: true },
    });
    if (conflict && conflict.id !== id) {
      return NextResponse.json(
        { error: `Subdomain "${input.subdomain}" sudah dipakai.` },
        { status: 409 }
      );
    }
  }

  // Jika Admin mengisi subdomain pada kapsul UNCLAIMED tanpa mengubah status manual, aktifkan otomatis
  let nextStatus = isAdmin ? input.status : undefined;
  let nextClaimedAt: Date | undefined;
  if (isAdmin && !nextStatus && existing.status === "UNCLAIMED" && input.subdomain) {
    nextStatus = "ACTIVE";
    nextClaimedAt = existing.claimedAt ?? new Date();
  } else if (isAdmin && nextStatus === "ACTIVE" && !existing.claimedAt) {
    nextClaimedAt = new Date();
  }

  const nextThemeId = input.themeId ?? existing.themeId;
  const nextPalette =
    input.colorPalette !== undefined || input.themeId !== undefined
      ? getThemePalette(nextThemeId, input.colorPalette ?? existing.colorPalette).id
      : undefined;

  const updated = await prisma.capsule.update({
    where: { id },
    data: {
      ...(input.subdomain !== undefined ? { subdomain: input.subdomain } : {}),
      ...(nextStatus !== undefined ? { status: nextStatus } : {}),
      ...(nextClaimedAt !== undefined ? { claimedAt: nextClaimedAt } : {}),
      ...(input.themeId !== undefined ? { themeId: input.themeId } : {}),
      ...(nextPalette !== undefined ? { colorPalette: nextPalette } : {}),
      ...(input.occasion !== undefined ? { occasion: input.occasion } : {}),
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.subtitle !== undefined ? { subtitle: input.subtitle } : {}),
      ...(input.eventDate !== undefined ? { eventDate: input.eventDate } : {}),
      ...(input.location !== undefined ? { location: input.location } : {}),
      ...(input.coverUrl !== undefined ? { coverUrl: input.coverUrl } : {}),
      ...(input.coverObjectKey !== undefined
        ? { coverObjectKey: input.coverObjectKey }
        : {}),
      ...(input.letterHeading !== undefined
        ? { letterHeading: input.letterHeading }
        : {}),
      ...(input.letterBody !== undefined ? { letterBody: input.letterBody } : {}),
      ...(input.letterSender !== undefined
        ? { letterSender: input.letterSender }
        : {}),
      ...(input.audioSourceType !== undefined
        ? { audioSourceType: input.audioSourceType }
        : {}),
      ...(input.audioUrl !== undefined ? { audioUrl: input.audioUrl } : {}),
      ...(input.audioObjectKey !== undefined
        ? { audioObjectKey: input.audioObjectKey }
        : {}),
      ...(input.audioTitle !== undefined ? { audioTitle: input.audioTitle } : {}),
      ...(input.audioArtist !== undefined ? { audioArtist: input.audioArtist } : {}),
      ...(input.showGuestbook !== undefined
        ? { showGuestbook: input.showGuestbook }
        : {}),
    },
    select: {
      id: true,
      subdomain: true,
      status: true,
      themeId: true,
      colorPalette: true,
      updatedAt: true,
    },
  });

  // Hapus objek Cloudinary lama jika coverObjectKey atau audioObjectKey diganti / dihapus
  if (
    input.coverObjectKey !== undefined &&
    existing.coverObjectKey &&
    existing.coverObjectKey !== input.coverObjectKey
  ) {
    await deleteCloudinaryObject(existing.coverObjectKey);
  }

  if (
    input.audioObjectKey !== undefined &&
    existing.audioObjectKey &&
    existing.audioObjectKey !== input.audioObjectKey
  ) {
    await deleteCloudinaryObject(existing.audioObjectKey);
  }

  const subdomainChanged =
    Boolean(input.subdomain) && input.subdomain !== existing.subdomain;
  const protocol = process.env.NEXT_PUBLIC_PROTOCOL || "http";
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";

  return NextResponse.json({
    ok: true,
    capsule: {
      ...updated,
      updatedAt: updated.updatedAt.toISOString(),
    },
    ...(subdomainChanged && updated.subdomain && !isAdmin
      ? {
          newEditUrl: `${protocol}://${updated.subdomain}.${rootDomain}/edit`,
          newPublicUrl: `${protocol}://${updated.subdomain}.${rootDomain}`,
        }
      : updated.subdomain
      ? {
          newPublicUrl: `${protocol}://${updated.subdomain}.${rootDomain}`,
        }
      : {}),
  });
}
