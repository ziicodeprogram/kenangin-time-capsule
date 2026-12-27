import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { CapsuleEditor } from "@/components/editor/CapsuleEditor";

export const dynamic = "force-dynamic";

interface AdminEditCapsulePageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminEditCapsulePage({
  params,
}: AdminEditCapsulePageProps) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const { id } = await params;

  const capsule = await prisma.capsule.findUnique({
    where: { id },
    include: {
      mediaItems: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!capsule) {
    notFound();
  }

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";
  const protocol = process.env.NEXT_PUBLIC_PROTOCOL || "http";

  return (
    <CapsuleEditor
      mode="admin"
      initialStatus={capsule.status}
      rootDomain={rootDomain}
      protocol={protocol}
      r2Enabled={isCloudinaryConfigured()}
      initialCapsule={{
        id: capsule.id,
        nfcCode: capsule.nfcCode,
        subdomain: capsule.subdomain || "",
        themeId: capsule.themeId,
        colorPalette: capsule.colorPalette,
        occasion: capsule.occasion,
        title: capsule.title,
        subtitle: capsule.subtitle || "",
        eventDate: capsule.eventDate || "",
        location: capsule.location || "",
        coverUrl: capsule.coverUrl || "",
        coverObjectKey: capsule.coverObjectKey,
        letterHeading: capsule.letterHeading || "",
        letterBody: capsule.letterBody || "",
        letterSender: capsule.letterSender || "",
        audioSourceType: capsule.audioSourceType,
        audioUrl: capsule.audioUrl || "",
        audioObjectKey: capsule.audioObjectKey,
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
