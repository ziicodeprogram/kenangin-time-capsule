import { NextRequest, NextResponse } from "next/server";
import { CapsuleStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAdminSession, hashSecret } from "@/lib/auth";
import { adminCreateCapsuleSchema } from "@/lib/validators";
import { getThemePalette } from "@/lib/themes";
import {
  buildNfcPublicUrl,
  generateNfcCode,
  generatePin,
} from "@/lib/generators";

const PAGE_SIZE = 20;

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const statusParam = searchParams.get("status")?.trim() || "";
  const q = searchParams.get("q")?.trim() || "";
  const batchId = searchParams.get("batchId")?.trim() || "";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);

  const where: Prisma.CapsuleWhereInput = {};

  if (
    statusParam === CapsuleStatus.UNCLAIMED ||
    statusParam === CapsuleStatus.ACTIVE ||
    statusParam === CapsuleStatus.SUSPENDED
  ) {
    where.status = statusParam;
  }

  if (batchId) {
    where.batchId = batchId;
  }

  if (q) {
    where.OR = [
      { nfcCode: { contains: q, mode: "insensitive" } },
      { subdomain: { contains: q, mode: "insensitive" } },
      { title: { contains: q, mode: "insensitive" } },
    ];
  }

  const [total, items, batches] = await Promise.all([
    prisma.capsule.count({ where }),
    prisma.capsule.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        nfcCode: true,
        subdomain: true,
        status: true,
        themeId: true,
        colorPalette: true,
        title: true,
        occasion: true,
        viewCount: true,
        pinFailedAttempts: true,
        pinLockedUntil: true,
        claimedAt: true,
        createdAt: true,
        batch: {
          select: {
            id: true,
            batchCode: true,
          },
        },
        _count: {
          select: {
            mediaItems: true,
            wishes: true,
          },
        },
      },
    }),
    prisma.activationBatch.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, batchCode: true },
    }),
  ]);

  return NextResponse.json({
    items: items.map((item) => ({
      ...item,
      pinLockedUntil: item.pinLockedUntil?.toISOString() ?? null,
      claimedAt: item.claimedAt?.toISOString() ?? null,
      createdAt: item.createdAt.toISOString(),
    })),
    total,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    batches,
  });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = adminCreateCapsuleSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data kapsul baru tidak valid." },
      { status: 400 }
    );
  }

  const {
    title,
    occasion,
    subdomain,
    themeId,
    colorPalette,
    customPin,
    subtitle,
    eventDate,
    location,
    coverUrl,
    letterHeading,
    letterBody,
    letterSender,
    audioSourceType,
    audioUrl,
    audioTitle,
    audioArtist,
    showGuestbook,
  } = parsed.data;

  // Cek keunikan subdomain bila diisi
  if (subdomain) {
    const conflict = await prisma.capsule.findUnique({
      where: { subdomain },
      select: { id: true },
    });
    if (conflict) {
      return NextResponse.json(
        { error: `Subdomain "${subdomain}" sudah dipakai kapsul lain.` },
        { status: 409 }
      );
    }
  }

  // Generate nfcCode unik
  let nfcCode = generateNfcCode(6);
  for (let attempt = 0; attempt < 8; attempt++) {
    const exists = await prisma.capsule.findUnique({
      where: { nfcCode },
      select: { id: true },
    });
    if (!exists) break;
    nfcCode = generateNfcCode(6);
  }

  const pin = customPin || generatePin();
  const pinHash = await hashSecret(pin, 10);
  const resolvedPalette = getThemePalette(themeId, colorPalette).id;
  const isClaimedNow = Boolean(subdomain);

  const created = await prisma.capsule.create({
    data: {
      nfcCode,
      subdomain: subdomain ?? null,
      pinHash,
      status: isClaimedNow ? CapsuleStatus.ACTIVE : CapsuleStatus.UNCLAIMED,
      claimedAt: isClaimedNow ? new Date() : null,
      themeId,
      colorPalette: resolvedPalette,
      occasion,
      title,
      ...(subtitle !== undefined ? { subtitle } : {}),
      ...(eventDate !== undefined ? { eventDate } : {}),
      ...(location !== undefined ? { location } : {}),
      ...(coverUrl !== undefined ? { coverUrl } : {}),
      ...(letterHeading !== undefined ? { letterHeading } : {}),
      ...(letterBody !== undefined ? { letterBody } : {}),
      ...(letterSender !== undefined ? { letterSender } : {}),
      ...(audioSourceType !== undefined ? { audioSourceType } : {}),
      ...(audioUrl !== undefined ? { audioUrl } : {}),
      ...(audioTitle !== undefined ? { audioTitle } : {}),
      ...(audioArtist !== undefined ? { audioArtist } : {}),
      ...(showGuestbook !== undefined ? { showGuestbook } : {}),
    },
    select: {
      id: true,
      nfcCode: true,
      subdomain: true,
      status: true,
      themeId: true,
      colorPalette: true,
      title: true,
      occasion: true,
      createdAt: true,
    },
  });

  const protocol = process.env.NEXT_PUBLIC_PROTOCOL || "http";
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";

  return NextResponse.json(
    {
      ok: true,
      capsule: {
        ...created,
        createdAt: created.createdAt.toISOString(),
      },
      pin,
      nfcUrl: buildNfcPublicUrl(created.nfcCode),
      publicUrl: created.subdomain
        ? `${protocol}://${created.subdomain}.${rootDomain}`
        : null,
    },
    { status: 201 }
  );
}
