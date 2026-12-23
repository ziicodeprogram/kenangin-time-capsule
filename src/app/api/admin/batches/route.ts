import { NextRequest, NextResponse } from "next/server";
import { CapsuleStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAdminSession, hashSecret } from "@/lib/auth";
import { createBatchSchema } from "@/lib/validators";
import {
  buildNfcPublicUrl,
  generateBatchCode,
  generateNfcCode,
  generatePin,
} from "@/lib/generators";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const batches = await prisma.activationBatch.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      capsules: {
        select: { status: true },
      },
    },
  });

  const formatted = batches.map((b) => {
    let unclaimed = 0;
    let active = 0;
    let suspended = 0;
    for (const c of b.capsules) {
      if (c.status === CapsuleStatus.UNCLAIMED) unclaimed++;
      else if (c.status === CapsuleStatus.ACTIVE) active++;
      else if (c.status === CapsuleStatus.SUSPENDED) suspended++;
    }
    return {
      id: b.id,
      batchCode: b.batchCode,
      note: b.note,
      quantity: b.quantity,
      createdAt: b.createdAt.toISOString(),
      counts: {
        total: b.capsules.length,
        unclaimed,
        active,
        suspended,
      },
    };
  });

  return NextResponse.json({ batches: formatted });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = createBatchSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Input batch tidak valid." },
        { status: 400 }
      );
    }

    const { quantity, note } = parsed.data;

    // Generate kode NFC unik tanpa tabrakan dengan DB
    const generatedCodes = new Set<string>();
    while (generatedCodes.size < quantity) {
      generatedCodes.add(generateNfcCode(6));
    }

    const existing = await prisma.capsule.findMany({
      where: { nfcCode: { in: Array.from(generatedCodes) } },
      select: { nfcCode: true },
    });
    const existingSet = new Set(existing.map((e) => e.nfcCode));

    for (const code of existingSet) {
      generatedCodes.delete(code);
    }
    while (generatedCodes.size < quantity) {
      const candidate = generateNfcCode(6);
      if (!existingSet.has(candidate)) {
        generatedCodes.add(candidate);
      }
    }

    // Siapkan plaintext items (hanya dikembalikan 1x) + hash PIN (disimpan ke DB)
    const nfcCodes = Array.from(generatedCodes);
    const prepared = await Promise.all(
      nfcCodes.map(async (nfcCode) => {
        const pin = generatePin();
        const pinHash = await hashSecret(pin, 10);
        return {
          nfcCode,
          nfcUrl: buildNfcPublicUrl(nfcCode),
          pin,
          pinHash,
        };
      })
    );

    const batchCode = generateBatchCode();

    const createdBatch = await prisma.$transaction(async (tx) => {
      const batch = await tx.activationBatch.create({
        data: {
          batchCode,
          note: note || null,
          quantity,
        },
      });

      await tx.capsule.createMany({
        data: prepared.map((item) => ({
          nfcCode: item.nfcCode,
          batchId: batch.id,
          pinHash: item.pinHash,
          status: CapsuleStatus.UNCLAIMED,
        })),
      });

      return batch;
    });

    return NextResponse.json(
      {
        batch: {
          id: createdBatch.id,
          batchCode: createdBatch.batchCode,
          note: createdBatch.note,
          quantity: createdBatch.quantity,
          createdAt: createdBatch.createdAt.toISOString(),
        },
        // Plaintext PIN hanya dikembalikan sekali di response ini
        items: prepared.map(({ nfcCode, nfcUrl, pin }) => ({
          nfcCode,
          nfcUrl,
          pin,
        })),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/admin/batches]", err);
    return NextResponse.json(
      { error: "Gagal membuat batch kapsul baru." },
      { status: 500 }
    );
  }
}
