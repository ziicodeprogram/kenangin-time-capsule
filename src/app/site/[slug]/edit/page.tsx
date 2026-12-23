import { notFound } from "next/navigation";
import { CapsuleStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCapsuleSession } from "@/lib/auth";
import { isValidSubdomain } from "@/lib/validators";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { OwnerPinGate } from "@/components/editor/OwnerPinGate";
import { CapsuleEditor } from "@/components/editor/CapsuleEditor";

interface EditPageProps {
  params: Promise<{ slug: string }>;
}

export default async function TenantEditPage({ params }: EditPageProps) {
  const { slug } = await params;

  if (!isValidSubdomain(slug).valid) {
    notFound();
  }

  const capsule = await prisma.capsule.findUnique({
    where: { subdomain: slug },
    include: {
      mediaItems: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!capsule || capsule.status !== CapsuleStatus.ACTIVE || !capsule.subdomain) {
    notFound();
  }

  const session = await getCapsuleSession();
  const isOwner = Boolean(session && session.capsuleId === capsule.id);

  if (!isOwner) {
    return (
      <OwnerPinGate
        capsuleId={capsule.id}
        subdomain={capsule.subdomain}
        title={capsule.title}
      />
    );
  }

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";

  return (
    <CapsuleEditor
      rootDomain={rootDomain}
      r2Enabled={isCloudinaryConfigured()}
      initialCapsule={{
        id: capsule.id,
        nfcCode: capsule.nfcCode,
        subdomain: capsule.subdomain,
        themeId: capsule.themeId,
        colorPalette: capsule.colorPalette,
        occasion: capsule.occasion,
        title: capsule.title,
        subtitle: capsule.subtitle || "",
        eventDate: capsule.eventDate || "",
        location: capsule.location || "",
        coverUrl: capsule.coverUrl || "",
        coverObjectKey: capsule.coverObjectKey || null,
        letterHeading: capsule.letterHeading || "",
        letterBody: capsule.letterBody || "",
        letterSender: capsule.letterSender || "",
        audioSourceType: capsule.audioSourceType,
        audioUrl: capsule.audioUrl || "",
        audioObjectKey: capsule.audioObjectKey || null,
        audioTitle: capsule.audioTitle || "",
        audioArtist: capsule.audioArtist || "",
        showGuestbook: capsule.showGuestbook,
        viewCount: capsule.viewCount,
        mediaItems: capsule.mediaItems.map((m) => ({
          id: m.id,
          imageUrl: m.imageUrl,
          objectKey: m.objectKey,
          caption: m.caption || "",
          dateLabel: m.dateLabel || "",
          storyBehind: m.storyBehind || "",
          sortOrder: m.sortOrder,
        })),
      }}
    />
  );
}
