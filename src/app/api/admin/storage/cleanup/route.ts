import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import {
  deleteCloudinaryObjects,
  isCloudinaryConfigured,
  listCloudinaryObjects,
} from "@/lib/cloudinary";

const ORPHAN_MIN_AGE_MS = 24 * 60 * 60 * 1000; // 24 jam

export async function POST() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        error:
          "Cloudinary belum dikonfigurasi di .env. Isi kredensial Cloudinary terlebih dahulu untuk menjalankan pembersihan storage.",
      },
      { status: 400 }
    );
  }

  try {
    const [cloudObjects, capsules, mediaItems] = await Promise.all([
      listCloudinaryObjects("timecapsule/capsules/"),
      prisma.capsule.findMany({
        select: { coverObjectKey: true, audioObjectKey: true },
      }),
      prisma.mediaItem.findMany({
        select: { objectKey: true },
      }),
    ]);

    const referencedKeys = new Set<string>();
    for (const c of capsules) {
      if (c.coverObjectKey) referencedKeys.add(c.coverObjectKey);
      if (c.audioObjectKey) referencedKeys.add(c.audioObjectKey);
    }
    for (const m of mediaItems) {
      if (m.objectKey) referencedKeys.add(m.objectKey);
    }

    const now = Date.now();
    const orphanKeys = cloudObjects
      .filter((obj) => {
        if (referencedKeys.has(obj.key)) return false;
        if (!obj.lastModified) return false;
        return now - obj.lastModified.getTime() > ORPHAN_MIN_AGE_MS;
      })
      .map((obj) => obj.key);

    const { deletedCount } = await deleteCloudinaryObjects(orphanKeys);

    return NextResponse.json({
      ok: true,
      scannedCount: cloudObjects.length,
      referencedCount: referencedKeys.size,
      orphanCount: orphanKeys.length,
      deletedCount,
    });
  } catch (err) {
    console.error("[POST /api/admin/storage/cleanup]", err);
    return NextResponse.json(
      { error: "Gagal memindai atau membersihkan objek di Cloudinary." },
      { status: 500 }
    );
  }
}
