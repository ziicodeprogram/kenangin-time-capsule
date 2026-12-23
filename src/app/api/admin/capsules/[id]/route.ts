import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { adminUpdateCapsuleSchema } from "@/lib/validators";
import { deleteCloudinaryObjects } from "@/lib/cloudinary";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = adminUpdateCapsuleSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data pembaruan tidak valid." },
      { status: 400 }
    );
  }

  const existing = await prisma.capsule.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Kapsul tidak ditemukan." }, { status: 404 });
  }

  const data: {
    status?: "UNCLAIMED" | "ACTIVE" | "SUSPENDED";
    subdomain?: string | null;
    title?: string;
  } = {};

  if (parsed.data.status !== undefined) {
    data.status = parsed.data.status;
  }

  if (parsed.data.title !== undefined) {
    data.title = parsed.data.title;
  }

  if (parsed.data.subdomain !== undefined) {
    const nextSubdomain = parsed.data.subdomain === "" ? null : parsed.data.subdomain;
    if (nextSubdomain) {
      const conflict = await prisma.capsule.findFirst({
        where: {
          subdomain: nextSubdomain,
          NOT: { id },
        },
        select: { id: true },
      });
      if (conflict) {
        return NextResponse.json(
          { error: `Subdomain "${nextSubdomain}" sudah dipakai kapsul lain.` },
          { status: 409 }
        );
      }
    }
    data.subdomain = nextSubdomain;
  }

  const updated = await prisma.capsule.update({
    where: { id },
    data,
    select: {
      id: true,
      nfcCode: true,
      subdomain: true,
      status: true,
      title: true,
      updatedAt: true,
    },
  });

  return NextResponse.json({
    ok: true,
    capsule: {
      ...updated,
      updatedAt: updated.updatedAt.toISOString(),
    },
  });
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const capsule = await prisma.capsule.findUnique({
    where: { id },
    select: {
      id: true,
      coverObjectKey: true,
      audioObjectKey: true,
      mediaItems: {
        select: { objectKey: true },
      },
    },
  });

  if (!capsule) {
    return NextResponse.json({ error: "Kapsul tidak ditemukan." }, { status: 404 });
  }

  const r2Keys = [
    capsule.coverObjectKey,
    capsule.audioObjectKey,
    ...capsule.mediaItems.map((m) => m.objectKey),
  ];

  await prisma.capsule.delete({ where: { id } });
  const { deletedCount } = await deleteCloudinaryObjects(r2Keys);

  return NextResponse.json({
    ok: true,
    deletedStorageObjects: deletedCount,
  });
}
