import { NextRequest, NextResponse } from "next/server";
import { CapsuleStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAdminSession, getCapsuleSession } from "@/lib/auth";
import {
  MAX_GALLERY_ITEMS,
  presignUploadSchema,
} from "@/lib/validators";
import {
  createSignedCloudinaryUpload,
  isCloudinaryConfigured,
} from "@/lib/cloudinary";

export async function POST(req: NextRequest) {
  // 1. Wajib terautentikasi cookie ADMIN (admin_session) atau OWNER (capsule_session)
  const [adminSession, ownerSession] = await Promise.all([
    getAdminSession(),
    getCapsuleSession(),
  ]);

  if (!adminSession && !ownerSession) {
    return NextResponse.json(
      {
        error:
          "Sesi tidak ditemukan. Silakan masuk sebagai Admin atau pemilik kapsul terlebih dahulu.",
      },
      { status: 401 }
    );
  }

  // 2. Validasi ketat tipe file & batas ukuran
  const body = await req.json().catch(() => null);
  const parsed = presignUploadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Parameter upload tidak valid.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const { capsuleId, purpose } = parsed.data;

  // 3. Jika bukan Admin, pastikan pemilik hanya bisa upload ke kapsul miliknya sendiri
  if (!adminSession && ownerSession?.capsuleId !== capsuleId) {
    return NextResponse.json(
      { error: "Tidak memiliki izin mengunggah media ke kapsul ini." },
      { status: 403 }
    );
  }

  // 4. Verifikasi status kapsul & kuota galeri
  const capsule = await prisma.capsule.findUnique({
    where: { id: capsuleId },
    select: {
      id: true,
      status: true,
      _count: {
        select: { mediaItems: true },
      },
    },
  });

  if (!capsule) {
    return NextResponse.json({ error: "Kapsul tidak ditemukan." }, { status: 404 });
  }

  if (!adminSession && capsule.status === CapsuleStatus.SUSPENDED) {
    return NextResponse.json(
      { error: "Kapsul ini sedang dinonaktifkan." },
      { status: 403 }
    );
  }

  if (purpose === "gallery" && capsule._count.mediaItems >= MAX_GALLERY_ITEMS) {
    return NextResponse.json(
      { error: `Maksimal ${MAX_GALLERY_ITEMS} foto galeri per kapsul.` },
      { status: 400 }
    );
  }

  // 5. Pastikan Cloudinary sudah dikonfigurasi
  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        error:
          "Penyimpanan media Cloudinary belum dikonfigurasi di server (.env).",
      },
      { status: 503 }
    );
  }

  try {
    const signed = createSignedCloudinaryUpload({
      capsuleId,
      purpose,
    });
    return NextResponse.json(signed);
  } catch (err) {
    console.error("[POST /api/upload/presign]", err);
    return NextResponse.json(
      { error: "Gagal membuat signature upload untuk Cloudinary." },
      { status: 500 }
    );
  }
}
