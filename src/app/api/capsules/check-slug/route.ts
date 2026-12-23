import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isValidSubdomain, normalizeSubdomain } from "@/lib/validators";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawSlug = searchParams.get("slug") || "";
  const excludeId = searchParams.get("excludeId") || "";

  const slug = normalizeSubdomain(rawSlug);
  const validation = isValidSubdomain(slug);

  if (!validation.valid) {
    return NextResponse.json({
      available: false,
      slug,
      reason: validation.reason,
    });
  }

  const existing = await prisma.capsule.findUnique({
    where: { subdomain: slug },
    select: { id: true },
  });

  if (existing && existing.id !== excludeId) {
    return NextResponse.json({
      available: false,
      slug,
      reason: `Subdomain "${slug}" sudah dipakai. Coba kombinasi lain.`,
    });
  }

  return NextResponse.json({
    available: true,
    slug,
  });
}
