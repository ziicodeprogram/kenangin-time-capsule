import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CapsuleStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isValidSubdomain } from "@/lib/validators";
import type { CapsulePublicData } from "@/types/capsule";
import { ThemeRenderer } from "@/components/themes/ThemeRenderer";

interface TenantPageProps {
  params: Promise<{ slug: string }>;
}

async function loadActiveCapsule(slug: string): Promise<CapsulePublicData | null> {
  const record = await prisma.capsule.findUnique({
    where: { subdomain: slug },
    include: {
      mediaItems: {
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          imageUrl: true,
          caption: true,
          dateLabel: true,
          storyBehind: true,
        },
      },
      wishes: {
        where: { isHidden: false },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          senderName: true,
          message: true,
          createdAt: true,
        },
      },
    },
  });

  if (!record || record.status !== CapsuleStatus.ACTIVE || !record.subdomain) {
    return null;
  }

  return {
    id: record.id,
    subdomain: record.subdomain,
    themeId: record.themeId,
    colorPalette: record.colorPalette,
    occasion: record.occasion,
    title: record.title,
    subtitle: record.subtitle,
    eventDate: record.eventDate,
    location: record.location,
    coverUrl: record.coverUrl,
    letterHeading: record.letterHeading,
    letterBody: record.letterBody,
    letterSender: record.letterSender,
    audioSourceType: record.audioSourceType,
    audioUrl: record.audioUrl,
    audioTitle: record.audioTitle,
    audioArtist: record.audioArtist,
    showGuestbook: record.showGuestbook,
    mediaItems: record.mediaItems,
    wishes: record.wishes.map((w) => ({
      ...w,
      createdAt: w.createdAt.toISOString(),
    })),
  };
}

export async function generateMetadata({
  params,
}: TenantPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!isValidSubdomain(slug).valid) {
    return { title: "Kapsul Tidak Ditemukan" };
  }
  const capsule = await prisma.capsule.findUnique({
    where: { subdomain: slug },
    select: { title: true, subtitle: true, occasion: true, status: true },
  });
  if (!capsule || capsule.status !== CapsuleStatus.ACTIVE) {
    return { title: "Kapsul Tidak Ditemukan" };
  }
  return {
    title: `${capsule.title} — ${capsule.occasion}`,
    description: capsule.subtitle || "Digital Time Capsule NFC",
  };
}

export default async function TenantCapsulePage({ params }: TenantPageProps) {
  const { slug } = await params;

  if (!isValidSubdomain(slug).valid) {
    notFound();
  }

  const capsuleData = await loadActiveCapsule(slug);
  if (!capsuleData) {
    notFound();
  }

  return <ThemeRenderer data={capsuleData} />;
}
