import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession, getCapsuleSession } from "@/lib/auth";
import {
  addMediaItemSchema,
  MAX_GALLERY_ITEMS,
  updateMediaActionSchema,
} from "@/lib/validators";
import { deleteCloudinaryObject } from "@/lib/cloudinary";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function isAuthorizedForCapsule(capsuleId: string): Promise<boolean> {
  const [adminSession, ownerSession] = await Promise.all([
    getAdminSession(),
    getCapsuleSession(),
  ]);
  return Boolean(adminSession) || Boolean(ownerSession && ownerSession.capsuleId === capsuleId);
}

export async function POST(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  if (!(await isAuthorizedForCapsule(id))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = addMediaItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data foto tidak valid." },
      { status: 400 }
    );
  }

  const currentCount = await prisma.mediaItem.count({
    where: { capsuleId: id },
  });

  if (currentCount >= MAX_GALLERY_ITEMS) {
    return NextResponse.json(
      { error: `Maksimal ${MAX_GALLERY_ITEMS} foto galeri per kapsul.` },
      { status: 400 }
    );
  }

  const item = await prisma.mediaItem.create({
    data: {
      capsuleId: id,
      imageUrl: parsed.data.imageUrl,
      objectKey: parsed.data.objectKey || null,
      caption: parsed.data.caption || null,
      dateLabel: parsed.data.dateLabel || null,
      storyBehind: parsed.data.storyBehind || null,
      sortOrder: currentCount,
    },
  });

  return NextResponse.json({ ok: true, item }, { status: 201 });
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  if (!(await isAuthorizedForCapsule(id))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = updateMediaActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Permintaan update galeri tidak valid." },
      { status: 400 }
    );
  }

  if (parsed.data.action === "reorder") {
    const { orderedIds } = parsed.data;
    await prisma.$transaction(
      orderedIds.map((mediaId, index) =>
        prisma.mediaItem.updateMany({
          where: { id: mediaId, capsuleId: id },
          data: { sortOrder: index },
        })
      )
    );
    return NextResponse.json({ ok: true });
  }

  const { mediaId, caption, dateLabel, storyBehind } = parsed.data;
  const result = await prisma.mediaItem.updateMany({
    where: { id: mediaId, capsuleId: id },
    data: {
      ...(caption !== undefined ? { caption } : {}),
      ...(dateLabel !== undefined ? { dateLabel } : {}),
      ...(storyBehind !== undefined ? { storyBehind } : {}),
    },
  });

  if (result.count === 0) {
    return NextResponse.json({ error: "Foto tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  if (!(await isAuthorizedForCapsule(id))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  let mediaId = searchParams.get("mediaId") || "";
  if (!mediaId) {
    const body = (await req.json().catch(() => null)) as { mediaId?: string } | null;
    mediaId = body?.mediaId || "";
  }

  if (!mediaId) {
    return NextResponse.json({ error: "mediaId wajib disertakan." }, { status: 400 });
  }

  const item = await prisma.mediaItem.findFirst({
    where: { id: mediaId, capsuleId: id },
    select: { id: true, objectKey: true },
  });

  if (!item) {
    return NextResponse.json({ error: "Foto tidak ditemukan." }, { status: 404 });
  }

  await prisma.mediaItem.delete({ where: { id: item.id } });

  // Otomatis hapus file dari Cloudinary
  if (item.objectKey) {
    await deleteCloudinaryObject(item.objectKey);
  }

  return NextResponse.json({ ok: true, deletedObjectKey: item.objectKey });
}
