import { NextRequest, NextResponse } from "next/server";
import { CapsuleStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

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
